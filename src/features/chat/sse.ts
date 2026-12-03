export type EventoDoStream = {
  nome: string
  dados: string
}

export const EVENTOS_TERMINAIS: ReadonlySet<string> = new Set(['done', 'error'])

const EVENTO_PADRAO = 'message'

function completo(nome: string, dados: string[]) {
  return dados.length > 0 || EVENTOS_TERMINAIS.has(nome)
}

export async function* lerEventos(
  corpo: ReadableStream<Uint8Array>,
  aoReceber?: () => void,
): AsyncGenerator<EventoDoStream> {
  const leitor = corpo.getReader()
  const decodificador = new TextDecoder()
  let pendente = ''
  let nome = EVENTO_PADRAO
  let dados: string[] = []

  try {
    let leitura = await leitor.read()
    while (!leitura.done) {
      aoReceber?.()
      pendente += decodificador.decode(leitura.value, { stream: true })
      const terminaEmRetorno = pendente.endsWith('\r')
      const linhas = (terminaEmRetorno ? pendente.slice(0, -1) : pendente).split(/\r\n|\n|\r/)
      pendente = (linhas.pop() ?? '') + (terminaEmRetorno ? '\r' : '')

      for (const linha of linhas) {
        if (linha === '') {
          if (completo(nome, dados)) yield { nome, dados: dados.join('\n') }
          nome = EVENTO_PADRAO
          dados = []
          continue
        }
        if (linha.startsWith(':')) continue
        const corte = linha.indexOf(':')
        const campo = corte === -1 ? linha : linha.slice(0, corte)
        const bruto = corte === -1 ? '' : linha.slice(corte + 1)
        const valor = bruto.startsWith(' ') ? bruto.slice(1) : bruto
        if (campo === 'event') nome = valor
        else if (campo === 'data') dados.push(valor)
      }

      leitura = await leitor.read()
    }
    if (pendente === '\r' && completo(nome, dados)) yield { nome, dados: dados.join('\n') }
  } finally {
    leitor.cancel().catch(() => undefined)
  }
}
