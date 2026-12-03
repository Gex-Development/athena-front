export type Armazem<T> = {
  ler: () => T
  definir: (proximo: T) => void
  assinar: (ouvinte: () => void) => () => void
}

export function criarArmazem<T>(inicial: T): Armazem<T> {
  let estado = inicial
  const ouvintes = new Set<() => void>()

  return {
    ler: () => estado,
    definir(proximo) {
      if (Object.is(proximo, estado)) return
      estado = proximo
      for (const ouvinte of ouvintes) ouvinte()
    },
    assinar(ouvinte) {
      ouvintes.add(ouvinte)
      return () => {
        ouvintes.delete(ouvinte)
      }
    },
  }
}
