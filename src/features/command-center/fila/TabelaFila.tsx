import { Badge, type BadgeVariant } from '@astryxdesign/core/Badge'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack } from '@astryxdesign/core/Layout'
import { Link } from '@astryxdesign/core/Link'
import { Table, pixel, proportional, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { Token } from '@astryxdesign/core/Token'
import { Tooltip } from '@astryxdesign/core/Tooltip'
import { BoltIcon } from '@heroicons/react/24/outline'
import { linkDaConversaNoChatwoot } from '../../../componentes/index.ts'
import { rotuloDaCelula, rotuloDoCanal, type Prioridade } from './rotulos.ts'
import type { ItemFila } from './useFila.ts'

type Props = {
  itens: ItemFila[]
}

const SEM_VALOR = '—'

const PORCENTAGEM = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })

const VARIANTE_DA_PRIORIDADE: Record<Prioridade, BadgeVariant> = {
  P0: 'error',
  P1: 'warning',
  P2: 'info',
  P3: 'neutral',
}

function Ausente() {
  return <Text color="secondary">{SEM_VALOR}</Text>
}

function CelulaConversa({ item }: { item: ItemFila }) {
  const link = linkDaConversaNoChatwoot(item.conversaId)
  const numero = String(item.conversaId)

  return (
    <HStack gap={2} vAlign="center">
      {link ? (
        <Link href={link} isExternalLink label={`Abrir a conversa ${numero} no Chatwoot`}>
          {numero}
        </Link>
      ) : (
        <Tooltip content="O endereço do Chatwoot não está configurado neste ambiente.">
          <Text hasTabularNumbers>{numero}</Text>
        </Tooltip>
      )}
      {item.emRajada ? (
        <Token
          label="Em Rajada"
          color="orange"
          size="sm"
          icon={<Icon icon={BoltIcon} size="xsm" />}
          description="Contato enviando várias mensagens em sequência."
        />
      ) : null}
    </HStack>
  )
}

const COLUNAS: TableColumn<ItemFila>[] = [
  {
    key: 'prioridade',
    header: 'Prioridade',
    width: pixel(120),
    renderCell: (item) => <Badge label={item.prioridade} variant={VARIANTE_DA_PRIORIDADE[item.prioridade]} />,
  },
  {
    key: 'conversa',
    header: 'Conversa',
    width: proportional(2, { minWidth: 200 }),
    renderCell: (item) => <CelulaConversa item={item} />,
  },
  {
    key: 'motivo',
    header: 'Motivo',
    width: proportional(3, { minWidth: 180 }),
    renderCell: (item) =>
      item.motivo ? <Text maxLines={1}>{item.motivo}</Text> : <Text color="secondary">Sem Motivo</Text>,
  },
  {
    key: 'celula',
    header: 'Célula',
    width: pixel(130),
    renderCell: (item) => (item.celula ? <Text>{rotuloDaCelula(item.celula)}</Text> : <Ausente />),
  },
  {
    key: 'canal',
    header: 'Canal',
    width: pixel(180),
    renderCell: (item) => (item.canal ? <Text maxLines={1}>{rotuloDoCanal(item.canal)}</Text> : <Ausente />),
  },
  {
    key: 'risco',
    header: 'Risco',
    width: pixel(100),
    align: 'end',
    renderCell: (item) =>
      typeof item.risco === 'number' ? <Text hasTabularNumbers>{PORCENTAGEM.format(item.risco)}</Text> : <Ausente />,
  },
  {
    key: 'espera',
    header: 'Espera',
    width: pixel(180),
    renderCell: (item) =>
      Number.isNaN(Date.parse(item.esperandoDesde)) ? (
        <Ausente />
      ) : (
        <Timestamp value={item.esperandoDesde} format="relative" isLive type="body" color="primary" />
      ),
  },
]

export function TabelaFila({ itens }: Props) {
  return (
    <Table<ItemFila>
      aria-label="Conversas abertas"
      data={itens}
      columns={COLUNAS}
      idKey="conversaId"
      density="balanced"
      dividers="rows"
      textOverflow="truncate"
      hasHover
    />
  )
}
