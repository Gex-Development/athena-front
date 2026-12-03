import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { IconButton } from '@astryxdesign/core/IconButton'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { TextInput, type TextInputStatus } from '@astryxdesign/core/TextInput'
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { AvisoDeFalha } from './AvisoDeFalha.tsx'
import { idsDe, lerCampos, MAXIMO_DE_PLANILHAS, type Leitura } from './ids.ts'
import type { FalhaAoSalvar } from './salvamento.ts'

type Campo = { chave: number; texto: string }

type Props = {
  iniciais: string[]
  salvando: boolean
  falha: FalhaAoSalvar | null
  aoSalvar: (ids: string[]) => Promise<boolean>
}

function camposDe(textos: string[]): Campo[] {
  const preenchidos = textos.length > 0 ? textos : ['']
  return preenchidos.map((texto, chave) => ({ chave, texto }))
}

function statusDe(leitura: Leitura | undefined): TextInputStatus | undefined {
  if (!leitura) return undefined
  if (leitura.estado === 'invalido') {
    return { type: 'error', message: 'Não parece uma planilha do Google. Cole o link completo ou o ID.' }
  }
  if (leitura.estado === 'varios') {
    return { type: 'error', message: 'Cole uma planilha por campo.' }
  }
  if (leitura.estado === 'repetido') {
    return { type: 'warning', message: 'Planilha repetida: ela entra na lista uma vez só.' }
  }
  if (leitura.estado === 'valido' && leitura.veioDeLink) {
    return { type: 'success', message: `ID reconhecido: ${leitura.id}` }
  }
  return undefined
}

export function FormularioPlanilhas({ iniciais, salvando, falha, aoSalvar }: Props) {
  const [campos, setCampos] = useState(() => camposDe(iniciais))
  const [confirmando, setConfirmando] = useState(false)

  const leituras = lerCampos(campos.map((campo) => campo.texto))
  const ids = idsDe(leituras)
  const temInvalido = leituras.some((leitura) => leitura.estado === 'invalido' || leitura.estado === 'varios')
  const noLimite = campos.length >= MAXIMO_DE_PLANILHAS
  const semNadaParaRemover = campos.length === 1 && campos[0]?.texto === ''

  function alterar(chave: number, texto: string) {
    setCampos((atuais) => atuais.map((campo) => (campo.chave === chave ? { ...campo, texto } : campo)))
  }

  function adicionar() {
    setCampos((atuais) => {
      if (atuais.length >= MAXIMO_DE_PLANILHAS) return atuais
      const proxima = Math.max(...atuais.map((campo) => campo.chave)) + 1
      return [...atuais, { chave: proxima, texto: '' }]
    })
  }

  function remover(chave: number) {
    setCampos((atuais) => (atuais.length === 1 ? camposDe([]) : atuais.filter((campo) => campo.chave !== chave)))
  }

  function salvar() {
    if (salvando || temInvalido || ids.length === 0) return
    void aoSalvar(ids)
  }

  async function desligarTodas() {
    const deuCerto = await aoSalvar([])
    setConfirmando(false)
    if (deuCerto) setCampos(camposDe([]))
  }

  return (
    <VStack gap={4}>
      {falha ? <AvisoDeFalha falha={falha} /> : null}
      <VStack gap={2}>
        {campos.map((campo, indice) => (
          <HStack key={campo.chave} gap={2} vAlign="start">
            <StackItem size="fill">
              <TextInput
                label={`Planilha ${indice + 1}`}
                isLabelHidden
                value={campo.texto}
                onChange={(texto) => alterar(campo.chave, texto)}
                onEnter={salvar}
                placeholder="Link ou ID da planilha"
                width="100%"
                status={statusDe(leituras[indice])}
                autoComplete="off"
                hasSpellCheck={false}
              />
            </StackItem>
            <IconButton
              label={`Remover Planilha ${indice + 1}`}
              tooltip="Remover"
              variant="ghost"
              icon={<Icon icon={XMarkIcon} size="sm" />}
              isDisabled={salvando || semNadaParaRemover}
              onClick={() => remover(campo.chave)}
            />
          </HStack>
        ))}
      </VStack>
      <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
        <Button
          label="Adicionar Planilha"
          variant="ghost"
          icon={<Icon icon={PlusIcon} size="sm" />}
          isDisabled={salvando || noLimite}
          tooltip={noLimite ? `O limite é de ${MAXIMO_DE_PLANILHAS} planilhas.` : undefined}
          onClick={adicionar}
        />
        <HStack gap={2} vAlign="center">
          <Button label="Desligar Todas" variant="ghost" isDisabled={salvando} onClick={() => setConfirmando(true)} />
          <Button
            label="Salvar Planilhas"
            variant="primary"
            isLoading={salvando}
            isDisabled={temInvalido || ids.length === 0}
            onClick={salvar}
          />
        </HStack>
      </HStack>
      <AlertDialog
        isOpen={confirmando}
        onOpenChange={(aberto) => {
          if (!salvando) setConfirmando(aberto)
        }}
        title="Desligar Todas as Planilhas"
        description="A lista vazia substitui a atual e a Athena deixa de ler qualquer planilha. Para voltar a ler, salve uma nova lista."
        cancelLabel="Cancelar"
        actionLabel="Desligar Todas"
        actionVariant="destructive"
        isActionLoading={salvando}
        onAction={desligarTodas}
      />
    </VStack>
  )
}
