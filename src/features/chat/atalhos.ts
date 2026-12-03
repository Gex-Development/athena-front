import type { IconType } from '@astryxdesign/core/Icon'
import { BookOpenIcon, LinkIcon, ShieldCheckIcon, ShoppingBagIcon } from '@heroicons/react/24/outline'

export type Atalho = {
  titulo: string
  descricao: string
  texto: string
  icone: IconType
}

export const ATALHOS: Atalho[] = [
  {
    titulo: 'Pedidos',
    descricao: 'Status, rastreio e dados de um pedido.',
    texto: 'Consultar pedido nº ',
    icone: ShoppingBagIcon,
  },
  {
    titulo: 'Garantia',
    descricao: 'Elegibilidade para garantia ou reembolso.',
    texto: 'O cliente pediu garantia/reembolso. Verifique a elegibilidade: ',
    icone: ShieldCheckIcon,
  },
  {
    titulo: 'Conhecimento',
    descricao: 'Produtos, políticas e procedimentos.',
    texto: 'Na base de conhecimento, o que temos sobre ',
    icone: BookOpenIcon,
  },
  {
    titulo: 'Checkout',
    descricao: 'Links de venda e de upsell.',
    texto: 'Encontre o link de checkout/upsell do produto ',
    icone: LinkIcon,
  },
]
