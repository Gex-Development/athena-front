import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import {
  ChatMessage,
  ChatMessageBubble,
  ChatMessageMetadata,
  ChatToolCalls,
  type ChatToolCallItem,
} from '@astryxdesign/core/Chat'
import { useClipboard } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack } from '@astryxdesign/core/Layout'
import { Markdown } from '@astryxdesign/core/Markdown'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { useToast } from '@astryxdesign/core/Toast'
import { ArrowPathIcon, CheckIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline'
import { Mascote, VagaDaMascote } from '../../componentes/mascote/Mascote.tsx'
import { AcaoDaAthena, PausaDaResposta } from './AcaoDaAthena.tsx'
import estilos from './Mensagem.module.css'
import { NomeDoAutor } from './NomeDoAutor.tsx'
import type { EstadoDaResposta, Etapa } from './tipos.ts'

type Props = {
  texto: string
  estado: EstadoDaResposta
  etapas: Etapa[]
  quando: string | null
  erro: string | null
  aoTentarDeNovo?: () => void
  aoAtualizar?: () => void
  atualizando?: boolean
  ultima: boolean
}

const TAMANHO_DA_MASCOTE = 40
const MEIA_LINHA_DO_TEXTO = 10
const RODAPE_COM_COPIAR = 30
const RODAPE_SEM_COPIAR = 22
const NO_PE_DA_RESPOSTA = { alignItems: 'flex-end' }
const RECUO_DAS_ETAPAS = { marginInlineStart: 'var(--spacing-3)', maxWidth: 'calc(100% - var(--spacing-3))' }
const FALHA_AO_COPIAR = 'Não foi possível copiar. Selecione o texto e copie pelo teclado.'

function chamadasDasEtapas(etapas: Etapa[], estado: EstadoDaResposta): ChatToolCallItem[] {
  return etapas.flatMap((etapa): ChatToolCallItem[] => {
    if (etapa.situacao === 'falhou') return [{ key: etapa.id, name: etapa.rotulo, status: 'error' }]
    if (etapa.situacao === 'concluida' || estado === 'concluido') {
      return [{ key: etapa.id, name: etapa.rotulo, status: 'complete' }]
    }
    if (estado === 'transmitindo') return []
    return [{ key: etapa.id, name: etapa.rotulo, status: 'error', errorMessage: 'Interrompida antes de terminar.' }]
  })
}

function rotuloDasEtapas(total: number) {
  return total === 1 ? '1 etapa' : `${total.toLocaleString('pt-BR')} etapas`
}

function BotaoCopiar({ texto }: { texto: string }) {
  const showToast = useToast()
  const { copy, isCopied } = useClipboard({ announce: 'Resposta copiada', resetAfterMs: 2000 })

  async function copiar() {
    const copiou = await copy(texto)
    if (copiou) return
    showToast({ body: FALHA_AO_COPIAR, type: 'error', uniqueID: 'chat-copiar' })
  }

  return (
    <Button
      label={isCopied ? 'Copiado' : 'Copiar'}
      variant="ghost"
      size="sm"
      isIconOnly
      icon={<Icon icon={isCopied ? CheckIcon : ClipboardDocumentIcon} size="sm" />}
      onClick={() => void copiar()}
    />
  )
}

export function RespostaDaAthena({
  texto,
  estado,
  etapas,
  quando,
  erro,
  aoTentarDeNovo,
  aoAtualizar,
  atualizando = false,
  ultima,
}: Props) {
  const transmitindo = estado === 'transmitindo'
  const temTexto = texto.trim() !== ''
  const chamadas = chamadasDasEtapas(etapas, estado)
  const copiavel = temTexto && !transmitindo
  const temRodape = estado === 'parado' || copiavel
  const horario = transmitindo ? null : quando
  const mostraMascote = ultima && !transmitindo
  const semTexto = !temTexto && estado === 'concluido'
  const temAviso = estado === 'erro' || estado === 'pendente'

  const rodape =
    horario !== null || temRodape ? (
      <ChatMessageMetadata
        className={estado === 'parado' ? undefined : estilos.rodape}
        footer={
          <HStack gap={2} vAlign="center">
            {copiavel ? <BotaoCopiar texto={texto} /> : null}
            {horario !== null ? <Timestamp value={horario} format="auto" isLive /> : null}
            {estado === 'parado' ? (
              <Text type="supporting" color="secondary">
                Resposta Interrompida
              </Text>
            ) : null}
          </HStack>
        }
      />
    ) : undefined

  const alturaDoRodape = rodape === undefined ? 0 : copiavel ? RODAPE_COM_COPIAR : RODAPE_SEM_COPIAR
  const subidaDaMascote = alturaDoRodape + MEIA_LINHA_DO_TEXTO - TAMANHO_DA_MASCOTE / 2

  return (
    <ChatMessage
      sender="assistant"
      name={<NomeDoAutor nome="Athena" />}
      className={estilos.mensagem}
      avatar={
        mostraMascote ? (
          <div style={{ marginBottom: subidaDaMascote }}>
            <Mascote tamanho={TAMANHO_DA_MASCOTE} />
          </div>
        ) : (
          <VagaDaMascote tamanho={TAMANHO_DA_MASCOTE} />
        )
      }
      style={mostraMascote ? NO_PE_DA_RESPOSTA : undefined}
    >
      {transmitindo ? <AcaoDaAthena etapas={etapas} temTexto={temTexto} /> : null}

      {chamadas.length > 0 ? (
        <ChatToolCalls calls={chamadas} label={rotuloDasEtapas(chamadas.length)} style={RECUO_DAS_ETAPAS} />
      ) : null}

      {temTexto ? (
        <ChatMessageBubble variant="ghost" metadata={temAviso ? undefined : rodape}>
          <Markdown density="compact" headingLevelStart={2} isStreaming={transmitindo}>
            {texto}
          </Markdown>
          {transmitindo ? <PausaDaResposta texto={texto} /> : null}
        </ChatMessageBubble>
      ) : null}

      {semTexto ? (
        <ChatMessageBubble variant="ghost" metadata={rodape}>
          <Text color="secondary">A resposta chegou sem texto.</Text>
        </ChatMessageBubble>
      ) : null}

      {estado === 'erro' ? (
        <ChatMessageBubble variant="ghost" width="100%" metadata={rodape}>
          <Banner
            status="error"
            title="A Resposta Falhou"
            description={erro ?? 'A Athena não conseguiu concluir esta resposta.'}
            endContent={
              aoTentarDeNovo ? (
                <Button
                  label="Tentar de Novo"
                  variant="ghost"
                  icon={<Icon icon={ArrowPathIcon} size="sm" />}
                  onClick={aoTentarDeNovo}
                />
              ) : undefined
            }
          />
        </ChatMessageBubble>
      ) : null}

      {estado === 'pendente' ? (
        <ChatMessageBubble variant="ghost" width="100%" metadata={rodape}>
          <Banner
            status="info"
            title="Resposta em Andamento"
            description="A Athena ainda está respondendo no servidor. Atualize para ver o resultado."
            endContent={
              aoAtualizar ? (
                <Button
                  label="Atualizar"
                  variant="ghost"
                  icon={<Icon icon={ArrowPathIcon} size="sm" />}
                  isLoading={atualizando}
                  onClick={aoAtualizar}
                />
              ) : undefined
            }
          />
        </ChatMessageBubble>
      ) : null}

      {temTexto || semTexto || temAviso ? null : rodape}
    </ChatMessage>
  )
}
