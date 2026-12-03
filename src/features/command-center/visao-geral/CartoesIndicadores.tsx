import { Grid } from '@astryxdesign/core/Grid'
import type { FiltroCanal } from './canais.ts'
import { CartaoIndicador } from './CartaoIndicador.tsx'
import { inteiro, ouSemValor } from './formatos.ts'
import { METRICAS, montarSerie, temDesenho, type Indicadores, type Metrica } from './metricas.ts'

type Props = { indicadores: Indicadores; canal: FiltroCanal }

const PARES = [0, 2, 4, 6]

function legendaDe(metrica: Metrica, indicadores: Indicadores, canal: FiltroCanal): string {
  const { totais } = indicadores
  if (metrica.chave === 'conversas' && (canal === 'todos' || totais.conversasSemCanal > 0)) {
    return `${inteiro(totais.conversasSemCanal)} sem canal identificado`
  }
  if (metrica.chave === 'pctConfiancaAlta' && totais.pctConfiancaAlta === null) return 'Sem classificação no período'
  if (metrica.chave === 'latenciaP95Seg' && totais.latenciaP95Seg === null) return 'Sem desfecho medido no período'
  return metrica.legenda
}

function serieDe(metrica: Metrica, indicadores: Indicadores) {
  const serie = montarSerie(indicadores, metrica)
  return serie.length > 1 && temDesenho(serie, metrica) ? serie : undefined
}

export function CartoesIndicadores({ indicadores, canal }: Props) {
  return (
    <Grid columns={{ minWidth: 320, max: 2, repeat: 'fit' }} gap={4}>
      {PARES.map((inicio) => (
        <Grid key={inicio} columns={{ minWidth: 240, max: 2, repeat: 'fit' }} gap={4}>
          {METRICAS.slice(inicio, inicio + 2).map((metrica) => (
            <CartaoIndicador
              key={metrica.chave}
              rotulo={metrica.rotulo}
              definicao={metrica.definicao}
              valor={ouSemValor(indicadores.totais[metrica.chave], metrica.formatar)}
              legenda={legendaDe(metrica, indicadores, canal)}
              serie={serieDe(metrica, indicadores)}
            />
          ))}
        </Grid>
      ))}
    </Grid>
  )
}
