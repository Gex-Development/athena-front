import { Button } from '@astryxdesign/core/Button'
import { Divider } from '@astryxdesign/core/Divider'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { useToast } from '@astryxdesign/core/Toast'
import { ArrowRightStartOnRectangleIcon } from '@heroicons/react/24/outline'
import { FALHA_AO_SAIR, useSessao, type Usuario } from '../../../auth/index.ts'
import { CabecalhoPagina } from '../../../componentes/index.ts'
import { MODOS_TEMA, useModoTema } from '../../../tema/index.ts'
import { SecaoConta } from './SecaoConta.tsx'

const NOME_DO_PAPEL: Record<Usuario['papel'], string> = {
  admin: 'Administrador',
  analista: 'Analista',
}

function textoOuAviso(texto: string) {
  return texto.trim() === '' ? 'Não informado' : texto
}

export default function PaginaMinhaConta() {
  const { usuario, encerrar } = useSessao()
  const { modo, definirModo } = useModoTema()
  const showToast = useToast()

  function escolherTema(valor: string) {
    const opcao = MODOS_TEMA.find((item) => item.valor === valor)
    if (opcao) definirModo(opcao.valor)
  }

  async function sair() {
    try {
      await encerrar()
    } catch {
      showToast({ body: FALHA_AO_SAIR, type: 'error', uniqueID: 'conta-sair' })
    }
  }

  return (
    <Layout
      height="fill"
      contentWidth={640}
      header={
        <CabecalhoPagina titulo="Minha Conta" descricao="Seus dados de acesso, o tema e a sessão deste navegador." />
      }
      content={
        <LayoutContent padding={4}>
          <VStack gap={4}>
            <SecaoConta
              titulo="Dados da Conta"
              descricao="Estes dados vêm do seu login. Ainda não é possível alterá-los por aqui."
            >
              <MetadataList>
                <MetadataListItem label="Nome">{textoOuAviso(usuario.nome)}</MetadataListItem>
                <MetadataListItem label="E-mail">{textoOuAviso(usuario.email)}</MetadataListItem>
                <MetadataListItem label="Papel">{NOME_DO_PAPEL[usuario.papel]}</MetadataListItem>
                <MetadataListItem label="Nome de Assinatura">{textoOuAviso(usuario.nomeAssinatura)}</MetadataListItem>
              </MetadataList>
            </SecaoConta>

            <Divider />

            <SecaoConta titulo="Aparência" descricao="A escolha do tema fica guardada neste navegador.">
              <SegmentedControl label="Tema" value={modo} onChange={escolherTema}>
                {MODOS_TEMA.map((opcao) => (
                  <SegmentedControlItem key={opcao.valor} value={opcao.valor} label={opcao.rotulo} />
                ))}
              </SegmentedControl>
            </SecaoConta>

            <Divider />

            <SecaoConta titulo="Sessão" descricao="Ao sair, você volta para a tela de login e precisa entrar de novo.">
              <HStack>
                <Button
                  label="Sair"
                  icon={<Icon icon={ArrowRightStartOnRectangleIcon} size="sm" />}
                  clickAction={sair}
                />
              </HStack>
            </SecaoConta>
          </VStack>
        </LayoutContent>
      }
    />
  )
}
