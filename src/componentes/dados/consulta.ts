export type Consulta<T> =
  | { estado: 'carregando' }
  | { estado: 'pronto'; dados: T }
  | { estado: 'indisponivel' }
  | { estado: 'sem-sessao' }
  | { estado: 'sem-permissao' }
  | { estado: 'erro'; mensagem: string }

export type Falha = Exclude<Consulta<never>, { estado: 'carregando' | 'pronto' }>

export type RespostaApi<T> = { data?: T; error?: unknown; response: Response }

const STATUS_SEM_ROTA = new Set([404, 405, 501])

export const MENSAGEM_SEM_SERVIDOR = 'Não foi possível falar com o servidor.'

function codigoDoErro(erro: unknown): string | null {
  if (typeof erro !== 'object' || erro === null) return null
  const codigo = (erro as { code?: unknown }).code
  return typeof codigo === 'string' ? codigo : null
}

function textoDoErro(erro: unknown): string | null {
  if (typeof erro !== 'object' || erro === null) return null
  const texto = (erro as { error?: unknown }).error
  return typeof texto === 'string' ? texto : null
}

function semRota(erro: unknown): boolean {
  if (typeof erro !== 'object' || erro === null) return false
  return typeof (erro as { detail?: unknown }).detail === 'string' && codigoDoErro(erro) === null
}

export function falhaDe(resposta: RespostaApi<unknown>): Falha | null {
  const { response, error } = resposta
  if (response.ok) return null
  if (response.status === 401) return { estado: 'sem-sessao' }
  if (response.status === 403) return { estado: 'sem-permissao' }
  if (STATUS_SEM_ROTA.has(response.status) && semRota(error)) return { estado: 'indisponivel' }
  return { estado: 'erro', mensagem: textoDoErro(error) ?? `O servidor respondeu com o código ${response.status}.` }
}

export function classificar<T>(resposta: RespostaApi<T>): Consulta<T> {
  const falha = falhaDe(resposta)
  if (falha) return falha
  if (resposta.data === undefined) return { estado: 'erro', mensagem: 'O servidor respondeu sem dados.' }
  return { estado: 'pronto', dados: resposta.data }
}

export function textoDaFalha(falha: Falha): string {
  if (falha.estado === 'indisponivel') return 'Ainda não disponível: o servidor não tem esta função.'
  if (falha.estado === 'sem-sessao') return 'Sua sessão expirou. Entre de novo.'
  if (falha.estado === 'sem-permissao') return 'Seu acesso não permite esta ação.'
  return falha.mensagem
}

export function codigoDaFalha(resposta: RespostaApi<unknown>): string | null {
  return resposta.response.ok ? null : codigoDoErro(resposta.error)
}
