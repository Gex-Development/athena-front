import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { HStack, Layout, LayoutContent, LayoutFooter, VStack } from '@astryxdesign/core/Layout'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { useToast } from '@astryxdesign/core/Toast'
import { useState } from 'react'
import { api } from '../../../api/index.ts'
import { formatarCorte, type Corte } from './formatos.ts'
import { gravar, TITULO_FALHA_AO_GRAVAR, type ErroDeGravacao } from './gravacao.ts'

const ERRO_CORTE_INVALIDO: ErroDeGravacao = {
  titulo: 'Corte Inválido',
  descricao:
    'O servidor recusou o ajuste. A pergunta precisa estar certificada e o corte baixo não pode ser maior que o alto.',
}

const FORA_DA_FAIXA = 'Use um valor entre 0 e 1.'
const USE_VIRGULA = 'Use vírgula para separar as casas decimais.'
const PONTO_COMO_MILHAR = /\d\.\d{3}(?!\d)/

function foraDaFaixa(valor: number): boolean {
  return !Number.isFinite(valor) || valor < 0 || valor > 1
}

function pontoLidoComoMilhar(texto: string): boolean {
  return PONTO_COMO_MILHAR.test(texto)
}

type Props = {
  corte: Corte
  estaAberto: boolean
  aoFechar: () => void
  aoRecarregar: () => void
}

export function DialogoCorte({ corte, estaAberto, aoFechar, aoRecarregar }: Props) {
  const showToast = useToast()
  const [alto, setAlto] = useState(corte.alto)
  const [baixo, setBaixo] = useState(corte.baixo)
  const [altoRejeitado, setAltoRejeitado] = useState(false)
  const [baixoRejeitado, setBaixoRejeitado] = useState(false)
  const [altoComPonto, setAltoComPonto] = useState(false)
  const [baixoComPonto, setBaixoComPonto] = useState(false)
  const [gravando, setGravando] = useState(false)
  const [erro, setErro] = useState<ErroDeGravacao | null>(null)

  const erroDoAlto = altoComPonto ? USE_VIRGULA : foraDaFaixa(alto) ? FORA_DA_FAIXA : null
  const erroDoBaixo = baixoComPonto
    ? USE_VIRGULA
    : foraDaFaixa(baixo)
      ? FORA_DA_FAIXA
      : !erroDoAlto && baixo > alto
        ? 'O corte baixo não pode ser maior que o alto.'
        : null

  async function salvar() {
    if (erroDoAlto || erroDoBaixo || altoRejeitado || baixoRejeitado) return
    setErro(null)
    setGravando(true)
    const resultado = await gravar(() =>
      api.PUT('/agente/cortes', { body: [{ pergunta: corte.pergunta, alto, baixo }] }),
    )
    setGravando(false)
    if (resultado.ok) {
      showToast({
        body: `Cortes da pergunta ${corte.pergunta} gravados.`,
        type: 'info',
        uniqueID: `controle-corte-${corte.pergunta}`,
      })
      aoFechar()
      aoRecarregar()
      return
    }
    if (resultado.codigo === 'corte_invalido') {
      setErro(ERRO_CORTE_INVALIDO)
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
        header={<DialogHeader title="Ajustar Cortes" subtitle={`Pergunta ${corte.pergunta}`} />}
        content={
          <LayoutContent>
            <VStack gap={4}>
              {erro ? (
                <Banner role="alert" status="error" title={erro.titulo} description={erro.descricao} />
              ) : null}
              <NumberInput
                label="Corte Alto"
                description="Valor entre 0 e 1."
                isRequired
                step={0.01}
                value={alto}
                onChange={setAlto}
                formatValue={formatarCorte}
                onEntryErrorChange={(rejeicao) => setAltoRejeitado(rejeicao !== null)}
                onBlur={(evento) => setAltoComPonto(pontoLidoComoMilhar(evento.currentTarget.value))}
                status={erroDoAlto ? { type: 'error', message: erroDoAlto } : undefined}
              />
              <NumberInput
                label="Corte Baixo"
                description="Valor entre 0 e 1, igual ou menor que o corte alto."
                isRequired
                step={0.01}
                value={baixo}
                onChange={setBaixo}
                formatValue={formatarCorte}
                onEntryErrorChange={(rejeicao) => setBaixoRejeitado(rejeicao !== null)}
                onBlur={(evento) => setBaixoComPonto(pontoLidoComoMilhar(evento.currentTarget.value))}
                status={erroDoBaixo ? { type: 'error', message: erroDoBaixo } : undefined}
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
