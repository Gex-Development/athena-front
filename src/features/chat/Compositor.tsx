import {
  ChatComposer,
  ChatComposerInput,
  ChatSendButton,
  type ChatComposerInputHandle,
} from '@astryxdesign/core/Chat'
import { useMergedRefs } from '@astryxdesign/core/hooks'
import { isFocusDetached } from '@astryxdesign/core/utils'
import { useEffect, useRef, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { definirRascunho } from './estadoChat.ts'
import { useRascunho } from './hooks.ts'
import { LIMITE_DO_TEXTO } from './sessoes.ts'

type Props = {
  chave: string
  ocupado: boolean
  aoEnviar: (texto: string) => void
  aoParar?: () => void
  refDaEntrada?: Ref<ChatComposerInputHandle>
  acoesDoRodape?: ReactNode
}

const AVISO_DE_LIMITE = `A mensagem passou de ${LIMITE_DO_TEXTO.toLocaleString('pt-BR')} caracteres.`

export function Compositor({ chave, ocupado, aoEnviar, aoParar, refDaEntrada, acoesDoRodape }: Props) {
  const rascunho = useRascunho(chave)
  const entrada = useRef<ChatComposerInputHandle>(null)
  const refDoCampo = useMergedRefs(entrada, refDaEntrada)
  const tamanho = rascunho.trim().length
  const longo = tamanho > LIMITE_DO_TEXTO

  useEffect(() => {
    if (document.hasFocus() && isFocusDetached()) entrada.current?.focus()
  }, [])

  const aoTeclar = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.key !== 'Enter' || evento.shiftKey || evento.nativeEvent.isComposing) return
    if (ocupado || longo) evento.preventDefault()
  }

  return (
    <ChatComposer
      value={rascunho}
      onChange={(texto) => definirRascunho(chave, texto)}
      onSubmit={aoEnviar}
      onStop={aoParar}
      isStopShown={ocupado}
      placeholder="Pergunte à Athena"
      input={<ChatComposerInput handleRef={refDoCampo} label="Mensagem para a Athena" onKeyDown={aoTeclar} />}
      footerActions={acoesDoRodape}
      sendButton={<ChatSendButton isDisabled={tamanho === 0 || longo} />}
      status={longo ? { type: 'error', message: AVISO_DE_LIMITE } : undefined}
    />
  )
}
