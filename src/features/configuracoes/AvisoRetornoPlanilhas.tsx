import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { BotaoConectarPlanilhas } from './BotaoConectarPlanilhas.tsx'
import { textoDoMotivo, type RetornoPlanilhas } from './retornoPlanilhas.ts'
import { ROTA_PLANILHAS } from './rotas.ts'

type Props = {
  retorno: RetornoPlanilhas
}

export function AvisoRetornoPlanilhas({ retorno }: Props) {
  if (retorno.resultado === 'ok') {
    return (
      <Banner
        status="success"
        title="Conta Google Conectada"
        description="Agora escolha quais planilhas a Athena pode ler."
        endContent={<Button label="Escolher Planilhas" href={ROTA_PLANILHAS} />}
        isDismissable
        dismissLabel="Fechar"
      />
    )
  }
  return (
    <Banner
      status="error"
      title="Conta Google Não Conectada"
      description={`${textoDoMotivo(retorno.motivo)} Se já havia uma autorização, ela continua valendo.`}
      endContent={<BotaoConectarPlanilhas label="Tentar de Novo" />}
      isDismissable
      dismissLabel="Fechar"
    />
  )
}
