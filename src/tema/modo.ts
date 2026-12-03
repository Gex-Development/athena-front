import { createContext, useContext } from 'react'

export type ModoTema = 'light' | 'dark' | 'system'

const CHAVE = 'athena.tema'

export function lerModoTema(): ModoTema {
  try {
    const salvo = window.localStorage.getItem(CHAVE)
    return salvo === 'light' || salvo === 'dark' || salvo === 'system' ? salvo : 'dark'
  } catch {
    return 'dark'
  }
}

export function gravarModoTema(modo: ModoTema) {
  try {
    window.localStorage.setItem(CHAVE, modo)
  } catch {
    return
  }
}

type ValorModoTema = { modo: ModoTema; definirModo: (modo: ModoTema) => void }

export const ContextoModoTema = createContext<ValorModoTema>({ modo: 'dark', definirModo: () => {} })

export function useModoTema(): ValorModoTema {
  return useContext(ContextoModoTema)
}
