import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { lerRetornoPlanilhas, type RetornoPlanilhas } from './retornoPlanilhas.ts'

export function useRetornoPlanilhas(): RetornoPlanilhas | null {
  const [parametros, definirParametros] = useSearchParams()
  const [retorno] = useState(() => lerRetornoPlanilhas(parametros))

  useEffect(() => {
    if (!parametros.has('planilhas')) return
    const limpos = new URLSearchParams(parametros)
    limpos.delete('planilhas')
    limpos.delete('motivo')
    definirParametros(limpos, { replace: true })
  }, [parametros, definirParametros])

  return retorno
}
