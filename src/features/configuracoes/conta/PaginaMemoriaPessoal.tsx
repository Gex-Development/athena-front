import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { Layout, LayoutContent } from '@astryxdesign/core/Layout'
import { PlusIcon } from '@heroicons/react/24/outline'
import { CabecalhoPagina } from '../../../componentes/index.ts'
import { SemRotaNoServidor } from '../SemRotaNoServidor.tsx'
import { SecaoConta } from './SecaoConta.tsx'

export default function PaginaMemoriaPessoal() {
  return (
    <Layout
      height="fill"
      contentWidth={640}
      header={
        <CabecalhoPagina
          titulo="Memória"
          descricao="O que a Athena lembra sobre você, organizado por tópico."
          acoes={
            <Button
              label="Novo Tópico"
              variant="primary"
              icon={<Icon icon={PlusIcon} size="sm" />}
              isDisabled
              tooltip="Ainda não disponível no servidor."
            />
          }
        />
      }
      content={
        <LayoutContent padding={4}>
          <SecaoConta
            titulo="Tópicos"
            descricao="Os tópicos ficam disponíveis aqui quando o servidor guardar a memória pessoal."
          >
            <SemRotaNoServidor descricao="O servidor ainda não guarda a memória pessoal." dentroDeSecao />
          </SecaoConta>
        </LayoutContent>
      }
    />
  )
}
