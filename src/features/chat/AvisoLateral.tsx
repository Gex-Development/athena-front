import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = {
  texto: string
  acao?: ReactNode
}

export function AvisoLateral({ texto, acao }: Props) {
  return (
    <VStack gap={1} paddingInline={2} paddingBlock={1} hAlign="start">
      <Text type="supporting" color="secondary">
        {texto}
      </Text>
      {acao}
    </VStack>
  )
}
