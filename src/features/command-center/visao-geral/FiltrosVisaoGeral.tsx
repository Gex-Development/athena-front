import { Button } from '@astryxdesign/core/Button'
import { DateRangeInput, type DateRange } from '@astryxdesign/core/DateRangeInput'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack } from '@astryxdesign/core/Layout'
import { Selector } from '@astryxdesign/core/Selector'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { OPCOES_CANAL, filtroCanalDe, type FiltroCanal } from './canais.ts'
import { ATALHOS_PERIODO, LIMITES_PERIODO, MAXIMO_DE_DIAS } from './periodo.ts'

type Props = {
  periodo: DateRange
  canal: FiltroCanal
  atualizando: boolean
  aoMudarPeriodo: (periodo: DateRange) => void
  aoMudarCanal: (canal: FiltroCanal) => void
  aoAtualizar: () => void
}

export function FiltrosVisaoGeral({ periodo, canal, atualizando, aoMudarPeriodo, aoMudarCanal, aoAtualizar }: Props) {
  return (
    <HStack gap={3} vAlign="center" wrap="wrap">
      <DateRangeInput
        label="Período"
        isLabelHidden
        width={280}
        value={periodo}
        presets={ATALHOS_PERIODO}
        maxRangeSpan={MAXIMO_DE_DIAS}
        dateConstraints={LIMITES_PERIODO}
        hasClear={false}
        onChange={(novo) => {
          if (novo) aoMudarPeriodo(novo)
        }}
      />
      <Selector
        label="Canal"
        isLabelHidden
        width={220}
        value={canal}
        options={OPCOES_CANAL}
        onChange={(valor) => {
          const novo = filtroCanalDe(valor)
          if (novo) aoMudarCanal(novo)
        }}
      />
      <Button
        label="Atualizar"
        variant="secondary"
        icon={<Icon icon={ArrowPathIcon} size="sm" />}
        isLoading={atualizando}
        onClick={aoAtualizar}
      />
    </HStack>
  )
}
