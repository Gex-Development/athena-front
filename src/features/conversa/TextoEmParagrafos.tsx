import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'

type Props = {
  texto: string
  secundario?: boolean
}

function emParagrafos(texto: string): string[][] {
  return texto
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((paragrafo) => paragrafo.split('\n').filter((linha) => linha.trim() !== ''))
    .filter((linhas) => linhas.length > 0)
}

export function TextoEmParagrafos({ texto, secundario = false }: Props) {
  const cor = secundario ? 'secondary' : undefined

  return (
    <VStack gap={3}>
      {emParagrafos(texto).map((linhas, indice) => (
        <VStack key={indice} gap={0}>
          {linhas.map((linha, posicao) => (
            <Text key={posicao} display="block" color={cor} wordBreak="break-word">
              {linha}
            </Text>
          ))}
        </VStack>
      ))}
    </VStack>
  )
}
