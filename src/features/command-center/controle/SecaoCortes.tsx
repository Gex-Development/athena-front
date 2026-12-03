import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { pixel, proportional, Table, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { Token } from '@astryxdesign/core/Token'
import { AdjustmentsHorizontalIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { EstadoConsulta, type Consulta } from '../../../componentes/index.ts'
import { CabecalhoSecao } from './CabecalhoSecao.tsx'
import { DialogoCorte } from './DialogoCorte.tsx'
import { EsqueletoLinhas } from './EsqueletoLinhas.tsx'
import { formatarCorte, formatarDia, type Corte } from './formatos.ts'

type Edicao = { vez: number; aberto: boolean; corte: Corte }

function montarColunas(aoAjustar: (corte: Corte) => void): TableColumn<Corte>[] {
  return [
    {
      key: 'pergunta',
      header: 'Pergunta',
      width: proportional(2, { minWidth: 160 }),
      renderCell: (corte) => (
        <Text weight="semibold" wordBreak="break-word">
          {corte.pergunta}
        </Text>
      ),
    },
    {
      key: 'alto',
      header: 'Corte Alto',
      width: pixel(140),
      align: 'end',
      renderCell: (corte) => <Text hasTabularNumbers>{formatarCorte(corte.alto)}</Text>,
    },
    {
      key: 'baixo',
      header: 'Corte Baixo',
      width: pixel(140),
      align: 'end',
      renderCell: (corte) => <Text hasTabularNumbers>{formatarCorte(corte.baixo)}</Text>,
    },
    {
      key: 'certificadaEm',
      header: 'Certificação',
      width: proportional(2, { minWidth: 180 }),
      renderCell: (corte) => {
        const dia = formatarDia(corte.certificadaEm)
        return dia ? (
          <Text hasTabularNumbers>{`Certificada em ${dia}`}</Text>
        ) : (
          <Token label="Sem Certificação" color="gray" />
        )
      },
    },
    {
      key: 'acao',
      header: 'Ação',
      width: pixel(120),
      align: 'end',
      renderCell: (corte) =>
        corte.certificadaEm ? (
          <Button label="Ajustar" variant="secondary" size="sm" onClick={() => aoAjustar(corte)} />
        ) : null,
    },
  ]
}

type Props = {
  consulta: Consulta<Corte[]>
  aoTentarDeNovo: () => void
  aoRecarregar: () => void
}

export function SecaoCortes({ consulta, aoTentarDeNovo, aoRecarregar }: Props) {
  const [edicao, setEdicao] = useState<Edicao | null>(null)

  const colunas = montarColunas((corte) =>
    setEdicao((atual) => ({ vez: (atual?.vez ?? 0) + 1, aberto: true, corte })),
  )

  return (
    <VStack gap={3}>
      <CabecalhoSecao
        titulo="Cortes de Confiança"
        descricao="Corte alto e corte baixo de cada pergunta do catálogo. Só perguntas já certificadas aceitam ajuste."
      />
      <EstadoConsulta consulta={consulta} aoTentarDeNovo={aoTentarDeNovo} compacto carregando={<EsqueletoLinhas />}>
        {(cortes) =>
          cortes.length === 0 ? (
            <EmptyState
              isCompact
              icon={<Icon icon={AdjustmentsHorizontalIcon} size="lg" color="secondary" />}
              title="Nenhum Corte Definido"
              description="O servidor não devolveu cortes. Quando as perguntas do catálogo tiverem cortes, eles aparecem aqui."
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
            <Table<Corte>
              data={cortes}
              columns={colunas}
              idKey="pergunta"
              density="balanced"
              hasHover
              aria-label="Cortes de confiança"
            />
          )
        }
      </EstadoConsulta>
      {edicao ? (
        <DialogoCorte
          key={edicao.vez}
          corte={edicao.corte}
          estaAberto={edicao.aberto}
          aoFechar={() => setEdicao((atual) => (atual ? { ...atual, aberto: false } : atual))}
          aoRecarregar={aoRecarregar}
        />
      ) : null}
    </VStack>
  )
}
