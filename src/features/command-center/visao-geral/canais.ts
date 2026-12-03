import type { Esquemas } from '../../../api/index.ts'

export type Canal = Esquemas['Canal']

export type FiltroCanal = Canal | 'todos'

export const OPCOES_CANAL: { value: FiltroCanal; label: string }[] = [
  { value: 'todos', label: 'Todos os Canais' },
  { value: 'email', label: 'E-mail' },
  { value: 'sms', label: 'SMS' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'helpdesk_buygoods', label: 'Helpdesk BuyGoods' },
]

export function filtroCanalDe(valor: string): FiltroCanal | null {
  return OPCOES_CANAL.find((opcao) => opcao.value === valor)?.value ?? null
}
