import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Table, pixel, proportional, type TableColumn } from '@astryxdesign/core/Table'
import type { FiltroCanal } from './canais.ts'
import { inteiro, milissegundos, ouSemValor } from './formatos.ts'
import type { Indicadores } from './metricas.ts'
import { rotuloDoPasso } from './passos.ts'

type Passo = Indicadores['porPasso'][number]

type Props = { passos: Passo[]; canal: FiltroCanal }

const COLUNAS: TableColumn<Passo>[] = [
  { key: 'passo', header: 'Passo', width: proportional(1), renderCell: (linha) => rotuloDoPasso(linha.passo) },
  {
    key: 'execucoes',
    header: 'Execuções',
    width: pixel(104),
    align: 'end',
    renderCell: (linha) => inteiro(linha.execucoes),
  },
  { key: 'falhas', header: 'Falhas', width: pixel(88), align: 'end', renderCell: (linha) => inteiro(linha.falhas) },
  {
    key: 'p50Ms',
    header: 'P50',
    width: pixel(104),
    align: 'end',
    renderCell: (linha) => ouSemValor(linha.p50Ms, milissegundos),
  },
  {
    key: 'p95Ms',
    header: 'P95',
    width: pixel(104),
    align: 'end',
    renderCell: (linha) => ouSemValor(linha.p95Ms, milissegundos),
  },
]

export function TabelaPassos({ passos, canal }: Props) {
  return (
    <Table
      data={passos}
      columns={COLUNAS}
      idKey="passo"
      density="compact"
      dividers="rows"
      hasHover
      emptyState={
        <EmptyState
          isCompact
          title="Nenhum Passo Medido"
          description={
            canal === 'todos'
              ? 'O agente não executou passos neste período.'
              : 'O agente não executou passos neste período para este canal.'
          }
        />
      }
    />
  )
}
