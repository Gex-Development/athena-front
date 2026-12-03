import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'

const BLOCOS = [
  ['72%', '48%', '60%', '40%'],
  ['64%', '80%', '52%', '70%'],
  ['100%', '92%', '76%'],
]

export function EsqueletoPainel() {
  return (
    <VStack gap={6}>
      <VisuallyHidden>Carregando o painel da conversa.</VisuallyHidden>
      {BLOCOS.map((linhas, bloco) => (
        <VStack key={bloco} gap={3}>
          <Skeleton width="36%" height="var(--spacing-5)" index={bloco * 5} />
          <VStack gap={2}>
            {linhas.map((largura, linha) => (
              <Skeleton key={linha} width={largura} height="var(--spacing-4)" index={bloco * 5 + linha + 1} />
            ))}
          </VStack>
        </VStack>
      ))}
    </VStack>
  )
}
