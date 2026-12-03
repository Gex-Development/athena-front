import type { ColunaDaMoldura } from './moldura.ts'
import { MolduraPagina } from './MolduraPagina.tsx'
import { TabelaSemRota } from './TabelaSemRota.tsx'

const COLUNAS: ColunaDaMoldura[] = [
  { key: 'analista', header: 'Analista' },
  { key: 'custo', header: 'Custo Total', align: 'end' },
  { key: 'administrador', header: 'Administrador' },
  { key: 'status', header: 'Status' },
]

export default function PaginaAnalistas() {
  return (
    <MolduraPagina titulo="Analistas" descricao="Quem usa a Athena, com que acesso e quanto cada pessoa gastou.">
      <TabelaSemRota
        rotulo="Analistas"
        colunas={COLUNAS}
        descricao="O servidor ainda não entrega a lista de analistas nem o gasto de cada pessoa. Hoje, quem é administrador é definido na configuração do servidor."
      />
    </MolduraPagina>
  )
}
