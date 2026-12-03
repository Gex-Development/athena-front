import { HStack } from '@astryxdesign/core/Layout'
import { Spinner } from '@astryxdesign/core/Spinner'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Text } from '@astryxdesign/core/Text'

type Props = {
  atualizando: boolean
  aPedido: boolean
  atualizadaEm: number | null
  atualizacaoFalhou: boolean
}

const HORA = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export function IndicadorAtualizacao({ atualizando, aPedido, atualizadaEm, atualizacaoFalhou }: Props) {
  if (atualizadaEm === null) return null
  const hora = HORA.format(atualizadaEm)

  return (
    <HStack gap={2} vAlign="center">
      {atualizando ? (
        <Spinner size="sm" aria-label="Atualizando a fila" aria-hidden={!aPedido} />
      ) : atualizacaoFalhou ? (
        <StatusDot
          variant="warning"
          label="Atualização Falhou"
          tooltip="A última atualização falhou. A lista mostra os dados anteriores e tenta de novo sozinha."
        />
      ) : (
        <StatusDot variant="success" label="Ao Vivo" tooltip="A fila se atualiza sozinha." isPulsing />
      )}
      <Text type="supporting" color="secondary" hasTabularNumbers>
        {atualizacaoFalhou ? `Sem atualizar desde ${hora}` : `Atualizada às ${hora}`}
      </Text>
    </HStack>
  )
}
