import { AppShell } from '@astryxdesign/core/AppShell'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Center } from '@astryxdesign/core/Center'
import { Divider } from '@astryxdesign/core/Divider'
import { Icon, type IconType } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { List, ListItem } from '@astryxdesign/core/List'
import { MetadataList, MetadataListItem, type MetadataListLabelConfig } from '@astryxdesign/core/MetadataList'
import { NavIcon } from '@astryxdesign/core/NavIcon'
import { Heading, Text } from '@astryxdesign/core/Text'
import {
  ChatBubbleBottomCenterTextIcon,
  ChatBubbleLeftRightIcon,
  PresentationChartLineIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { useSessao } from './contexto-sessao.ts'

type Destaque = { icone: IconType; titulo: string; texto: string }

const DESTAQUES: Destaque[] = [
  {
    icone: ChatBubbleLeftRightIcon,
    titulo: 'Chat',
    texto: 'Converse com a Athena para tirar dúvidas do atendimento.',
  },
  {
    icone: ChatBubbleBottomCenterTextIcon,
    titulo: 'Painel da Conversa',
    texto: 'No Chatwoot, veja o motivo, o pedido e a resposta sugerida de cada conversa.',
  },
]

const DESTAQUE_ADMIN: Destaque = {
  icone: PresentationChartLineIcon,
  titulo: 'Command Center',
  texto: 'Acompanhe o trabalho do agente e ajuste o que ele pode fazer.',
}

const ROTULO_ACIMA: MetadataListLabelConfig = { position: 'top' }

export default function PaginaBoasVindas() {
  const { usuario } = useSessao()
  const destaques = usuario.papel === 'admin' ? [...DESTAQUES, DESTAQUE_ADMIN] : DESTAQUES
  const nomeAssinatura = usuario.nomeAssinatura.trim() === '' ? 'Não informado' : usuario.nomeAssinatura

  return (
    <AppShell contentPadding={6}>
      <Center minHeight="100%">
        <VStack gap={4} hAlign="center" width="100%" maxWidth={400}>
          <VStack gap={2} hAlign="center">
            <NavIcon icon={<Icon icon={SparklesIcon} size="sm" />} />
            <Text weight="bold" size="lg">
              Athena
            </Text>
          </VStack>

          <Card padding={8} width="100%">
            <VStack gap={4} hAlign="stretch">
              <VStack gap={1} hAlign="center">
                <Heading level={2} accessibilityLevel={1} justify="center">
                  Boas-vindas à Athena
                </Heading>
                <Text color="secondary" justify="center">
                  A copiloto do suporte da GEX.
                </Text>
              </VStack>

              <List edge="flush">
                {destaques.map((destaque) => (
                  <ListItem
                    key={destaque.titulo}
                    align="first-line"
                    startContent={<Icon icon={destaque.icone} color="secondary" />}
                    label={destaque.titulo}
                    description={<Text color="secondary">{destaque.texto}</Text>}
                  />
                ))}
              </List>

              <Divider />

              <VStack gap={2}>
                <MetadataList label={ROTULO_ACIMA}>
                  <MetadataListItem label="Nome de Assinatura">{nomeAssinatura}</MetadataListItem>
                  <MetadataListItem label="E-mail">{usuario.email}</MetadataListItem>
                </MetadataList>
                <Text color="secondary">
                  O nome de assinatura vem da sua conta. Ainda não é possível alterá-lo por aqui.
                </Text>
              </VStack>

              <Button label="Começar" variant="primary" size="lg" href="/" />
            </VStack>
          </Card>
        </VStack>
      </Center>
    </AppShell>
  )
}
