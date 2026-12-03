import { HStack } from '@astryxdesign/core/Layout'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Table, pixel, proportional, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import type { Esquemas } from '../../../api/index.ts'
import { SEM_VALOR, formatarCorte, formatarDia } from './formatos.ts'

type Corte = Esquemas['Corte']

type Props = {
  cortes: Corte[]
}

function Situacao({ certificada }: { certificada: boolean }) {
  const rotulo = certificada ? 'Certificada' : 'Sem Certificação'

  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant={certificada ? 'success' : 'neutral'} label={rotulo} />
      <Text color={certificada ? 'primary' : 'secondary'}>{rotulo}</Text>
    </HStack>
  )
}

const COLUNAS: TableColumn<Corte>[] = [
  {
    key: 'pergunta',
    header: 'Pergunta',
    width: proportional(2, { minWidth: 160 }),
    renderCell: (corte) => (
      <Text weight="medium" maxLines={1}>
        {corte.pergunta}
      </Text>
    ),
  },
  {
    key: 'situacao',
    header: 'Situação',
    width: pixel(200),
    renderCell: (corte) => <Situacao certificada={Boolean(corte.certificadaEm)} />,
  },
  {
    key: 'certificadaEm',
    header: 'Certificada em',
    width: pixel(170),
    renderCell: (corte) =>
      corte.certificadaEm ? (
        <Text hasTabularNumbers>{formatarDia(corte.certificadaEm)}</Text>
      ) : (
        <Text color="secondary">{SEM_VALOR}</Text>
      ),
  },
  {
    key: 'alto',
    header: 'Corte Alto',
    width: pixel(130),
    align: 'end',
    renderCell: (corte) => <Text hasTabularNumbers>{formatarCorte(corte.alto)}</Text>,
  },
  {
    key: 'baixo',
    header: 'Corte Baixo',
    width: pixel(130),
    align: 'end',
    renderCell: (corte) => <Text hasTabularNumbers>{formatarCorte(corte.baixo)}</Text>,
  },
]

export function TabelaCortes({ cortes }: Props) {
  return (
    <Table<Corte>
      aria-label="Certificação por pergunta"
      data={cortes}
      columns={COLUNAS}
      idKey="pergunta"
      density="balanced"
      dividers="rows"
      textOverflow="truncate"
      hasHover
    />
  )
}
