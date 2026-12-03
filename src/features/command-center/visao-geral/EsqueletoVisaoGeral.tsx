import { Grid } from '@astryxdesign/core/Grid'
import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { ALTURA_GRAFICO } from './grafico.ts'

const ALTURA_DO_CARTAO = 152

const ALTURA_DO_QUADRO = 280

const PARES = [0, 2, 4, 6]

export function EsqueletoVisaoGeral() {
  return (
    <VStack gap={6} role="status" aria-label="Carregando indicadores">
      <Grid columns={{ minWidth: 320, max: 2, repeat: 'fit' }} gap={4}>
        {PARES.map((inicio) => (
          <Grid key={inicio} columns={{ minWidth: 240, max: 2, repeat: 'fit' }} gap={4}>
            <Skeleton height={ALTURA_DO_CARTAO} index={inicio} />
            <Skeleton height={ALTURA_DO_CARTAO} index={inicio + 1} />
          </Grid>
        ))}
      </Grid>
      <Skeleton height={ALTURA_GRAFICO} index={8} />
      <Grid columns={{ minWidth: 320, max: 2, repeat: 'fit' }} gap={4}>
        <Skeleton height={ALTURA_DO_QUADRO} index={9} />
        <Skeleton height={ALTURA_DO_QUADRO} index={10} />
      </Grid>
    </VStack>
  )
}
