import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { Table, pixel, proportional, type TableColumn } from '@astryxdesign/core/Table'
import { Heading, Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { LockClosedIcon } from '@heroicons/react/24/outline'
import type { Esquemas } from '../../../api/index.ts'
import { EstadoConsulta, type Consulta } from '../../../componentes/index.ts'
import { ouSemValor, percentual } from './formatos.ts'

type Motivo = Esquemas['ModoMotivo']

type Props = { consulta: Consulta<Motivo[]>; aoTentarDeNovo: () => void }

const ROTA_CONTROLE = '/command-center/controle'

const ALTURA_DA_ESPERA = 200

function Modo({ modo }: { modo: Motivo['modo'] }) {
  if (modo === 'automatico') return <Token label="Automático" color="blue" />
  if (modo === 'copiloto') return <Token label="Copiloto" />
  return <Token label={String(modo)} />
}

function Bloqueio({ bloqueado }: { bloqueado: boolean }) {
  if (!bloqueado) return <Text color="secondary">Sem Bloqueio</Text>
  return (
    <HStack gap={2} vAlign="center">
      <Icon icon={LockClosedIcon} size="sm" color="secondary" />
      <Text>Só Copiloto</Text>
    </HStack>
  )
}

const COLUNAS: TableColumn<Motivo>[] = [
  {
    key: 'nome',
    header: 'Motivo',
    width: proportional(2),
    renderCell: (linha) => (
      <VStack gap={0}>
        <Text weight="medium">{linha.nome}</Text>
        <Text type="supporting" color="secondary">
          {linha.codigo}
        </Text>
      </VStack>
    ),
  },
  { key: 'modo', header: 'Modo', width: pixel(160), renderCell: (linha) => <Modo modo={linha.modo} /> },
  {
    key: 'semEdicao',
    header: 'Sem Edição em 14 Dias',
    width: proportional(1),
    align: 'end',
    renderCell: (linha) => ouSemValor(linha.pctSemEdicao14d, percentual),
  },
  {
    key: 'bloqueadoPorRegra',
    header: 'Bloqueio por Regra',
    width: proportional(1),
    renderCell: (linha) => <Bloqueio bloqueado={linha.bloqueadoPorRegra} />,
  },
]

export function SecaoMotivos({ consulta, aoTentarDeNovo }: Props) {
  return (
    <VStack gap={4}>
      <HStack gap={3} vAlign="center" wrap="wrap">
        <StackItem size="fill">
          <VStack gap={0.5}>
            <Heading level={3} accessibilityLevel={2}>
              Motivos e Modo
            </Heading>
            <Text color="secondary">
              Como o agente atua em cada motivo do catálogo. Motivo bloqueado por regra nunca vai para o automático.
            </Text>
          </VStack>
        </StackItem>
        <Button label="Abrir Controle" variant="secondary" href={ROTA_CONTROLE} />
      </HStack>
      <EstadoConsulta
        consulta={consulta}
        aoTentarDeNovo={aoTentarDeNovo}
        compacto
        carregando={<Skeleton height={ALTURA_DA_ESPERA} />}
      >
        {(motivos) => (
          <Table
            data={motivos}
            columns={COLUNAS}
            idKey="codigo"
            density="compact"
            dividers="rows"
            hasHover
            emptyState={
              <EmptyState
                isCompact
                title="Nenhum Motivo no Catálogo"
                description="O servidor não devolveu nenhum motivo do catálogo."
              />
            }
          />
        )}
      </EstadoConsulta>
    </VStack>
  )
}
