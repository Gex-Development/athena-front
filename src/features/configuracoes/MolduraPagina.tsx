import { Layout, LayoutContent } from '@astryxdesign/core/Layout'
import type { ReactNode } from 'react'
import { CabecalhoPagina } from '../../componentes/index.ts'

type Props = {
  titulo: string
  descricao: string
  acoes?: ReactNode
  larguraConteudo?: number
  children: ReactNode
}

export function MolduraPagina({ titulo, descricao, acoes, larguraConteudo, children }: Props) {
  return (
    <Layout
      height="fill"
      contentWidth={larguraConteudo}
      header={<CabecalhoPagina titulo={titulo} descricao={descricao} acoes={acoes} />}
      content={
        <LayoutContent padding={4}>
          {children}
        </LayoutContent>
      }
    />
  )
}
