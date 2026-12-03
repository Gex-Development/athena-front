import { AppShell } from '@astryxdesign/core/AppShell'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Center } from '@astryxdesign/core/Center'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { NavIcon } from '@astryxdesign/core/NavIcon'
import { Heading, Text } from '@astryxdesign/core/Text'
import { NoSymbolIcon, SparklesIcon } from '@heroicons/react/24/outline'

export default function PaginaAcessoDesativado() {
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
              <VStack gap={2} hAlign="center">
                <Icon icon={NoSymbolIcon} size="lg" color="secondary" />
                <VStack gap={1} hAlign="center">
                  <Heading level={2} accessibilityLevel={1} justify="center">
                    Acesso Desativado
                  </Heading>
                  <Text color="secondary" justify="center">
                    Seu acesso à Athena foi desativado. Procure um administrador para reativar.
                  </Text>
                </VStack>
              </VStack>

              <Button label="Voltar ao Login" variant="primary" size="lg" href="/login" />
            </VStack>
          </Card>
        </VStack>
      </Center>
    </AppShell>
  )
}
