import type { Esquemas } from '../../../api/index.ts'

export type Modo = Esquemas['Modo']
export type ModoMotivo = Esquemas['ModoMotivo']
export type Parada = Esquemas['Parada']
export type Corte = Esquemas['Corte']
export type Evento = Esquemas['Evento']

export const SEM_VALOR = '—'

export const MODOS: readonly Modo[] = ['copiloto', 'automatico']

export const ROTULO_DO_MODO: Record<Modo, string> = {
  copiloto: 'Copiloto',
  automatico: 'Automático',
}

export const DESCRICAO_DO_MODO: Record<Modo, string> = {
  copiloto: 'O agente sugere a resposta em nota privada e quem envia é o humano.',
  automatico: 'O agente envia a resposta ao cliente sem passar por um humano.',
}

export function rotuloDoModo(modo: string): string {
  return ehModo(modo) ? ROTULO_DO_MODO[modo] : modo
}

export function ehModo(valor: unknown): valor is Modo {
  return valor === 'copiloto' || valor === 'automatico'
}

const FORMATO_DATA_HORA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const FORMATO_DIA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' })

function lerData(valor: string | null | undefined): Date | null {
  if (!valor) return null
  const data = new Date(valor)
  return Number.isNaN(data.getTime()) ? null : data
}

export function formatarDataHora(valor: string | null | undefined): string | null {
  const data = lerData(valor)
  return data ? FORMATO_DATA_HORA.format(data) : null
}

export function formatarDia(valor: string | null | undefined): string | null {
  const data = lerData(valor)
  return data ? FORMATO_DIA.format(data) : null
}

export function formatarFracao(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'percent', maximumFractionDigits: 1 })
}

export function formatarCorte(valor: number): string {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
}

export function textoDoDado(valor: unknown): string {
  if (valor === null || valor === undefined || valor === '') return SEM_VALOR
  if (ehModo(valor)) return ROTULO_DO_MODO[valor]
  if (typeof valor === 'string') return valor
  if (typeof valor === 'number') return valor.toLocaleString('pt-BR', { maximumFractionDigits: 20 })
  if (typeof valor === 'boolean') return valor ? 'Sim' : 'Não'
  return JSON.stringify(valor)
}
