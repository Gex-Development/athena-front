import { ChatMessage, ChatMessageBubble, ChatMessageMetadata } from '@astryxdesign/core/Chat'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { memo } from 'react'
import estilos from './Mensagem.module.css'
import { NomeDoAutor } from './NomeDoAutor.tsx'
import { RespostaDaAthena } from './RespostaDaAthena.tsx'
import { reenviarPergunta } from './sessoes.ts'
import { TextoDoAnalista } from './TextoDoAnalista.tsx'
import type { Turno } from './tipos.ts'

type Props = {
  chave: string
  turno: Turno
  podeTentarDeNovo: boolean
  ultima: boolean
}

export const TurnoAoVivo = memo(function TurnoAoVivo({ chave, turno, podeTentarDeNovo, ultima }: Props) {
  return (
    <>
      <ChatMessage sender="user" name={<NomeDoAutor nome="Você" />} className={estilos.mensagem}>
        <ChatMessageBubble
          metadata={
            <ChatMessageMetadata
              className={turno.estado === 'enviando' ? undefined : estilos.rodape}
              timestamp={<Timestamp value={turno.enviadaEm} format="auto" isLive />}
              status={turno.estado === 'enviando' ? 'sending' : undefined}
            />
          }
        >
          <TextoDoAnalista texto={turno.pergunta} />
        </ChatMessageBubble>
      </ChatMessage>
      <RespostaDaAthena
        texto={turno.texto}
        estado={turno.estado === 'enviando' ? 'transmitindo' : turno.estado}
        etapas={turno.etapas}
        quando={turno.respondidaEm}
        erro={turno.erro}
        ultima={ultima}
        aoTentarDeNovo={podeTentarDeNovo ? () => reenviarPergunta(chave, turno.pergunta) : undefined}
      />
    </>
  )
})
