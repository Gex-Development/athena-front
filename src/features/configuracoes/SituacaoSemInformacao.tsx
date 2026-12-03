import { HStack } from '@astryxdesign/core/Layout'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Text } from '@astryxdesign/core/Text'

export function SituacaoSemInformacao() {
  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant="neutral" label="Situação" />
      <Text weight="medium">Sem Informação do Servidor</Text>
    </HStack>
  )
}
