import createClient from 'openapi-fetch'
import type { components, paths } from './generated/esquema.d.ts'

export const api = createClient<paths>({
  baseUrl: `${window.location.origin}/v1`,
  credentials: 'include',
  fetch: (pedido) => globalThis.fetch(pedido),
})

export type Esquemas = components['schemas']
