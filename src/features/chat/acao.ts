import type { Etapa } from './tipos.ts'

export type ModoDaAcao = 'pensando' | 'executando' | 'escrevendo'

export type Acao = {
  modo: ModoDaAcao
  rotulo: string
  brilha: boolean
}

export const ROTULO_PENSANDO = 'Athena está pensando'
export const ROTULO_RESPONDENDO = 'Respondendo…'
export const PAUSA_SEM_TEXTO_MS = 700

const TIPOS_DE_PENSAMENTO = new Set(['think', 'note'])

function emCurso(etapa: Etapa) {
  return etapa.situacao === 'andando' || etapa.situacao === 'pendente'
}

function comReticencias(rotulo: string) {
  const limpo = rotulo.trim().replace(/(\.{3}|…)$/, '')
  return `${limpo}…`
}

export function acaoDaResposta(etapas: Etapa[], temTexto: boolean): Acao {
  const correndo = etapas.findLast(emCurso)
  const pensamento = correndo?.tipo != null && TIPOS_DE_PENSAMENTO.has(correndo.tipo)
  if (correndo && !pensamento) {
    return { modo: 'executando', rotulo: comReticencias(correndo.rotulo), brilha: !temTexto }
  }
  if (temTexto) return { modo: 'escrevendo', rotulo: ROTULO_RESPONDENDO, brilha: false }
  return { modo: 'pensando', rotulo: correndo ? comReticencias(correndo.rotulo) : ROTULO_PENSANDO, brilha: true }
}
