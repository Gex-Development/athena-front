import { Banner } from '@astryxdesign/core/Banner'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Card, HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Text } from '@astryxdesign/core/Text'
import { ChatBubbleBottomCenterTextIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import type { Esquemas } from '../../api/index.ts'
import { BotaoCopiar } from './BotaoCopiar.tsx'
import { FeedbackSugestao } from './FeedbackSugestao.tsx'
import { dataHora, porcento } from './formatos.ts'
import { textoDoNaoEnvio } from './rotulos.ts'
import { SecaoPainel } from './SecaoPainel.tsx'
import { TextoEmParagrafos } from './TextoEmParagrafos.tsx'

type Props = {
  sugestao: Esquemas['Sugestao'] | null
}

function MotivosDoNaoEnvio({ motivos }: { motivos: string[] }) {
  return (
    <VStack gap={2}>
      <Text weight="semibold">Por que a IA Não Enviou</Text>
      <VStack gap={1.5}>
        {motivos.map((motivo) => (
          <HStack key={motivo} gap={2} vAlign="start">
            <Icon icon={InformationCircleIcon} size="sm" color="secondary" />
            <StackItem size="fill">
              <Text>{textoDoNaoEnvio(motivo)}</Text>
            </StackItem>
          </HStack>
        ))}
      </VStack>
    </VStack>
  )
}

export function SecaoSugestao({ sugestao }: Props) {
  if (!sugestao) {
    return (
      <SecaoPainel titulo="Resposta Sugerida">
        <EmptyState
          isCompact
          headingLevel={2}
          icon={<Icon icon={ChatBubbleBottomCenterTextIcon} size="lg" color="secondary" />}
          title="Sem Resposta Sugerida"
          description="O agente ainda não redigiu uma resposta para esta conversa."
        />
      </SecaoPainel>
    )
  }

  const enviadaPelaIa = sugestao.naoEnviouPorque.length === 0
  const oferta = typeof sugestao.ofertaPct === 'number' ? porcento(sugestao.ofertaPct) : null
  const semTexto = sugestao.textoCliente.trim() === ''
  const revisao = sugestao.textoRevisao?.trim() ? sugestao.textoRevisao : null

  return (
    <SecaoPainel titulo="Resposta Sugerida">
      <VStack gap={4}>
        {enviadaPelaIa ? (
          <Banner
            status="info"
            title="Resposta Enviada pela IA"
            description={
              semTexto
                ? 'O agente registrou o envio automático, mas o servidor não entregou o texto.'
                : 'O agente mandou o texto abaixo ao cliente de forma automática.'
            }
          />
        ) : null}
        <VStack gap={3}>
          {semTexto ? (
            <Text color="secondary">O servidor entregou a sugestão sem texto.</Text>
          ) : (
            <>
              <Card variant="muted" padding={3}>
                <TextoEmParagrafos texto={sugestao.textoCliente} />
              </Card>
              <BotaoCopiar
                texto={sugestao.textoCliente}
                rotulo="Copiar Resposta"
                rotuloCopiado="Resposta Copiada"
                variante={enviadaPelaIa ? 'secondary' : 'primary'}
                larguraTotal
              />
            </>
          )}
          <MetadataList>
            {oferta ? <MetadataListItem label="Oferta">{oferta}</MetadataListItem> : null}
            <MetadataListItem label="Redigida em">{dataHora(sugestao.criadaEm)}</MetadataListItem>
          </MetadataList>
        </VStack>
        {revisao ? (
          <Collapsible defaultIsOpen={false} trigger={<Text weight="semibold">Tradução para Revisão</Text>}>
            <TextoEmParagrafos texto={revisao} secundario />
          </Collapsible>
        ) : null}
        {enviadaPelaIa ? null : <MotivosDoNaoEnvio motivos={sugestao.naoEnviouPorque} />}
        <FeedbackSugestao key={sugestao.id} sugestaoId={sugestao.id} />
      </VStack>
    </SecaoPainel>
  )
}
