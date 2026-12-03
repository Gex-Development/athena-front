import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { Layout, LayoutContent, LayoutPanel, VStack } from '@astryxdesign/core/Layout'
import { proportional, type TableColumn } from '@astryxdesign/core/Table'
import { Heading } from '@astryxdesign/core/Text'
import { DocumentTextIcon, PlusIcon } from '@heroicons/react/24/outline'
import { CabecalhoPagina } from '../../../componentes/index.ts'
import { TabelaIndisponivel } from './TabelaIndisponivel.tsx'

const COLUNAS: TableColumn<Record<string, unknown>>[] = [
  { key: 'titulo', header: 'Título', width: proportional(2) },
  { key: 'autor', header: 'Autor', width: proportional(1, { minWidth: 80 }) },
  { key: 'data', header: 'Data', width: proportional(1, { minWidth: 80 }) },
]

export default function PaginaMemoriaEquipe() {
  const estreita = useMediaQuery('(max-width: 1024px)', true)

  return (
    <Layout
      height="fill"
      header={
        <CabecalhoPagina
          titulo="Memória da Equipe"
          descricao="Regras e orientações que a Athena consulta antes de redigir cada resposta."
          acoes={
            <Button
              label="Novo Item"
              variant="primary"
              icon={<Icon icon={PlusIcon} size="sm" />}
              isDisabled
              tooltip="Ainda não disponível no servidor."
            />
          }
        />
      }
      content={
        <LayoutContent padding={0}>
          <TabelaIndisponivel
            rotulo="Itens da memória da equipe"
            colunas={COLUNAS}
            descricao="O servidor ainda não guarda a memória da equipe."
          />
        </LayoutContent>
      }
      end={
        estreita ? undefined : (
          <LayoutPanel width={380} padding={4} hasDivider role="complementary" label="Leitura do item">
            <VStack gap={4}>
              <Heading level={3} accessibilityLevel={2}>
                Leitura do Item
              </Heading>
              <EmptyState
                isCompact
                headingLevel={3}
                icon={<Icon icon={DocumentTextIcon} size="lg" color="secondary" />}
                title="Nenhum Item Aberto"
                description="O texto do item, o autor e a data ficam neste painel."
              />
            </VStack>
          </LayoutPanel>
        )
      }
    />
  )
}
