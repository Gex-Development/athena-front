const ID_EM_TEXTO = /^[1-9]\d{0,14}$/

function idDeConversa(valor: unknown): number | null {
  if (typeof valor === 'number') return Number.isSafeInteger(valor) && valor > 0 ? valor : null
  if (typeof valor === 'string' && ID_EM_TEXTO.test(valor)) return Number(valor)
  return null
}

function campo(objeto: unknown, nome: string): unknown {
  if (typeof objeto !== 'object' || objeto === null) return undefined
  return (objeto as Record<string, unknown>)[nome]
}

export function conversaDaMensagem(dado: unknown): number | null {
  if (typeof dado !== 'string') return null
  let mensagem: unknown
  try {
    mensagem = JSON.parse(dado)
  } catch {
    return null
  }
  if (campo(mensagem, 'event') !== 'appContext') return null
  return idDeConversa(campo(campo(campo(mensagem, 'data'), 'conversation'), 'id'))
}

export function conversaDoEndereco(parametro: string | null): number | null {
  return parametro === null ? null : idDeConversa(parametro.trim())
}
