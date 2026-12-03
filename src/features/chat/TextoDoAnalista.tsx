import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'

const ESPACO_FIXO = String.fromCharCode(160)

export function TextoDoAnalista({ texto }: { texto: string }) {
  const linhas = texto.split('\n')
  if (linhas.length === 1) return texto

  return (
    <VStack gap={0}>
      {linhas.map((linha, indice) => (
        <Text key={indice} type="inherit" color="inherit">
          {linha === '' ? ESPACO_FIXO : linha}
        </Text>
      ))}
    </VStack>
  )
}
