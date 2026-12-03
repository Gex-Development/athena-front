import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { ClockIcon } from '@heroicons/react/24/outline'

type Props = {
  descricao: string
  dentroDeSecao?: boolean
}

export function SemRotaNoServidor({ descricao, dentroDeSecao = false }: Props) {
  return (
    <EmptyState
      isCompact={dentroDeSecao}
      headingLevel={dentroDeSecao ? 3 : 2}
      icon={<Icon icon={ClockIcon} size="lg" color="secondary" />}
      title="Ainda Não Disponível"
      description={descricao}
    />
  )
}
