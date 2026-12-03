import type { DateRange } from '@astryxdesign/core/DateRangeInput'
import { Divider } from '@astryxdesign/core/Divider'
import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { useState } from 'react'
import { api } from '../../../api/index.ts'
import { CabecalhoPagina, EstadoConsulta, useConsulta } from '../../../componentes/index.ts'
import type { FiltroCanal } from './canais.ts'
import { EsqueletoVisaoGeral } from './EsqueletoVisaoGeral.tsx'
import { FiltrosVisaoGeral } from './FiltrosVisaoGeral.tsx'
import type { ChaveMetrica } from './metricas.ts'
import { PainelIndicadores } from './PainelIndicadores.tsx'
import { periodoInicial } from './periodo.ts'
import { SecaoMotivos } from './SecaoMotivos.tsx'

export default function PaginaVisaoGeral() {
  const [periodo, setPeriodo] = useState<DateRange>(periodoInicial)
  const [canal, setCanal] = useState<FiltroCanal>('todos')
  const [chaveDaSerie, setChaveDaSerie] = useState<ChaveMetrica>('conversas')

  const indicadores = useConsulta(`indicadores:${periodo.start}:${periodo.end}:${canal}`, (sinal) =>
    api.GET('/agente/indicadores', {
      params: { query: { de: periodo.start, ate: periodo.end, canal: canal === 'todos' ? undefined : canal } },
      signal: sinal,
    }),
  )
  const motivos = useConsulta('motivos', (sinal) => api.GET('/agente/motivos', { signal: sinal }))

  const estado = indicadores.consulta.estado
  const comAcesso = estado !== 'sem-sessao' && estado !== 'sem-permissao'

  function atualizar() {
    indicadores.recarregar()
    motivos.recarregar()
  }

  return (
    <Layout
      height="fill"
      header={
        <CabecalhoPagina
          titulo="Visão Geral"
          descricao="Números do agente por período e canal. Os dias são contados em UTC."
          acoes={
            <FiltrosVisaoGeral
              periodo={periodo}
              canal={canal}
              atualizando={indicadores.atualizando || motivos.atualizando}
              aoMudarPeriodo={setPeriodo}
              aoMudarCanal={setCanal}
              aoAtualizar={atualizar}
            />
          }
        />
      }
      content={
        <LayoutContent>
          <VStack gap={6}>
            <EstadoConsulta
              consulta={indicadores.consulta}
              aoTentarDeNovo={indicadores.recarregar}
              carregando={<EsqueletoVisaoGeral />}
            >
              {(dados) => (
                <PainelIndicadores
                  indicadores={dados}
                  canal={canal}
                  chaveDaSerie={chaveDaSerie}
                  aoMudarChaveDaSerie={setChaveDaSerie}
                />
              )}
            </EstadoConsulta>
            {comAcesso ? (
              <>
                <Divider />
                <SecaoMotivos consulta={motivos.consulta} aoTentarDeNovo={motivos.recarregar} />
              </>
            ) : null}
          </VStack>
        </LayoutContent>
      }
    />
  )
}
