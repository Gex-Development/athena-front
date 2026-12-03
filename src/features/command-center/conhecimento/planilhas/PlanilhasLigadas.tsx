import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { Link } from '@astryxdesign/core/Link'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { proportional, Table, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { QuestionMarkCircleIcon, TableCellsIcon } from '@heroicons/react/24/outline'
import { linkDaPlanilha } from './ids.ts'
import type { PlanilhaLigada, Salvamento } from './salvamento.ts'

type Props = {
  salvamento: Salvamento | null
}

const COLUNAS: TableColumn<PlanilhaLigada>[] = [
  {
    key: 'nome',
    header: 'Planilha',
    width: proportional(2),
    renderCell: (planilha) => (
      <Link href={linkDaPlanilha(planilha.id)} isExternalLink newTabLabel="(abre em nova aba)" maxLines={1}>
        {planilha.nome}
      </Link>
    ),
  },
  {
    key: 'id',
    header: 'ID',
    width: proportional(3),
    renderCell: (planilha) => (
      <Text type="code" color="secondary" maxLines={1}>
        {planilha.id}
      </Text>
    ),
  },
]

export function PlanilhasLigadas({ salvamento }: Props) {
  if (!salvamento) {
    return (
      <EmptyState
        isCompact
        headingLevel={3}
        icon={<Icon icon={QuestionMarkCircleIcon} size="lg" color="secondary" />}
        title="Lista Atual Desconhecida"
        description="O servidor ainda não informa quais planilhas já estão ligadas. A lista aparece aqui depois que você salvar e some ao recarregar a página."
      />
    )
  }

  return (
    <VStack gap={4}>
      <Text color="secondary">
        Esta é a última lista salva nesta sessão. Ela some ao recarregar a página, porque o servidor ainda não informa a
        lista atual.
      </Text>
      <MetadataList orientation="horizontal">
        <MetadataListItem label="Salva por">{salvamento.autor}</MetadataListItem>
        <MetadataListItem label="Salva em">
          <Timestamp value={salvamento.em} format="date_time" />
        </MetadataListItem>
      </MetadataList>
      {salvamento.planilhas.length === 0 ? (
        <EmptyState
          isCompact
          headingLevel={3}
          icon={<Icon icon={TableCellsIcon} size="lg" color="secondary" />}
          title="Nenhuma Planilha Ligada"
          description="A Athena não lê nenhuma planilha agora. Salve uma lista para voltar a ligar."
        />
      ) : (
        <Table<PlanilhaLigada>
          aria-label="Planilhas ligadas"
          data={salvamento.planilhas}
          columns={COLUNAS}
          idKey="id"
          density="balanced"
          dividers="rows"
        />
      )}
    </VStack>
  )
}
