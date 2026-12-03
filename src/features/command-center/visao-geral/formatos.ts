export const SEM_VALOR = '—'

const INTEIRO = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })

const PERCENTUAL = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })

const PERCENTUAL_DO_EIXO = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 3 })

const DOLAR = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const DOLAR_FINO = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

const SEGUNDOS = new Intl.NumberFormat('pt-BR', { style: 'unit', unit: 'second', maximumFractionDigits: 1 })

const SEGUNDOS_DO_EIXO = new Intl.NumberFormat('pt-BR', { style: 'unit', unit: 'second', maximumFractionDigits: 3 })

const MILISSEGUNDOS = new Intl.NumberFormat('pt-BR', { style: 'unit', unit: 'millisecond', maximumFractionDigits: 0 })

export function inteiro(valor: number): string {
  return INTEIRO.format(valor)
}

export function percentual(fracao: number): string {
  return PERCENTUAL.format(fracao)
}

export function percentualDoEixo(fracao: number): string {
  return PERCENTUAL_DO_EIXO.format(fracao)
}

export function dolar(valor: number): string {
  return Math.abs(valor) >= 100 ? DOLAR.format(valor) : DOLAR_FINO.format(valor)
}

export function segundos(valor: number): string {
  return SEGUNDOS.format(valor)
}

export function segundosDoEixo(valor: number): string {
  return SEGUNDOS_DO_EIXO.format(valor)
}

export function milissegundos(valor: number): string {
  return MILISSEGUNDOS.format(valor)
}

export function ouSemValor(valor: number | null | undefined, formatar: (valor: number) => string): string {
  return valor === null || valor === undefined ? SEM_VALOR : formatar(valor)
}
