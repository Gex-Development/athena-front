import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import {
  Table,
  proportional,
  useTableSortable,
  useTableSortableState,
  type TableColumn,
  type TableSortComparator,
} from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { LockClosedIcon } from '@heroicons/react/24/outline'
import { api, type Esquemas } from '../../../api/index.ts'
import { CabecalhoPagina, EstadoConsulta, useConsulta } from '../../../componentes/index.ts'
import { EsqueletoTabela } from '../qualidade/EsqueletoTabela.tsx'

type Motivo = Esquemas['ModoMotivo']

const COMPARADORES: Partial<Record<string, TableSortComparator<Motivo>>> = {
  nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  codigo: (a, b) => a.codigo.localeCompare(b.codigo, 'pt-BR'),
}

const COLUNAS: TableColumn<Motivo>[] = [
  {
    key: 'nome',
    header: 'Motivo',
    width: proportional(2, { minWidth: 200 }),
    sortable: true,
    renderCell: (motivo) => (
      <Text weight="medium" maxLines={1}>
        {motivo.nome}
      </Text>
    ),
  },
  {
    key: 'codigo',
    header: 'Código',
    width: proportional(1, { minWidth: 140 }),
    sortable: true,
    renderCell: (motivo) => (
      <Text color="secondary" maxLines={1}>
        {motivo.codigo}
      </Text>
    ),
  },
]

function TabelaMotivos({ motivos }: { motivos: Motivo[] }) {
  const { sortedData, sortConfig } = useTableSortableState<Motivo>({ data: motivos, comparators: COMPARADORES })
  const ordenacao = useTableSortable<Motivo>(sortConfig)

  return (
    <Table<Motivo>
      aria-label="Motivos de contato"
      data={sortedData}
      columns={COLUNAS}
      idKey="codigo"
      density="balanced"
      dividers="rows"
      textOverflow="truncate"
      hasHover
      plugins={{ ordenacao }}
    />
  )
}

function contagemDe(motivos: Motivo[]) {
  const total = motivos.length.toLocaleString('pt-BR')
  return motivos.length === 1 ? `${total} motivo no catálogo.` : `${total} motivos no catálogo.`
}

export default function PaginaTaxonomia() {
  const { consulta, recarregar, atualizando } = useConsulta<Motivo[]>('conhecimento:motivos', (sinal) =>
    api.GET('/agente/motivos', { signal: sinal }),
  )

  return (
    <Layout
      height="fill"
      header={
        <CabecalhoPagina
          titulo="Taxonomia"
          descricao="Catálogo de motivos de contato do cliente."
          acoes={<Token label="Somente Leitura" icon={<Icon icon={LockClosedIcon} size="sm" />} />}
        />
      }
      content={
        <LayoutContent>
          <EstadoConsulta consulta={consulta} aoTentarDeNovo={recarregar} carregando={<EsqueletoTabela />}>
            {(motivos) =>
              motivos.length > 0 ? (
                <VStack gap={3}>
                  <TabelaMotivos motivos={motivos} />
                  <Text type="supporting" color="secondary">
                    {contagemDe(motivos)} Submotivos, autor e data de cada item ainda não têm rota no servidor.
                  </Text>
                </VStack>
              ) : (
                <EmptyState
                  title="Nenhum Motivo no Catálogo"
                  description="O servidor não devolveu motivos. Eles aparecem aqui quando o catálogo tiver motivos cadastrados."
                  actions={<Button label="Atualizar" variant="secondary" isLoading={atualizando} onClick={recarregar} />}
                />
              )
            }
          </EstadoConsulta>
        </LayoutContent>
      }
    />
  )
}
