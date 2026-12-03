import { Button } from '@astryxdesign/core/Button'
import { Center } from '@astryxdesign/core/Center'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { MapIcon } from '@heroicons/react/24/outline'

export function PaginaNaoEncontrada() {
  return (
    <Center height="100%" padding={6}>
      <EmptyState
        headingLevel={1}
        icon={<Icon icon={MapIcon} size="lg" color="secondary" />}
        title="Página Não Encontrada"
        description="O endereço não existe ou mudou de lugar."
        actions={<Button label="Voltar ao Início" href="/" />}
      />
    </Center>
  )
}
