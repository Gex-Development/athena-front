import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { ArrowPathIcon, FunnelIcon, InboxIcon } from '@heroicons/react/24/outline'
import { useSearchParams } from 'react-router'
import { CabecalhoPagina, EstadoConsulta } from '../../../componentes/index.ts'
import { BarraFiltros } from './BarraFiltros.tsx'
import { EsqueletoFila } from './EsqueletoFila.tsx'
import { IndicadorAtualizacao } from './IndicadorAtualizacao.tsx'
import { paraCelula, paraPrioridade } from './rotulos.ts'
import { TabelaFila } from './TabelaFila.tsx'
import { useFila, type DadosFila, type FiltrosFila } from './useFila.ts'

const PARAMETRO_PRIORIDADE = 'prioridade'
const PARAMETRO_CELULA = 'celula'

function resumoDa(dados: DadosFila) {
  const total = dados.itens.length
  if (total === 0 && dados.proximoCursor === null) return null
  const conversas = `${total.toLocaleString('pt-BR')} ${total === 1 ? 'conversa' : 'conversas'}`
  if (dados.proximoCursor === null) return conversas
  return `${conversas} ${total === 1 ? 'carregada' : 'carregadas'}`
}

export default function PaginaFila() {
  const [parametros, setParametros] = useSearchParams()
  const filtros: FiltrosFila = {
    prioridade: paraPrioridade(parametros.get(PARAMETRO_PRIORIDADE)),
    celula: paraCelula(parametros.get(PARAMETRO_CELULA)),
  }
  const temFiltro = filtros.prioridade !== null || filtros.celula !== null
  const { consulta, recarregar, atualizando, atualizandoAPedido, carregandoMais, carregarMais } = useFila(filtros)
  const dadosProntos = consulta.estado === 'pronto' ? consulta.dados : null

  function mudarFiltros(novos: FiltrosFila) {
    const proximos = new URLSearchParams()
    if (novos.prioridade) proximos.set(PARAMETRO_PRIORIDADE, novos.prioridade)
    if (novos.celula) proximos.set(PARAMETRO_CELULA, novos.celula)
    setParametros(proximos, { replace: true })
  }

  const limparFiltros = (
    <Button
      label="Limpar Filtros"
      variant="secondary"
      onClick={() => mudarFiltros({ prioridade: null, celula: null })}
    />
  )

  return (
    <Layout
      height="fill"
      header={
        <CabecalhoPagina
          titulo="Fila ao Vivo"
          descricao="Conversas abertas agora, da prioridade mais alta para a mais baixa."
          acoes={
            <HStack gap={4} vAlign="center">
              <IndicadorAtualizacao
                atualizando={atualizando}
                aPedido={atualizandoAPedido}
                atualizadaEm={dadosProntos?.atualizadaEm ?? null}
                atualizacaoFalhou={dadosProntos?.atualizacaoFalhou ?? false}
              />
              <Button
                label="Atualizar"
                variant="secondary"
                icon={<Icon icon={ArrowPathIcon} size="sm" />}
                onClick={recarregar}
              />
            </HStack>
          }
        />
      }
      content={
        <LayoutContent>
          <VStack gap={4}>
            <BarraFiltros
              filtros={filtros}
              aoMudar={mudarFiltros}
              resumo={dadosProntos ? resumoDa(dadosProntos) : null}
            />
            <EstadoConsulta consulta={consulta} aoTentarDeNovo={recarregar} carregando={<EsqueletoFila />}>
              {(dados) =>
                dados.itens.length > 0 ? (
                  <VStack gap={4}>
                    <TabelaFila itens={dados.itens} />
                    {dados.proximoCursor === null ? null : (
                      <HStack hAlign="center">
                        <Button
                          label="Carregar Mais"
                          variant="secondary"
                          isLoading={carregandoMais}
                          onClick={carregarMais}
                        />
                      </HStack>
                    )}
                  </VStack>
                ) : dados.proximoCursor !== null ? (
                  <EmptyState
                    icon={<Icon icon={InboxIcon} size="lg" color="secondary" />}
                    title={
                      temFiltro ? 'Nenhuma Conversa com Estes Filtros Nestas Páginas' : 'Nenhuma Conversa Nestas Páginas'
                    }
                    description={
                      temFiltro
                        ? 'As páginas carregadas até agora não têm conversas que combinem com os filtros escolhidos, e a fila ainda tem mais páginas.'
                        : 'As páginas carregadas até agora vieram sem conversas, e a fila ainda tem mais páginas.'
                    }
                    actions={
                      <HStack gap={2} hAlign="center" wrap="wrap">
                        <Button
                          label="Carregar Mais"
                          variant="secondary"
                          isLoading={carregandoMais}
                          onClick={carregarMais}
                        />
                        {temFiltro ? limparFiltros : null}
                      </HStack>
                    }
                  />
                ) : temFiltro ? (
                  <EmptyState
                    icon={<Icon icon={FunnelIcon} size="lg" color="secondary" />}
                    title="Nenhuma Conversa com Estes Filtros"
                    description="Nenhuma conversa aberta combina com os filtros escolhidos."
                    actions={limparFiltros}
                  />
                ) : (
                  <EmptyState
                    icon={<Icon icon={InboxIcon} size="lg" color="secondary" />}
                    title="Nenhuma Conversa Aberta"
                    description="A fila está vazia agora. Esta lista se atualiza sozinha quando chegar uma conversa."
                  />
                )
              }
            </EstadoConsulta>
          </VStack>
        </LayoutContent>
      }
    />
  )
}
