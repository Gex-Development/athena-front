import { Center } from '@astryxdesign/core/Center'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { Selector } from '@astryxdesign/core/Selector'
import { Heading, Text } from '@astryxdesign/core/Text'
import { ChartBarIcon } from '@heroicons/react/24/outline'
import { ALTURA_GRAFICO } from './grafico.ts'
import { GraficoSerie } from './GraficoSerie.tsx'
import {
  METRICAS,
  metricaDe,
  montarSerie,
  temDesenho,
  type ChaveMetrica,
  type Indicadores,
  type Metrica,
  type PontoSerie,
} from './metricas.ts'

type Props = {
  indicadores: Indicadores
  chave: ChaveMetrica
  aoMudarChave: (chave: ChaveMetrica) => void
}

const OPCOES_METRICA = METRICAS.map((metrica) => ({ value: metrica.chave, label: metrica.rotulo }))

function motivoDoVazio(serie: PontoSerie[], metrica: Metrica | null): string {
  if (!metrica || serie.length === 0) {
    return 'Nenhum dia do período tem registro. Escolha outro período ou outro canal.'
  }
  if (metrica.natureza === 'contagem') {
    return `A métrica ${metrica.rotulo} ficou em zero em todos os dias do período.`
  }
  return `A métrica ${metrica.rotulo} não tem valor em nenhum dia do período.`
}

export function SerieDiaria({ indicadores, chave, aoMudarChave }: Props) {
  const metrica = metricaDe(chave)
  const serie = metrica ? montarSerie(indicadores, metrica) : []

  return (
    <VStack gap={4}>
      <HStack gap={3} vAlign="center" wrap="wrap">
        <StackItem size="fill">
          <VStack gap={0.5}>
            <Heading level={3} accessibilityLevel={2}>
              Série Diária
            </Heading>
            <Text color="secondary">Um valor por dia do período. Cada dia vai de 0h a 24h em UTC.</Text>
          </VStack>
        </StackItem>
        <Selector
          label="Métrica da Série"
          isLabelHidden
          variant="secondary"
          width={240}
          value={chave}
          options={OPCOES_METRICA}
          onChange={(valor) => {
            const escolhida = metricaDe(valor)
            if (escolhida) aoMudarChave(escolhida.chave)
          }}
        />
      </HStack>
      {metrica && temDesenho(serie, metrica) ? (
        <GraficoSerie serie={serie} metrica={metrica} />
      ) : (
        <Center height={ALTURA_GRAFICO}>
          <EmptyState
            isCompact
            icon={<Icon icon={ChartBarIcon} size="lg" color="secondary" />}
            title="Sem Dados para o Gráfico"
            description={motivoDoVazio(serie, metrica)}
          />
        </Center>
      )}
    </VStack>
  )
}
