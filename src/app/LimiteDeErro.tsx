import { Button } from '@astryxdesign/core/Button'
import { Center } from '@astryxdesign/core/Center'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { Component, type ReactNode } from 'react'

type Props = {
  altura: '100%' | '100dvh'
  chave?: string
  children: ReactNode
}

type Estado = { falhou: boolean }

function recarregar() {
  window.location.reload()
}

export class LimiteDeErro extends Component<Props, Estado> {
  state: Estado = { falhou: false }

  static getDerivedStateFromError(): Estado {
    return { falhou: true }
  }

  componentDidUpdate(anterior: Props, estadoAnterior: Estado) {
    const trocouDeChave = anterior.chave !== this.props.chave
    if (this.state.falhou && estadoAnterior.falhou && trocouDeChave) this.setState({ falhou: false })
  }

  render() {
    if (!this.state.falhou) return this.props.children

    return (
      <Center height={this.props.altura} padding={6}>
        <EmptyState
          headingLevel={1}
          icon={<Icon icon={ExclamationTriangleIcon} size="lg" color="error" />}
          title="Não Foi Possível Abrir Esta Página"
          description="Algo falhou ao carregar esta tela. Recarregue a página para tentar de novo."
          actions={
            <Button
              label="Recarregar"
              variant="secondary"
              icon={<Icon icon={ArrowPathIcon} size="sm" />}
              onClick={recarregar}
            />
          }
        />
      </Center>
    )
  }
}
