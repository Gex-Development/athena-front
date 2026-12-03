import { Button, type ButtonVariant } from '@astryxdesign/core/Button'
import { useToast } from '@astryxdesign/core/Toast'
import { useEffect, useRef, useState } from 'react'
import { api } from '../../api/index.ts'
import { comPrazo, falhaDe, PrazoEsgotado, textoDaFalha } from '../../componentes/index.ts'
import { ROTA_CONECTAR_PLANILHAS } from './rotas.ts'

const PRAZO_DA_CONFERENCIA_MS = 15_000

type Props = {
  label: string
  variant?: ButtonVariant
}

async function motivoParaNaoConectar(sinal: AbortSignal): Promise<string | null> {
  try {
    const resposta = await comPrazo(
      PRAZO_DA_CONFERENCIA_MS,
      (sinalComPrazo) => api.GET('/integracoes/planilhas/iniciar', { redirect: 'manual', signal: sinalComPrazo }),
      sinal,
    )
    const { type, status } = resposta.response
    if (type === 'opaqueredirect' || (status >= 300 && status < 400)) return null
    const falha = falhaDe(resposta)
    return falha ? textoDaFalha(falha) : 'O servidor respondeu de forma inesperada.'
  } catch (erro) {
    return erro instanceof PrazoEsgotado ? 'O servidor demorou para responder.' : 'Não foi possível falar com o servidor.'
  }
}

export function BotaoConectarPlanilhas({ label, variant }: Props) {
  const showToast = useToast()
  const [conferindo, setConferindo] = useState(false)
  const controleRef = useRef<AbortController | null>(null)

  useEffect(() => {
    function aoMostrarPagina(evento: PageTransitionEvent) {
      if (evento.persisted) setConferindo(false)
    }
    window.addEventListener('pageshow', aoMostrarPagina)
    return () => {
      window.removeEventListener('pageshow', aoMostrarPagina)
      controleRef.current?.abort()
    }
  }, [])

  async function conectar() {
    const controle = new AbortController()
    controleRef.current = controle
    setConferindo(true)
    const motivo = await motivoParaNaoConectar(controle.signal)
    if (controle.signal.aborted) return
    if (motivo === null) {
      window.location.assign(ROTA_CONECTAR_PLANILHAS)
      return
    }
    setConferindo(false)
    showToast({ body: motivo, type: 'error', uniqueID: 'planilhas-conectar' })
  }

  return <Button label={label} variant={variant} isLoading={conferindo} onClick={() => void conectar()} />
}
