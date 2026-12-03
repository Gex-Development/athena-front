import { VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = {
  titulo: string
  descricao: string
  children: ReactNode
}

export function SecaoConta({ titulo, descricao, children }: Props) {
  return (
    <VStack gap={4}>
      <VStack gap={1}>
        <Heading level={3} accessibilityLevel={2}>
          {titulo}
        </Heading>
        <Text color="secondary">{descricao}</Text>
      </VStack>
      {children}
    </VStack>
  )
}
