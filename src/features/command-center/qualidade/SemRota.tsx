import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { ClockIcon } from '@heroicons/react/24/outline'

type Props = {
  descricao: string
}

export function SemRota({ descricao }: Props) {
  return (
    <EmptyState
      isCompact
      icon={<Icon icon={ClockIcon} size="lg" color="secondary" />}
      title="Ainda Não Disponível"
      description={descricao}
    />
  )
}
