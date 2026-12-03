import { useTheme } from '@astryxdesign/core/theme'
import { useMemo } from 'react'

export const ALTURA_GRAFICO = 300

export const ALTURA_MINIGRAFICO = 40

export function useCoresGrafico() {
  const { token } = useTheme()
  return useMemo(
    () => ({
      serie: token('--color-data-categorical-blue'),
      grade: token('--color-border'),
      realce: token('--color-overlay-hover'),
      texto: token('--color-text-secondary'),
      tamanhoDoTexto: token('--font-size-sm'),
    }),
    [token],
  )
}
