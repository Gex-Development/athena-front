import { VStack } from '@astryxdesign/core/Layout'
import { SideNavItem, SideNavSection, useSideNavCollapse } from '@astryxdesign/core/SideNav'
import { TextInput } from '@astryxdesign/core/TextInput'
import { ClockIcon, MagnifyingGlassIcon, PencilSquareIcon } from '@heroicons/react/24/outline'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { useSessao } from '../../auth/index.ts'
import { AvisoLateral } from './AvisoLateral.tsx'
import { iniciarConversas } from './conversas.ts'
import { useConversas, useNovaConversa } from './hooks.ts'
import { ListaRecentes } from './ListaRecentes.tsx'
import { ROTA_NOVA_CONVERSA, rotaDaConversa } from './rotas.ts'
import { tituloDaConversa } from './texto.ts'

function Conteudo() {
  const { usuario } = useSessao()
  const { pathname } = useLocation()
  const { isCollapsed } = useSideNavCollapse()
  const lista = useConversas()
  const aoPedirNovaConversa = useNovaConversa()
  const [busca, setBusca] = useState('')
  const conversas = lista.consulta.estado === 'pronto' ? lista.consulta.dados : []

  useEffect(() => {
    iniciarConversas(usuario.id)
  }, [usuario.id])

  const novaConversa = (
    <SideNavItem
      label="Nova Conversa"
      icon={PencilSquareIcon}
      href={ROTA_NOVA_CONVERSA}
      onClick={aoPedirNovaConversa}
    />
  )

  if (isCollapsed) {
    return (
      <SideNavSection title="Conversas" isHeaderHidden>
        {novaConversa}
        {conversas.length > 0 ? (
          <SideNavItem label="Recentes" icon={ClockIcon}>
            {conversas.map((conversa) => (
              <SideNavItem
                key={conversa.id}
                label={tituloDaConversa(conversa)}
                href={rotaDaConversa(conversa.id)}
                isSelected={pathname === rotaDaConversa(conversa.id)}
              />
            ))}
          </SideNavItem>
        ) : null}
      </SideNavSection>
    )
  }

  return (
    <>
      <SideNavSection title="Conversas" isHeaderHidden>
        {novaConversa}
        {conversas.length > 0 ? (
          <VStack paddingInline={2} paddingBlock={1}>
            <TextInput
              type="search"
              size="sm"
              label="Buscar nas Conversas"
              isLabelHidden
              placeholder="Buscar nas conversas"
              startIcon={MagnifyingGlassIcon}
              hasClear
              value={busca}
              onChange={setBusca}
            />
          </VStack>
        ) : null}
      </SideNavSection>
      <SideNavSection title="Pastas">
        <AvisoLateral texto="Ainda não disponível no servidor." />
      </SideNavSection>
      <SideNavSection title="Recentes">
        <ListaRecentes lista={lista} busca={busca} caminho={pathname} />
      </SideNavSection>
    </>
  )
}

export function NavegacaoConversas() {
  return <Conteudo />
}
