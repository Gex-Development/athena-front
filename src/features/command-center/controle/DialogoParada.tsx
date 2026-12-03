import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { HStack, Layout, LayoutContent, LayoutFooter, VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { useToast } from '@astryxdesign/core/Toast'
import { useState } from 'react'
import { api } from '../../../api/index.ts'
import { gravar, TITULO_FALHA_AO_GRAVAR } from './gravacao.ts'

type Textos = {
  titulo: string
  subtitulo: string
  explicacao: string
  confirmarTitulo: string
  confirmarDescricao: string
  confirmarAcao: string
  feito: string
}

const TEXTOS_PARAR: Textos = {
  titulo: 'Parar o Agente',
  subtitulo: 'Suspende todo o envio automático na hora.',
  explicacao:
    'Com a parada ativa, nenhum motivo envia resposta sozinho. O agente continua sugerindo respostas em nota privada, e quem envia é o humano.',
  confirmarTitulo: 'Parar o Agente Agora?',
  confirmarDescricao:
    'Todo o envio automático para na hora, em todos os motivos. O agente segue sugerindo respostas em nota privada.',
  confirmarAcao: 'Parar o Agente',
  feito: 'Agente parado. O envio automático está suspenso.',
}

const TEXTOS_RETOMAR: Textos = {
  titulo: 'Retomar o Agente',
  subtitulo: 'Libera de novo o envio automático.',
  explicacao:
    'Ao retomar, os motivos em modo automático voltam a enviar respostas sem passar por um humano. Os motivos em copiloto seguem como estão.',
  confirmarTitulo: 'Retomar o Envio Automático?',
  confirmarDescricao:
    'Os motivos em modo automático voltam a enviar respostas aos clientes sem revisão humana.',
  confirmarAcao: 'Retomar o Agente',
  feito: 'Agente retomado. O envio automático segue o modo de cada motivo.',
}

type Props = {
  parar: boolean
  estaAberto: boolean
  aoFechar: () => void
  aoRecarregar: () => void
}

export function DialogoParada({ parar, estaAberto, aoFechar, aoRecarregar }: Props) {
  const textos = parar ? TEXTOS_PARAR : TEXTOS_RETOMAR
  const showToast = useToast()
  const [motivo, setMotivo] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [gravando, setGravando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function confirmar() {
    const texto = motivo.trim()
    setErro(null)
    setGravando(true)
    const resultado = await gravar(() =>
      api.POST('/agente/parada', { body: texto ? { ativo: parar, motivo: texto } : { ativo: parar } }),
    )
    setGravando(false)
    setConfirmando(false)
    if (!resultado.ok) {
      setErro(resultado.mensagem)
      return
    }
    showToast({ body: textos.feito, type: 'info', uniqueID: 'controle-parada' })
    aoFechar()
    aoRecarregar()
  }

  return (
    <Dialog
      isOpen={estaAberto}
      onOpenChange={(aberto) => {
        if (!aberto && !gravando) aoFechar()
      }}
      purpose="form"
      width={480}
    >
      <Layout
        header={<DialogHeader title={textos.titulo} subtitle={textos.subtitulo} />}
        content={
          <LayoutContent>
            <VStack gap={4}>
              {erro ? (
                <Banner role="alert" status="error" title={TITULO_FALHA_AO_GRAVAR} description={erro} />
              ) : null}
              <Text>{textos.explicacao}</Text>
              <TextArea
                label="Motivo"
                description="Fica registrado na faixa de estado, junto de quem acionou."
                isOptional
                rows={3}
                value={motivo}
                onChange={setMotivo}
              />
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter>
            <HStack gap={2} hAlign="end">
              <Button label="Cancelar" variant="secondary" onClick={aoFechar} />
              <Button label="Continuar" variant="primary" onClick={() => setConfirmando(true)} />
            </HStack>
          </LayoutFooter>
        }
      />
      <AlertDialog
        isOpen={confirmando}
        onOpenChange={(aberto) => {
          if (!gravando) setConfirmando(aberto)
        }}
        title={textos.confirmarTitulo}
        description={textos.confirmarDescricao}
        cancelLabel="Cancelar"
        actionLabel={textos.confirmarAcao}
        actionVariant={parar ? 'destructive' : 'primary'}
        isActionLoading={gravando}
        onAction={() => void confirmar()}
      />
    </Dialog>
  )
}
