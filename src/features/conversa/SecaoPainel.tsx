import { Collapsible } from '@astryxdesign/core/Collapsible'
import { Text } from '@astryxdesign/core/Text'
import type { ReactNode } from 'react'

type Props = {
  titulo: string
  children: ReactNode
}

export function SecaoPainel({ titulo, children }: Props) {
  return (
    <Collapsible
      role="group"
      aria-label={titulo}
      trigger={
        <Text display="block" weight="bold">
          {titulo}
        </Text>
      }
    >
      {children}
    </Collapsible>
  )
}
