import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { CabecalhoPagina } from '../../../componentes/index.ts'
import { SecaoCertificacao } from './SecaoCertificacao.tsx'
import { SecaoFeedback } from './SecaoFeedback.tsx'
import { SecaoIncertas } from './SecaoIncertas.tsx'
import { SecaoLeva } from './SecaoLeva.tsx'

export default function PaginaQualidade() {
  return (
    <Layout
      height="fill"
      header={
        <CabecalhoPagina
          titulo="Qualidade"
          descricao="Medidas de acerto da IA e conferência das respostas, para decidir o que liberar."
        />
      }
      content={
        <LayoutContent padding={0}>
          <VStack gap={0}>
            <SecaoCertificacao />
            <SecaoIncertas />
            <SecaoFeedback />
            <SecaoLeva />
          </VStack>
        </LayoutContent>
      }
    />
  )
}
