const url = (import.meta.env.VITE_CHATWOOT_URL as string | undefined)?.trim().replace(/\/+$/, '') || null
const conta = (import.meta.env.VITE_CHATWOOT_CONTA as string | undefined)?.trim() || null

function origemDe(endereco: string | null): string | null {
  if (!endereco) return null
  try {
    return new URL(endereco).origin
  } catch {
    return null
  }
}

export const ORIGEM_CHATWOOT = origemDe(url)

export function estaEmbutido(): boolean {
  return window.parent !== window
}

export function linkDaConversaNoChatwoot(conversaId: number | string): string | null {
  if (!url || !conta) return null
  return `${url}/app/accounts/${conta}/conversations/${conversaId}`
}
