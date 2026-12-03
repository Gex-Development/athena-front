import { EmptyState } from '@astryxdesign/core/EmptyState'
import { VStack } from '@astryxdesign/core/Layout'
import { Link } from '@astryxdesign/core/Link'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { Table, pixel, proportional, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { useMemo } from 'react'
import { linkDaConversaNoChatwoot } from '../../../componentes/index.ts'
import type { FiltroCanal } from './canais.ts'
import { dolar } from './formatos.ts'
import type { Indicadores } from './metricas.ts'

type Conversa = Indicadores['conversasMaisCaras'][number]

type Props = { conversas: Conversa[]; canal: FiltroCanal }

function CelulaConversa({ conversaId }: { conversaId: number }) {
  const link = linkDaConversaNoChatwoot(conversaId)
  const nome = `#${conversaId}`
  if (!link) return <Text hasTabularNumbers>{nome}</Text>
  return (
    <Link href={link} isExternalLink tooltip="Abrir a conversa no Chatwoot">
      {nome}
    </Link>
  )
}

function colunas(maiorCusto: number): TableColumn<Conversa>[] {
  return [
    {
      key: 'conversaId',
      header: 'Conversa',
      width: pixel(144),
      renderCell: (linha) => <CelulaConversa conversaId={linha.conversaId} />,
    },
    {
      key: 'custoIaUsd',
      header: 'Custo de IA',
      width: proportional(1),
      renderCell: (linha) => (
        <VStack gap={1}>
          <ProgressBar
            value={linha.custoIaUsd}
            max={maiorCusto > 0 ? maiorCusto : 1}
            label={`Custo da conversa ${linha.conversaId} diante da mais cara`}
            isLabelHidden
          />
          <Text hasTabularNumbers>{dolar(linha.custoIaUsd)}</Text>
        </VStack>
      ),
    },
  ]
}

export function TabelaConversasCaras({ conversas, canal }: Props) {
  const maiorCusto = conversas.reduce((maior, conversa) => Math.max(maior, conversa.custoIaUsd), 0)
  const colunasDaTabela = useMemo(() => colunas(maiorCusto), [maiorCusto])

  return (
    <Table
      data={conversas}
      columns={colunasDaTabela}
      idKey="conversaId"
      density="compact"
      dividers="rows"
      hasHover
      emptyState={
        <EmptyState
          isCompact
          title="Nenhuma Conversa com Custo"
          description={
            canal === 'todos'
              ? 'Nenhuma conversa teve custo de IA informado neste período.'
              : 'Nenhuma conversa deste canal teve custo de IA informado neste período.'
          }
        />
      }
    />
  )
}
