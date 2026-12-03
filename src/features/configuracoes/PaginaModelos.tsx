import type { ColunaDaMoldura } from './moldura.ts'
import { MolduraPagina } from './MolduraPagina.tsx'
import { TabelaSemRota } from './TabelaSemRota.tsx'

const COLUNAS: ColunaDaMoldura[] = [
  { key: 'modelo', header: 'Modelo' },
  { key: 'ligado', header: 'Ligado' },
  { key: 'padrao', header: 'Padrão' },
]

export default function PaginaModelos() {
  return (
    <MolduraPagina titulo="Modelos" descricao="Modelos de IA que a equipe pode escolher no chat e qual vem marcado.">
      <TabelaSemRota
        rotulo="Modelos"
        colunas={COLUNAS}
        descricao="O servidor ainda não entrega o catálogo de modelos nem guarda quais ficam ligados e qual é o padrão."
      />
    </MolduraPagina>
  )
}
