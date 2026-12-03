import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'

const LINHAS = [0, 1, 2, 3, 4, 5, 6, 7]

export function EsqueletoFila() {
  return (
    <VStack gap={2} role="status" aria-label="Carregando a fila">
      {LINHAS.map((linha) => (
        <Skeleton key={linha} height="var(--spacing-10)" index={linha} />
      ))}
    </VStack>
  )
}
