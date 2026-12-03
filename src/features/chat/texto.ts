export const SEM_SERVIDOR = 'Não foi possível falar com o servidor.'

export function normalizar(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

export function tituloDaConversa(conversa: { titulo: string }) {
  return conversa.titulo.trim() || 'Conversa sem Título'
}
