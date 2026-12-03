const ROTULOS: Record<string, string> = {
  entrada: 'Entrada',
  guarda: 'Guarda',
  classificacao: 'Classificação',
  pedido: 'Pedido',
  risco: 'Risco',
  conhecimento: 'Conhecimento',
  oferta: 'Oferta',
  redacao: 'Redação',
  checagem: 'Checagem',
  decisao: 'Decisão',
  gravacao: 'Gravação',
  chat: 'Chat',
  fluxo: 'Fluxo',
}

export function rotuloDoPasso(passo: string): string {
  return (Object.hasOwn(ROTULOS, passo) ? ROTULOS[passo] : undefined) ?? passo
}
