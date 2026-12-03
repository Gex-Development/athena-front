import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { ALTURA_MINIGRAFICO, useCoresGrafico } from './grafico.ts'
import type { PontoSerie } from './metricas.ts'

type Props = { serie: PontoSerie[] }

export function Minigrafico({ serie }: Props) {
  const cores = useCoresGrafico()
  const temLacuna = serie.some((ponto) => ponto.valor === null)

  return (
    <ResponsiveContainer width="100%" height={ALTURA_MINIGRAFICO} aria-hidden>
      <LineChart data={serie} accessibilityLayer={false}>
        <Line
          type="linear"
          dataKey="valor"
          stroke={cores.serie}
          strokeWidth={1.5}
          dot={temLacuna ? { r: 1.5, fill: cores.serie, strokeWidth: 0 } : false}
          activeDot={false}
          connectNulls={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
