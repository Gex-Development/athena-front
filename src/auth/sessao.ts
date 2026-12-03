export type Usuario = {
  id: string
  nome: string
  email: string
  papel: 'admin' | 'analista'
  nomeAssinatura: string
}

export const URL_LOGIN_GOOGLE = '/v1/auth/google/start'

export const FALHA_AO_SAIR = 'Não foi possível sair. Tente de novo.'

const FALHA_AO_CONFERIR = 'Não foi possível confirmar a sua sessão.'

export class ErroDeServidor extends Error {
  readonly status: number

  constructor(status: number) {
    super(`O servidor respondeu com o código ${status}.`)
    this.name = 'ErroDeServidor'
    this.status = status
  }
}

export class ErroDeRespostaInvalida extends Error {
  constructor() {
    super('O servidor enviou uma resposta inválida.')
    this.name = 'ErroDeRespostaInvalida'
  }
}

export function textoDaFalhaAoConferir(erro: unknown): string {
  if (erro instanceof ErroDeServidor || erro instanceof ErroDeRespostaInvalida) {
    return `${FALHA_AO_CONFERIR} ${erro.message}`
  }
  return `${FALHA_AO_CONFERIR} Confira a conexão e tente de novo.`
}

export async function buscarUsuario(sinal: AbortSignal): Promise<Usuario | null> {
  const resposta = await fetch('/v1/me', { credentials: 'include', signal: sinal })
  if (resposta.status === 401) return null
  if (!resposta.ok) throw new ErroDeServidor(resposta.status)
  try {
    return (await resposta.json()) as Usuario
  } catch {
    throw new ErroDeRespostaInvalida()
  }
}

export type ResultadoLinkMagico = 'enviado' | 'fora-do-dominio' | 'muitas-tentativas' | 'erro'

export async function enviarLinkMagico(email: string): Promise<ResultadoLinkMagico> {
  const resposta = await fetch('/v1/auth/magic-link', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  if (resposta.status === 204) return 'enviado'
  if (resposta.status === 403) return 'fora-do-dominio'
  if (resposta.status === 429) return 'muitas-tentativas'
  return 'erro'
}

export async function sair(): Promise<void> {
  const resposta = await fetch('/v1/auth/logout', { method: 'POST', credentials: 'include' })
  if (!resposta.ok && resposta.status !== 401) throw new ErroDeServidor(resposta.status)
}
