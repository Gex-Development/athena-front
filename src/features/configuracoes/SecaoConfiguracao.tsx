import { Grid } from '@astryxdesign/core/Grid'
import { VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = {
  titulo: string
  descricao: string
  children: ReactNode
}

export function SecaoConfiguracao({ titulo, descricao, children }: Props) {
  return (
    <Grid columns={{ minWidth: 320, max: 2 }} columnGap={10} rowGap={4}>
      <VStack gap={1}>
        <Heading level={3} accessibilityLevel={2}>
          {titulo}
        </Heading>
        <Text color="secondary">{descricao}</Text>
      </VStack>
      <VStack gap={4}>{children}</VStack>
    </Grid>
  )
}
