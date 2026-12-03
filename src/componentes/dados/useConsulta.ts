import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { classificar, MENSAGEM_SEM_SERVIDOR, type Consulta, type RespostaApi } from './consulta.ts'

type Guardado<T> = { chave: string; versao: number; tique: number; consulta: Consulta<T> }

type Opcoes = { intervaloMs?: number }

export function useConsulta<T>(
  chave: string,
  buscar: (sinal: AbortSignal) => Promise<RespostaApi<T>>,
  opcoes: Opcoes = {},
) {
  const [guardado, setGuardado] = useState<Guardado<T> | null>(null)
  const [versao, setVersao] = useState(0)
  const [tique, setTique] = useState(0)
  const aoBuscar = useEffectEvent(buscar)
  const { intervaloMs } = opcoes

  useEffect(() => {
    const controle = new AbortController()
    aoBuscar(controle.signal)
      .then((resposta) => {
        if (!controle.signal.aborted) setGuardado({ chave, versao, tique, consulta: classificar(resposta) })
      })
      .catch(() => {
        if (!controle.signal.aborted) {
          setGuardado({ chave, versao, tique, consulta: { estado: 'erro', mensagem: MENSAGEM_SEM_SERVIDOR } })
        }
      })
    return () => controle.abort()
  }, [chave, versao, tique])

  const daChave = guardado?.chave === chave ? guardado : null
  const emDia = daChave?.versao === versao
  const pendente = !emDia || daChave?.tique !== tique
  const estadoGuardado = daChave?.consulta.estado
  const semAcesso = estadoGuardado === 'sem-sessao' || estadoGuardado === 'sem-permissao'

  useEffect(() => {
    if (!intervaloMs || pendente || semAcesso) return
    const renovar = () => {
      if (document.visibilityState === 'visible') setTique((atual) => atual + 1)
    }
    const relogio = window.setInterval(renovar, intervaloMs)
    document.addEventListener('visibilitychange', renovar)
    return () => {
      window.clearInterval(relogio)
      document.removeEventListener('visibilitychange', renovar)
    }
  }, [intervaloMs, pendente, semAcesso])

  const recarregar = useCallback(() => setVersao((atual) => atual + 1), [])

  const consulta: Consulta<T> =
    daChave && (emDia || daChave.consulta.estado === 'pronto') ? daChave.consulta : { estado: 'carregando' }

  return { consulta, recarregar, atualizando: daChave !== null && pendente }
}
