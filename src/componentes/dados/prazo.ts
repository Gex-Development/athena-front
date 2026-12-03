export class PrazoEsgotado extends Error {
  constructor() {
    super('O servidor não respondeu dentro do prazo.')
    this.name = 'PrazoEsgotado'
  }
}

export function comPrazo<T>(
  prazoMs: number,
  chamar: (sinal: AbortSignal) => Promise<T>,
  sinalDeFora?: AbortSignal,
): Promise<T> {
  const controle = new AbortController()
  return new Promise<T>((resolver, rejeitar) => {
    const soltar = () => {
      window.clearTimeout(relogio)
      sinalDeFora?.removeEventListener('abort', aoCancelarDeFora)
    }
    const interromper = (motivo: unknown) => {
      soltar()
      controle.abort()
      rejeitar(motivo)
    }
    const aoCancelarDeFora = () => interromper(sinalDeFora?.reason)
    const relogio = window.setTimeout(() => interromper(new PrazoEsgotado()), prazoMs)
    if (sinalDeFora?.aborted) aoCancelarDeFora()
    else sinalDeFora?.addEventListener('abort', aoCancelarDeFora, { once: true })
    new Promise<T>((entregar) => entregar(chamar(controle.signal))).then(
      (valor) => {
        soltar()
        resolver(valor)
      },
      (erro: unknown) => {
        soltar()
        rejeitar(erro)
      },
    )
  })
}
