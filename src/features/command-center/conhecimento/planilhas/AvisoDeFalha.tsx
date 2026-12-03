import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { SEM_CONFIRMACAO, type FalhaAoSalvar } from './salvamento.ts'

type Props = {
  falha: FalhaAoSalvar
}

function comPontoFinal(texto: string) {
  const limpo = texto.trim()
  return /[.!?]$/.test(limpo) ? limpo : `${limpo}.`
}

function BotaoIntegracoes() {
  return <Button label="Abrir Integrações" variant="secondary" size="sm" href="/configuracoes/integracoes" />
}

export function AvisoDeFalha({ falha }: Props) {
  if (falha.semSessao) {
    return (
      <Banner
        role="alert"
        status="error"
        title="Sessão Encerrada"
        description={`${comPontoFinal(falha.texto)} A lista não foi salva.`}
        endContent={<Button label="Entrar" variant="secondary" size="sm" href="/login" />}
      />
    )
  }
  if (falha.codigo === SEM_CONFIRMACAO) {
    return <Banner role="alert" status="warning" title="Sem Confirmação do Servidor" description={falha.texto} />
  }
  if (falha.codigo === 'nao_configurada') {
    return (
      <Banner
        role="alert"
        status="warning"
        title="Integração Não Configurada"
        description={`${comPontoFinal(falha.texto)} Esse ajuste é feito na configuração do servidor, e conectar a conta do Google não resolve. A lista não foi salva.`}
      />
    )
  }
  if (falha.codigo === 'google_error') {
    const semIndicarQual =
      falha.enviadas > 1
        ? ' Se a falha for de uma planilha, o servidor não informa qual: salve uma por vez para descobrir.'
        : ''
    return (
      <Banner
        role="alert"
        status="error"
        title="Falha ao Conferir no Google"
        description={`${comPontoFinal(falha.texto)} Nada foi alterado: a lista anterior continua valendo.${semIndicarQual}`}
        endContent={<BotaoIntegracoes />}
      />
    )
  }
  return <Banner role="alert" status="error" title="Não Foi Possível Salvar" description={falha.texto} />
}
