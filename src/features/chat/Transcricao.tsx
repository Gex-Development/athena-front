import { ChatLayout, ChatMessageList } from '@astryxdesign/core/Chat'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline'
import type { ReactNode } from 'react'
import { AvisoDeEnvio } from './AvisoDeEnvio.tsx'
import { Compositor } from './Compositor.tsx'
import { turnoAtivo } from './estadoChat.ts'
import { MensagemSalva } from './MensagemSalva.tsx'
import { enviarMensagem } from './sessoes.ts'
import type { Mensagem, SessaoChat } from './tipos.ts'
import { TurnoAoVivo } from './TurnoAoVivo.tsx'

type Props = {
  chave: string
  conversaId: string | null
  sessao: SessaoChat
  mensagens: Mensagem[]
  aoParar: () => void
}

export function Transcricao({ chave, conversaId, sessao, mensagens, aoParar }: Props) {
  const ativo = turnoAtivo(sessao)
  const idsAoVivo = new Set(sessao.turnos.flatMap((turno) => [turno.idPergunta, turno.idResposta]))
  const salvas = mensagens.filter((mensagem) => !idsAoVivo.has(mensagem.id))
  const ultimoTurno = sessao.turnos.at(-1)
  const ultimaSalva = ultimoTurno ? undefined : salvas.findLast((mensagem) => mensagem.papel === 'assistant')

  const linhas: ReactNode[] = []
  for (const mensagem of salvas) {
    linhas.push(
      <MensagemSalva
        key={`m:${mensagem.id}`}
        mensagem={mensagem}
        conversaId={conversaId}
        ultima={mensagem === ultimaSalva}
      />,
    )
  }
  for (const turno of sessao.turnos) {
    linhas.push(
      <TurnoAoVivo
        key={`t:${turno.chave}`}
        chave={chave}
        turno={turno}
        podeTentarDeNovo={ativo === null && turno === ultimoTurno && turno.estado === 'erro'}
        ultima={turno === ultimoTurno}
      />,
    )
  }

  return (
    <ChatLayout
      density="spacious"
      composer={
        <VStack gap={3}>
          {sessao.aviso ? <AvisoDeEnvio chave={chave} aviso={sessao.aviso} /> : null}
          <Compositor
            chave={chave}
            ocupado={ativo !== null}
            aoEnviar={(texto) => enviarMensagem(chave, texto)}
            aoParar={aoParar}
          />
        </VStack>
      }
      emptyState={
        <EmptyState
          icon={<Icon icon={ChatBubbleLeftRightIcon} size="lg" color="secondary" />}
          title="Conversa sem Mensagens"
          description="Envie uma pergunta para começar."
        />
      }
    >
      {linhas.length > 0 ? <ChatMessageList isStreaming={ativo !== null}>{linhas}</ChatMessageList> : null}
    </ChatLayout>
  )
}
