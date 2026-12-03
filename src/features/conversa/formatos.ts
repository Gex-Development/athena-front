const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD' })
const PORCENTO = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })
const DATA_E_HORA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const DIA_SEM_FUSO = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' })
const SO_O_DIA = /^\d{4}-\d{2}-\d{2}$/

export function dinheiro(valorUsd: number): string {
  return MOEDA.format(valorUsd)
}

export function porcento(fracao: number): string {
  return PORCENTO.format(fracao)
}

export function dataHora(iso: string): string {
  const instante = new Date(iso)
  return Number.isNaN(instante.getTime()) ? iso : DATA_E_HORA.format(instante)
}

export function dia(iso: string): string {
  if (!SO_O_DIA.test(iso)) return dataHora(iso)
  const instante = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(instante.getTime()) ? iso : DIA_SEM_FUSO.format(instante)
}
