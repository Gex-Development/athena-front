import { Button } from '@astryxdesign/core/Button'
import { HStack, StackItem } from '@astryxdesign/core/Layout'
import { Selector } from '@astryxdesign/core/Selector'
import { Text } from '@astryxdesign/core/Text'
import { CELULAS, PRIORIDADES, ROTULO_CELULA, paraCelula, paraPrioridade } from './rotulos.ts'
import type { FiltrosFila } from './useFila.ts'

type Props = {
  filtros: FiltrosFila
  aoMudar: (filtros: FiltrosFila) => void
  resumo: string | null
}

const TODAS = 'todas'

const LARGURA_DO_FILTRO = 220

const OPCOES_DE_PRIORIDADE = [
  { value: TODAS, label: 'Todas as Prioridades' },
  ...PRIORIDADES.map((prioridade) => ({ value: prioridade, label: `Prioridade ${prioridade}` })),
]

const OPCOES_DE_CELULA = [
  { value: TODAS, label: 'Todas as Células' },
  ...CELULAS.map((celula) => ({ value: celula, label: `Célula ${ROTULO_CELULA[celula]}` })),
]

export function BarraFiltros({ filtros, aoMudar, resumo }: Props) {
  const temFiltro = filtros.prioridade !== null || filtros.celula !== null

  return (
    <HStack gap={3} vAlign="center" wrap="wrap">
      <Selector
        label="Prioridade"
        isLabelHidden
        width={LARGURA_DO_FILTRO}
        value={filtros.prioridade ?? TODAS}
        options={OPCOES_DE_PRIORIDADE}
        onChange={(valor) => aoMudar({ ...filtros, prioridade: paraPrioridade(valor) })}
      />
      <Selector
        label="Célula"
        isLabelHidden
        width={LARGURA_DO_FILTRO}
        value={filtros.celula ?? TODAS}
        options={OPCOES_DE_CELULA}
        onChange={(valor) => aoMudar({ ...filtros, celula: paraCelula(valor) })}
      />
      {temFiltro ? (
        <Button
          label="Limpar Filtros"
          variant="ghost"
          onClick={() => aoMudar({ prioridade: null, celula: null })}
        />
      ) : null}
      {resumo ? (
        <StackItem size="fill">
          <Text color="secondary" display="block" justify="end" hasTabularNumbers>
            {resumo}
          </Text>
        </StackItem>
      ) : null}
    </HStack>
  )
}
