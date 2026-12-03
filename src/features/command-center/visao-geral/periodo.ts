import type { ISODateString } from '@astryxdesign/core/Calendar'
import type { DateRange, DateRangePreset } from '@astryxdesign/core/DateRangeInput'

export const MAXIMO_DE_DIAS = 92

const MS_POR_DIA = 86_400_000

const FORMATO_DIA_CURTO = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' })

const FORMATO_DIA_COMPLETO = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})

const FORMATO_DIA_LONGO = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function ehDiaIso(texto: string): texto is ISODateString {
  return /^\d{4}-\d{2}-\d{2}$/.test(texto)
}

function diaIso(instante: number): ISODateString {
  const texto = new Date(instante).toISOString().slice(0, 10)
  if (!ehDiaIso(texto)) throw new RangeError('Data fora do intervalo aceito.')
  return texto
}

function instanteDoDia(dia: string): number {
  return Date.parse(`${dia}T00:00:00Z`)
}

function formatar(dia: string, formato: Intl.DateTimeFormat): string {
  const instante = instanteDoDia(dia)
  return Number.isNaN(instante) ? dia : formato.format(instante)
}

function ultimosDias(quantidade: number): DateRange {
  const agora = Date.now()
  return { start: diaIso(agora - (quantidade - 1) * MS_POR_DIA), end: diaIso(agora) }
}

export function periodoInicial(): DateRange {
  return ultimosDias(7)
}

export const ATALHOS_PERIODO: DateRangePreset[] = [7, 14, 30, 90].map((quantidade) => ({
  label: `Últimos ${quantidade} Dias`,
  getRange: () => ultimosDias(quantidade),
}))

function ateHoje(data: Date): boolean {
  return Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()) <= Date.now()
}

export const LIMITES_PERIODO: ReadonlyArray<(data: Date) => boolean> = [ateHoje]

export function diasDoPeriodo(de: string, ate: string): string[] {
  const inicio = instanteDoDia(de)
  const fim = instanteDoDia(ate)
  if (Number.isNaN(inicio) || Number.isNaN(fim) || fim < inicio) return []
  const total = Math.min(Math.round((fim - inicio) / MS_POR_DIA) + 1, MAXIMO_DE_DIAS)
  return Array.from({ length: total }, (_, indice) => new Date(inicio + indice * MS_POR_DIA).toISOString().slice(0, 10))
}

export function diaCurto(dia: string): string {
  return formatar(dia, FORMATO_DIA_CURTO)
}

export function diaCompleto(dia: string): string {
  return formatar(dia, FORMATO_DIA_COMPLETO)
}

export function diaLongo(dia: string): string {
  return formatar(dia, FORMATO_DIA_LONGO)
}
