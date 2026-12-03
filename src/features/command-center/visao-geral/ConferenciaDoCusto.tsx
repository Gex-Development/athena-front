import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Table, pixel, proportional, type TableColumn } from '@astryxdesign/core/Table'
import { Heading, Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { dolar, inteiro } from './formatos.ts'
import type { Indicadores } from './metricas.ts'
import { diaCompleto } from './periodo.ts'

type Conferencias = NonNullable<Indicadores['conferenciaDoCusto']>

type Conferencia = Conferencias[number]

type Props = { conferencias: Conferencias | null }

function Resultado({ bate }: { bate: boolean }) {
  const rotulo = bate ? 'Bate' : 'Não Bate'
  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant={bate ? 'success' : 'error'} label={rotulo} />
      <Text>{rotulo}</Text>
    </HStack>
  )
}

const COLUNAS: TableColumn<Conferencia>[] = [
  { key: 'dia', header: 'Dia', width: pixel(128), renderCell: (linha) => diaCompleto(linha.dia) },
  {
    key: 'registradoUsd',
    header: 'Registrado',
    width: proportional(1),
    align: 'end',
    renderCell: (linha) => dolar(linha.registradoUsd),
  },
  {
    key: 'openrouterUsd',
    header: 'OpenRouter',
    width: proportional(1),
    align: 'end',
    renderCell: (linha) => dolar(linha.openrouterUsd),
  },
  {
    key: 'chamadasSemCusto',
    header: 'Chamadas sem Custo',
    width: proportional(1),
    align: 'end',
    renderCell: (linha) => inteiro(linha.chamadasSemCusto),
  },
  { key: 'bate', header: 'Resultado', width: pixel(144), renderCell: (linha) => <Resultado bate={linha.bate} /> },
  {
    key: 'conferidoEm',
    header: 'Conferido em',
    width: proportional(1),
    renderCell: (linha) => <Timestamp value={linha.conferidoEm} format="date_time" />,
  },
]

export function ConferenciaDoCusto({ conferencias }: Props) {
  return (
    <VStack gap={4}>
      <VStack gap={0.5}>
        <Heading level={3} accessibilityLevel={2}>
          Conferência do Custo
        </Heading>
        <Text color="secondary">
          Custo registrado pela Athena diante do custo informado pelo OpenRouter, dia a dia e sem filtro de canal. Bate
          quando a diferença é de até 5% ou US$ 0,05.
        </Text>
      </VStack>
      {conferencias === null ? (
        <EmptyState
          isCompact
          icon={<Icon icon={ExclamationTriangleIcon} size="lg" color="secondary" />}
          title="Conferência Ilegível"
          description="O servidor não conseguiu ler a conferência do custo com o OpenRouter."
        />
      ) : (
        <Table
          data={conferencias.toSorted((a, b) => b.dia.localeCompare(a.dia))}
          columns={COLUNAS}
          idKey="dia"
          density="compact"
          dividers="rows"
          hasHover
          emptyState={
            <EmptyState
              isCompact
              title="Nenhum Dia Conferido"
              description="Nenhum dia deste período foi conferido com o OpenRouter até agora."
            />
          }
        />
      )}
    </VStack>
  )
}
