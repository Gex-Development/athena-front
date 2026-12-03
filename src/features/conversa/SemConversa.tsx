import { Button } from '@astryxdesign/core/Button'
import { Center } from '@astryxdesign/core/Center'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import {
  ArrowPathIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline'
import { EsqueletoPainel } from './EsqueletoPainel.tsx'
import { MolduraPainel } from './MolduraPainel.tsx'

type Props = {
  estado: 'fora-do-chatwoot' | 'origem-nao-configurada' | 'aguardando' | 'sem-resposta'
  origemConfigurada: boolean
  conversaInvalida?: boolean
  aoPedirDeNovo: () => void
}

const FORA_DO_CHATWOOT =
  'Este painel funciona dentro de uma conversa do Chatwoot, na aba da Athena. Para conferir fora dele, acrescente ?conversa= e o número da conversa ao endereço.'

const NUMERO_INVALIDO =
  'O valor em ?conversa= precisa ser um número inteiro maior que zero. Corrija o endereço ou abra o painel dentro de uma conversa do Chatwoot.'

const SEM_ORIGEM = 'O endereço do Chatwoot não está configurado neste ambiente (VITE_CHATWOOT_URL).'

export function SemConversa({ estado, origemConfigurada, conversaInvalida = false, aoPedirDeNovo }: Props) {
  if (estado === 'aguardando') {
    return (
      <MolduraPainel
        cabecalho={
          <VStack gap={1}>
            <Skeleton width="48%" height="var(--spacing-6)" />
            <Skeleton width="64%" height="var(--spacing-4)" index={1} />
          </VStack>
        }
      >
        <EsqueletoPainel />
      </MolduraPainel>
    )
  }

  if (estado === 'origem-nao-configurada') {
    return (
      <Center height="100%" padding={4}>
        <EmptyState
          isCompact
          headingLevel={1}
          icon={<Icon icon={ExclamationTriangleIcon} size="lg" color="warning" />}
          title="Origem do Chatwoot Não Configurada"
          description={`${SEM_ORIGEM} Sem ele, o painel não aceita nenhuma mensagem e não sabe qual conversa está aberta.`}
        />
      </Center>
    )
  }

  if (estado === 'sem-resposta') {
    return (
      <Center height="100%" padding={4}>
        <EmptyState
          isCompact
          headingLevel={1}
          icon={<Icon icon={ClockIcon} size="lg" color="secondary" />}
          title="O Chatwoot Não Respondeu"
          description="O painel pediu a conversa aberta e não recebeu resposta. Confira se ele está aberto dentro de uma conversa do Chatwoot."
          actions={
            <Button
              label="Pedir de Novo"
              icon={<Icon icon={ArrowPathIcon} size="sm" />}
              onClick={aoPedirDeNovo}
            />
          }
        />
      </Center>
    )
  }

  const descricao = conversaInvalida ? NUMERO_INVALIDO : FORA_DO_CHATWOOT

  return (
    <Center height="100%" padding={4}>
      <EmptyState
        isCompact
        headingLevel={1}
        icon={<Icon icon={ChatBubbleLeftRightIcon} size="lg" color="secondary" />}
        title={conversaInvalida ? 'Número de Conversa Inválido' : 'Abra pelo Chatwoot'}
        description={origemConfigurada ? descricao : `${descricao} ${SEM_ORIGEM}`}
      />
    </Center>
  )
}
