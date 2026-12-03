import { useState } from 'react'
import { api } from '../../../api/index.ts'
import { useConsulta } from '../../../componentes/index.ts'
import type { Evento } from './formatos.ts'

type PaginaDeEventos = { itens: Evento[]; proximoCursor: string | null }

export function useHistorico() {
  const [cursores, setCursores] = useState<string[]>([])
  const cursor = cursores.at(-1)

  const { consulta, recarregar, atualizando } = useConsulta<PaginaDeEventos>(
    `controle:historico:${cursor ?? ''}`,
    (sinal) =>
      api.GET('/agente/eventos', {
        params: { query: cursor ? { tipo: 'controle_alterado', cursor } : { tipo: 'controle_alterado' } },
        signal: sinal,
      }),
  )

  return {
    consulta,
    atualizando,
    pagina: cursores.length + 1,
    recarregar,
    avancar: (proximo: string) => setCursores((atuais) => [...atuais, proximo]),
    voltar: () => setCursores((atuais) => atuais.slice(0, -1)),
    reiniciar: () => {
      setCursores([])
      recarregar()
    },
  }
}

export type Historico = ReturnType<typeof useHistorico>
