import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { Text } from '@astryxdesign/core/Text'
import { useState } from 'react'
import { EstadoConsulta, type Consulta } from '../../../componentes/index.ts'
import { CabecalhoSecao } from './CabecalhoSecao.tsx'
import { DialogoParada } from './DialogoParada.tsx'
import { formatarDataHora, type Parada } from './formatos.ts'

type Abertura = { vez: number; aberto: boolean; parar: boolean }

type PropsEstado = {
  parada: Parada
  aoAcionar: () => void
}

function EstadoDaParada({ parada, aoAcionar }: PropsEstado) {
  const quando = formatarDataHora(parada.alteradoEm)
  const temDetalhe = parada.ativo || Boolean(parada.alteradoPor || quando || parada.motivo)

  return (
    <Banner
      status={parada.ativo ? 'warning' : 'success'}
      title={parada.ativo ? 'Agente Parado' : 'Agente em Operação'}
      description={
        parada.ativo
          ? 'Todo o envio automático está suspenso. O agente só sugere respostas em nota privada.'
          : 'O envio automático segue o modo definido para cada motivo.'
      }
      endContent={
        parada.ativo ? (
          <Button label="Retomar o Agente" onClick={aoAcionar} />
        ) : (
          <Button label="Parar o Agente" variant="destructive" onClick={aoAcionar} />
        )
      }
      collapsible={false}
    >
      {temDetalhe ? (
        <MetadataList columns="multi" orientation="vertical" label={{ position: 'top' }}>
          {parada.ativo || parada.alteradoPor ? (
            <MetadataListItem label={parada.ativo ? 'Quem Acionou' : 'Quem Alterou'}>
              <Text wordBreak="break-word">{parada.alteradoPor ?? 'Não informado pelo servidor'}</Text>
            </MetadataListItem>
          ) : null}
          {quando ? (
            <MetadataListItem label="Quando">
              <Text hasTabularNumbers>{quando}</Text>
            </MetadataListItem>
          ) : null}
          {parada.motivo ? (
            <MetadataListItem label="Motivo">
              <Text wordBreak="break-word">{parada.motivo}</Text>
            </MetadataListItem>
          ) : null}
        </MetadataList>
      ) : null}
    </Banner>
  )
}

type Props = {
  consulta: Consulta<Parada>
  aoTentarDeNovo: () => void
  aoRecarregar: () => void
}

export function FaixaParada({ consulta, aoTentarDeNovo, aoRecarregar }: Props) {
  const [abertura, setAbertura] = useState<Abertura>({ vez: 0, aberto: false, parar: true })

  return (
    <VStack gap={3}>
      <CabecalhoSecao
        titulo="Parada do Agente"
        descricao="Suspende todo o envio automático na hora, em todos os motivos."
      />
      <EstadoConsulta
        consulta={consulta}
        aoTentarDeNovo={aoTentarDeNovo}
        compacto
        carregando={
          <VStack role="status" aria-label="Carregando" aria-busy="true">
            <Skeleton height="var(--spacing-12)" />
          </VStack>
        }
      >
        {(parada) => (
          <EstadoDaParada
            parada={parada}
            aoAcionar={() => setAbertura((atual) => ({ vez: atual.vez + 1, aberto: true, parar: !parada.ativo }))}
          />
        )}
      </EstadoConsulta>
      <DialogoParada
        key={abertura.vez}
        parar={abertura.parar}
        estaAberto={abertura.aberto}
        aoFechar={() => setAbertura((atual) => ({ ...atual, aberto: false }))}
        aoRecarregar={aoRecarregar}
      />
    </VStack>
  )
}
