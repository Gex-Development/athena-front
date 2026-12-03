import { Badge } from '@astryxdesign/core/Badge'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Divider } from '@astryxdesign/core/Divider'
import { HStack, Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { Switch } from '@astryxdesign/core/Switch'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useToast } from '@astryxdesign/core/Toast'
import { useState } from 'react'
import { CabecalhoPagina } from '../../../componentes/index.ts'
import { ROTA_CONTA } from '../rotas.ts'
import { SecaoConta } from './SecaoConta.tsx'
import { SeletorTema } from './SeletorTema.tsx'

const BOTOES = [
  { rotulo: 'Primário', variante: 'primary' },
  { rotulo: 'Secundário', variante: 'secondary' },
  { rotulo: 'Discreto', variante: 'ghost' },
  { rotulo: 'Destrutivo', variante: 'destructive' },
] as const

const TONS = [
  { rotulo: 'Informação', tom: 'info' },
  { rotulo: 'Sucesso', tom: 'success' },
  { rotulo: 'Atenção', tom: 'warning' },
  { rotulo: 'Erro', tom: 'error' },
] as const

export default function PaginaExemploTema() {
  const [texto, setTexto] = useState('')
  const [ligado, setLigado] = useState(true)
  const showToast = useToast()

  return (
    <Layout
      height="fill"
      contentWidth={640}
      header={
        <CabecalhoPagina
          titulo="Exemplo do Tema"
          descricao="Componentes do Astryx com as cores e as fontes do tema GEX. Troque o modo para ver o claro e o escuro."
          acoes={<Button label="Voltar para Minha Conta" href={ROTA_CONTA} />}
        />
      }
      content={
        <LayoutContent padding={4}>
          <VStack gap={4}>
            <SecaoConta titulo="Modo" descricao="A escolha vale para o app inteiro e fica guardada neste navegador.">
              <SeletorTema />
            </SecaoConta>

            <Divider />

            <SecaoConta titulo="Botões" descricao="As quatro variantes de botão. O clique só mostra um aviso.">
              <HStack gap={2} wrap="wrap">
                {BOTOES.map((botao) => (
                  <Button
                    key={botao.variante}
                    label={botao.rotulo}
                    variant={botao.variante}
                    onClick={() =>
                      showToast({ body: `Botão ${botao.rotulo} acionado.`, type: 'info', uniqueID: 'exemplo-botao' })
                    }
                  />
                ))}
              </HStack>
            </SecaoConta>

            <Divider />

            <SecaoConta titulo="Campos" descricao="O que você digita ou liga aqui não é salvo.">
              <TextInput
                label="Campo de Texto"
                description="Digite para ver a cor do texto e da borda."
                value={texto}
                onChange={setTexto}
                hasClear
              />
              <Switch
                label="Interruptor"
                description="Liga e desliga na hora."
                value={ligado}
                onChange={setLigado}
              />
            </SecaoConta>

            <Divider />

            <SecaoConta titulo="Avisos" descricao="Os quatro tons de aviso do tema.">
              <VStack gap={2}>
                {TONS.map((item) => (
                  <Banner
                    key={item.tom}
                    status={item.tom}
                    title={item.rotulo}
                    description={`Aviso de exemplo no tom de ${item.rotulo.toLowerCase()}.`}
                  />
                ))}
              </VStack>
            </SecaoConta>

            <Divider />

            <SecaoConta titulo="Etiquetas" descricao="As etiquetas de estado, nos mesmos tons dos avisos.">
              <HStack gap={2} wrap="wrap">
                <Badge label="Neutro" />
                {TONS.map((item) => (
                  <Badge key={item.tom} label={item.rotulo} variant={item.tom} />
                ))}
              </HStack>
            </SecaoConta>

            <Divider />

            <SecaoConta titulo="Texto" descricao="As cores de texto e as duas fontes do tema.">
              <VStack gap={1}>
                <Text>Texto principal, na fonte Geist.</Text>
                <Text color="secondary">Texto secundário, na fonte Geist.</Text>
                <Text color="accent">Texto de destaque, na fonte Geist.</Text>
                <Text type="code">Texto de código, na fonte Geist Mono.</Text>
              </VStack>
            </SecaoConta>
          </VStack>
        </LayoutContent>
      }
    />
  )
}
