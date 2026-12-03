import { Button } from '@astryxdesign/core/Button'
import { useClipboard } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { useToast } from '@astryxdesign/core/Toast'
import { CheckIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline'

type Props = {
  texto: string
  rotulo: string
  rotuloCopiado: string
  variante?: 'primary' | 'secondary' | 'ghost'
  soIcone?: boolean
  larguraTotal?: boolean
}

export function BotaoCopiar({
  texto,
  rotulo,
  rotuloCopiado,
  variante = 'secondary',
  soIcone = false,
  larguraTotal = false,
}: Props) {
  const showToast = useToast()
  const { copy, isCopied } = useClipboard({ announce: rotuloCopiado })

  async function copiar() {
    const copiou = await copy(texto)
    if (copiou) return
    showToast({
      body: 'Não foi possível copiar. Selecione o texto e copie pelo teclado.',
      type: 'error',
      uniqueID: 'painel-conversa-copia',
    })
  }

  return (
    <Button
      label={isCopied ? rotuloCopiado : rotulo}
      variant={variante}
      size={soIcone ? 'sm' : 'md'}
      icon={<Icon icon={isCopied ? CheckIcon : ClipboardDocumentIcon} size="sm" />}
      isIconOnly={soIcone}
      width={larguraTotal ? '100%' : undefined}
      onClick={() => void copiar()}
    />
  )
}
