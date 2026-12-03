import { HStack, StackItem } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Text } from '@astryxdesign/core/Text'
import type { Esquemas } from '../../api/index.ts'
import { BotaoCopiar } from './BotaoCopiar.tsx'
import { dataHora, dia, dinheiro, porcento } from './formatos.ts'
import { rotuloDaPlataforma, rotuloDeComoAchou, rotuloDoDesfecho } from './rotulos.ts'

type Props = {
  pedido: Esquemas['Pedido']
}

function textoDoEstorno(valorUsd: number | undefined, fracao: number | undefined): string | null {
  const valor = typeof valorUsd === 'number' ? dinheiro(valorUsd) : null
  const parte = typeof fracao === 'number' ? porcento(fracao) : null
  if (valor && parte) return `${valor} (${parte})`
  return valor ?? parte
}

export function FichaPedido({ pedido }: Props) {
  const { rastreio } = pedido
  const grupo = (pedido.codigosDoGrupo ?? []).filter((codigo) => codigo !== pedido.codigo)
  const estorno = textoDoEstorno(pedido.estornadoUsd, pedido.pctEstornado)

  return (
    <MetadataList>
      <MetadataListItem label="Código">
        <HStack gap={1} vAlign="center">
          <StackItem size="fill">
            <Text weight="semibold" wordBreak="break-word">
              {pedido.codigo}
            </Text>
          </StackItem>
          <BotaoCopiar
            texto={pedido.codigo}
            rotulo="Copiar Código"
            rotuloCopiado="Código Copiado"
            variante="ghost"
            soIcone
          />
        </HStack>
      </MetadataListItem>
      {grupo.length > 0 ? (
        <MetadataListItem label="Códigos do Grupo">
          <Text wordBreak="break-word">{grupo.join(', ')}</Text>
        </MetadataListItem>
      ) : null}
      <MetadataListItem label="Plataforma">{rotuloDaPlataforma(pedido.plataforma)}</MetadataListItem>
      {pedido.produto ? <MetadataListItem label="Produto">{pedido.produto}</MetadataListItem> : null}
      {pedido.compradoEm ? (
        <MetadataListItem label="Comprado em">{dataHora(pedido.compradoEm)}</MetadataListItem>
      ) : null}
      {pedido.garantiaAte ? <MetadataListItem label="Garantia até">{dia(pedido.garantiaAte)}</MetadataListItem> : null}
      {typeof pedido.valorSemTaxasUsd === 'number' ? (
        <MetadataListItem label="Valor sem Taxas">{dinheiro(pedido.valorSemTaxasUsd)}</MetadataListItem>
      ) : null}
      {typeof pedido.valorCobradoUsd === 'number' ? (
        <MetadataListItem label="Total Cobrado">{dinheiro(pedido.valorCobradoUsd)}</MetadataListItem>
      ) : null}
      {estorno ? <MetadataListItem label="Estornado">{estorno}</MetadataListItem> : null}
      {pedido.desfecho ? <MetadataListItem label="Desfecho">{rotuloDoDesfecho(pedido.desfecho)}</MetadataListItem> : null}
      {rastreio?.codigo ? (
        <MetadataListItem label="Rastreio">
          <Text wordBreak="break-word">{rastreio.codigo}</Text>
        </MetadataListItem>
      ) : null}
      {rastreio?.transportadora ? (
        <MetadataListItem label="Transportadora">{rastreio.transportadora}</MetadataListItem>
      ) : null}
      {rastreio?.status ? <MetadataListItem label="Status do Envio">{rastreio.status}</MetadataListItem> : null}
      {rastreio?.enviadoEm ? (
        <MetadataListItem label="Enviado em">{dataHora(rastreio.enviadoEm)}</MetadataListItem>
      ) : null}
      {rastreio?.entregueEm ? (
        <MetadataListItem label="Entregue em">{dataHora(rastreio.entregueEm)}</MetadataListItem>
      ) : null}
      {pedido.comoAchou ? (
        <MetadataListItem label="Como Foi Achado">{rotuloDeComoAchou(pedido.comoAchou)}</MetadataListItem>
      ) : null}
    </MetadataList>
  )
}
