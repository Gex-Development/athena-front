import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'

export function NomeDoAutor({ nome }: { nome: string }) {
  return <VisuallyHidden data-nome-do-autor="">{nome}</VisuallyHidden>
}
