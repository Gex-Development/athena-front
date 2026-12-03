import { HStack, Section, StackItem, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = {
  titulo: string
  descricao: string
  acoes?: ReactNode
  temDivisor?: boolean
  children: ReactNode
}

const DIVISOR_ABAIXO: Array<'bottom'> = ['bottom']

export function SecaoQualidade({ titulo, descricao, acoes, temDivisor = true, children }: Props) {
  return (
    <Section variant="transparent" paddingBlock={6} dividers={temDivisor ? DIVISOR_ABAIXO : undefined}>
      <VStack gap={4}>
        <HStack gap={3} vAlign="center" wrap="wrap">
          <StackItem size="fill">
            <VStack gap={1}>
              <Heading level={3} accessibilityLevel={2}>
                {titulo}
              </Heading>
              <Text color="secondary">{descricao}</Text>
            </VStack>
          </StackItem>
          {acoes}
        </HStack>
        {children}
      </VStack>
    </Section>
  )
}
