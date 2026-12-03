import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'

type Props = {
  linhas?: number
}

export function EsqueletoLinhas({ linhas = 4 }: Props) {
  return (
    <VStack gap={2} role="status" aria-label="Carregando" aria-busy="true">
      {Array.from({ length: linhas }, (_, indice) => (
        <Skeleton key={indice} height="var(--size-element-md)" index={indice} />
      ))}
    </VStack>
  )
}
