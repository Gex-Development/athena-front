import { Divider } from '@astryxdesign/core/Divider'
import { Grid } from '@astryxdesign/core/Grid'
import { VStack } from '@astryxdesign/core/Layout'
import type { FiltroCanal } from './canais.ts'
import { CartoesIndicadores } from './CartoesIndicadores.tsx'
import { ConferenciaDoCusto } from './ConferenciaDoCusto.tsx'
import type { ChaveMetrica, Indicadores } from './metricas.ts'
import { QuadroTabela } from './QuadroTabela.tsx'
import { SerieDiaria } from './SerieDiaria.tsx'
import { TabelaConversasCaras } from './TabelaConversasCaras.tsx'
import { TabelaPassos } from './TabelaPassos.tsx'

type Props = {
  indicadores: Indicadores
  canal: FiltroCanal
  chaveDaSerie: ChaveMetrica
  aoMudarChaveDaSerie: (chave: ChaveMetrica) => void
}

export function PainelIndicadores({ indicadores, canal, chaveDaSerie, aoMudarChaveDaSerie }: Props) {
  return (
    <VStack gap={6}>
      <CartoesIndicadores indicadores={indicadores} canal={canal} />
      <Divider />
      <SerieDiaria indicadores={indicadores} chave={chaveDaSerie} aoMudarChave={aoMudarChaveDaSerie} />
      <Divider />
      <Grid columns={{ minWidth: 320, max: 2, repeat: 'fit' }} gap={4}>
        <QuadroTabela
          titulo="Latência por Passo"
          descricao="Tempo de cada passo do agente. Os percentis contam só as execuções sem falha."
        >
          <TabelaPassos passos={indicadores.porPasso} canal={canal} />
        </QuadroTabela>
        <QuadroTabela
          titulo="Conversas Mais Caras"
          descricao="Até 20 conversas do período, da mais cara para a mais barata."
        >
          <TabelaConversasCaras conversas={indicadores.conversasMaisCaras} canal={canal} />
        </QuadroTabela>
      </Grid>
      <Divider />
      <ConferenciaDoCusto conferencias={indicadores.conferenciaDoCusto} />
    </VStack>
  )
}
