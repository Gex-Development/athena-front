import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { ArrowPathIcon, LockClosedIcon, RectangleGroupIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { EstadoConsulta, type Consulta } from '../../../componentes/index.ts'
import { CabecalhoSecao } from './CabecalhoSecao.tsx'
import { DialogoModo } from './DialogoModo.tsx'
import { EsqueletoLinhas } from './EsqueletoLinhas.tsx'
import { formatarDataHora, formatarFracao, rotuloDoModo, SEM_VALOR, type ModoMotivo } from './formatos.ts'

type Edicao = { vez: number; aberto: boolean; motivo: ModoMotivo }

const DESCRICAO_DA_SECAO =
  'Todo motivo começa em copiloto. Libere o envio automático motivo a motivo, sempre com justificativa. ' +
  'Saúde, chargeback e fraude ficam travados por regra.'

function CelulaModo({ motivo }: { motivo: ModoMotivo }) {
  return (
    <HStack gap={2} vAlign="center" wrap="wrap">
      <Token label={rotuloDoModo(motivo.modo)} color={motivo.modo === 'automatico' ? 'blue' : 'gray'} />
      {motivo.bloqueadoPorRegra ? (
        <Token label="Travado por Regra" color="orange" icon={<Icon icon={LockClosedIcon} size="sm" />} />
      ) : null}
    </HStack>
  )
}

function CelulaAlteracao({ motivo }: { motivo: ModoMotivo }) {
  const quando = formatarDataHora(motivo.alteradoEm)
  if (!motivo.alteradoPor && !quando) return <Text color="secondary">{SEM_VALOR}</Text>
  return (
    <VStack gap={0}>
      <Text wordBreak="break-word">{motivo.alteradoPor ?? 'Autor não informado'}</Text>
      {quando ? (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {quando}
        </Text>
      ) : null}
    </VStack>
  )
}

function montarColunas(aoTrocar: (motivo: ModoMotivo) => void): TableColumn<ModoMotivo>[] {
  return [
    {
      key: 'nome',
      header: 'Motivo',
      width: proportional(2, { minWidth: 200 }),
      renderCell: (motivo) => (
        <VStack gap={0}>
          <Text weight="semibold">{motivo.nome}</Text>
          <Text type="supporting" color="secondary" wordBreak="break-word">
            {motivo.codigo}
          </Text>
        </VStack>
      ),
    },
    {
      key: 'modo',
      header: 'Modo',
      width: proportional(2, { minWidth: 180 }),
      renderCell: (motivo) => <CelulaModo motivo={motivo} />,
    },
    {
      key: 'semEdicao',
      header: 'Sem Edição em 14 Dias',
      width: pixel(180),
      align: 'end',
      renderCell: (motivo) =>
        typeof motivo.pctSemEdicao14d === 'number' ? (
          <Text hasTabularNumbers>{formatarFracao(motivo.pctSemEdicao14d)}</Text>
        ) : (
          <Text color="secondary">{SEM_VALOR}</Text>
        ),
    },
    {
      key: 'justificativa',
      header: 'Justificativa',
      width: proportional(3, { minWidth: 220 }),
      renderCell: (motivo) =>
        motivo.justificativa ? (
          <Text maxLines={3} hasTruncateTooltip>
            {motivo.justificativa}
          </Text>
        ) : (
          <Text color="secondary">{SEM_VALOR}</Text>
        ),
    },
    {
      key: 'alteracao',
      header: 'Última Alteração',
      width: proportional(2, { minWidth: 200 }),
      renderCell: (motivo) => <CelulaAlteracao motivo={motivo} />,
    },
    {
      key: 'acao',
      header: 'Ação',
      width: pixel(140),
      align: 'end',
      renderCell: (motivo) =>
        motivo.bloqueadoPorRegra ? null : (
          <Button label="Trocar Modo" variant="secondary" size="sm" onClick={() => aoTrocar(motivo)} />
        ),
    },
  ]
}

function resumir(motivos: ModoMotivo[]): string {
  const automaticos = motivos.filter((motivo) => motivo.modo === 'automatico').length
  const travados = motivos.filter((motivo) => motivo.bloqueadoPorRegra).length
  const total = motivos.length.toLocaleString('pt-BR')
  return `${automaticos.toLocaleString('pt-BR')} de ${total} em automático · ${travados.toLocaleString('pt-BR')} com trava de regra`
}

type Props = {
  consulta: Consulta<ModoMotivo[]>
  aoTentarDeNovo: () => void
  aoRecarregar: () => void
}

export function SecaoMotivos({ consulta, aoTentarDeNovo, aoRecarregar }: Props) {
  const [edicao, setEdicao] = useState<Edicao | null>(null)

  const colunas = montarColunas((motivo) =>
    setEdicao((atual) => ({ vez: (atual?.vez ?? 0) + 1, aberto: true, motivo })),
  )

  return (
    <VStack gap={3}>
      <CabecalhoSecao
        titulo="Modo por Motivo"
        descricao={DESCRICAO_DA_SECAO}
        acoes={
          consulta.estado === 'pronto' && consulta.dados.length > 0 ? (
            <Text color="secondary" hasTabularNumbers>
              {resumir(consulta.dados)}
            </Text>
          ) : undefined
        }
      />
      <EstadoConsulta consulta={consulta} aoTentarDeNovo={aoTentarDeNovo} compacto carregando={<EsqueletoLinhas />}>
        {(motivos) =>
          motivos.length === 0 ? (
            <EmptyState
              isCompact
              icon={<Icon icon={RectangleGroupIcon} size="lg" color="secondary" />}
              title="Nenhum Motivo no Catálogo"
              description="O servidor não devolveu motivos. Quando o catálogo tiver motivos, o modo de cada um aparece aqui."
              actions={
                <Button
                  label="Atualizar"
                  variant="secondary"
                  icon={<Icon icon={ArrowPathIcon} size="sm" />}
                  onClick={aoTentarDeNovo}
                />
              }
            />
          ) : (
            <Table<ModoMotivo>
              data={motivos}
              columns={colunas}
              idKey="codigo"
              density="balanced"
              hasHover
              aria-label="Modo por motivo"
            />
          )
        }
      </EstadoConsulta>
      {edicao ? (
        <DialogoModo
          key={edicao.vez}
          motivo={edicao.motivo}
          estaAberto={edicao.aberto}
          aoFechar={() => setEdicao((atual) => (atual ? { ...atual, aberto: false } : atual))}
          aoRecarregar={aoRecarregar}
        />
      ) : null}
    </VStack>
  )
}
