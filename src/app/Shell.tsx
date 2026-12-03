import { AppShell } from '@astryxdesign/core/AppShell'
import { Center } from '@astryxdesign/core/Center'
import { Divider } from '@astryxdesign/core/Divider'
import { Icon } from '@astryxdesign/core/Icon'
import { NavIcon } from '@astryxdesign/core/NavIcon'
import {
  SideNav,
  SideNavCollapseButton,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
  useSideNavCollapse,
} from '@astryxdesign/core/SideNav'
import { Spinner } from '@astryxdesign/core/Spinner'
import { ChevronDoubleLeftIcon, ChevronDoubleRightIcon, SparklesIcon } from '@heroicons/react/24/outline'
import { Suspense, useState, type ComponentProps } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useSessao } from '../auth/index.ts'
import { useNovaConversa } from '../features/chat/hooks.ts'
import { NavegacaoConversas } from '../features/chat/NavegacaoConversas.tsx'
import { LimiteDeErro } from './LimiteDeErro.tsx'
import { LinkRoteado } from './LinkRoteado.tsx'
import { MenuUsuario } from './MenuUsuario.tsx'
import { AREAS_ADMIN, ITEM_CHAT, ROTA_CHAT } from './navegacao.ts'
import type { AreaNavegacao } from './navegacao.ts'

function dentroDe(caminho: string, base: string) {
  return caminho === base || caminho.startsWith(`${base}/`)
}

function GrupoDaArea({ area, caminho }: { area: AreaNavegacao; caminho: string }) {
  const ativa = dentroDe(caminho, area.base)
  const [ativaAntes, setAtivaAntes] = useState(ativa)
  const [escolha, setEscolha] = useState<boolean | null>(null)
  if (ativaAntes !== ativa) {
    setAtivaAntes(ativa)
    setEscolha(null)
  }

  return (
    <SideNavItem
      label={area.rotulo}
      icon={area.icone}
      collapsible={{ isCollapsed: escolha ?? !ativa, onCollapsedChange: setEscolha }}
    >
      {area.itens.map((item) => (
        <SideNavItem key={item.para} label={item.rotulo} href={item.para} isSelected={dentroDe(caminho, item.para)} />
      ))}
    </SideNavItem>
  )
}

function BotaoRecolher() {
  const { isCollapsed } = useSideNavCollapse()
  return (
    <SideNavCollapseButton>
      <Icon icon={isCollapsed ? ChevronDoubleRightIcon : ChevronDoubleLeftIcon} size="sm" />
    </SideNavCollapseButton>
  )
}

function BotaoExpandir() {
  const { isCollapsed } = useSideNavCollapse()
  return isCollapsed ? <BotaoRecolher /> : null
}

function LinkDaLogo({ onClick, ...resto }: ComponentProps<'a'>) {
  const aoPedirNovaConversa = useNovaConversa()

  return (
    <LinkRoteado
      {...resto}
      onClick={(evento) => {
        onClick?.(evento)
        aoPedirNovaConversa()
      }}
    />
  )
}

export function Shell() {
  const { usuario } = useSessao()
  const { pathname } = useLocation()
  const admin = usuario.papel === 'admin'
  const noChat = dentroDe(pathname, ROTA_CHAT)

  return (
    <AppShell
      contentPadding={0}
      sideNav={
        <SideNav
          collapsible={{ hasButton: false }}
          topContent={<BotaoExpandir />}
          header={
            <SideNavHeading
              heading="Athena"
              icon={<NavIcon icon={<Icon icon={SparklesIcon} size="sm" />} />}
              as={LinkDaLogo}
              headingHref={ROTA_CHAT}
              headerEndContent={<BotaoRecolher />}
            />
          }
          footer={
            <SideNavSection title="Conta" isHeaderHidden>
              <MenuUsuario />
            </SideNavSection>
          }
        >
          <SideNavSection title="Áreas" isHeaderHidden>
            <SideNavItem label={ITEM_CHAT.rotulo} icon={ITEM_CHAT.icone} href={ITEM_CHAT.para} isSelected={noChat} />
            {admin ? AREAS_ADMIN.map((area) => <GrupoDaArea key={area.base} area={area} caminho={pathname} />) : null}
          </SideNavSection>
          {noChat ? (
            <>
              <Divider />
              <NavegacaoConversas />
            </>
          ) : null}
        </SideNav>
      }
    >
      <LimiteDeErro altura="100%" chave={pathname}>
        <Suspense
          fallback={
            <Center height="100%">
              <Spinner size="lg" aria-label="Carregando" />
            </Center>
          }
        >
          <Outlet />
        </Suspense>
      </LimiteDeErro>
    </AppShell>
  )
}
