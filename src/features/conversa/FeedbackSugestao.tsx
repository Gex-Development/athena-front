import { Button } from '@astryxdesign/core/Button'
import { useAnnounce } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { Selector } from '@astryxdesign/core/Selector'
import { Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { useToast } from '@astryxdesign/core/Toast'
import { ToggleButton, ToggleButtonGroup } from '@astryxdesign/core/ToggleButton'
import { isFocusDetached } from '@astryxdesign/core/utils'
import { CheckCircleIcon, HandThumbDownIcon, HandThumbUpIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState } from 'react'
import { api } from '../../api/index.ts'
import { comPrazo, falhaDe, PrazoEsgotado, textoDaFalha } from '../../componentes/index.ts'
import { MOTIVOS_DE_FEEDBACK, type MotivoFeedback, type Voto } from './rotulos.ts'

const LIMITE_DO_COMENTARIO = 500
const PRAZO_DO_VOTO_MS = 30_000
const SEM_SERVIDOR = 'Não foi possível falar com o servidor.'
const SEM_RESPOSTA_A_TEMPO = 'O servidor não respondeu a tempo. O voto pode não ter sido registrado.'
const ID_DO_AVISO = 'painel-conversa-feedback'
const TEXTO_DO_REGISTRO: Record<Voto, string> = {
  up: 'Voto registrado: sugestão boa.',
  down: 'Voto registrado: sugestão ruim.',
}

type Props = {
  sugestaoId: string
}

type CorpoDoVoto = {
  voto: Voto
  motivo?: MotivoFeedback
  comentario?: string
}

async function registrarVoto(sugestaoId: string, corpo: CorpoDoVoto): Promise<string | null> {
  try {
    const resposta = await comPrazo(PRAZO_DO_VOTO_MS, (sinal) =>
      api.POST('/sugestoes/{id}/feedback', {
        params: { path: { id: sugestaoId } },
        body: corpo,
        signal: sinal,
      }),
    )
    const falha = falhaDe(resposta)
    return falha ? textoDaFalha(falha) : null
  } catch (erro) {
    return erro instanceof PrazoEsgotado ? SEM_RESPOSTA_A_TEMPO : SEM_SERVIDOR
  }
}

export function FeedbackSugestao({ sugestaoId }: Props) {
  const showToast = useToast()
  const anunciar = useAnnounce()
  const confirmacao = useRef<HTMLElement>(null)
  const botaoRuim = useRef<HTMLButtonElement>(null)
  const [escolha, setEscolha] = useState<Voto | null>(null)
  const [motivo, setMotivo] = useState<MotivoFeedback | null>(null)
  const [comentario, setComentario] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [registrado, setRegistrado] = useState<Voto | null>(null)

  useEffect(() => {
    if (registrado !== null && document.hasFocus() && isFocusDetached()) confirmacao.current?.focus()
  }, [registrado])

  async function enviar(voto: Voto) {
    const texto = comentario.trim()
    const corpo: CorpoDoVoto =
      voto === 'down'
        ? { voto, ...(motivo ? { motivo } : {}), ...(texto ? { comentario: texto } : {}) }
        : { voto }
    setEnviando(true)
    const falha = await registrarVoto(sugestaoId, corpo)
    setEnviando(false)
    if (falha !== null) {
      showToast({ body: falha, type: 'error', uniqueID: ID_DO_AVISO })
      if (voto === 'up') setEscolha(null)
      return
    }
    setRegistrado(voto)
    anunciar(TEXTO_DO_REGISTRO[voto])
  }

  function aoEscolher(valor: string | null) {
    if (valor === 'up') {
      setEscolha('up')
      void enviar('up')
      return
    }
    setEscolha(valor === 'down' ? 'down' : null)
  }

  function cancelar() {
    botaoRuim.current?.focus()
    setEscolha(null)
  }

  function aoEscolherMotivo(valor: string | null) {
    setMotivo(MOTIVOS_DE_FEEDBACK.find((opcao) => opcao.value === valor)?.value ?? null)
  }

  if (registrado) {
    return (
      <HStack ref={confirmacao} tabIndex={-1} gap={2} vAlign="center">
        <Icon icon={CheckCircleIcon} size="sm" color="success" />
        <Text color="secondary">{TEXTO_DO_REGISTRO[registrado]}</Text>
      </HStack>
    )
  }

  return (
    <VStack gap={3}>
      <HStack gap={2} vAlign="center" wrap="wrap">
        <StackItem size="fill">
          <Text weight="semibold">A sugestão ajudou?</Text>
        </StackItem>
        <ToggleButtonGroup
          label="Avaliação da Sugestão"
          value={escolha}
          onChange={aoEscolher}
          size="sm"
          isDisabled={enviando}
        >
          <ToggleButton
            value="up"
            label="Boa"
            icon={<Icon icon={HandThumbUpIcon} size="sm" />}
            isLoading={enviando && escolha === 'up'}
          />
          <ToggleButton
            ref={botaoRuim}
            value="down"
            label="Ruim"
            icon={<Icon icon={HandThumbDownIcon} size="sm" />}
          />
        </ToggleButtonGroup>
      </HStack>
      {escolha === 'down' ? (
        <VStack gap={3}>
          <Selector
            label="Motivo (Opcional)"
            options={MOTIVOS_DE_FEEDBACK}
            value={motivo}
            onChange={aoEscolherMotivo}
            hasClear
            placeholder="Escolha o que estava errado"
            width="100%"
            isDisabled={enviando}
          />
          <TextArea
            label="Comentário (Opcional)"
            value={comentario}
            onChange={setComentario}
            placeholder="Conte o que faltou ou o que estava errado."
            rows={3}
            maxLength={LIMITE_DO_COMENTARIO}
            htmlMaxLength={LIMITE_DO_COMENTARIO}
            width="100%"
            isDisabled={enviando}
          />
          <HStack gap={2} hAlign="end">
            <Button label="Cancelar" variant="ghost" isDisabled={enviando} onClick={cancelar} />
            <Button label="Enviar Voto" isLoading={enviando} onClick={() => void enviar('down')} />
          </HStack>
        </VStack>
      ) : null}
    </VStack>
  )
}
