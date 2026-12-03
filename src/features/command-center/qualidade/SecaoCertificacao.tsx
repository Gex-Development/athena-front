import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { HStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { api, type Esquemas } from '../../../api/index.ts'
import { EstadoConsulta, useConsulta } from '../../../componentes/index.ts'
import { EsqueletoTabela } from './EsqueletoTabela.tsx'
import { ROTA_CONTROLE } from './rotas.ts'
import { SecaoQualidade } from './SecaoQualidade.tsx'
import { TabelaCortes } from './TabelaCortes.tsx'

type Corte = Esquemas['Corte']

function resumoDe(cortes: Corte[]) {
  if (cortes.length === 0) return null
  const certificadas = cortes.filter((corte) => Boolean(corte.certificadaEm)).length
  const total = cortes.length.toLocaleString('pt-BR')
  const sufixo = cortes.length === 1 ? 'pergunta certificada' : 'perguntas certificadas'
  return `${certificadas.toLocaleString('pt-BR')} de ${total} ${sufixo}`
}

export function SecaoCertificacao() {
  const { consulta, recarregar, atualizando } = useConsulta<Corte[]>('qualidade|cortes', (sinal) =>
    api.GET('/agente/cortes', { signal: sinal }),
  )
  const resumo = consulta.estado === 'pronto' ? resumoDe(consulta.dados) : null

  return (
    <SecaoQualidade
      titulo="Certificação por Pergunta"
      descricao="Situação de cada pergunta do catálogo e os cortes de confiança em vigor."
      acoes={
        <HStack gap={4} vAlign="center" wrap="wrap">
          {resumo ? <Text color="secondary">{resumo}</Text> : null}
          <Button
            label="Ajustar Cortes"
            variant="secondary"
            href={ROTA_CONTROLE}
            tooltip="O ajuste dos cortes fica na tela Controle."
          />
        </HStack>
      }
    >
      <EstadoConsulta consulta={consulta} aoTentarDeNovo={recarregar} carregando={<EsqueletoTabela />} compacto>
        {(cortes) =>
          cortes.length > 0 ? (
            <TabelaCortes cortes={cortes} />
          ) : (
            <EmptyState
              isCompact
              title="Nenhuma Pergunta com Corte"
              description="O servidor não devolveu perguntas. Elas aparecem aqui quando o catálogo tiver cortes de confiança."
              actions={<Button label="Atualizar" variant="secondary" isLoading={atualizando} onClick={recarregar} />}
            />
          )
        }
      </EstadoConsulta>
    </SecaoQualidade>
  )
}
