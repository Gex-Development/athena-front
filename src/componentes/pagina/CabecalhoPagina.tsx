import { HStack, LayoutHeader, StackItem, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = {
  titulo: string
  descricao?: string
  acoes?: ReactNode
}

export function CabecalhoPagina({ titulo, descricao, acoes }: Props) {
  return (
    <LayoutHeader hasDivider>
      <HStack vAlign="center" wrap="wrap" gap={3}>
        <StackItem size="fill">
          <VStack gap={0.5}>
            <Heading level={1}>{titulo}</Heading>
            {descricao ? <Text color="secondary">{descricao}</Text> : null}
          </VStack>
        </StackItem>
        {acoes}
      </HStack>
    </LayoutHeader>
  )
}
