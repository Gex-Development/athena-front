import { Card } from '@astryxdesign/core/Card'
import { VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = { titulo: string; descricao: string; children: ReactNode }

export function QuadroTabela({ titulo, descricao, children }: Props) {
  return (
    <Card>
      <VStack gap={0.5} paddingBlockEnd={4}>
        <Heading level={3} accessibilityLevel={2}>
          {titulo}
        </Heading>
        <Text color="secondary">{descricao}</Text>
      </VStack>
      {children}
    </Card>
  )
}
