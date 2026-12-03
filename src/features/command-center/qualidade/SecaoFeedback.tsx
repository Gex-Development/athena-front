import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { api, type Esquemas } from '../../../api/index.ts'
import { EstadoConsulta, useConsulta } from '../../../componentes/index.ts'
import { EsqueletoTabela } from './EsqueletoTabela.tsx'
import { ROTA_CONTROLE } from './rotas.ts'
import { SecaoQualidade } from './SecaoQualidade.tsx'
import { TabelaFeedback } from './TabelaFeedback.tsx'

type Motivo = Esquemas['ModoMotivo']

function resumoDe(motivos: Motivo[]) {
  if (motivos.length === 0) return null
  const automaticos = motivos.filter((motivo) => motivo.modo === 'automatico').length
  const total = motivos.length.toLocaleString('pt-BR')
  const sufixo = motivos.length === 1 ? 'motivo em automático' : 'motivos em automático'
  return `${automaticos.toLocaleString('pt-BR')} de ${total} ${sufixo}`
}

export function SecaoFeedback() {
  const { consulta, recarregar, atualizando } = useConsulta<Motivo[]>('qualidade|motivos', (sinal) =>
    api.GET('/agente/motivos', { signal: sinal }),
  )
  const resumo = consulta.estado === 'pronto' ? resumoDe(consulta.dados) : null

  return (
    <SecaoQualidade
      titulo="Feedback por Motivo"
      descricao="Parcela das respostas sugeridas que seguiu sem edição nos últimos 14 dias, por motivo."
      acoes={
        <HStack gap={4} vAlign="center" wrap="wrap">
          {resumo ? <Text color="secondary">{resumo}</Text> : null}
          <Button
            label="Alterar Modos"
            variant="secondary"
            href={ROTA_CONTROLE}
            tooltip="A troca de modo de cada motivo fica na tela Controle."
          />
        </HStack>
      }
    >
      <EstadoConsulta consulta={consulta} aoTentarDeNovo={recarregar} carregando={<EsqueletoTabela />} compacto>
        {(motivos) =>
          motivos.length > 0 ? (
            <VStack gap={3}>
              <TabelaFeedback motivos={motivos} />
              <Text type="supporting" color="secondary">
                A contagem de votos dos atendentes por motivo ainda não tem rota no servidor.
              </Text>
            </VStack>
          ) : (
            <EmptyState
              isCompact
              title="Nenhum Motivo no Catálogo"
              description="O servidor não devolveu motivos. Eles aparecem aqui quando o catálogo tiver motivos cadastrados."
              actions={<Button label="Atualizar" variant="secondary" isLoading={atualizando} onClick={recarregar} />}
            />
          )
        }
      </EstadoConsulta>
    </SecaoQualidade>
  )
}
