import { Card } from '@astryxdesign/core/Card'
import { InfoTip } from '@astryxdesign/core/InfoTip'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import type { PontoSerie } from './metricas.ts'
import { Minigrafico } from './Minigrafico.tsx'

type Props = {
  rotulo: string
  definicao: string
  valor: string
  legenda: string
  meta?: string | null
  serie?: PontoSerie[]
}

const SEM_META = 'Meta ainda não definida'

export function CartaoIndicador({ rotulo, definicao, valor, legenda, meta = null, serie }: Props) {
  return (
    <Card>
      <VStack gap={2}>
        <HStack gap={1} vAlign="center">
          <Text type="label" color="secondary">
            {rotulo}
          </Text>
          <InfoTip content={definicao} label={`Sobre ${rotulo}`} />
        </HStack>
        <HStack gap={3} vAlign="end" wrap="wrap">
          <Text type="display-3" hasTabularNumbers>
            {valor}
          </Text>
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {meta ? `Meta: ${meta}` : SEM_META}
          </Text>
        </HStack>
        <Text color="secondary">{legenda}</Text>
        {serie ? <Minigrafico serie={serie} /> : null}
      </VStack>
    </Card>
  )
}
