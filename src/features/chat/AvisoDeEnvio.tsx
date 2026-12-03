import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { apresentacaoDoAviso, type AcaoDoAviso, type AvisoEnvio } from './avisos.ts'
import { useRascunho } from './hooks.ts'
import { ROTA_LOGIN, ROTA_NOVA_CONVERSA } from './rotas.ts'
import { dispensarAviso, LIMITE_DO_TEXTO, pedirNovaConversaComRascunho, reenviarRascunho } from './sessoes.ts'

type Props = {
  chave: string
  aviso: AvisoEnvio
}

const SEM_TEXTO = 'Escreva a mensagem no campo abaixo para enviar.'
const TEXTO_LONGO = 'Reduza a mensagem no campo abaixo para enviar.'

function BotaoTentar({ chave }: { chave: string }) {
  const tamanho = useRascunho(chave).trim().length
  const vazio = tamanho === 0
  const longo = tamanho > LIMITE_DO_TEXTO
  const motivo = vazio ? SEM_TEXTO : longo ? TEXTO_LONGO : undefined

  return (
    <Button
      label="Tentar de Novo"
      variant="ghost"
      icon={<Icon icon={ArrowPathIcon} size="sm" />}
      isDisabled={vazio || longo}
      tooltip={motivo}
      onClick={() => reenviarRascunho(chave)}
    />
  )
}

function BotaoDoAviso({ acao, chave }: { acao: AcaoDoAviso; chave: string }) {
  if (acao === 'tentar') return <BotaoTentar chave={chave} />
  if (acao === 'entrar') return <Button label="Entrar" variant="ghost" href={ROTA_LOGIN} />
  if (acao === 'nova') {
    return (
      <Button
        label="Nova Conversa"
        variant="ghost"
        href={ROTA_NOVA_CONVERSA}
        onClick={() => pedirNovaConversaComRascunho(chave)}
      />
    )
  }
  return null
}

export function AvisoDeEnvio({ chave, aviso }: Props) {
  const { status, titulo, descricao, acao } = apresentacaoDoAviso(aviso)

  return (
    <Banner
      role="alert"
      status={status}
      title={titulo}
      description={descricao}
      isDismissable
      dismissLabel="Dispensar Aviso"
      onDismiss={() => dispensarAviso(chave)}
      endContent={acao ? <BotaoDoAviso acao={acao} chave={chave} /> : undefined}
    />
  )
}
