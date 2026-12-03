import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { ShoppingBagIcon } from '@heroicons/react/24/outline'
import type { Esquemas } from '../../api/index.ts'
import { FichaPedido } from './FichaPedido.tsx'
import { dataHora } from './formatos.ts'
import { rotuloDaPlataforma } from './rotulos.ts'
import { SecaoPainel } from './SecaoPainel.tsx'

type Pedido = Esquemas['Pedido']

type PedidoComChave = {
  chave: string
  pedido: Pedido
}

type Props = {
  escolhido: Pedido | null
  pedidos: Pedido[]
}

function comChaveEstavel(pedidos: Pedido[]): PedidoComChave[] {
  const repeticoes = new Map<string, number>()
  return pedidos.map((pedido) => {
    const base = `${pedido.plataforma}:${pedido.codigo}`
    const repeticao = repeticoes.get(base) ?? 0
    repeticoes.set(base, repeticao + 1)
    return { chave: `${base}:${repeticao}`, pedido }
  })
}

function resumoDoPedido(pedido: Pedido): string {
  const partes = [
    pedido.produto,
    rotuloDaPlataforma(pedido.plataforma),
    pedido.compradoEm ? dataHora(pedido.compradoEm) : undefined,
  ]
  return partes.filter((parte): parte is string => Boolean(parte)).join(' · ')
}

function ListaDePedidos({ titulo, pedidos }: { titulo: string; pedidos: Pedido[] }) {
  return (
    <VStack gap={2}>
      <Text weight="semibold">{titulo}</Text>
      <CollapsibleGroup type="multiple" defaultValue={[]} hasDividers density="compact">
        {comChaveEstavel(pedidos).map(({ chave, pedido }) => (
          <Collapsible
            key={chave}
            value={chave}
            trigger={
              <>
                <Text display="block" wordBreak="break-word">
                  {pedido.codigo}
                </Text>
                <Text display="block" type="supporting" color="secondary">
                  {resumoDoPedido(pedido)}
                </Text>
              </>
            }
          >
            <FichaPedido pedido={pedido} />
          </Collapsible>
        ))}
      </CollapsibleGroup>
    </VStack>
  )
}

export function SecaoPedido({ escolhido, pedidos }: Props) {
  const indiceDoEscolhido = escolhido
    ? pedidos.findIndex((pedido) => pedido.plataforma === escolhido.plataforma && pedido.codigo === escolhido.codigo)
    : -1
  const outros = pedidos.filter((_, indice) => indice !== indiceDoEscolhido)
  const quantidade = outros.length.toLocaleString('pt-BR')

  if (!escolhido && outros.length === 0) {
    return (
      <SecaoPainel titulo="Pedido">
        <EmptyState
          isCompact
          headingLevel={2}
          icon={<Icon icon={ShoppingBagIcon} size="lg" color="secondary" />}
          title="Pedido Não Identificado"
          description="O agente não achou nenhum pedido ligado a esta conversa."
        />
      </SecaoPainel>
    )
  }

  return (
    <SecaoPainel titulo="Pedido">
      <VStack gap={4}>
        {escolhido ? (
          <FichaPedido pedido={escolhido} />
        ) : (
          <Text color="secondary">
            O agente não escolheu um pedido para esta conversa. Confira os pedidos encontrados.
          </Text>
        )}
        {outros.length > 0 ? (
          <ListaDePedidos
            titulo={escolhido ? `Outros Pedidos Encontrados (${quantidade})` : `Pedidos Encontrados (${quantidade})`}
            pedidos={outros}
          />
        ) : null}
      </VStack>
    </SecaoPainel>
  )
}
