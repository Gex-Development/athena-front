import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { MODOS_TEMA, useModoTema } from '../../../tema/index.ts'

export function SeletorTema() {
  const { modo, definirModo } = useModoTema()

  function escolher(valor: string) {
    const opcao = MODOS_TEMA.find((item) => item.valor === valor)
    if (opcao) definirModo(opcao.valor)
  }

  return (
    <SegmentedControl label="Tema" value={modo} onChange={escolher}>
      {MODOS_TEMA.map((opcao) => (
        <SegmentedControlItem key={opcao.valor} value={opcao.valor} label={opcao.rotulo} />
      ))}
    </SegmentedControl>
  )
}
