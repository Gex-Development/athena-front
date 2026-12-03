import { Button } from '@astryxdesign/core/Button'
import { Center } from '@astryxdesign/core/Center'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Spinner } from '@astryxdesign/core/Spinner'
import {
  ArrowPathIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline'
import { useState, type ReactNode } from 'react'
import { estaEmbutido } from '../chatwoot.ts'
import type { Consulta, Falha } from './consulta.ts'

type PropsFalha = {
  falha: Falha
  aoTentarDeNovo?: () => void
  compacto?: boolean
}

export function EstadoFalha({ falha, aoTentarDeNovo, compacto = false }: PropsFalha) {
  const [embutido] = useState(estaEmbutido)

  const tentarDeNovo = aoTentarDeNovo ? (
    <Button
      label="Tentar de Novo"
      variant="secondary"
      icon={<Icon icon={ArrowPathIcon} size="sm" />}
      onClick={aoTentarDeNovo}
    />
  ) : undefined

  if (falha.estado === 'indisponivel') {
    return (
      <EmptyState
        isCompact={compacto}
        icon={<Icon icon={ClockIcon} size="lg" color="secondary" />}
        title="Ainda Não Disponível"
        description="O servidor ainda não entrega esta informação. A tela passa a mostrar os dados assim que a função existir."
      />
    )
  }
  if (falha.estado === 'sem-sessao') {
    return (
      <EmptyState
        isCompact={compacto}
        icon={<Icon icon={LockClosedIcon} size="lg" color="secondary" />}
        title="Sessão Encerrada"
        description={
          embutido ? 'Entre na Athena em outra aba e volte aqui para tentar de novo.' : 'Entre de novo para continuar.'
        }
        actions={
          embutido ? (
            <>
              <Button label="Entrar em Outra Aba" href="/login" target="_blank" rel="noopener noreferrer" />
              {tentarDeNovo}
            </>
          ) : (
            <Button label="Entrar" href="/login" />
          )
        }
      />
    )
  }
  if (falha.estado === 'sem-permissao') {
    return (
      <EmptyState
        isCompact={compacto}
        icon={<Icon icon={LockClosedIcon} size="lg" color="secondary" />}
        title="Acesso Restrito"
        description="Seu acesso não permite ver esta informação."
      />
    )
  }
  return (
    <EmptyState
      isCompact={compacto}
      icon={<Icon icon={ExclamationTriangleIcon} size="lg" color="error" />}
      title="Não Foi Possível Carregar"
      description={falha.mensagem}
      actions={tentarDeNovo}
    />
  )
}

type Props<T> = {
  consulta: Consulta<T>
  aoTentarDeNovo?: () => void
  carregando?: ReactNode
  compacto?: boolean
  children: (dados: T) => ReactNode
}

export function EstadoConsulta<T>({ consulta, aoTentarDeNovo, carregando, compacto = false, children }: Props<T>) {
  if (consulta.estado === 'pronto') return children(consulta.dados)
  if (consulta.estado === 'carregando') {
    return (
      carregando ?? (
        <Center padding={compacto ? 4 : 10}>
          <Spinner size="lg" aria-label="Carregando" />
        </Center>
      )
    )
  }
  return <EstadoFalha falha={consulta} aoTentarDeNovo={aoTentarDeNovo} compacto={compacto} />
}
