import { useCallback, useEffect, useState } from 'react'
import { ORIGEM_CHATWOOT } from '../../componentes/index.ts'
import { conversaDaMensagem } from './contexto-chatwoot.ts'

const PEDIDO_DE_CONTEXTO = 'chatwoot-dashboard-app:fetch-info'
const ESPERA_MS = 4000

export type ContextoChatwoot =
  | { estado: 'fora-do-chatwoot' }
  | { estado: 'origem-nao-configurada' }
  | { estado: 'aguardando' }
  | { estado: 'sem-resposta' }
  | { estado: 'conversa'; conversaId: number }

function estaEmbutido(): boolean {
  return window.parent !== window
}

export function useConversaDoChatwoot() {
  const [embutido] = useState(estaEmbutido)
  const [conversaId, setConversaId] = useState<number | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const [tentativaEsgotada, setTentativaEsgotada] = useState<number | null>(null)

  const origemConfigurada = ORIGEM_CHATWOOT !== null
  const escutando = embutido && origemConfigurada

  useEffect(() => {
    const origem = ORIGEM_CHATWOOT
    if (!escutando || origem === null) return
    function aoReceber(evento: MessageEvent) {
      if (evento.origin !== origem || evento.source !== window.parent) return
      const recebida = conversaDaMensagem(evento.data)
      if (recebida !== null) setConversaId(recebida)
    }
    window.addEventListener('message', aoReceber)
    return () => window.removeEventListener('message', aoReceber)
  }, [escutando])

  useEffect(() => {
    const origem = ORIGEM_CHATWOOT
    if (!escutando || origem === null) return
    window.parent.postMessage(PEDIDO_DE_CONTEXTO, origem)
    const relogio = window.setTimeout(() => setTentativaEsgotada(tentativa), ESPERA_MS)
    return () => window.clearTimeout(relogio)
  }, [escutando, tentativa])

  const pedirDeNovo = useCallback(() => setTentativa((atual) => atual + 1), [])

  let contexto: ContextoChatwoot
  if (!embutido) contexto = { estado: 'fora-do-chatwoot' }
  else if (!origemConfigurada) contexto = { estado: 'origem-nao-configurada' }
  else if (conversaId !== null) contexto = { estado: 'conversa', conversaId }
  else if (tentativaEsgotada === tentativa) contexto = { estado: 'sem-resposta' }
  else contexto = { estado: 'aguardando' }

  return { contexto, origemConfigurada, pedirDeNovo }
}
