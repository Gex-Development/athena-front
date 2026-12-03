import { Icon } from '@astryxdesign/core/Icon'
import { HStack } from '@astryxdesign/core/Layout'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import {
  Table,
  pixel,
  proportional,
  useTableSortable,
  useTableSortableState,
  type TableColumn,
  type TableSortComparator,
} from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { LockClosedIcon } from '@heroicons/react/24/outline'
import type { Esquemas } from '../../../api/index.ts'
import { formatarPorcentagem } from './formatos.ts'
import { rotuloDoModo } from './rotulos.ts'

type Motivo = Esquemas['ModoMotivo']

type Props = {
  motivos: Motivo[]
}

const SEM_MEDIDA = -1

function semEdicaoDe(motivo: Motivo) {
  return typeof motivo.pctSemEdicao14d === 'number' ? motivo.pctSemEdicao14d : null
}

const COMPARADORES: Partial<Record<string, TableSortComparator<Motivo>>> = {
  motivo: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  modo: (a, b) => rotuloDoModo(a.modo).localeCompare(rotuloDoModo(b.modo), 'pt-BR'),
  semEdicao: (a, b) => (semEdicaoDe(a) ?? SEM_MEDIDA) - (semEdicaoDe(b) ?? SEM_MEDIDA),
}

function CelulaModo({ motivo }: { motivo: Motivo }) {
  const rotulo = rotuloDoModo(motivo.modo)

  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant={motivo.modo === 'automatico' ? 'accent' : 'neutral'} label={rotulo} />
      <Text>{rotulo}</Text>
      {motivo.bloqueadoPorRegra ? (
        <Token
          label="Travado por Regra"
          color="gray"
          size="sm"
          icon={<Icon icon={LockClosedIcon} size="xsm" />}
          description="Este motivo nunca vai para o envio automático."
        />
      ) : null}
    </HStack>
  )
}

function CelulaSemEdicao({ motivo }: { motivo: Motivo }) {
  const fracao = semEdicaoDe(motivo)
  if (fracao === null) return <Text color="secondary">Sem Medida</Text>
  return <Text hasTabularNumbers>{formatarPorcentagem(fracao)}</Text>
}

const COLUNAS: TableColumn<Motivo>[] = [
  {
    key: 'motivo',
    header: 'Motivo',
    width: proportional(3, { minWidth: 240 }),
    sortable: true,
    renderCell: (motivo) => (
      <HStack gap={2} vAlign="center">
        <Text weight="medium" maxLines={1}>
          {motivo.nome}
        </Text>
        <Text color="secondary" maxLines={1}>
          {motivo.codigo}
        </Text>
      </HStack>
    ),
  },
  {
    key: 'modo',
    header: 'Modo',
    width: pixel(300),
    sortable: true,
    renderCell: (motivo) => <CelulaModo motivo={motivo} />,
  },
  {
    key: 'semEdicao',
    header: '% sem Edição (14 Dias)',
    width: pixel(220),
    align: 'end',
    sortable: true,
    renderCell: (motivo) => <CelulaSemEdicao motivo={motivo} />,
  },
]

export function TabelaFeedback({ motivos }: Props) {
  const { sortedData, sortConfig } = useTableSortableState<Motivo>({ data: motivos, comparators: COMPARADORES })
  const ordenacao = useTableSortable<Motivo>(sortConfig)

  return (
    <Table<Motivo>
      aria-label="Feedback por motivo"
      data={sortedData}
      columns={COLUNAS}
      idKey="codigo"
      density="balanced"
      dividers="rows"
      textOverflow="truncate"
      hasHover
      plugins={{ ordenacao }}
    />
  )
}
