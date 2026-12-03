import type { Esquemas } from '../../../api/index.ts'
import { dolar, inteiro, percentual, percentualDoEixo, segundos, segundosDoEixo } from './formatos.ts'
import { diasDoPeriodo } from './periodo.ts'

export type Indicadores = Esquemas['Indicadores']

export type Totais = Esquemas['IndicadoresDia']

export type ChaveMetrica = Exclude<keyof Totais, 'conversasSemCanal'>

export type Metrica = {
  chave: ChaveMetrica
  rotulo: string
  definicao: string
  legenda: string
  natureza: 'contagem' | 'taxa'
  aceitaDecimais: boolean
  formatar: (valor: number) => string
  formatarEixo: (valor: number) => string
}

export type PontoSerie = { dia: string; valor: number | null }

export const METRICAS: Metrica[] = [
  {
    chave: 'conversas',
    rotulo: 'Conversas',
    definicao: 'Conversas com mensagem recebida no período.',
    legenda: 'Com mensagem recebida',
    natureza: 'contagem',
    aceitaDecimais: false,
    formatar: inteiro,
    formatarEixo: inteiro,
  },
  {
    chave: 'pctConfiancaAlta',
    rotulo: 'Confiança Alta',
    definicao: 'Parte das classificações que saíram com confiança alta. Fica sem valor quando não há classificação.',
    legenda: 'Das classificações do período',
    natureza: 'taxa',
    aceitaDecimais: true,
    formatar: percentual,
    formatarEixo: percentualDoEixo,
  },
  {
    chave: 'latenciaP95Seg',
    rotulo: 'Latência P95',
    definicao: 'Tempo da mensagem recebida ao primeiro desfecho. De cada 100 mensagens, 95 ficam abaixo deste valor.',
    legenda: 'Da mensagem ao primeiro desfecho',
    natureza: 'taxa',
    aceitaDecimais: true,
    formatar: segundos,
    formatarEixo: segundosDoEixo,
  },
  {
    chave: 'custoIaUsd',
    rotulo: 'Custo de IA',
    definicao: 'Soma do custo informado pelas chamadas de IA.',
    legenda: 'Informado pelas chamadas de IA',
    natureza: 'contagem',
    aceitaDecimais: true,
    formatar: dolar,
    formatarEixo: dolar,
  },
  {
    chave: 'devolvidasHumano',
    rotulo: 'Devolvidas ao Humano',
    definicao: 'Vezes em que o agente devolveu a conversa para um analista.',
    legenda: 'Devoluções para um analista',
    natureza: 'contagem',
    aceitaDecimais: false,
    formatar: inteiro,
    formatarEixo: inteiro,
  },
  {
    chave: 'barradasFlood',
    rotulo: 'Barradas por Flood',
    definicao: 'Vezes em que a proteção contra excesso de mensagens barrou a entrada.',
    legenda: 'Entradas barradas pela proteção',
    natureza: 'contagem',
    aceitaDecimais: false,
    formatar: inteiro,
    formatarEixo: inteiro,
  },
  {
    chave: 'falhas',
    rotulo: 'Falhas',
    definicao: 'Execuções do agente que terminaram em falha.',
    legenda: 'Execuções que terminaram em falha',
    natureza: 'contagem',
    aceitaDecimais: false,
    formatar: inteiro,
    formatarEixo: inteiro,
  },
  {
    chave: 'chamadasSemCusto',
    rotulo: 'Chamadas sem Custo',
    definicao: 'Chamadas de IA que não informaram custo. Elas não entram na soma do custo de IA.',
    legenda: 'Fora da soma do custo de IA',
    natureza: 'contagem',
    aceitaDecimais: false,
    formatar: inteiro,
    formatarEixo: inteiro,
  },
]

export function metricaDe(chave: string): Metrica | null {
  return METRICAS.find((metrica) => metrica.chave === chave) ?? null
}

export function montarSerie(indicadores: Indicadores, metrica: Metrica): PontoSerie[] {
  if (indicadores.porDia.length === 0) return []
  const porDia = new Map(indicadores.porDia.map((linha) => [linha.dia, linha]))
  return diasDoPeriodo(indicadores.periodo.de, indicadores.periodo.ate).map((dia) => {
    const linha = porDia.get(dia)
    if (linha) return { dia, valor: linha[metrica.chave] }
    return { dia, valor: metrica.natureza === 'contagem' ? 0 : null }
  })
}

export function temDesenho(serie: PontoSerie[], metrica: Metrica): boolean {
  if (metrica.natureza === 'contagem') return serie.some((ponto) => ponto.valor !== null && ponto.valor > 0)
  return serie.some((ponto) => ponto.valor !== null)
}
