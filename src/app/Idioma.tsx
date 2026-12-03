import { InternationalizationProvider } from '@astryxdesign/core/i18n'
import mensagensPtBr from '@astryxdesign/core/locales/pt-BR.generated.js'
import type { ReactNode } from 'react'

const IDIOMA = 'pt-BR'
const MENSAGENS = { [IDIOMA]: mensagensPtBr }

export function Idioma({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale={IDIOMA} messages={MENSAGENS}>
      {children}
    </InternationalizationProvider>
  )
}
