export type RetornoPlanilhas = { resultado: 'ok' } | { resultado: 'erro'; motivo: string | null }

const SEM_AUTORIZACAO_COMPLETA = 'O Google voltou sem a autorização completa.'
const GOOGLE_SEM_RESPOSTA = 'O Google não respondeu como esperado.'

const TEXTO_POR_MOTIVO = new Map<string, string>([
  ['access_denied', 'A autorização foi recusada na tela do Google.'],
  ['invalid_client', 'O acesso ao Google está configurado de forma incorreta no servidor.'],
  ['escopo', 'A conta não liberou a leitura das planilhas e do Drive. Conecte de novo e permita as duas.'],
  ['sem_codigo', SEM_AUTORIZACAO_COMPLETA],
  ['sem_token', SEM_AUTORIZACAO_COMPLETA],
  ['network', GOOGLE_SEM_RESPOSTA],
  ['bad_response', GOOGLE_SEM_RESPOSTA],
  ['too_large', GOOGLE_SEM_RESPOSTA],
  ['gravacao', 'O servidor não conseguiu guardar a autorização.'],
])

const CODIGO_LEGIVEL = /^[a-z0-9_.-]{1,60}$/i

export function lerRetornoPlanilhas(parametros: URLSearchParams): RetornoPlanilhas | null {
  const resultado = parametros.get('planilhas')
  if (resultado === 'ok') return { resultado: 'ok' }
  if (resultado === 'erro') return { resultado: 'erro', motivo: parametros.get('motivo') }
  return null
}

export function textoDoMotivo(motivo: string | null): string {
  if (!motivo || motivo === 'error') return 'A conexão não foi concluída.'
  const conhecido = TEXTO_POR_MOTIVO.get(motivo)
  if (conhecido) return conhecido
  if (CODIGO_LEGIVEL.test(motivo)) return `A conexão não foi concluída (código ${motivo}).`
  return 'A conexão não foi concluída.'
}
