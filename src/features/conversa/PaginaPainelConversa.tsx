import { AppShell } from '@astryxdesign/core/AppShell'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { conversaDoEndereco } from './contexto-chatwoot.ts'
import { PainelDaConversa } from './PainelDaConversa.tsx'
import { SemConversa } from './SemConversa.tsx'
import { useConversaDoChatwoot } from './useConversaDoChatwoot.ts'

export default function PaginaPainelConversa() {
  const [parametros] = useSearchParams()
  const { contexto, origemConfigurada, pedirDeNovo } = useConversaDoChatwoot()
  const doEndereco = conversaDoEndereco(parametros.get('conversa'))
  const conversaInvalida = parametros.has('conversa') && doEndereco === null

  let conteudo: ReactNode
  if (contexto.estado === 'conversa') {
    conteudo = <PainelDaConversa key={contexto.conversaId} conversaId={contexto.conversaId} />
  } else if (doEndereco !== null) {
    conteudo = <PainelDaConversa key={doEndereco} conversaId={doEndereco} />
  } else {
    conteudo = (
      <SemConversa
        estado={contexto.estado}
        origemConfigurada={origemConfigurada}
        conversaInvalida={conversaInvalida}
        aoPedirDeNovo={pedirDeNovo}
      />
    )
  }

  return (
    <AppShell contentPadding={0} variant="surface">
      {conteudo}
    </AppShell>
  )
}
