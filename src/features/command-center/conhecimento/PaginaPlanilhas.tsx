import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import { useToast } from '@astryxdesign/core/Toast'
import { PuzzlePieceIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState } from 'react'
import { useSessao } from '../../../auth/index.ts'
import { CabecalhoPagina } from '../../../componentes/index.ts'
import { FormularioPlanilhas } from './planilhas/FormularioPlanilhas.tsx'
import { MAXIMO_DE_PLANILHAS } from './planilhas/ids.ts'
import { PlanilhasLigadas } from './planilhas/PlanilhasLigadas.tsx'
import {
  enviarPlanilhas,
  guardarSalvamento,
  SEM_CONFIRMACAO,
  ultimoSalvamento,
  type FalhaAoSalvar,
  type Salvamento,
} from './planilhas/salvamento.ts'

function avisoDeSucesso(quantidade: number) {
  if (quantidade === 0) return 'Todas as planilhas foram desligadas.'
  if (quantidade === 1) return '1 planilha ligada.'
  return `${quantidade} planilhas ligadas.`
}

function avisoDeFalha(falha: FalhaAoSalvar) {
  if (falha.codigo === SEM_CONFIRMACAO) return `Planilhas: ${falha.texto}`
  return `As planilhas não foram salvas. ${falha.texto}`
}

export default function PaginaPlanilhas() {
  const { usuario } = useSessao()
  const showToast = useToast()
  const [salvamento, setSalvamento] = useState<Salvamento | null>(ultimoSalvamento)
  const [falha, setFalha] = useState<FalhaAoSalvar | null>(null)
  const [salvando, setSalvando] = useState(false)
  const montada = useRef(true)

  useEffect(() => {
    montada.current = true
    return () => {
      montada.current = false
    }
  }, [])

  async function salvar(ids: string[]) {
    setSalvando(true)
    setFalha(null)
    const resultado = await enviarPlanilhas(ids)
    setSalvando(false)
    if (!resultado.ok) {
      setFalha(resultado.falha)
      if (!montada.current) {
        showToast({ body: avisoDeFalha(resultado.falha), type: 'error', uniqueID: 'planilhas-salvas' })
      }
      return false
    }
    const novo: Salvamento = {
      planilhas: resultado.planilhas,
      autor: usuario.nome || usuario.email,
      em: new Date().toISOString(),
    }
    guardarSalvamento(novo)
    setSalvamento(novo)
    showToast({ body: avisoDeSucesso(novo.planilhas.length), type: 'info', uniqueID: 'planilhas-salvas' })
    return true
  }

  return (
    <Layout
      height="fill"
      contentWidth={640}
      header={
        <CabecalhoPagina
          titulo="Planilhas"
          descricao="Planilhas do Google que a Athena consulta para responder."
          acoes={
            <Button
              label="Abrir Integrações"
              variant="secondary"
              icon={<Icon icon={PuzzlePieceIcon} size="sm" />}
              href="/configuracoes/integracoes"
            />
          }
        />
      }
      content={
        <LayoutContent>
          <VStack gap={8}>
            <VStack gap={4}>
              <Heading level={3} accessibilityLevel={2}>
                Planilhas Ligadas
              </Heading>
              <PlanilhasLigadas salvamento={salvamento} />
            </VStack>
            <VStack gap={4}>
              <VStack gap={1}>
                <Heading level={3} accessibilityLevel={2}>
                  Trocar a Lista
                </Heading>
                <Text color="secondary">
                  {`Cole o link ou o ID de até ${MAXIMO_DE_PLANILHAS} planilhas. A lista salva substitui a anterior, e cada planilha vale com todas as abas.`}
                </Text>
              </VStack>
              <FormularioPlanilhas
                iniciais={salvamento ? salvamento.planilhas.map((planilha) => planilha.id) : []}
                salvando={salvando}
                falha={falha}
                aoSalvar={salvar}
              />
            </VStack>
          </VStack>
        </LayoutContent>
      }
    />
  )
}
