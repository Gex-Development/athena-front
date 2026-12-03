import { api } from '../../api/index.ts'
import { classificar, type Consulta } from '../../componentes/index.ts'
import { criarArmazem } from './armazem.ts'
import { SEM_SERVIDOR } from './texto.ts'
import type { Conversa } from './tipos.ts'

export type ListaDeConversas = {
  consulta: Consulta<Conversa[]>
  proximoCursor: string | null
  paginas: number
  carregandoMais: boolean
  falhaAoCarregarMais: boolean
}

type Pagina = { itens: Conversa[]; proximoCursor: string | null }

const INICIAL: ListaDeConversas = {
  consulta: { estado: 'carregando' },
  proximoCursor: null,
  paginas: 0,
  carregandoMais: false,
  falhaAoCarregarMais: false,
}

const armazem = criarArmazem(INICIAL)

const apagadas = new Set<string>()

let dono: string | null = null
let ficha = 0

export const assinarConversas = armazem.assinar

export const lerConversas = armazem.ler

async function buscarPagina(cursor: string | undefined): Promise<Consulta<Pagina>> {
  try {
    return classificar(await api.GET('/conversations', { params: { query: { cursor } } }))
  } catch {
    return { estado: 'erro', mensagem: SEM_SERVIDOR }
  }
}

async function buscarPrimeiraPagina() {
  ficha += 1
  const minha = ficha
  const pagina = await buscarPagina(undefined)
  if (minha !== ficha) return
  const atual = armazem.ler()

  if (pagina.estado !== 'pronto') {
    if (atual.consulta.estado !== 'pronto') armazem.definir({ ...INICIAL, consulta: pagina })
    return
  }

  const { proximoCursor } = pagina.dados
  const itens = pagina.dados.itens.filter((conversa) => !apagadas.has(conversa.id))
  if (atual.consulta.estado !== 'pronto' || atual.paginas <= 1) {
    armazem.definir({ ...INICIAL, consulta: { estado: 'pronto', dados: itens }, proximoCursor, paginas: 1 })
    return
  }

  const recentes = new Set(itens.map((conversa) => conversa.id))
  const anteriores = atual.consulta.dados.filter((conversa) => !recentes.has(conversa.id))
  armazem.definir({ ...atual, consulta: { estado: 'pronto', dados: [...itens, ...anteriores] } })
}

export function iniciarConversas(idDoDono: string) {
  if (dono !== idDoDono) {
    dono = idDoDono
    apagadas.clear()
    armazem.definir(INICIAL)
  }
  void buscarPrimeiraPagina()
}

export function recarregarConversas() {
  if (armazem.ler().consulta.estado !== 'pronto') armazem.definir(INICIAL)
  void buscarPrimeiraPagina()
}

export async function carregarMaisConversas() {
  const antes = armazem.ler()
  if (antes.consulta.estado !== 'pronto' || !antes.proximoCursor || antes.carregandoMais) return
  armazem.definir({ ...antes, carregandoMais: true, falhaAoCarregarMais: false })

  const donoDoPedido = dono
  const pagina = await buscarPagina(antes.proximoCursor)
  const atual = armazem.ler()
  if (donoDoPedido !== dono || atual.consulta.estado !== 'pronto') return

  if (pagina.estado !== 'pronto') {
    armazem.definir({ ...atual, carregandoMais: false, falhaAoCarregarMais: true })
    return
  }

  const conhecidas = new Set(atual.consulta.dados.map((conversa) => conversa.id))
  const novas = pagina.dados.itens.filter(
    (conversa) => !conhecidas.has(conversa.id) && !apagadas.has(conversa.id),
  )
  armazem.definir({
    consulta: { estado: 'pronto', dados: [...atual.consulta.dados, ...novas] },
    proximoCursor: pagina.dados.proximoCursor,
    paginas: atual.paginas + 1,
    carregandoMais: false,
    falhaAoCarregarMais: false,
  })
}

export function removerConversa(id: string) {
  apagadas.add(id)
  const atual = armazem.ler()
  if (atual.consulta.estado !== 'pronto') return
  const dados = atual.consulta.dados.filter((conversa) => conversa.id !== id)
  armazem.definir({ ...atual, consulta: { estado: 'pronto', dados } })
}
