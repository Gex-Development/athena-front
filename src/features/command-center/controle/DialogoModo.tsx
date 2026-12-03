import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { HStack, Layout, LayoutContent, LayoutFooter, VStack } from '@astryxdesign/core/Layout'
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList'
import { Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { useToast } from '@astryxdesign/core/Toast'
import { useState } from 'react'
import { api } from '../../../api/index.ts'
import {
  DESCRICAO_DO_MODO,
  ehModo,
  formatarFracao,
  MODOS,
  ROTULO_DO_MODO,
  rotuloDoModo,
  type Modo,
  type ModoMotivo,
} from './formatos.ts'
import { gravar, TITULO_FALHA_AO_GRAVAR, type ErroDeGravacao } from './gravacao.ts'

const MINIMO_DA_JUSTIFICATIVA = 10

const ERRO_BLOQUEADO_POR_REGRA: ErroDeGravacao = {
  titulo: 'Motivo Travado por Regra',
  descricao:
    'Saúde, chargeback e fraude nunca vão para o automático. O servidor recusou a troca e o modo deste motivo continua como estava.',
}

type Props = {
  motivo: ModoMotivo
  estaAberto: boolean
  aoFechar: () => void
  aoRecarregar: () => void
}

export function DialogoModo({ motivo, estaAberto, aoFechar, aoRecarregar }: Props) {
  const showToast = useToast()
  const [modo, setModo] = useState<Modo>(motivo.modo === 'copiloto' ? 'automatico' : 'copiloto')
  const [justificativa, setJustificativa] = useState('')
  const [tentou, setTentou] = useState(false)
  const [gravando, setGravando] = useState(false)
  const [erro, setErro] = useState<ErroDeGravacao | null>(null)

  const texto = justificativa.trim()
  const justificativaCurta = texto.length < MINIMO_DA_JUSTIFICATIVA

  async function salvar() {
    setTentou(true)
    if (justificativaCurta) return
    setErro(null)
    setGravando(true)
    const resultado = await gravar(() =>
      api.PUT('/agente/motivos/{codigo}', {
        params: { path: { codigo: motivo.codigo } },
        body: { modo, justificativa: texto },
      }),
    )
    setGravando(false)
    if (resultado.ok) {
      showToast({
        body: `${motivo.nome} agora está em modo ${ROTULO_DO_MODO[modo].toLowerCase()}.`,
        type: 'info',
        uniqueID: `controle-modo-${motivo.codigo}`,
      })
      aoFechar()
      aoRecarregar()
      return
    }
    if (resultado.codigo === 'bloqueado_por_regra') {
      setErro(ERRO_BLOQUEADO_POR_REGRA)
      aoRecarregar()
      return
    }
    setErro({ titulo: TITULO_FALHA_AO_GRAVAR, descricao: resultado.mensagem })
  }

  return (
    <Dialog
      isOpen={estaAberto}
      onOpenChange={(aberto) => {
        if (!aberto && !gravando) aoFechar()
      }}
      purpose="form"
      width={480}
    >
      <Layout
        header={
          <DialogHeader
            title="Trocar Modo"
            subtitle={`${motivo.nome} · Modo atual: ${rotuloDoModo(motivo.modo)}`}
          />
        }
        content={
          <LayoutContent>
            <VStack gap={4}>
              {erro ? (
                <Banner role="alert" status="error" title={erro.titulo} description={erro.descricao} />
              ) : null}
              {typeof motivo.pctSemEdicao14d === 'number' ? (
                <Text color="secondary">
                  {`Respostas sem edição nos últimos 14 dias: ${formatarFracao(motivo.pctSemEdicao14d)}.`}
                </Text>
              ) : null}
              <RadioList
                label="Novo Modo"
                value={modo}
                onChange={(valor) => {
                  if (ehModo(valor)) setModo(valor)
                }}
              >
                {MODOS.map((opcao) => (
                  <RadioListItem
                    key={opcao}
                    value={opcao}
                    label={ROTULO_DO_MODO[opcao]}
                    description={DESCRICAO_DO_MODO[opcao]}
                  />
                ))}
              </RadioList>
              <TextArea
                label="Justificativa"
                description="Registre o número que sustenta a mudança, como a taxa de respostas sem edição. Mínimo de 10 caracteres."
                isRequired
                rows={3}
                value={justificativa}
                onChange={setJustificativa}
                status={
                  tentou && justificativaCurta
                    ? { type: 'error', message: 'Escreva uma justificativa com pelo menos 10 caracteres.' }
                    : undefined
                }
              />
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter>
            <HStack gap={2} hAlign="end">
              <Button label="Cancelar" variant="secondary" isDisabled={gravando} onClick={aoFechar} />
              <Button label="Salvar" variant="primary" isLoading={gravando} onClick={() => void salvar()} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  )
}
