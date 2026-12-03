import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { api } from '../../../api/index.ts'
import { CabecalhoPagina, useConsulta } from '../../../componentes/index.ts'
import { FaixaParada } from './FaixaParada.tsx'
import type { Corte, ModoMotivo, Parada } from './formatos.ts'
import { SecaoCortes } from './SecaoCortes.tsx'
import { SecaoHistorico } from './SecaoHistorico.tsx'
import { SecaoMotivos } from './SecaoMotivos.tsx'
import { useHistorico } from './useHistorico.ts'

const INTERVALO_DA_PARADA_MS = 30_000

export default function PaginaControle() {
  const parada = useConsulta<Parada>(
    'controle:parada',
    (sinal) => api.GET('/agente/parada', { signal: sinal }),
    { intervaloMs: INTERVALO_DA_PARADA_MS },
  )
  const motivos = useConsulta<ModoMotivo[]>('controle:motivos', (sinal) =>
    api.GET('/agente/motivos', { signal: sinal }),
  )
  const cortes = useConsulta<Corte[]>('controle:cortes', (sinal) => api.GET('/agente/cortes', { signal: sinal }))
  const historico = useHistorico()

  const atualizando = motivos.atualizando || cortes.atualizando || historico.atualizando

  function atualizarTudo() {
    parada.recarregar()
    motivos.recarregar()
    cortes.recarregar()
    historico.reiniciar()
  }

  return (
    <Layout
      height="fill"
      header={
        <CabecalhoPagina
          titulo="Controle"
          descricao="Pare o agente, libere o envio automático motivo a motivo e acompanhe cada alteração."
          acoes={
            <Button
              label="Atualizar"
              variant="secondary"
              icon={<Icon icon={ArrowPathIcon} size="sm" />}
              isLoading={atualizando}
              onClick={atualizarTudo}
            />
          }
        />
      }
      content={
        <LayoutContent>
          <VStack gap={8}>
            <FaixaParada
              consulta={parada.consulta}
              aoTentarDeNovo={parada.recarregar}
              aoRecarregar={() => {
                parada.recarregar()
                historico.reiniciar()
              }}
            />
            <SecaoMotivos
              consulta={motivos.consulta}
              aoTentarDeNovo={motivos.recarregar}
              aoRecarregar={() => {
                motivos.recarregar()
                historico.reiniciar()
              }}
            />
            <SecaoCortes
              consulta={cortes.consulta}
              aoTentarDeNovo={cortes.recarregar}
              aoRecarregar={() => {
                cortes.recarregar()
                historico.reiniciar()
              }}
            />
            <SecaoHistorico historico={historico} />
          </VStack>
        </LayoutContent>
      }
    />
  )
}
