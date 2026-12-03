import { useRef, useState } from 'react'
import { api, type Esquemas } from '../../../api/index.ts'
import { comPrazo, falhaDe, useConsulta, type RespostaApi } from '../../../componentes/index.ts'
import { PRIORIDADES, type Celula, type Prioridade } from './rotulos.ts'

export type ItemFila = Esquemas['ItemFila']

export type FiltrosFila = { prioridade: Prioridade | null; celula: Celula | null }

export type DadosFila = {
  itens: ItemFila[]
  proximoCursor: string | null
  paginas: number
  atualizadaEm: number
  atualizacaoFalhou: boolean
}

type UltimaResposta = { chave: string; dados: DadosFila; response: Response }

const INTERVALO_MS = 15_000

const PRAZO_MS = 30_000

const TETO_PAGINAS_VAZIAS = 5

const TETO_PAGINAS_RENOVADAS = 20

function pesoDaPrioridade(prioridade: Prioridade) {
  const posicao = PRIORIDADES.indexOf(prioridade)
  return posicao === -1 ? PRIORIDADES.length : posicao
}

function instanteDaEspera(item: ItemFila) {
  const instante = Date.parse(item.esperandoDesde)
  return Number.isNaN(instante) ? Number.MAX_SAFE_INTEGER : instante
}

function ordemDaFila(a: ItemFila, b: ItemFila) {
  const porPrioridade = pesoDaPrioridade(a.prioridade) - pesoDaPrioridade(b.prioridade)
  if (porPrioridade !== 0) return porPrioridade
  return instanteDaEspera(a) - instanteDaEspera(b)
}

function buscarFila(filtros: FiltrosFila, paginas: number, sinal: AbortSignal): Promise<RespostaApi<DadosFila>> {
  return comPrazo(PRAZO_MS, (sinalComPrazo) => buscarPaginas(filtros, paginas, sinalComPrazo), sinal)
}

async function buscarPaginas(
  filtros: FiltrosFila,
  paginas: number,
  sinal: AbortSignal,
): Promise<RespostaApi<DadosFila>> {
  const vistas = new Set<number>()
  const itens: ItemFila[] = []
  let cursor: string | undefined
  for (let carregadas = 1; ; carregadas += 1) {
    const resposta = await api.GET('/agente/fila', {
      params: {
        query: {
          prioridade: filtros.prioridade ?? undefined,
          celula: filtros.celula ?? undefined,
          cursor,
        },
      },
      signal: sinal,
    })
    if (resposta.data === undefined) return { error: resposta.error, response: resposta.response }
    for (const item of resposta.data.itens) {
      if (vistas.has(item.conversaId)) continue
      vistas.add(item.conversaId)
      itens.push(item)
    }
    const proximoCursor = resposta.data.proximoCursor
    const completou = carregadas >= paginas && itens.length > 0
    const desistiu = carregadas >= paginas + TETO_PAGINAS_VAZIAS
    if (proximoCursor === null || completou || desistiu) {
      return {
        data: {
          itens: itens.sort(ordemDaFila),
          proximoCursor,
          paginas: carregadas,
          atualizadaEm: Date.now(),
          atualizacaoFalhou: false,
        },
        response: resposta.response,
      }
    }
    cursor = proximoCursor
  }
}

function mantendo(ultima: UltimaResposta): RespostaApi<DadosFila> {
  return { data: { ...ultima.dados, atualizacaoFalhou: true }, response: ultima.response }
}

async function buscarMantendo(
  ultima: UltimaResposta | null,
  filtros: FiltrosFila,
  paginas: number,
  sinal: AbortSignal,
): Promise<RespostaApi<DadosFila>> {
  let resposta: RespostaApi<DadosFila>
  try {
    resposta = await buscarFila(filtros, paginas, sinal)
  } catch (erro) {
    if (ultima === null) throw erro
    return mantendo(ultima)
  }
  if (ultima !== null && resposta.data === undefined && falhaDe(resposta)?.estado === 'erro') return mantendo(ultima)
  return resposta
}

export function useFila(filtros: FiltrosFila) {
  const chave = `fila|${filtros.prioridade ?? ''}|${filtros.celula ?? ''}`
  const [pedido, setPedido] = useState({ chave, paginas: 1 })
  const paginas = pedido.chave === chave ? pedido.paginas : 1
  const ultima = useRef<UltimaResposta | null>(null)
  const [aPedido, setAPedido] = useState(false)

  const { consulta, recarregar, atualizando } = useConsulta(
    chave,
    async (sinal) => {
      const daChave = ultima.current?.chave === chave ? ultima.current : null
      const jaCarregadas =
        daChave !== null && daChave.dados.itens.length > 0
          ? Math.min(daChave.dados.paginas, TETO_PAGINAS_RENOVADAS)
          : 0
      const resposta = await buscarMantendo(daChave, filtros, Math.max(paginas, jaCarregadas), sinal)
      if (resposta.data !== undefined && !sinal.aborted) {
        ultima.current = { chave, dados: resposta.data, response: resposta.response }
      }
      return resposta
    },
    { intervaloMs: INTERVALO_MS },
  )

  if (aPedido && !atualizando) setAPedido(false)

  const carregadas = consulta.estado === 'pronto' ? consulta.dados.paginas : 0

  function recarregarAPedido() {
    setAPedido(true)
    recarregar()
  }

  function carregarMais() {
    setPedido({ chave, paginas: carregadas + 1 })
    recarregarAPedido()
  }

  return {
    consulta,
    recarregar: recarregarAPedido,
    atualizando,
    atualizandoAPedido: atualizando && aPedido,
    carregandoMais: atualizando && paginas > carregadas,
    carregarMais,
  }
}
