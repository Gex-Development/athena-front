import { useAppShellMobile } from '@astryxdesign/core/AppShell'
import { Avatar } from '@astryxdesign/core/Avatar'
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSubMenu,
} from '@astryxdesign/core/DropdownMenu'
import { HStack } from '@astryxdesign/core/Layout'
import { useSideNavCollapse } from '@astryxdesign/core/SideNav'
import { useToast } from '@astryxdesign/core/Toast'
import {
  ArrowRightStartOnRectangleIcon,
  LightBulbIcon,
  SwatchIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline'
import { FALHA_AO_SAIR, useSessao } from '../auth/index.ts'
import { MODOS_TEMA, useModoTema, type ModoTema } from '../tema/index.ts'
import { ROTA_CONTA, ROTA_MEMORIA_PESSOAL } from './navegacao.ts'

export function MenuUsuario() {
  const { usuario, encerrar } = useSessao()
  const { modo, definirModo } = useModoTema()
  const { isCollapsed } = useSideNavCollapse()
  const { closeMobileNav } = useAppShellMobile()
  const showToast = useToast()
  const rotulo = usuario.nomeAssinatura.trim() || usuario.nome.trim() || usuario.email

  function sair() {
    encerrar().catch(() => {
      showToast({ body: FALHA_AO_SAIR, type: 'error', uniqueID: 'menu-sair' })
    })
  }

  return (
    <HStack hAlign={isCollapsed ? 'center' : 'start'}>
      <DropdownMenu
        placement="above"
        menuWidth={260}
        hasChevron={false}
        button={{
          label: rotulo,
          icon: <Avatar name={usuario.nome} size="sm" tooltip={false} />,
          variant: 'ghost',
          isIconOnly: isCollapsed,
          tooltip: isCollapsed ? rotulo : undefined,
        }}
      >
        <DropdownMenuItem
          label="Minha Conta"
          description={usuario.email}
          icon={UserCircleIcon}
          href={ROTA_CONTA}
          onClick={closeMobileNav}
        />
        <DropdownMenuItem
          label="Memória"
          icon={LightBulbIcon}
          href={ROTA_MEMORIA_PESSOAL}
          onClick={closeMobileNav}
        />
        <DropdownMenuSubMenu label="Tema" icon={SwatchIcon}>
          <DropdownMenuRadioGroup label="Tema" value={modo} onChange={(valor) => definirModo(valor as ModoTema)}>
            {MODOS_TEMA.map((opcao) => (
              <DropdownMenuRadioItem key={opcao.valor} value={opcao.valor} label={opcao.rotulo} />
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuSubMenu>
        <DropdownMenuDivider />
        <DropdownMenuItem label="Sair" icon={ArrowRightStartOnRectangleIcon} onClick={sair} />
      </DropdownMenu>
    </HStack>
  )
}
