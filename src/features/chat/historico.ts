import { api } from '../../api/index.ts'
import { classificar, codigoDaFalha, textoDaFalha } from '../../componentes/index.ts'
import {
  armazemDoChat,
  buscas,
  chaveDaConversa,
  gravarSessao,
  mudarSessao,
  SESSAO_ABRINDO,
  turnoAtivo,
} from './estadoChat.ts'
import { SEM_SERVIDOR } from './texto.ts'
import type { Historico, SessaoChat } from './tipos.ts'

const CONVERSA_SUMIU = 'Esta conversa não existe mais no servidor.'

function temConteudo(sessao: SessaoChat) {
  return sessao.historico.estado === 'pronto' || sessao.historico.estado === 'dispensado'
}

function motivoDaFalha(historico: Historico): string | null {
  if (historico.estado === 'pronto' || historico.estado === 'carregando' || historico.estado === 'dispensado') {
    return null
  }
  if (historico.estado === 'nao-encontrada') return CONVERSA_SUMIU
  return textoDaFalha(historico)
}

async function consultarHistorico(id: string): Promise<Historico> {
  try {
    const resposta = await api.GET('/conversations/{id}', { params: { path: { id } } })
    const sumiu = resposta.response.status === 404 && codigoDaFalha(resposta) !== null
    return sumiu ? { estado: 'nao-encontrada' } : classificar(resposta)
  } catch {
    return { estado: 'erro', mensagem: SEM_SERVIDOR }
  }
}

async function buscarHistorico(id: string): Promise<string | null> {
  const chave = chaveDaConversa(id)
  const ficha = (buscas.get(chave) ?? 0) + 1
  buscas.set(chave, ficha)
  const turnosDeAntes = armazemDoChat.ler().sessoes.get(chave)?.turnos ?? []
  const cobertos = new Set(
    turnosDeAntes
      .filter((turno) => turno.estado !== 'enviando' && turno.estado !== 'transmitindo')
      .map((turno) => turno.chave),
  )

  const historico = await consultarHistorico(id)
  if (buscas.get(chave) !== ficha) return null

  mudarSessao(chave, (sessao) => {
    if (historico.estado === 'pronto') {
      return { ...sessao, historico, turnos: sessao.turnos.filter((turno) => !cobertos.has(turno.chave)) }
    }
    return temConteudo(sessao) && historico.estado !== 'nao-encontrada' ? sessao : { ...sessao, historico }
  })
  return motivoDaFalha(historico)
}

export function abrirConversa(id: string) {
  const chave = chaveDaConversa(id)
  const sessao = armazemDoChat.ler().sessoes.get(chave)
  if (sessao && (sessao.historico.estado === 'carregando' || turnoAtivo(sessao))) return
  if (!sessao) gravarSessao(chave, { ...SESSAO_ABRINDO, conversaId: id })
  void buscarHistorico(id)
}

export function recarregarHistorico(id: string): Promise<string | null> {
  mudarSessao(chaveDaConversa(id), (sessao) =>
    temConteudo(sessao) ? sessao : { ...sessao, historico: { estado: 'carregando' } },
  )
  return buscarHistorico(id)
}
