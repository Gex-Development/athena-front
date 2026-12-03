import type { Etapa, SituacaoEtapa } from './tipos.ts'

export type CamposDoEvento = Record<string, unknown>

const CONCLUIDA = new Set(['done', 'complete', 'completed', 'success', 'ok', 'finished'])
const FALHOU = new Set(['error', 'failed', 'failure'])
const PENDENTE = new Set(['pending', 'queued', 'waiting'])

function ehObjeto(valor: unknown): valor is CamposDoEvento {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

export function objetoDoEvento(bruto: string): CamposDoEvento | null {
  try {
    const valor: unknown = JSON.parse(bruto)
    return ehObjeto(valor) ? valor : null
  } catch {
    return null
  }
}

export function textoDoCampo(valor: unknown): string | null {
  if (typeof valor === 'number') return String(valor)
  return typeof valor === 'string' && valor !== '' ? valor : null
}

function situacaoDaEtapa(status: unknown): SituacaoEtapa {
  const texto = typeof status === 'string' ? status.toLowerCase() : ''
  if (CONCLUIDA.has(texto)) return 'concluida'
  if (FALHOU.has(texto)) return 'falhou'
  if (PENDENTE.has(texto)) return 'pendente'
  return 'andando'
}

export function etapaDoEvento(dados: CamposDoEvento): Etapa | null {
  const id = textoDoCampo(dados.id)
  const rotulo = textoDoCampo(dados.label) ?? textoDoCampo(dados.kind)
  if (id === null || rotulo === null) return null
  return { id, rotulo, situacao: situacaoDaEtapa(dados.status), tipo: textoDoCampo(dados.kind) }
}

export function etapasDoFim(valor: unknown): Etapa[] {
  if (!Array.isArray(valor)) return []
  return valor.flatMap((item: unknown) => {
    const etapa = ehObjeto(item) ? etapaDoEvento(item) : null
    return etapa ? [etapa] : []
  })
}
