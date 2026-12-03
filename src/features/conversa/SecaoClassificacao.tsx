import { HStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Text } from '@astryxdesign/core/Text'
import type { Esquemas } from '../../api/index.ts'
import { porcento } from './formatos.ts'
import { confiancaDe, rotuloDaCelula, varianteDaPrioridade, type VarianteStatus } from './rotulos.ts'
import { SecaoPainel } from './SecaoPainel.tsx'

type Props = {
  classificacao: Esquemas['Classificacao']
}

function ValorComStatus({ variante, rotulo }: { variante: VarianteStatus; rotulo: string }) {
  return (
    <HStack gap={1.5} vAlign="center">
      <StatusDot variant={variante} label={rotulo} />
      <Text>{rotulo}</Text>
    </HStack>
  )
}

export function SecaoClassificacao({ classificacao }: Props) {
  const { motivo, submotivo, provavel, celula, prioridade, risco, irritacao, versaoCatalogo } = classificacao
  const confianca = confiancaDe(classificacao.confianca)

  return (
    <SecaoPainel titulo="Classificação">
      <MetadataList>
        {motivo ? (
          <MetadataListItem label="Motivo">
            <Text weight="semibold" wordBreak="break-word">
              {motivo}
            </Text>
          </MetadataListItem>
        ) : null}
        {!motivo && provavel ? (
          <MetadataListItem label="Motivo Provável">
            <Text weight="semibold" wordBreak="break-word">
              {provavel}
            </Text>
          </MetadataListItem>
        ) : null}
        {!motivo && !provavel ? (
          <MetadataListItem label="Motivo">
            <Text color="secondary">Sem motivo definido</Text>
          </MetadataListItem>
        ) : null}
        {submotivo ? <MetadataListItem label="Submotivo">{submotivo}</MetadataListItem> : null}
        <MetadataListItem label="Confiança">
          <ValorComStatus variante={confianca.variante} rotulo={confianca.rotulo} />
        </MetadataListItem>
        {celula ? <MetadataListItem label="Célula">{rotuloDaCelula(celula)}</MetadataListItem> : null}
        {prioridade ? (
          <MetadataListItem label="Prioridade">
            <ValorComStatus variante={varianteDaPrioridade(prioridade)} rotulo={prioridade} />
          </MetadataListItem>
        ) : null}
        {typeof risco === 'number' ? <MetadataListItem label="Risco">{porcento(risco)}</MetadataListItem> : null}
        {typeof irritacao === 'number' ? (
          <MetadataListItem label="Irritação">{`${irritacao.toLocaleString('pt-BR')} de 5`}</MetadataListItem>
        ) : null}
        <MetadataListItem label="Catálogo">{versaoCatalogo}</MetadataListItem>
      </MetadataList>
    </SecaoPainel>
  )
}
