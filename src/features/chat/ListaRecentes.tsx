import { Button } from '@astryxdesign/core/Button'
import { useAnnounce } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { VStack } from '@astryxdesign/core/Layout'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { useEffect } from 'react'
import { AvisoLateral } from './AvisoLateral.tsx'
import { carregarMaisConversas, recarregarConversas, type ListaDeConversas } from './conversas.ts'
import { ItemConversa } from './ItemConversa.tsx'
import { ROTA_LOGIN, rotaDaConversa } from './rotas.ts'
import { normalizar, tituloDaConversa } from './texto.ts'
import type { Conversa } from './tipos.ts'

type Props = {
  lista: ListaDeConversas
  busca: string
  caminho: string
}

type PropsDasCarregadas = {
  conversas: Conversa[]
  temMais: boolean
  carregandoMais: boolean
  falhaAoCarregarMais: boolean
  busca: string
  caminho: string
}

const LINHAS_DE_ESPERA = [0, 1, 2]
const FALHA_AO_CARREGAR_MAIS = 'Não foi possível carregar mais conversas.'

function ConversasCarregadas({
  conversas,
  temMais,
  carregandoMais,
  falhaAoCarregarMais,
  busca,
  caminho,
}: PropsDasCarregadas) {
  const anunciarBusca = useAnnounce({ hasReplace: true })
  const anunciarFalha = useAnnounce()
  const termo = normalizar(busca)
  const visiveis =
    termo === ''
      ? conversas
      : conversas.filter((conversa) => normalizar(tituloDaConversa(conversa)).includes(termo))
  const semResultado = termo !== '' && visiveis.length === 0
  const avisoDaBusca = !semResultado
    ? null
    : temMais
      ? `Nenhuma conversa carregada tem “${busca.trim()}” no título. Carregue mais para procurar nas antigas.`
      : `Nenhuma conversa tem “${busca.trim()}” no título.`

  useEffect(() => {
    if (avisoDaBusca !== null) anunciarBusca(avisoDaBusca)
  }, [anunciarBusca, avisoDaBusca])

  useEffect(() => {
    if (falhaAoCarregarMais) anunciarFalha(FALHA_AO_CARREGAR_MAIS)
  }, [anunciarFalha, falhaAoCarregarMais])

  return (
    <>
      {visiveis.map((conversa) => (
        <ItemConversa key={conversa.id} conversa={conversa} selecionada={caminho === rotaDaConversa(conversa.id)} />
      ))}
      {avisoDaBusca !== null ? <AvisoLateral texto={avisoDaBusca} /> : null}
      {falhaAoCarregarMais ? <AvisoLateral texto={FALHA_AO_CARREGAR_MAIS} /> : null}
      {temMais ? (
        <VStack paddingInline={2} paddingBlock={1} hAlign="start">
          <Button
            label={falhaAoCarregarMais ? 'Tentar de Novo' : 'Carregar Mais'}
            variant="ghost"
            size="sm"
            isLoading={carregandoMais}
            onClick={() => void carregarMaisConversas()}
          />
        </VStack>
      ) : null}
    </>
  )
}

export function ListaRecentes({ lista, busca, caminho }: Props) {
  const { consulta } = lista

  if (consulta.estado === 'carregando') {
    return (
      <VStack gap={1} paddingInline={2} paddingBlock={1} role="status" aria-label="Carregando" aria-busy="true">
        {LINHAS_DE_ESPERA.map((linha) => (
          <Skeleton key={linha} index={linha} height="var(--spacing-7)" />
        ))}
      </VStack>
    )
  }
  if (consulta.estado === 'indisponivel') {
    return <AvisoLateral texto="O histórico ainda não está disponível no servidor." />
  }
  if (consulta.estado === 'sem-sessao') {
    return (
      <AvisoLateral
        texto="Sua sessão expirou. Entre de novo para ver o histórico."
        acao={<Button label="Entrar" variant="secondary" size="sm" href={ROTA_LOGIN} />}
      />
    )
  }
  if (consulta.estado === 'sem-permissao') {
    return <AvisoLateral texto="Seu acesso não permite ver o histórico." />
  }
  if (consulta.estado === 'erro') {
    return (
      <AvisoLateral
        texto={`O histórico não carregou. ${consulta.mensagem}`}
        acao={
          <Button
            label="Tentar de Novo"
            variant="secondary"
            size="sm"
            icon={<Icon icon={ArrowPathIcon} size="sm" />}
            onClick={recarregarConversas}
          />
        }
      />
    )
  }

  const conversas = consulta.dados
  const temMais = lista.proximoCursor !== null
  if (conversas.length === 0 && !temMais) {
    return <AvisoLateral texto="Nenhuma conversa ainda. Envie uma pergunta para começar." />
  }

  return (
    <ConversasCarregadas
      conversas={conversas}
      temMais={temMais}
      carregandoMais={lista.carregandoMais}
      falhaAoCarregarMais={lista.falhaAoCarregarMais}
      busca={busca}
      caminho={caminho}
    />
  )
}
