import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'

const LINHAS = [0, 1, 2, 3]

export function EsqueletoTabela() {
  return (
    <VStack gap={2} role="status" aria-label="Carregando">
      {LINHAS.map((linha) => (
        <Skeleton key={linha} height="var(--spacing-10)" index={linha} />
      ))}
    </VStack>
  )
}
