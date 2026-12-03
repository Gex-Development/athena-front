import {
  armazemDoChat,
  buscas,
  chaveDaConversa,
  CHAVE_NOVA,
  controles,
  definirRascunho,
  esquecerNascida,
  gravarSessao,
  lerDono,
  lerRascunho,
  lerSessao,
  mudarSessao,
  pedirParada,
  reiniciarChat,
  removerSessao,
  turnoAtivo,
} from './estadoChat.ts'
import { recarregarHistorico } from './historico.ts'
import type { PedidoChat, Turno } from './tipos.ts'
import { CONEXAO_CAIU, devolverAoCampo, pararNoServidor, pararSemResposta, transmitir } from './transmissao.ts'

export const LIMITE_DO_TEXTO = 8000

const conferencias = new Set<string>()

let contador = 0

export function iniciarChat(idDoDono: string) {
  if (lerDono() !== idDoDono) reiniciarChat(idDoDono)
}

export function dispensarAviso(chave: string) {
  mudarSessao(chave, (sessao) => ({ ...sessao, aviso: null }))
}

export function definirTemporaria(ativa: boolean) {
  const sessao = lerSessao(CHAVE_NOVA)
  if (sessao.turnos.length === 0) gravarSessao(CHAVE_NOVA, { ...sessao, temporaria: ativa })
}

export function pedirNovaConversa(): boolean {
  const sessao = armazemDoChat.ler().sessoes.get(CHAVE_NOVA)
  if (sessao?.temporaria && sessao.turnos.length > 0) {
    gravarSessao(CHAVE_NOVA, { ...sessao, saidaPedida: true })
    esquecerNascida()
    return true
  }
  if (sessao && turnoAtivo(sessao)) {
    esquecerNascida()
    return false
  }
  esquecerNascida()
  removerSessao(CHAVE_NOVA, null)
  return true
}

export function pedirNovaConversaComRascunho(origem: string) {
  const texto = lerRascunho(origem)
  const nova = armazemDoChat.ler().sessoes.get(CHAVE_NOVA)
  const temporariaAberta = nova !== undefined && nova.temporaria && nova.turnos.length > 0
  if (origem !== CHAVE_NOVA && texto !== '' && !temporariaAberta) {
    const digitado = lerRascunho(CHAVE_NOVA)
    definirRascunho(CHAVE_NOVA, digitado === '' ? texto : `${texto}\n${digitado}`)
    definirRascunho(origem, '')
  }
  pedirNovaConversa()
}

export function pedirSaidaDaTemporaria() {
  mudarSessao(CHAVE_NOVA, (sessao) => ({ ...sessao, saidaPedida: true }))
}

export function cancelarSaidaDaTemporaria() {
  mudarSessao(CHAVE_NOVA, (sessao) => ({ ...sessao, saidaPedida: false }))
}

export function encerrarTemporaria() {
  const conversaSumiu = lerSessao(CHAVE_NOVA).aviso?.tipo === 'nao-encontrada'
  void pararResposta(CHAVE_NOVA)
  removerSessao(CHAVE_NOVA, armazemDoChat.ler().nascida)
  if (conversaSumiu) definirTemporaria(true)
  else definirRascunho(CHAVE_NOVA, '')
}

export function descartarConversa(id: string) {
  const chave = chaveDaConversa(id)
  const nascida = armazemDoChat.ler().nascida
  removerSessao(chave, nascida === id ? null : nascida)
  definirRascunho(chave, '')
  buscas.delete(chave)
}

function enviar(chave: string, textoBruto: string, limparRascunho: boolean) {
  const texto = textoBruto.trim()
  const sessao = lerSessao(chave)
  if (texto === '' || texto.length > LIMITE_DO_TEXTO || turnoAtivo(sessao)) return
  if (chave !== CHAVE_NOVA && sessao.conversaId === null) return

  contador += 1
  const turno: Turno = {
    chave: `t${contador}`,
    pergunta: texto,
    enviadaEm: new Date().toISOString(),
    idPergunta: null,
    idResposta: null,
    etapas: [],
    texto: '',
    estado: 'enviando',
    respondidaEm: null,
    erro: null,
  }
  gravarSessao(chave, { ...sessao, turnos: [...sessao.turnos, turno], aviso: null })
  if (limparRascunho) definirRascunho(chave, '')

  const pedido: PedidoChat = { text: texto }
  if (sessao.conversaId !== null) pedido.conversationId = sessao.conversaId
  if (sessao.temporaria) pedido.temporary = true
  void transmitir(chave, turno.chave, pedido)
}

export function enviarMensagem(chave: string, texto: string) {
  enviar(chave, texto, true)
}

export function reenviarRascunho(chave: string) {
  enviar(chave, lerRascunho(chave), true)
}

function respostaSalva(chave: string, idResposta: string) {
  const { historico } = lerSessao(chave)
  if (historico.estado !== 'pronto') return false
  const resposta = historico.dados.mensagens.find((mensagem) => mensagem.id === idResposta)
  return resposta !== undefined && resposta.status !== 'error' && resposta.status !== 'stopped'
}

export function reenviarPergunta(chave: string, pergunta: string) {
  const sessao = lerSessao(chave)
  const turno = sessao.turnos.findLast((atual) => atual.estado === 'erro' && atual.pergunta === pergunta)
  const idResposta = turno?.erro === CONEXAO_CAIU ? turno.idResposta : null
  if (sessao.temporaria || sessao.conversaId === null || idResposta === null) {
    enviar(chave, pergunta, false)
    return
  }
  if (conferencias.has(chave)) return
  conferencias.add(chave)
  void recarregarHistorico(sessao.conversaId).then(() => {
    conferencias.delete(chave)
    if (!respostaSalva(chave, idResposta)) enviar(chave, pergunta, false)
  })
}

export async function pararResposta(chave: string): Promise<boolean> {
  const sessao = lerSessao(chave)
  const turno = turnoAtivo(sessao)
  if (!turno) return true
  const controle = controles.get(turno.chave)

  if (turno.idResposta === null) {
    if (!sessao.temporaria && controle) {
      if (turno.estado === 'enviando') return pedirParada(turno.chave)
      pararSemResposta(chave, turno.chave)
      return false
    }
    controle?.abort()
    controles.delete(turno.chave)
    devolverAoCampo(chave, turno.chave, turno.pergunta, null)
    return true
  }

  return pararNoServidor(chave, turno.chave, turno.idResposta, sessao.temporaria)
}
