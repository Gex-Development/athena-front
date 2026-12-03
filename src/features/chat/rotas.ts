export const ROTA_NOVA_CONVERSA = '/chat'

export const ROTA_LOGIN = '/login'

export function rotaDaConversa(id: string) {
  return `${ROTA_NOVA_CONVERSA}/${encodeURIComponent(id)}`
}
