const PORCENTAGEM = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })

const CORTE = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })

const DIA = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })

export const SEM_VALOR = '—'

export function formatarPorcentagem(fracao: number) {
  return PORCENTAGEM.format(fracao)
}

export function formatarCorte(valor: number) {
  return CORTE.format(valor)
}

export function formatarDia(dia: string) {
  const data = new Date(dia)
  return Number.isNaN(data.getTime()) ? dia : DIA.format(data)
}
