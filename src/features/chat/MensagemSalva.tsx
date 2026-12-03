import { ChatMessage, ChatMessageBubble, ChatMessageMetadata } from '@astryxdesign/core/Chat'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { useToast } from '@astryxdesign/core/Toast'
import { memo, useState } from 'react'
import { recarregarHistorico } from './historico.ts'
import estilos from './Mensagem.module.css'
import { NomeDoAutor } from './NomeDoAutor.tsx'
import { RespostaDaAthena } from './RespostaDaAthena.tsx'
import { TextoDoAnalista } from './TextoDoAnalista.tsx'
import type { EstadoDaResposta, Etapa, Mensagem } from './tipos.ts'

type Props = {
  mensagem: Mensagem
  conversaId: string | null
  ultima: boolean
}

const SEM_ETAPAS: Etapa[] = []

const ESTADO_DO_STATUS: Record<NonNullable<Mensagem['status']>, EstadoDaResposta> = {
  done: 'concluido',
  error: 'erro',
  stopped: 'parado',
  pending: 'pendente',
}

export const MensagemSalva = memo(function MensagemSalva({ mensagem, conversaId, ultima }: Props) {
  const [atualizando, setAtualizando] = useState(false)
  const showToast = useToast()

  const atualizar = async (id: string) => {
    setAtualizando(true)
    const motivo = await recarregarHistorico(id)
    setAtualizando(false)
    if (motivo === null) return
    showToast({
      body: `A conversa não foi atualizada. ${motivo}`,
      type: 'error',
      uniqueID: `chat-atualizar-${id}`,
    })
  }

  if (mensagem.papel === 'user') {
    return (
      <ChatMessage sender="user" name={<NomeDoAutor nome="Você" />} className={estilos.mensagem}>
        <ChatMessageBubble
          metadata={
            <ChatMessageMetadata
              className={estilos.rodape}
              timestamp={<Timestamp value={mensagem.criadaEm} format="auto" isLive />}
            />
          }
        >
          <TextoDoAnalista texto={mensagem.texto} />
        </ChatMessageBubble>
      </ChatMessage>
    )
  }

  return (
    <RespostaDaAthena
      texto={mensagem.texto}
      estado={ESTADO_DO_STATUS[mensagem.status ?? 'done']}
      etapas={SEM_ETAPAS}
      quando={mensagem.criadaEm}
      erro={null}
      ultima={ultima}
      aoAtualizar={conversaId === null ? undefined : () => void atualizar(conversaId)}
      atualizando={atualizando}
    />
  )
})
