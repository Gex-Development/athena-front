import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import { Theme } from '@astryxdesign/core/theme'
import { useMemo, useState, type ReactNode } from 'react'
import { defaultThemeSlug, themes } from '../astryx-themes.ts'
import './rolagem.css'
import { ContextoModoTema, gravarModoTema, lerModoTema, type ModoTema } from './modo.ts'

export function TemaGex({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<ModoTema>(lerModoTema)

  const valor = useMemo(
    () => ({
      modo,
      definirModo: (novo: ModoTema) => {
        gravarModoTema(novo)
        setModo(novo)
      },
    }),
    [modo],
  )

  return (
    <ContextoModoTema value={valor}>
      <Theme theme={themes[defaultThemeSlug]} mode={modo}>
        {children}
      </Theme>
    </ContextoModoTema>
  )
}

export function TemaEscuro({ children }: { children: ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="dark">
      {children}
    </Theme>
  )
}
