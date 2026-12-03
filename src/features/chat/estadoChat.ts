import { criarArmazem } from './armazem.ts'
import type { SessaoChat, Turno } from './tipos.ts'

export const CHAVE_NOVA = 'nova'

type EstadoChat = {
  dono: string | null
  sessoes: ReadonlyMap<string, SessaoChat>
  rascunhos: ReadonlyMap<string, string>
  nascida: string | null
}

const INICIAL: EstadoChat = { dono: null, sessoes: new Map(), rascunhos: new Map(), nascida: null }

const SESSAO_NOVA: SessaoChat = {
  conversaId: null,
  temporaria: false,
  turnos: [],
  historico: { estado: 'dispensado' },
  aviso: null,
  saidaPedida: false,
}

export const SESSAO_ABRINDO: SessaoChat = { ...SESSAO_NOVA, historico: { estado: 'carregando' } }

export const armazemDoChat = criarArmazem(INICIAL)

export const controles = new Map<string, AbortController>()

export const buscas = new Map<string, number>()

const paradasPedidas = new Map<string, (confirmada: boolean) => void>()

let paginaAberta = false
let nascidaNaRota = false

export const assinarChat = armazemDoChat.assinar

export function chaveDaConversa(id: string) {
  return `c:${id}`
}

export function lerSessao(chave: string): SessaoChat {
  return armazemDoChat.ler().sessoes.get(chave) ?? (chave === CHAVE_NOVA ? SESSAO_NOVA : SESSAO_ABRINDO)
}

export function lerRascunho(chave: string) {
  return armazemDoChat.ler().rascunhos.get(chave) ?? ''
}

export function lerDono() {
  return armazemDoChat.ler().dono
}

export function lerNascida() {
  return armazemDoChat.ler().nascida
}

export function turnoAtivo(sessao: SessaoChat): Turno | null {
  return sessao.turnos.find((turno) => turno.estado === 'enviando' || turno.estado === 'transmitindo') ?? null
}

export function gravarSessao(chave: string, sessao: SessaoChat) {
  const atual = armazemDoChat.ler()
  const sessoes = new Map(atual.sessoes)
  sessoes.set(chave, sessao)
  armazemDoChat.definir({ ...atual, sessoes })
}

export function mudarSessao(chave: string, mudar: (sessao: SessaoChat) => SessaoChat) {
  const sessao = armazemDoChat.ler().sessoes.get(chave)
  if (sessao) gravarSessao(chave, mudar(sessao))
}

export function mudarTurnoAtivo(chave: string, chaveDoTurno: string, mudar: (turno: Turno) => Turno) {
  mudarSessao(chave, (sessao) => ({
    ...sessao,
    turnos: sessao.turnos.map((turno) =>
      turno.chave === chaveDoTurno && (turno.estado === 'enviando' || turno.estado === 'transmitindo')
        ? mudar(turno)
        : turno,
    ),
  }))
}

export function pedirParada(chaveDoTurno: string): Promise<boolean> {
  if (paradasPedidas.has(chaveDoTurno)) return Promise.resolve(true)
  return new Promise((resolver) => {
    paradasPedidas.set(chaveDoTurno, resolver)
  })
}

export function tomarParada(chaveDoTurno: string): ((confirmada: boolean) => void) | null {
  const resolver = paradasPedidas.get(chaveDoTurno) ?? null
  paradasPedidas.delete(chaveDoTurno)
  return resolver
}

export function removerSessao(chave: string, nascida: string | null) {
  const atual = armazemDoChat.ler()
  for (const turno of atual.sessoes.get(chave)?.turnos ?? []) {
    controles.get(turno.chave)?.abort()
    tomarParada(turno.chave)?.(true)
  }
  const sessoes = new Map(atual.sessoes)
  sessoes.delete(chave)
  armazemDoChat.definir({ ...atual, sessoes, nascida })
}

export function reiniciarChat(dono: string) {
  for (const controle of controles.values()) controle.abort()
  controles.clear()
  for (const resolver of paradasPedidas.values()) resolver(true)
  paradasPedidas.clear()
  buscas.clear()
  nascidaNaRota = false
  armazemDoChat.definir({ ...INICIAL, dono })
}

export function definirRascunho(chave: string, texto: string) {
  const atual = armazemDoChat.ler()
  if ((atual.rascunhos.get(chave) ?? '') === texto) return
  const rascunhos = new Map(atual.rascunhos)
  if (texto === '') rascunhos.delete(chave)
  else rascunhos.set(chave, texto)
  armazemDoChat.definir({ ...atual, rascunhos })
}

export function esquecerNascida() {
  nascidaNaRota = false
  const atual = armazemDoChat.ler()
  if (atual.nascida !== null) armazemDoChat.definir({ ...atual, nascida: null })
}

export function nascidaParaARota(conversaId: string): string | null {
  nascidaNaRota = false
  return paginaAberta ? conversaId : null
}

export function deveSeguirNascida(nascida: string, idNaRota: string | undefined) {
  if (idNaRota === nascida) {
    nascidaNaRota = true
    return false
  }
  if (idNaRota === undefined && !nascidaNaRota) return true
  esquecerNascida()
  return false
}

export function abrirPaginaDoChat() {
  paginaAberta = true
}

export function fecharPaginaDoChat() {
  paginaAberta = false
  esquecerNascida()
}
