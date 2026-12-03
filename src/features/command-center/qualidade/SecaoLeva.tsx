import { Table, pixel, proportional, type TableColumn } from '@astryxdesign/core/Table'
import { SecaoQualidade } from './SecaoQualidade.tsx'
import { SemRota } from './SemRota.tsx'

type Linha = Record<string, unknown>

const SEM_LINHAS: Linha[] = []

const COLUNAS: TableColumn<Linha>[] = [
  { key: 'conversa', header: 'Conversa', width: pixel(160) },
  { key: 'motivo', header: 'Motivo', width: proportional(2, { minWidth: 180 }) },
  { key: 'resposta', header: 'Resposta da IA', width: proportional(4, { minWidth: 240 }) },
  { key: 'conferencia', header: 'Conferência', width: pixel(200) },
]

export function SecaoLeva() {
  return (
    <SecaoQualidade
      titulo="Leva Semanal"
      descricao="Respostas da semana separadas para conferência. A marcação de certo ou errado vira gabarito."
      temDivisor={false}
    >
      <Table<Linha>
        aria-label="Leva semanal para conferência"
        data={SEM_LINHAS}
        columns={COLUNAS}
        density="balanced"
        dividers="rows"
        emptyState={
          <SemRota descricao="O servidor ainda não entrega a leva semanal nem grava a conferência. Quando a rota existir, cada item recebe aqui a marcação de certo ou errado." />
        }
      />
    </SecaoQualidade>
  )
}
