export const MAXIMO_DE_PLANILHAS = 5

const ID_VALIDO = /^[A-Za-z0-9_-]{25,128}$/
const ID_NO_CAMINHO = /\/d\/([A-Za-z0-9_-]+)/g
const ID_NA_CONSULTA = /[?&]id=([A-Za-z0-9_-]+)/g
const OUTRO_TIPO_DE_ARQUIVO = /\/(document|presentation|forms)\//
const SEPARADORES = /[\s,;]+/

export type Leitura =
  | { estado: 'vazio' }
  | { estado: 'invalido' }
  | { estado: 'varios' }
  | { estado: 'repetido' }
  | { estado: 'valido'; id: string; veioDeLink: boolean }

type Achado = { tipo: 'nenhum' } | { tipo: 'varios' } | { tipo: 'um'; id: string }

function capturas(texto: string, expressao: RegExp): string[] {
  return [...texto.matchAll(expressao)].flatMap((achado) => (achado[1] === undefined ? [] : [achado[1]]))
}

function procurar(texto: string): Achado {
  const limpo = texto.trim()
  if (ID_VALIDO.test(limpo)) return { tipo: 'um', id: limpo }
  if (OUTRO_TIPO_DE_ARQUIVO.test(limpo)) return { tipo: 'nenhum' }
  const soltos = limpo.split(SEPARADORES).filter((pedaco) => ID_VALIDO.test(pedaco))
  const doCaminho = capturas(limpo, ID_NO_CAMINHO)
  const daConsulta = capturas(limpo, ID_NA_CONSULTA)
  if (new Set([...soltos, ...doCaminho, ...daConsulta]).size > 1) return { tipo: 'varios' }
  const achado = doCaminho[0] ?? daConsulta[0]
  return achado !== undefined && ID_VALIDO.test(achado) ? { tipo: 'um', id: achado } : { tipo: 'nenhum' }
}

export function idDaPlanilha(texto: string): string | null {
  const achado = procurar(texto)
  return achado.tipo === 'um' ? achado.id : null
}

export function lerCampos(textos: string[]): Leitura[] {
  const vistos = new Set<string>()
  return textos.map((texto): Leitura => {
    const limpo = texto.trim()
    if (limpo === '') return { estado: 'vazio' }
    const achado = procurar(limpo)
    if (achado.tipo === 'varios') return { estado: 'varios' }
    if (achado.tipo === 'nenhum') return { estado: 'invalido' }
    if (vistos.has(achado.id)) return { estado: 'repetido' }
    vistos.add(achado.id)
    return { estado: 'valido', id: achado.id, veioDeLink: achado.id !== limpo }
  })
}

export function idsDe(leituras: Leitura[]): string[] {
  return leituras.flatMap((leitura) => (leitura.estado === 'valido' ? [leitura.id] : []))
}

export function linkDaPlanilha(id: string): string {
  return `https://docs.google.com/spreadsheets/d/${id}`
}
