import { SEM_SERVIDOR } from './texto.ts'

export type AvisoEnvio =
  | { tipo: 'indisponivel' }
  | { tipo: 'sem-sessao' }
  | { tipo: 'nao-encontrada' }
  | { tipo: 'conflito'; detalhe: string | null }
  | { tipo: 'invalida'; detalhe: string | null }
  | { tipo: 'limite'; detalhe: string | null }
  | { tipo: 'rede' }
  | { tipo: 'servidor'; detalhe: string }

export type AcaoDoAviso = 'tentar' | 'entrar' | 'nova' | null

export type ApresentacaoDoAviso = {
  status: 'info' | 'warning' | 'error'
  titulo: string
  descricao: string
  acao: AcaoDoAviso
}

const STATUS_SEM_ROTA = new Set([404, 405, 501])

type CorpoDoErro = { codigo: string | null; mensagem: string | null }

async function lerCorpoDoErro(resposta: Response): Promise<CorpoDoErro> {
  try {
    const corpo: unknown = await resposta.json()
    if (typeof corpo !== 'object' || corpo === null) return { codigo: null, mensagem: null }
    const { code, error } = corpo as { code?: unknown; error?: unknown }
    return {
      codigo: typeof code === 'string' ? code : null,
      mensagem: typeof error === 'string' && error !== '' ? error : null,
    }
  } catch {
    return { codigo: null, mensagem: null }
  }
}

export async function avisoDaResposta(resposta: Response): Promise<AvisoEnvio> {
  const { status } = resposta
  const { codigo, mensagem } = await lerCorpoDoErro(resposta)
  if (status === 401) return { tipo: 'sem-sessao' }
  if (STATUS_SEM_ROTA.has(status) && codigo === null) return { tipo: 'indisponivel' }
  if (status === 404) return { tipo: 'nao-encontrada' }
  if (status === 409) return { tipo: 'conflito', detalhe: mensagem }
  if (status === 422) return { tipo: 'invalida', detalhe: mensagem }
  if (status === 429) return { tipo: 'limite', detalhe: mensagem }
  if (status === 403) return { tipo: 'servidor', detalhe: mensagem ?? 'Seu acesso não permite usar o chat.' }
  return { tipo: 'servidor', detalhe: mensagem ?? `O servidor respondeu com o código ${status}.` }
}

export function apresentacaoDoAviso(aviso: AvisoEnvio): ApresentacaoDoAviso {
  if (aviso.tipo === 'indisponivel') {
    return {
      status: 'warning',
      titulo: 'Chat Ainda Não Disponível',
      descricao: 'O servidor ainda não responde às perguntas do chat. Sua mensagem continua no campo abaixo.',
      acao: null,
    }
  }
  if (aviso.tipo === 'sem-sessao') {
    return {
      status: 'warning',
      titulo: 'Sessão Encerrada',
      descricao:
        'Copie o texto do campo abaixo antes de entrar de novo: o login recarrega a página e o campo volta vazio.',
      acao: 'entrar',
    }
  }
  if (aviso.tipo === 'nao-encontrada') {
    return {
      status: 'error',
      titulo: 'Conversa Não Encontrada',
      descricao: 'Esta conversa não existe mais ou pertence a outra pessoa. Comece uma nova conversa.',
      acao: 'nova',
    }
  }
  if (aviso.tipo === 'conflito') {
    return {
      status: 'error',
      titulo: 'Mensagem Não Enviada',
      descricao:
        aviso.detalhe ??
        'O servidor recusou a mensagem por conflito com o estado atual da conversa. Tente de novo em instantes.',
      acao: 'tentar',
    }
  }
  if (aviso.tipo === 'invalida') {
    return {
      status: 'error',
      titulo: 'Mensagem Não Aceita',
      descricao: aviso.detalhe ?? 'O texto precisa ter entre 1 e 8.000 caracteres. Ajuste a mensagem e envie de novo.',
      acao: null,
    }
  }
  if (aviso.tipo === 'limite') {
    return {
      status: 'warning',
      titulo: 'Muitas Mensagens em Pouco Tempo',
      descricao: aviso.detalhe ?? 'Espere um instante antes de enviar de novo.',
      acao: 'tentar',
    }
  }
  if (aviso.tipo === 'rede') {
    return {
      status: 'error',
      titulo: 'Sem Resposta do Servidor',
      descricao: `${SEM_SERVIDOR} Confira a conexão e tente de novo.`,
      acao: 'tentar',
    }
  }
  return { status: 'error', titulo: 'Mensagem Não Enviada', descricao: aviso.detalhe, acao: 'tentar' }
}
