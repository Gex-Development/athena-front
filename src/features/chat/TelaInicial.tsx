import type { ChatComposerInputHandle } from '@astryxdesign/core/Chat'
import { ClickableCard } from '@astryxdesign/core/ClickableCard'
import { Grid } from '@astryxdesign/core/Grid'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { ToggleButton } from '@astryxdesign/core/ToggleButton'
import { ClockIcon } from '@heroicons/react/24/outline'
import { useRef } from 'react'
import { useSessao } from '../../auth/index.ts'
import { Mascote } from '../../componentes/mascote/Mascote.tsx'
import { ATALHOS, type Atalho } from './atalhos.ts'
import { AvisoDeEnvio } from './AvisoDeEnvio.tsx'
import { Compositor } from './Compositor.tsx'
import { CHAVE_NOVA, definirRascunho, lerRascunho } from './estadoChat.ts'
import { useSessaoChat } from './hooks.ts'
import { definirTemporaria, enviarMensagem } from './sessoes.ts'

const TAMANHO_DA_MASCOTE = 72

export function TelaInicial() {
  const { usuario } = useSessao()
  const sessao = useSessaoChat(CHAVE_NOVA)
  const entrada = useRef<ChatComposerInputHandle>(null)
  const nome = usuario.nomeAssinatura.trim() || usuario.nome.trim()

  const usarAtalho = (atalho: Atalho) => {
    entrada.current?.focus()
    const atual = lerRascunho(CHAVE_NOVA)
    const intocado = atual.trim() === '' || ATALHOS.some((outro) => outro.texto === atual)
    definirRascunho(CHAVE_NOVA, intocado ? atalho.texto : `${atual.trimEnd()}\n${atalho.texto}`)
  }

  return (
    <Layout
      height="fill"
      contentWidth={720}
      padding={6}
      content={
        <LayoutContent>
          <VStack gap={8} vAlign="center" minHeight="100%">
            <VStack gap={1}>
              <Mascote tamanho={TAMANHO_DA_MASCOTE} interativo />
              <Text type="large" as="h2">
                {nome === '' ? 'Olá' : `Olá, ${nome}`}
              </Text>
              <Text type="display-2" as="h1">
                Como posso ajudar?
              </Text>
              {sessao.temporaria ? (
                <Text color="secondary">
                  Chat temporário ativo: esta conversa não entra no histórico e some quando você a encerrar ou
                  recarregar a página.
                </Text>
              ) : null}
            </VStack>

            <VStack gap={3}>
              {sessao.aviso ? <AvisoDeEnvio chave={CHAVE_NOVA} aviso={sessao.aviso} /> : null}
              <Compositor
                chave={CHAVE_NOVA}
                ocupado={false}
                aoEnviar={(texto) => enviarMensagem(CHAVE_NOVA, texto)}
                refDaEntrada={entrada}
                acoesDoRodape={
                  <ToggleButton
                    label="Chat Temporário"
                    icon={<Icon icon={ClockIcon} size="sm" />}
                    isPressed={sessao.temporaria}
                    onPressedChange={definirTemporaria}
                    tooltip="Não guarda esta conversa no histórico."
                  />
                }
              />
            </VStack>

            <VStack paddingInline={3}>
              <Grid columns={{ minWidth: 280 }} gap={3}>
                {ATALHOS.map((atalho) => (
                  <ClickableCard
                    key={atalho.titulo}
                    label={atalho.titulo}
                    variant="muted"
                    padding={3}
                    onClick={() => usarAtalho(atalho)}
                  >
                    <HStack gap={3} vAlign="start">
                      <Icon icon={atalho.icone} size="md" color="secondary" />
                      <VStack gap={0.5}>
                        <Text weight="semibold">{atalho.titulo}</Text>
                        <Text type="supporting" color="secondary">
                          {atalho.descricao}
                        </Text>
                      </VStack>
                    </HStack>
                  </ClickableCard>
                ))}
              </Grid>
            </VStack>
          </VStack>
        </LayoutContent>
      }
    />
  )
}
