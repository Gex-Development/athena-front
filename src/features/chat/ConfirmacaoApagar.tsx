import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { useToast } from '@astryxdesign/core/Toast'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { api } from '../../api/index.ts'
import { codigoDaFalha, falhaDe, textoDaFalha, type Falha } from '../../componentes/index.ts'
import { removerConversa } from './conversas.ts'
import { ROTA_NOVA_CONVERSA, rotaDaConversa } from './rotas.ts'
import { descartarConversa } from './sessoes.ts'
import { SEM_SERVIDOR } from './texto.ts'

type Props = {
  conversaId: string
  titulo: string
  aberta: boolean
  aoFechar: () => void
}

async function apagarNoServidor(id: string): Promise<Falha | null> {
  try {
    const resposta = await api.DELETE('/conversations/{id}', { params: { path: { id } } })
    const jaApagada = resposta.response.status === 404 && codigoDaFalha(resposta) !== null
    return jaApagada ? null : falhaDe(resposta)
  } catch {
    return { estado: 'erro', mensagem: SEM_SERVIDOR }
  }
}

export function ConfirmacaoApagar({ conversaId, titulo, aberta, aoFechar }: Props) {
  const [apagando, setApagando] = useState(false)
  const showToast = useToast()
  const navegar = useNavigate()
  const { pathname } = useLocation()

  const apagar = async () => {
    setApagando(true)
    const falha = await apagarNoServidor(conversaId)
    setApagando(false)
    aoFechar()

    if (falha) {
      showToast({
        body: `A conversa não foi apagada. ${textoDaFalha(falha)}`,
        type: 'error',
        uniqueID: `chat-apagar-${conversaId}`,
      })
      return
    }

    if (pathname === rotaDaConversa(conversaId)) void navegar(ROTA_NOVA_CONVERSA, { replace: true })
    removerConversa(conversaId)
    descartarConversa(conversaId)
    showToast({ body: 'Conversa apagada.', type: 'info', uniqueID: `chat-apagar-${conversaId}` })
  }

  return (
    <AlertDialog
      isOpen={aberta}
      onOpenChange={(estaAberta) => {
        if (!estaAberta && !apagando) aoFechar()
      }}
      title="Apagar Conversa?"
      description={`“${titulo}” sai do histórico e não pode ser recuperada.`}
      cancelLabel="Cancelar"
      actionLabel="Apagar"
      isActionLoading={apagando}
      onAction={() => void apagar()}
    />
  )
}
