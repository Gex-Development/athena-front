import type { Esquemas } from '../../api/index.ts'

type Pedido = Esquemas['Pedido']
type MotivoDoNaoEnvio = Esquemas['Sugestao']['naoEnviouPorque'][number]
type Mapa<Valor = string> = Readonly<Record<string, Valor>>

export type VarianteStatus = 'success' | 'warning' | 'error' | 'accent' | 'neutral'
export type Voto = 'up' | 'down'
export type MotivoFeedback = 'fato_errado' | 'tom' | 'oferta_errada' | 'pedido_errado' | 'incompleta' | 'outro'

type Confianca = { rotulo: string; variante: VarianteStatus }

const CANAIS: Mapa = {
  email: 'E-mail',
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  helpdesk_buygoods: 'Helpdesk da BuyGoods',
} satisfies Record<Esquemas['Canal'], string>

const CONFIANCAS: Mapa<Confianca> = {
  alta: { rotulo: 'Alta', variante: 'success' },
  a_confirmar: { rotulo: 'A Confirmar', variante: 'warning' },
  indefinido: { rotulo: 'Indefinida', variante: 'neutral' },
} satisfies Record<Esquemas['Confianca'], Confianca>

const CELULAS: Mapa = {
  sac: 'SAC',
  retencao: 'Retenção',
  bko: 'BKO',
  '48h': '48h',
} satisfies Record<Esquemas['Celula'], string>

const PRIORIDADES: Mapa<VarianteStatus> = {
  P0: 'error',
  P1: 'warning',
  P2: 'accent',
  P3: 'neutral',
} satisfies Record<Esquemas['Prioridade'], VarianteStatus>

const PLATAFORMAS: Mapa = {
  buygoods: 'BuyGoods',
  clickbank: 'ClickBank',
  cartpanda: 'CartPanda',
  pagamerican: 'PagAmerican',
  digistore: 'Digistore',
  logicall: 'Logicall',
  salesbound: 'SalesBound',
} satisfies Record<Esquemas['Plataforma'], string>

const DESFECHOS: Mapa = {
  sem_estorno: 'Sem Estorno',
  estorno_parcial: 'Estorno Parcial',
  estorno_com_restocking: 'Estorno com Restocking',
  estorno_total: 'Estorno Total',
  disputa: 'Disputa',
} satisfies Record<NonNullable<Pedido['desfecho']>, string>

const FORMAS_DE_ACHAR: Mapa = {
  contato: 'Pelo Contato',
  codigo: 'Pelo Código',
  outra_conversa: 'Por Outra Conversa',
  ia: 'Pela IA',
  corrigido: 'Corrigido',
} satisfies Record<NonNullable<Pedido['comoAchou']>, string>

const MOTIVOS_DO_NAO_ENVIO: Mapa = {
  modo_copiloto: 'O motivo desta conversa está em modo copiloto.',
  parada_ativa: 'A parada do agente está ativa.',
  motivo_nao_liberado: 'O motivo ainda não foi liberado para envio automático.',
  confianca_baixa: 'A confiança da classificação não é alta.',
  prioridade_alta: 'A prioridade da conversa é alta.',
  pedido_nao_identificado: 'O pedido não foi identificado.',
  empate_de_pedidos: 'Há mais de um pedido possível para esta conversa.',
  checagem_barrou: 'A checagem da resposta barrou o envio.',
  contato_em_rajada: 'O cliente mandou mensagens em rajada.',
} satisfies Record<MotivoDoNaoEnvio, string>

export const MOTIVOS_DE_FEEDBACK: { value: MotivoFeedback; label: string }[] = [
  { value: 'fato_errado', label: 'Fato Errado' },
  { value: 'tom', label: 'Tom' },
  { value: 'oferta_errada', label: 'Oferta Errada' },
  { value: 'pedido_errado', label: 'Pedido Errado' },
  { value: 'incompleta', label: 'Incompleta' },
  { value: 'outro', label: 'Outro' },
]

export function rotuloDoCanal(canal: string): string {
  return CANAIS[canal] ?? canal
}

export function confiancaDe(confianca: string): Confianca {
  return CONFIANCAS[confianca] ?? { rotulo: confianca, variante: 'neutral' }
}

export function rotuloDaCelula(celula: string): string {
  return CELULAS[celula] ?? celula
}

export function varianteDaPrioridade(prioridade: string): VarianteStatus {
  return PRIORIDADES[prioridade] ?? 'neutral'
}

export function rotuloDaPlataforma(plataforma: string): string {
  return PLATAFORMAS[plataforma] ?? plataforma
}

export function rotuloDoDesfecho(desfecho: string): string {
  return DESFECHOS[desfecho] ?? desfecho
}

export function rotuloDeComoAchou(forma: string): string {
  return FORMAS_DE_ACHAR[forma] ?? forma
}

export function textoDoNaoEnvio(motivo: string): string {
  return MOTIVOS_DO_NAO_ENVIO[motivo] ?? motivo
}
