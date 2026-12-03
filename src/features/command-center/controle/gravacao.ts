import { codigoDaFalha, falhaDe, textoDaFalha, type RespostaApi } from '../../../componentes/index.ts'

export type Gravacao = { ok: true } | { ok: false; mensagem: string; codigo: string | null }

export type ErroDeGravacao = { titulo: string; descricao: string }

export const TITULO_FALHA_AO_GRAVAR = 'Não Foi Possível Gravar'

export async function gravar(chamar: () => Promise<RespostaApi<unknown>>): Promise<Gravacao> {
  try {
    const resposta = await chamar()
    const falha = falhaDe(resposta)
    if (!falha) return { ok: true }
    return { ok: false, mensagem: textoDaFalha(falha), codigo: codigoDaFalha(resposta) }
  } catch {
    return { ok: false, mensagem: 'Não foi possível falar com o servidor.', codigo: null }
  }
}
