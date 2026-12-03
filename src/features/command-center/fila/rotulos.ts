import type { Esquemas } from '../../../api/index.ts'

export type Prioridade = Esquemas['Prioridade']
export type Celula = Esquemas['Celula']
export type Canal = Esquemas['Canal']

export const PRIORIDADES: readonly Prioridade[] = ['P0', 'P1', 'P2', 'P3']

export const CELULAS: readonly Celula[] = ['sac', 'retencao', 'bko', '48h']

export const ROTULO_CELULA: Record<Celula, string> = {
  sac: 'SAC',
  retencao: 'Retenção',
  bko: 'BKO',
  '48h': '48h',
}

export const ROTULO_CANAL: Record<Canal, string> = {
  email: 'E-mail',
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  helpdesk_buygoods: 'Helpdesk BuyGoods',
}

function rotuloEm(rotulos: Readonly<Record<string, string>>, valor: string): string {
  return (Object.hasOwn(rotulos, valor) ? rotulos[valor] : undefined) ?? valor
}

export function rotuloDaCelula(celula: string): string {
  return rotuloEm(ROTULO_CELULA, celula)
}

export function rotuloDoCanal(canal: string): string {
  return rotuloEm(ROTULO_CANAL, canal)
}

export function paraPrioridade(valor: string | null): Prioridade | null {
  return PRIORIDADES.find((prioridade) => prioridade === valor) ?? null
}

export function paraCelula(valor: string | null): Celula | null {
  return CELULAS.find((celula) => celula === valor) ?? null
}
