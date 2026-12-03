import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { ArrowPathIcon, ChevronLeftIcon, ChevronRightIcon, ListBulletIcon } from '@heroicons/react/24/outline'
import { EstadoConsulta } from '../../../componentes/index.ts'
import { CabecalhoSecao } from './CabecalhoSecao.tsx'
import { EsqueletoLinhas } from './EsqueletoLinhas.tsx'
import { formatarDataHora, SEM_VALOR, textoDoDado, type Evento } from './formatos.ts'
import type { Historico } from './useHistorico.ts'

const CHAVES_PRINCIPAIS = new Set(['alvo', 'valor'])

function detalhesDe(evento: Evento): string {
  return Object.entries(evento.dados)
    .filter(([chave]) => !CHAVES_PRINCIPAIS.has(chave))
    .map(([chave, valor]) => `${chave}: ${textoDoDado(valor)}`)
    .join(' · ')
}

function montarColunas(comDetalhes: boolean): TableColumn<Evento>[] {
  const colunas: TableColumn<Evento>[] = [
    {
      key: 'emUtc',
      header: 'Quando',
      width: pixel(170),
      renderCell: (evento) => <Text hasTabularNumbers>{formatarDataHora(evento.emUtc) ?? SEM_VALOR}</Text>,
    },
    {
      key: 'alvo',
      header: 'O Que Mudou',
      width: proportional(2, { minWidth: 200 }),
      renderCell: (evento) => (
        <Text weight="semibold" wordBreak="break-word">
          {textoDoDado(evento.dados['alvo'])}
        </Text>
      ),
    },
    {
      key: 'valor',
      header: 'Novo Valor',
      width: proportional(2, { minWidth: 160 }),
      renderCell: (evento) => <Text wordBreak="break-word">{textoDoDado(evento.dados['valor'])}</Text>,
    },
  ]
  if (comDetalhes) {
    colunas.push({
      key: 'detalhes',
      header: 'Detalhes',
      width: proportional(3, { minWidth: 220 }),
      renderCell: (evento) => (
        <Text color="secondary" maxLines={3} hasTruncateTooltip>
          {detalhesDe(evento) || SEM_VALOR}
        </Text>
      ),
    })
  }
  return colunas
}

type Props = {
  historico: Historico
}

export function SecaoHistorico({ historico }: Props) {
  const { consulta, pagina, recarregar, avancar, voltar } = historico

  return (
    <VStack gap={3}>
      <CabecalhoSecao
        titulo="Histórico de Alterações"
        descricao="Trocas de modo, paradas e ajustes de corte, da alteração mais recente para a mais antiga."
      />
      <EstadoConsulta consulta={consulta} aoTentarDeNovo={recarregar} compacto carregando={<EsqueletoLinhas />}>
        {({ itens, proximoCursor }) => (
          <VStack gap={3}>
            {itens.length === 0 ? (
              <EmptyState
                isCompact
                icon={<Icon icon={ListBulletIcon} size="lg" color="secondary" />}
                title={pagina === 1 ? 'Nenhuma Alteração Registrada' : 'Sem Alterações Mais Antigas'}
                description={
                  pagina === 1
                    ? 'Trocas de modo, paradas e ajustes de corte aparecem aqui quando o servidor registra o evento.'
                    : 'Não há alterações anteriores a esta página.'
                }
                actions={
                  pagina === 1 ? (
                    <Button
                      label="Atualizar"
                      variant="secondary"
                      icon={<Icon icon={ArrowPathIcon} size="sm" />}
                      onClick={recarregar}
                    />
                  ) : undefined
                }
              />
            ) : (
              <Table<Evento>
                data={itens}
                columns={montarColunas(itens.some((evento) => detalhesDe(evento) !== ''))}
                idKey="id"
                density="balanced"
                hasHover
                aria-label="Histórico de alterações"
              />
            )}
            {pagina > 1 || proximoCursor ? (
              <HStack gap={2} vAlign="center" hAlign="end" wrap="wrap">
                <Text color="secondary" hasTabularNumbers>
                  {`Página ${pagina.toLocaleString('pt-BR')}`}
                </Text>
                <Button
                  label="Mais Recentes"
                  variant="secondary"
                  size="sm"
                  icon={<Icon icon={ChevronLeftIcon} size="sm" />}
                  isDisabled={pagina === 1}
                  onClick={voltar}
                />
                <Button
                  label="Mais Antigas"
                  variant="secondary"
                  size="sm"
                  endContent={<Icon icon={ChevronRightIcon} size="sm" />}
                  isDisabled={!proximoCursor}
                  onClick={() => {
                    if (proximoCursor) avancar(proximoCursor)
                  }}
                />
              </HStack>
            ) : null}
          </VStack>
        )}
      </EstadoConsulta>
    </VStack>
  )
}
