import { useContainerReveal } from '@astryxdesign/core/hooks'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { MoreMenu } from '@astryxdesign/core/MoreMenu'
import { SideNavItem } from '@astryxdesign/core/SideNav'
import { TrashIcon } from '@heroicons/react/24/outline'
import { memo, useState } from 'react'
import { ConfirmacaoApagar } from './ConfirmacaoApagar.tsx'
import { rotaDaConversa } from './rotas.ts'
import { tituloDaConversa } from './texto.ts'
import type { Conversa } from './tipos.ts'

type Props = {
  conversa: Conversa
  selecionada: boolean
}

type Confirmacao = 'nunca' | 'aberta' | 'fechada'

export const ItemConversa = memo(function ItemConversa({ conversa, selecionada }: Props) {
  const [menuAberto, setMenuAberto] = useState(false)
  const [confirmacao, setConfirmacao] = useState<Confirmacao>('nunca')
  const { getContainerProps, getContentRevealProps } = useContainerReveal()
  const titulo = tituloDaConversa(conversa)

  return (
    <VStack {...getContainerProps({ forceState: menuAberto ? 'active' : undefined })}>
      <SideNavItem
        label={titulo}
        href={rotaDaConversa(conversa.id)}
        isSelected={selecionada}
        actions={
          <HStack {...getContentRevealProps()}>
            <MoreMenu
              size="sm"
              label={`Opções de ${titulo}`}
              onOpenChange={setMenuAberto}
              items={[
                {
                  label: 'Apagar',
                  icon: TrashIcon,
                  variant: 'destructive',
                  onClick: () => setConfirmacao('aberta'),
                },
              ]}
            />
          </HStack>
        }
      />
      {confirmacao === 'nunca' ? null : (
        <ConfirmacaoApagar
          conversaId={conversa.id}
          titulo={titulo}
          aberta={confirmacao === 'aberta'}
          aoFechar={() => setConfirmacao('fechada')}
        />
      )}
    </VStack>
  )
})
