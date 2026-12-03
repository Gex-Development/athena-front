import { api } from '../../api/index.ts'
import { avisoDaResposta, type AvisoEnvio } from './avisos.ts'
import { recarregarConversas } from './conversas.ts'
import {
  armazemDoChat,
  chaveDaConversa,
  CHAVE_NOVA,
  controles,
  gravarSessao,
  mudarTurnoAtivo,
  nascidaParaARota,
  tomarParada,
} from './estadoChat.ts'
import { etapaDoEvento, etapasDoFim, objetoDoEvento, textoDoCampo, type CamposDoEvento } from './eventos.ts'
import { recarregarHistorico } from './historico.ts'
import { EVENTOS_TERMINAIS, lerEventos } from './sse.ts'
import type { Etapa, PedidoChat } from './tipos.ts'

export const PRAZO_DE_SILENCIO_MS = 45_000
export const SEM_RESPOSTA = 'A Athena não conseguiu responder agora.'
export const CONEXAO_CAIU = 'A conexão caiu antes de a resposta ficar pronta.'

const URL_DO_CHAT = '/v1/chat'
const FORMATO_ESTRANHO = 'O servidor respondeu em um formato que o chat não entende.'

export function devolverAoCampo(chave: string, chaveDoTurno: string, texto: string, aviso: AvisoEnvio | null) {
  const atual = armazemDoChat.ler()
  const sessao = atual.sessoes.get(chave)
  if (!sessao) return
  const sessoes = new Map(atual.sessoes)
  sessoes.set(chave, { ...sessao, turnos: sessao.turnos.filter((turno) => turno.chave !== chaveDoTurno), aviso })
  const rascunhos = new Map(atual.rascunhos)
  const digitado = rascunhos.get(chave)
  rascunhos.set(chave, digitado ? `${texto}\n${digitado}` : texto)
  armazemDoChat.definir({ ...atual, sessoes, rascunhos })
}

function aplicarMeta(chave: string, chaveDoTurno: string, dados: CamposDoEvento): string {
  const conversaId = textoDoCampo(dados.conversationId)
  mudarTurnoAtivo(chave, chaveDoTurno, (turno) => ({
    ...turno,
    idPergunta: textoDoCampo(dados.userMessageId),
    idResposta: textoDoCampo(dados.replyId),
    estado: 'transmitindo',
  }))

  const atual = armazemDoChat.ler()
  const sessao = atual.sessoes.get(chave)
  if (!sessao || conversaId === null) return chave
  if (sessao.temporaria) {
    gravarSessao(chave, { ...sessao, conversaId })
    return chave
  }
  if (chave !== CHAVE_NOVA) return chave

  const destino = chaveDaConversa(conversaId)
  const sessoes = new Map(atual.sessoes)
  sessoes.delete(CHAVE_NOVA)
  sessoes.set(destino, { ...sessao, conversaId })
  const rascunhos = new Map(atual.rascunhos)
  const digitado = rascunhos.get(CHAVE_NOVA)
  rascunhos.delete(CHAVE_NOVA)
  if (digitado) rascunhos.set(destino, digitado)
  armazemDoChat.definir({ ...atual, sessoes, rascunhos, nascida: nascidaParaARota(conversaId) })
  recarregarConversas()
  return destino
}

function aplicarEtapa(chave: string, chaveDoTurno: string, dados: CamposDoEvento) {
  const etapa = etapaDoEvento(dados)
  if (!etapa) return
  mudarTurnoAtivo(chave, chaveDoTurno, (turno) => {
    const conhecida = turno.etapas.some((atual) => atual.id === etapa.id)
    const etapas = conhecida
      ? turno.etapas.map((atual) => (atual.id === etapa.id ? etapa : atual))
      : [...turno.etapas, etapa]
    return { ...turno, etapas }
  })
}

function aplicarTrecho(chave: string, chaveDoTurno: string, dados: CamposDoEvento) {
  const trecho = dados.text
  if (typeof trecho !== 'string' || trecho === '') return
  mudarTurnoAtivo(chave, chaveDoTurno, (turno) => ({ ...turno, texto: turno.texto + trecho }))
}

function aplicarFim(chave: string, chaveDoTurno: string, dados: CamposDoEvento) {
  const etapasFinais: Etapa[] = etapasDoFim(dados.steps)
  mudarTurnoAtivo(chave, chaveDoTurno, (turno) => ({
    ...turno,
    texto: typeof dados.text === 'string' ? dados.text : turno.texto,
    etapas: etapasFinais.length > 0 ? etapasFinais : turno.etapas,
    respondidaEm: textoDoCampo(dados.createdAt),
    estado: 'concluido',
  }))
}

function marcarErro(chave: string, chaveDoTurno: string, mensagem: string) {
  mudarTurnoAtivo(chave, chaveDoTurno, (turno) => ({ ...turno, estado: 'erro', erro: mensagem }))
}

