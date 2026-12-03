import { createContext, useContext } from 'react'
import type { Usuario } from './sessao.ts'

export type Sessao = {
  usuario: Usuario
  encerrar: () => Promise<void>
}

export const ContextoSessao = createContext<Sessao | null>(null)

export function useSessao(): Sessao {
  const sessao = useContext(ContextoSessao)
  if (!sessao) throw new Error('useSessao só funciona dentro de ExigeSessao')
  return sessao
}
