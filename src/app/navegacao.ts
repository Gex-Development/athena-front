import type { IconType } from '@astryxdesign/core/Icon'
import {
  AdjustmentsHorizontalIcon,
  BellAlertIcon,
  BookOpenIcon,
  ChartBarSquareIcon,
  ChatBubbleLeftRightIcon,
  CheckBadgeIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  PresentationChartLineIcon,
  PuzzlePieceIcon,
  QueueListIcon,
  RectangleGroupIcon,
  TableCellsIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'

export type ItemNavegacao = { rotulo: string; para: string; icone: IconType }

export type AreaNavegacao = { rotulo: string; base: string; icone: IconType; itens: ItemNavegacao[] }

export const ROTA_CHAT = '/chat'

export const ITEM_CHAT: ItemNavegacao = { rotulo: 'Chat', para: ROTA_CHAT, icone: ChatBubbleLeftRightIcon }

export const AREAS_ADMIN: AreaNavegacao[] = [
  {
    rotulo: 'Command Center',
    base: '/command-center',
    icone: PresentationChartLineIcon,
    itens: [
      { rotulo: 'Visão Geral', para: '/command-center/visao-geral', icone: ChartBarSquareIcon },
      { rotulo: 'Fila ao Vivo', para: '/command-center/fila', icone: QueueListIcon },
      { rotulo: 'Qualidade', para: '/command-center/qualidade', icone: CheckBadgeIcon },
      { rotulo: 'Controle', para: '/command-center/controle', icone: AdjustmentsHorizontalIcon },
    ],
  },
  {
    rotulo: 'Conhecimento',
    base: '/conhecimento',
    icone: BookOpenIcon,
    itens: [
      { rotulo: 'Memória da Equipe', para: '/conhecimento/memoria', icone: BookOpenIcon },
      { rotulo: 'Planilhas', para: '/conhecimento/planilhas', icone: TableCellsIcon },
      { rotulo: 'Taxonomia', para: '/conhecimento/taxonomia', icone: RectangleGroupIcon },
    ],
  },
  {
    rotulo: 'Configurações',
    base: '/configuracoes',
    icone: Cog6ToothIcon,
    itens: [
      { rotulo: 'Analistas', para: '/configuracoes/analistas', icone: UsersIcon },
      { rotulo: 'Modelos', para: '/configuracoes/modelos', icone: CpuChipIcon },
      { rotulo: 'Avisos', para: '/configuracoes/avisos', icone: BellAlertIcon },
      { rotulo: 'Integrações', para: '/configuracoes/integracoes', icone: PuzzlePieceIcon },
    ],
  },
]

export const ROTA_INICIAL = { admin: '/command-center/visao-geral', analista: ROTA_CHAT } as const

export { ROTA_CONTA } from '../features/configuracoes/rotas.ts'
export const ROTA_MEMORIA_PESSOAL = '/memoria'
