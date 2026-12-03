import { Center } from '@astryxdesign/core/Center'
import { Spinner } from '@astryxdesign/core/Spinner'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router'
import { estaEmbutido, EstadoFalha, type Falha } from '../componentes/index.ts'
import { ContextoSessao } from './contexto-sessao.ts'
import { buscarUsuario, sair, textoDaFalhaAoConferir, type Usuario } from './sessao.ts'

type Estado =
  | { tipo: 'carregando' }
  | { tipo: 'anonimo' }
  | { tipo: 'falha'; mensagem: string }
  | { tipo: 'logado'; usuario: Usuario }

const SEM_SESSAO: Falha = { estado: 'sem-sessao' }

export function ExigeSessao() {
  const [embutido] = useState(estaEmbutido)
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' })
  const [tentativa, setTentativa] = useState(0)
  const navegar = useNavigate()

  useEffect(() => {
    const controle = new AbortController()
    buscarUsuario(controle.signal)
      .then((usuario) => {
        if (!controle.signal.aborted) setEstado(usuario ? { tipo: 'logado', usuario } : { tipo: 'anonimo' })
      })
      .catch((erro: unknown) => {
        if (!controle.signal.aborted) setEstado({ tipo: 'falha', mensagem: textoDaFalhaAoConferir(erro) })
      })
    return () => controle.abort()
  }, [tentativa])

  function tentarDeNovo() {
    setEstado({ tipo: 'carregando' })
    setTentativa((atual) => atual + 1)
  }

  const usuario = estado.tipo === 'logado' ? estado.usuario : null

  const sessao = useMemo(
    () =>
      usuario
        ? {
            usuario,
            encerrar: async () => {
              await sair()
              navegar('/login', { replace: true })
            },
          }
        : null,
    [usuario, navegar],
  )

  if (estado.tipo === 'anonimo' && !embutido) return <Navigate to="/login" replace />

  if (estado.tipo === 'anonimo' || estado.tipo === 'falha') {
    const falha: Falha = estado.tipo === 'anonimo' ? SEM_SESSAO : { estado: 'erro', mensagem: estado.mensagem }
    return (
      <Center height="100dvh" padding={6}>
        <EstadoFalha falha={falha} aoTentarDeNovo={tentarDeNovo} />
      </Center>
    )
  }

  if (!sessao) {
    return (
      <Center height="100dvh">
        <Spinner size="lg" aria-label="Carregando" />
      </Center>
    )
  }

  return (
    <ContextoSessao value={sessao}>
      <Outlet />
    </ContextoSessao>
  )
}
