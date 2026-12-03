import { api } from '../../../../api/index.ts'
import { codigoDaFalha, falhaDe, textoDaFalha } from '../../../../componentes/index.ts'

export type PlanilhaLigada = { id: string; nome: string }

export type Salvamento = { planilhas: PlanilhaLigada[]; autor: string; em: string }

export type FalhaAoSalvar = { codigo: string | null; texto: string; semSessao: boolean; enviadas: number }

export type ResultadoDoEnvio = { ok: true; planilhas: PlanilhaLigada[] } | { ok: false; falha: FalhaAoSalvar }

export const SEM_CONFIRMACAO = 'sem_confirmacao'

const STATUS_SEM_CONFIRMACAO = new Set([502, 503, 504])

const TEXTO_SEM_RESPOSTA =
  'Não chegou uma resposta legível do servidor. Não dá para saber se a lista foi salva: tente de novo para confirmar.'

const TEXTO_FORA_DO_FORMATO =
  'O servidor respondeu fora do formato esperado. Não dá para saber se a lista foi salva: tente de novo para confirmar.'

let ultimo: Salvamento | null = null

export function ultimoSalvamento(): Salvamento | null {
  return ultimo
}

export function guardarSalvamento(salvamento: Salvamento | null) {
  ultimo = salvamento
}

function semConfirmacao(texto: string, enviadas: number): ResultadoDoEnvio {
  return { ok: false, falha: { codigo: SEM_CONFIRMACAO, texto, semSessao: false, enviadas } }
}

async function pedir(ids: string[]) {
  try {
    return await api.PUT('/integracoes/planilhas', { body: { planilhas: ids } })
  } catch {
    return null
  }
}

export async function enviarPlanilhas(ids: string[]): Promise<ResultadoDoEnvio> {
  const enviadas = ids.length
  const resposta = await pedir(ids)
  if (resposta === null) return semConfirmacao(TEXTO_SEM_RESPOSTA, enviadas)

  const falha = falhaDe(resposta)
  if (falha) {
    const codigo = codigoDaFalha(resposta)
    const status = resposta.response.status
    if (codigo === null && STATUS_SEM_CONFIRMACAO.has(status)) {
      return semConfirmacao(
        `O servidor não confirmou o salvamento (código ${status}). A lista pode ter sido salva: tente de novo para confirmar.`,
        enviadas,
      )
    }
    return {
      ok: false,
      falha: { codigo, texto: textoDaFalha(falha), semSessao: falha.estado === 'sem-sessao', enviadas },
    }
  }

  const lista: unknown = resposta.data?.planilhas
  if (typeof lista !== 'object' || lista === null || Array.isArray(lista)) {
    return semConfirmacao(TEXTO_FORA_DO_FORMATO, enviadas)
  }
  const planilhas = Object.entries(lista).map(([id, nome]) => ({ id, nome: String(nome) }))
  return { ok: true, planilhas }
}
