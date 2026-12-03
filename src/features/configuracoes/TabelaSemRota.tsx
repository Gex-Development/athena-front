import { Table } from '@astryxdesign/core/Table'
import type { ColunaDaMoldura, LinhaAusente } from './moldura.ts'
import { SemRotaNoServidor } from './SemRotaNoServidor.tsx'

const SEM_LINHAS: LinhaAusente[] = []

type Props = {
  rotulo: string
  colunas: ColunaDaMoldura[]
  descricao: string
  dentroDeSecao?: boolean
}

export function TabelaSemRota({ rotulo, colunas, descricao, dentroDeSecao = false }: Props) {
  return (
    <Table<LinhaAusente>
      aria-label={rotulo}
      data={SEM_LINHAS}
      columns={colunas}
      emptyState={<SemRotaNoServidor descricao={descricao} dentroDeSecao={dentroDeSecao} />}
    />
  )
}
