import { Button } from '@astryxdesign/core/Button'
import { Divider } from '@astryxdesign/core/Divider'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { AvisoRetornoPlanilhas } from './AvisoRetornoPlanilhas.tsx'
import { BotaoConectarPlanilhas } from './BotaoConectarPlanilhas.tsx'
import { MolduraPagina } from './MolduraPagina.tsx'
import { ROTA_PLANILHAS } from './rotas.ts'
import { SecaoConfiguracao } from './SecaoConfiguracao.tsx'
import { SituacaoSemInformacao } from './SituacaoSemInformacao.tsx'
import { useRetornoPlanilhas } from './useRetornoPlanilhas.ts'

export default function PaginaIntegracoes() {
  const retorno = useRetornoPlanilhas()

  return (
    <MolduraPagina
      titulo="Integrações"
      descricao="Fontes de dados que a Athena consulta para atender."
      larguraConteudo={960}
    >
      <VStack gap={4}>
        {retorno ? <AvisoRetornoPlanilhas retorno={retorno} /> : null}
        <SecaoConfiguracao titulo="Planilhas Google" descricao="Planilhas da equipe que a Athena lê.">
          <SituacaoSemInformacao />
          <Text color="secondary">
            O servidor ainda não informa se há uma conta conectada. O Google pede a leitura das planilhas e do Drive,
            e as duas permissões precisam ser aceitas. Uma nova autorização substitui a anterior.
          </Text>
          <HStack gap={2} wrap="wrap">
            <BotaoConectarPlanilhas label="Conectar Conta Google" variant="primary" />
            <Button label="Escolher Planilhas" href={ROTA_PLANILHAS} />
          </HStack>
        </SecaoConfiguracao>
        <Divider />
        <SecaoConfiguracao titulo="Chatwoot" descricao="Conversas do atendimento, lidas pela API do Chatwoot.">
          <SituacaoSemInformacao />
          <Text color="secondary">
            O acesso é definido na configuração do servidor. A situação aparece aqui quando o servidor passar a
            informá-la.
          </Text>
        </SecaoConfiguracao>
        <Divider />
        <SecaoConfiguracao
          titulo="Lake de Pedidos"
          descricao="Pedidos, estornos e envios, consultados no data lake da GEX."
        >
          <SituacaoSemInformacao />
          <Text color="secondary">
            O acesso é definido na configuração do servidor. A situação aparece aqui quando o servidor passar a
            informá-la.
          </Text>
        </SecaoConfiguracao>
      </VStack>
    </MolduraPagina>
  )
}
