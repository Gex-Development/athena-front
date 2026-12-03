import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { Heading, Text } from '@astryxdesign/core/Text'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { useEffect, useState } from 'react'
import { api, type Esquemas } from '../../api/index.ts'
import { comPrazo, EstadoConsulta, useConsulta, type Consulta } from '../../componentes/index.ts'
import { EsqueletoPainel } from './EsqueletoPainel.tsx'
import { dataHora } from './formatos.ts'
import { MolduraPainel } from './MolduraPainel.tsx'
import { rotuloDoCanal } from './rotulos.ts'
import { SecaoClassificacao } from './SecaoClassificacao.tsx'
import { SecaoPedido } from './SecaoPedido.tsx'
import { SecaoSugestao } from './SecaoSugestao.tsx'

const INTERVALO_MS = 30_000
const PRAZO_DA_LEITURA_MS = 30_000

type Painel = Esquemas['PainelConversa']

type Props = {
  conversaId: number
}

function resumoDoPainel(painel: Painel): string {
  const partes = [
    painel.canal ? rotuloDoCanal(painel.canal) : undefined,
    painel.atualizadoEm ? `Atualizado em ${dataHora(painel.atualizadoEm)}` : undefined,
  ]
  return partes.filter((parte): parte is string => Boolean(parte)).join(' · ')
}

export function PainelDaConversa({ conversaId }: Props) {
  const { consulta, recarregar, atualizando } = useConsulta<Painel>(`painel-conversa:${conversaId}`, (sinal) =>
    comPrazo(
      PRAZO_DA_LEITURA_MS,
      (sinalComPrazo) =>
        api.GET('/chatwoot/conversas/{id}', {
          params: { path: { id: conversaId } },
          signal: sinalComPrazo,
        }),
      sinal,
    ),
  )
  const [ultimoPainel, setUltimoPainel] = useState<Painel | null>(null)
  const [resolvida, setResolvida] = useState<Consulta<Painel> | null>(null)
  if (consulta.estado !== 'carregando' && consulta !== resolvida) {
    setResolvida(consulta)
    if (consulta.estado === 'pronto') setUltimoPainel(consulta.dados)
    else if (consulta.estado !== 'erro') setUltimoPainel(null)
  }
  const atual = consulta.estado === 'carregando' && resolvida?.estado === 'erro' ? resolvida : consulta
  const mantido = atual.estado === 'erro' ? ultimoPainel : null
  const exibida: Consulta<Painel> = mantido ? { estado: 'pronto', dados: mantido } : atual
  const renova = exibida.estado === 'pronto' || exibida.estado === 'erro'
  const resumo = exibida.estado === 'pronto' ? resumoDoPainel(exibida.dados) : ''

  useEffect(() => {
    if (!renova || atualizando) return
    const renovar = () => {
      if (document.visibilityState === 'visible') recarregar()
    }
    const relogio = window.setInterval(renovar, INTERVALO_MS)
    document.addEventListener('visibilitychange', renovar)
    return () => {
      window.clearInterval(relogio)
      document.removeEventListener('visibilitychange', renovar)
    }
  }, [renova, atualizando, recarregar])

  return (
    <MolduraPainel
      cabecalho={
        <VStack gap={0.5}>
          <Heading level={3} accessibilityLevel={1} maxLines={1}>
            {`Conversa #${conversaId}`}
          </Heading>
          {exibida.estado === 'carregando' ? <Skeleton width="64%" height="var(--spacing-4)" /> : null}
          {resumo ? (
            <Text type="supporting" color="secondary" maxLines={1}>
              {resumo}
            </Text>
          ) : null}
        </VStack>
      }
      acao={
        <Button
          label="Atualizar"
          variant="ghost"
          size="sm"
          icon={<Icon icon={ArrowPathIcon} size="sm" />}
          isIconOnly
          isLoading={atualizando}
          isDisabled={exibida.estado === 'carregando'}
          onClick={recarregar}
        />
      }
    >
      <EstadoConsulta consulta={exibida} aoTentarDeNovo={recarregar} carregando={<EsqueletoPainel />} compacto>
        {(painel) => (
          <VStack gap={4}>
            {mantido ? (
              <Banner
                status="warning"
                title="Não Foi Possível Atualizar"
                description="O painel mostra a última leitura e tenta de novo sozinho."
              />
            ) : null}
            <SecaoClassificacao classificacao={painel.classificacao} />
            <SecaoPedido escolhido={painel.pedidoEscolhido} pedidos={painel.pedidos} />
            <SecaoSugestao sugestao={painel.sugestao} />
          </VStack>
        )}
      </EstadoConsulta>
    </MolduraPainel>
  )
}
