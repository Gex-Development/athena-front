import type { Esquemas } from '../../../api/index.ts'

export type Modo = Esquemas['Modo']

const ROTULOS: Readonly<Record<string, string>> = {
  copiloto: 'Copiloto',
  automatico: 'Automático',
} satisfies Record<Modo, string>

export function rotuloDoModo(modo: string): string {
  return ROTULOS[modo] ?? modo
}
