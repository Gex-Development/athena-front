import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = {
  titulo: string
  descricao: string
  acoes?: ReactNode
}

export function CabecalhoSecao({ titulo, descricao, acoes }: Props) {
  return (
    <HStack gap={3} vAlign="center" wrap="wrap">
      <StackItem size="fill">
        <VStack gap={0.5}>
          <Heading level={3} accessibilityLevel={2}>
            {titulo}
          </Heading>
          <Text color="secondary">{descricao}</Text>
        </VStack>
      </StackItem>
      {acoes}
    </HStack>
  )
}
