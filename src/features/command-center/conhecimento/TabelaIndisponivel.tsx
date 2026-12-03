import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Table, type TableColumn } from '@astryxdesign/core/Table'
import { ClockIcon } from '@heroicons/react/24/outline'

type Linha = Record<string, unknown>

type Props = {
  rotulo: string
  colunas: TableColumn<Linha>[]
  descricao: string
}

const SEM_LINHAS: Linha[] = []

export function TabelaIndisponivel({ rotulo, colunas, descricao }: Props) {
  return (
    <Table<Linha>
      aria-label={rotulo}
      data={SEM_LINHAS}
      columns={colunas}
      density="balanced"
      dividers="rows"
      emptyState={
        <EmptyState
          headingLevel={2}
          icon={<Icon icon={ClockIcon} size="lg" color="secondary" />}
          title="Ainda Não Disponível"
          description={descricao}
        />
      }
    />
  )
}
