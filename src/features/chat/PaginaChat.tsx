import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useSessao } from '../../auth/index.ts'
import {
  abrirPaginaDoChat,
  chaveDaConversa,
  CHAVE_NOVA,
  deveSeguirNascida,
  fecharPaginaDoChat,
} from './estadoChat.ts'
import { useConversaNascida, useDonoDoChat, useSessaoChat } from './hooks.ts'
import { rotaDaConversa } from './rotas.ts'
import { SaidaDaTemporaria } from './SaidaDaTemporaria.tsx'
import { iniciarChat } from './sessoes.ts'
import { TelaConversa } from './TelaConversa.tsx'
import { TelaInicial } from './TelaInicial.tsx'

type PropsDoPainel = {
  chave: string
  conversaId: string | null
}

function Painel({ chave, conversaId }: PropsDoPainel) {
  const sessao = useSessaoChat(chave)

  if (chave === CHAVE_NOVA && sessao.turnos.length === 0) return <TelaInicial />
  return <TelaConversa chave={chave} conversaId={conversaId} />
}

export default function PaginaChat() {
  const { conversaId } = useParams()
  const { usuario } = useSessao()
  const dono = useDonoDoChat()
  const nascida = useConversaNascida()
  const navegar = useNavigate()

  useEffect(() => {
    iniciarChat(usuario.id)
  }, [usuario.id])

  useEffect(() => {
    abrirPaginaDoChat()
    return fecharPaginaDoChat
  }, [])

  useEffect(() => {
    if (nascida === null) return
    if (deveSeguirNascida(nascida, conversaId)) void navegar(rotaDaConversa(nascida), { replace: true })
  }, [conversaId, nascida, navegar])

  const idAberto = conversaId ?? nascida ?? undefined
  const chave = idAberto === undefined ? CHAVE_NOVA : chaveDaConversa(idAberto)
  const chaveDeMontagem = idAberto !== undefined && idAberto !== nascida ? chave : CHAVE_NOVA

  if (dono !== usuario.id) return null

  return (
    <>
      <Painel key={chaveDeMontagem} chave={chave} conversaId={idAberto ?? null} />
      <SaidaDaTemporaria />
    </>
  )
}
