import { Button } from '@astryxdesign/core/Button'
import { Center } from '@astryxdesign/core/Center'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, Layout, LayoutContent, LayoutHeader, StackItem, VStack } from '@astryxdesign/core/Layout'
import { MoreMenu } from '@astryxdesign/core/MoreMenu'
import { Spinner } from '@astryxdesign/core/Spinner'
import { Text } from '@astryxdesign/core/Text'
import { useToast } from '@astryxdesign/core/Toast'
import { ChatBubbleLeftRightIcon, TrashIcon } from '@heroicons/react/24/outline'
import { useEffect, useState } from 'react'
import { EstadoFalha } from '../../componentes/index.ts'
import { ConfirmacaoApagar } from './ConfirmacaoApagar.tsx'
import type { ListaDeConversas } from './conversas.ts'
import { abrirConversa, recarregarHistorico } from './historico.ts'
import { useConversas, useSessaoChat } from './hooks.ts'
import { ROTA_NOVA_CONVERSA } from './rotas.ts'
import { pararResposta, pedirNovaConversa, pedirSaidaDaTemporaria } from './sessoes.ts'
import { tituloDaConversa } from './texto.ts'
import type { SessaoChat } from './tipos.ts'
import { Transcricao } from './Transcricao.tsx'

type Props = {
  chave: string
  conversaId: string | null
}

type Confirmacao = 'nunca' | 'aberta' | 'fechada'

function tituloDoCabecalho(sessao: SessaoChat, conversaId: string | null, lista: ListaDeConversas) {
  if (sessao.temporaria) return 'Chat Temporário'
  if (conversaId === null) return 'Nova Conversa'
  const naLista =
    lista.consulta.estado === 'pronto' ? lista.consulta.dados.find((conversa) => conversa.id === conversaId) : undefined
  if (naLista) return tituloDaConversa(naLista)
  if (sessao.historico.estado === 'pronto') return tituloDaConversa(sessao.historico.dados)
  return 'Conversa'
}

export function TelaConversa({ chave, conversaId }: Props) {
  const sessao = useSessaoChat(chave)
  const lista = useConversas()
  const showToast = useToast()
  const [confirmacao, setConfirmacao] = useState<Confirmacao>('nunca')
  const { historico } = sessao
  const titulo = tituloDoCabecalho(sessao, conversaId, lista)
  const apagavel = conversaId !== null && !sessao.temporaria && historico.estado !== 'nao-encontrada'

  useEffect(() => {
    if (conversaId !== null) abrirConversa(conversaId)
  }, [conversaId])

  const parar = () => {
    void pararResposta(chave).then((confirmada) => {
      if (confirmada) return
      showToast({
        body: 'A resposta parou nesta tela, mas o servidor não confirmou a parada.',
        type: 'error',
        uniqueID: 'chat-parar',
      })
    })
  }

  const corpo = () => {
    if (historico.estado === 'carregando') {
      return (
        <Center height="100%">
          <Spinner size="lg" aria-label="Carregando a conversa" />
        </Center>
      )
    }
    if (historico.estado === 'nao-encontrada') {
      return (
        <Center height="100%" padding={6}>
          <EmptyState
            icon={<Icon icon={ChatBubbleLeftRightIcon} size="lg" color="secondary" />}
            title="Conversa Não Encontrada"
            description="Ela pode ter sido apagada ou pertencer a outra conta."
            actions={<Button label="Nova Conversa" href={ROTA_NOVA_CONVERSA} onClick={pedirNovaConversa} />}
          />
        </Center>
      )
    }
    if (historico.estado === 'pronto' || historico.estado === 'dispensado') {
      return (
        <Transcricao
          chave={chave}
          conversaId={conversaId}
          sessao={sessao}
          mensagens={historico.estado === 'pronto' ? historico.dados.mensagens : []}
          aoParar={parar}
        />
      )
    }
    return (
      <Center height="100%" padding={6}>
        <EstadoFalha
          falha={historico}
          aoTentarDeNovo={conversaId === null ? undefined : () => void recarregarHistorico(conversaId)}
        />
      </Center>
    )
  }

  return (
    <>
      <Layout
        height="fill"
        header={
          <LayoutHeader hasDivider>
            <HStack gap={3} vAlign="center">
              <StackItem size="fill">
                <VStack gap={0.5}>
                  <Text as="h1" weight="semibold" maxLines={1}>
                    {titulo}
                  </Text>
                  {sessao.temporaria ? (
                    <Text type="supporting" color="secondary">
                      Não entra no histórico e some ao encerrar ou recarregar a página.
                    </Text>
                  ) : null}
                </VStack>
              </StackItem>
              {sessao.temporaria ? (
                <Button label="Encerrar" variant="secondary" size="sm" onClick={pedirSaidaDaTemporaria} />
              ) : null}
              {apagavel ? (
                <MoreMenu
                  label="Opções da Conversa"
                  items={[
                    {
                      label: 'Apagar',
                      icon: TrashIcon,
                      variant: 'destructive',
                      onClick: () => setConfirmacao('aberta'),
                    },
                  ]}
                />
              ) : null}
            </HStack>
          </LayoutHeader>
        }
        content={
          <LayoutContent padding={0}>
            <VStack height="100%" width="100%">
              {corpo()}
            </VStack>
          </LayoutContent>
        }
      />

      {conversaId !== null && confirmacao !== 'nunca' ? (
        <ConfirmacaoApagar
          conversaId={conversaId}
          titulo={titulo}
          aberta={confirmacao === 'aberta'}
          aoFechar={() => setConfirmacao('fechada')}
        />
      ) : null}
    </>
  )
}
