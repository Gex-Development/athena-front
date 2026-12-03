import { useToast } from '@astryxdesign/core/Toast'
import { useSyncExternalStore } from 'react'
import { assinarConversas, lerConversas } from './conversas.ts'
import { assinarChat, lerDono, lerNascida, lerRascunho, lerSessao } from './estadoChat.ts'
import { pedirNovaConversa } from './sessoes.ts'

const ENVIO_EM_ANDAMENTO =
  'A primeira mensagem ainda está sendo enviada. Pare o envio ou espere a resposta começar para abrir outra conversa.'

export function useNovaConversa() {
  const showToast = useToast()

  return () => {
    if (pedirNovaConversa()) return
    showToast({ body: ENVIO_EM_ANDAMENTO, type: 'info', uniqueID: 'chat-nova-conversa' })
  }
}

export function useConversas() {
  return useSyncExternalStore(assinarConversas, lerConversas)
}

export function useDonoDoChat() {
  return useSyncExternalStore(assinarChat, lerDono)
}

export function useSessaoChat(chave: string) {
  return useSyncExternalStore(assinarChat, () => lerSessao(chave))
}

export function useRascunho(chave: string) {
  return useSyncExternalStore(assinarChat, () => lerRascunho(chave))
}

export function useConversaNascida() {
  return useSyncExternalStore(assinarChat, lerNascida)
}