export async function pararNoServidor(
  chave: string,
  chaveDoTurno: string,
  idResposta: string,
  temporaria: boolean,
): Promise<boolean> {
  mudarTurnoAtivo(chave, chaveDoTurno, (turno) => ({ ...turno, estado: 'parado' }))
  const pedidoDeParada = api.POST('/chat/{replyId}/stop', { params: { path: { replyId: idResposta } } })
  controles.get(chaveDoTurno)?.abort()
  controles.delete(chaveDoTurno)
  try {
    const resposta = await pedidoDeParada
    if (!temporaria) recarregarConversas()
    return resposta.response.ok
  } catch {
    return false
  }
}

export function pararSemResposta(chave: string, chaveDoTurno: string) {
  mudarTurnoAtivo(chave, chaveDoTurno, (turno) => ({ ...turno, estado: 'parado' }))
  controles.get(chaveDoTurno)?.abort()
  recarregarConversas()
}

function pararNoMeta(
  chave: string,
  chaveDoTurno: string,
  idResposta: string | null,
  avisar: (confirmada: boolean) => void,
) {
  if (idResposta !== null) {
    void pararNoServidor(chave, chaveDoTurno, idResposta, false).then(avisar)
    return
  }
  pararSemResposta(chave, chaveDoTurno)
  avisar(false)
}

export async function transmitir(chaveInicial: string, chaveDoTurno: string, pedido: PedidoChat) {
  const controle = new AbortController()
  controles.set(chaveDoTurno, controle)
  let chave = chaveInicial
  let confirmado = false
  let encerrado = false
  let silencio = false
  let aviso: AvisoEnvio | null = null
  let relogio: number | undefined

  const rearmar = () => {
    window.clearTimeout(relogio)
    relogio = window.setTimeout(() => {
      silencio = true
      controle.abort()
    }, PRAZO_DE_SILENCIO_MS)
  }

  try {
    rearmar()
    const resposta = await fetch(URL_DO_CHAT, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(pedido),
      signal: controle.signal,
    })
    const tipo = resposta.headers.get('content-type') ?? ''

    if (!resposta.ok) {
      aviso = await avisoDaResposta(resposta)
    } else if (!resposta.body || !tipo.includes('text/event-stream')) {
      resposta.body?.cancel().catch(() => undefined)
      aviso = tipo.includes('text/html') ? { tipo: 'indisponivel' } : { tipo: 'servidor', detalhe: FORMATO_ESTRANHO }
    } else {
      for await (const evento of lerEventos(resposta.body, rearmar)) {
        const terminal = EVENTOS_TERMINAIS.has(evento.nome)
        const dados: CamposDoEvento | null = objetoDoEvento(evento.dados) ?? (terminal ? {} : null)
        if (!dados) continue
        if (evento.nome === 'meta') {
          chave = aplicarMeta(chave, chaveDoTurno, dados)
          confirmado = true
          const avisarParada = tomarParada(chaveDoTurno)
          if (avisarParada) {
            pararNoMeta(chave, chaveDoTurno, textoDoCampo(dados.replyId), avisarParada)
            break
          }
        } else if (evento.nome === 'step') {
          aplicarEtapa(chave, chaveDoTurno, dados)
        } else if (evento.nome === 'delta') {
          aplicarTrecho(chave, chaveDoTurno, dados)
        } else if (evento.nome === 'done') {
          aplicarFim(chave, chaveDoTurno, dados)
          encerrado = true
        } else if (evento.nome === 'error') {
          const mensagem = textoDoCampo(dados.message) ?? SEM_RESPOSTA
          if (confirmado) marcarErro(chave, chaveDoTurno, mensagem)
          else aviso = { tipo: 'servidor', detalhe: mensagem }
          encerrado = true
        }
        if (encerrado) break
      }
      if (!encerrado && !confirmado) aviso = { tipo: 'rede' }
    }
  } catch {
    if (!confirmado) aviso = { tipo: 'rede' }
  } finally {
    window.clearTimeout(relogio)
  }

  controles.delete(chaveDoTurno)
  tomarParada(chaveDoTurno)?.(true)
  if (controle.signal.aborted && !silencio) return
  if (aviso) {
    devolverAoCampo(chave, chaveDoTurno, pedido.text, aviso)
    if (aviso.tipo === 'rede' && !pedido.temporary) recarregarConversas()
    return
  }
  if (!encerrado) {
    marcarErro(chave, chaveDoTurno, CONEXAO_CAIU)
    const conversaId = pedido.temporary ? null : (armazemDoChat.ler().sessoes.get(chave)?.conversaId ?? null)
    if (conversaId !== null) void recarregarHistorico(conversaId)
  }
  if (!pedido.temporary) recarregarConversas()
}
