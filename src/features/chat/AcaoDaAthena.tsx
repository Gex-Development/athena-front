import { useEffect, useState } from 'react'
import estilos from './Acao.module.css'
import { acaoDaResposta, PAUSA_SEM_TEXTO_MS, type ModoDaAcao } from './acao.ts'
import { CAIXA_DA_PENA, TRACOS_DA_PENA } from './pena.ts'
import type { Etapa } from './tipos.ts'

function Indicador({ modo }: { modo: ModoDaAcao }) {
  return (
    <span className={estilos.indicador} aria-hidden="true">
      {modo === 'pensando' ? (
        <span className={estilos.pensador}>
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {modo === 'executando' ? (
        <span className={estilos.pontos}>
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {modo === 'escrevendo' ? (
        <span className={estilos.pena}>
          <svg viewBox={CAIXA_DA_PENA} focusable="false">
            {TRACOS_DA_PENA.map((traco) => (
              <path key={traco.slice(0, 24)} d={traco} />
            ))}
          </svg>
        </span>
      ) : null}
    </span>
  )
}

type PropsDaAcao = {
  etapas: Etapa[]
  temTexto: boolean
}

export function AcaoDaAthena({ etapas, temTexto }: PropsDaAcao) {
  const acao = acaoDaResposta(etapas, temTexto)

  return (
    <div className={estilos.linha} role="status">
      <Indicador modo={acao.modo} />
      <span className={acao.brilha ? `${estilos.rotulo} ${estilos.brilha}` : estilos.rotulo}>{acao.rotulo}</span>
    </div>
  )
}

export function PausaDaResposta({ texto }: { texto: string }) {
  const [textoParado, setTextoParado] = useState<string | null>(null)

  useEffect(() => {
    const relogio = window.setTimeout(() => setTextoParado(texto), PAUSA_SEM_TEXTO_MS)
    return () => window.clearTimeout(relogio)
  }, [texto])

  if (textoParado !== texto) return null

  return (
    <span className={estilos.pausa} aria-hidden="true">
      Pensando…
    </span>
  )
}
