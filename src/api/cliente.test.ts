import { afterEach, expect, test, vi } from 'vitest'
import { api } from './index.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('chama a API em /v1 da origem do app e envia o cookie da sessão', async () => {
  const buscar = vi.fn<(pedido: Request) => Promise<Response>>(
    async () => new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }),
  )
  vi.stubGlobal('fetch', buscar)

  await api.GET('/me')

  const pedido = buscar.mock.calls[0]?.[0]
  expect(pedido?.url).toBe(`${window.location.origin}/v1/me`)
  expect(pedido?.credentials).toBe('include')
})
