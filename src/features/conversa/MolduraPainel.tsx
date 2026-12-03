import { HStack, Layout, LayoutContent, LayoutHeader, StackItem } from '@astryxdesign/core/Layout'
import type { ReactNode } from 'react'

type Props = {
  cabecalho: ReactNode
  acao?: ReactNode
  children: ReactNode
}

export function MolduraPainel({ cabecalho, acao, children }: Props) {
  return (
    <Layout
      height="fill"
      contentWidth={640}
      header={
        <LayoutHeader hasDivider padding={4}>
          <HStack gap={2} vAlign="center">
            <StackItem size="fill">{cabecalho}</StackItem>
            {acao}
          </HStack>
        </LayoutHeader>
      }
      content={<LayoutContent padding={4}>{children}</LayoutContent>}
    />
  )
}
