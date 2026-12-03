import { Card } from '@astryxdesign/core/Card'
import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { SEM_VALOR } from './formatos.ts'
import { ALTURA_GRAFICO, useCoresGrafico } from './grafico.ts'
import type { Metrica, PontoSerie } from './metricas.ts'
import { diaCurto, diaLongo } from './periodo.ts'

type PropsDica = {
  metrica: Metrica
  active?: boolean
  payload?: ReadonlyArray<{ payload?: PontoSerie }>
}

function DicaSerie({ metrica, active, payload }: PropsDica) {
  const ponto = payload?.[0]?.payload
  if (!active || !ponto) return null
  return (
    <Card padding={3} elevation="med">
      <VStack gap={1}>
        <Text type="supporting" color="secondary">
          {diaLongo(ponto.dia)}
        </Text>
        <Text weight="semibold" hasTabularNumbers>
          {ponto.valor === null ? SEM_VALOR : metrica.formatar(ponto.valor)}
        </Text>
        <Text type="supporting" color="secondary">
          {metrica.rotulo}
        </Text>
      </VStack>
    </Card>
  )
}

type Props = { serie: PontoSerie[]; metrica: Metrica }

const MARGEM = { top: 8, right: 8, bottom: 0, left: 0 }

export function GraficoSerie({ serie, metrica }: Props) {
  const cores = useCoresGrafico()
  const marca = { fontSize: cores.tamanhoDoTexto, fill: cores.texto }

  const grade = <CartesianGrid horizontal vertical={false} stroke={cores.grade} />
  const eixoDosDias = (
    <XAxis dataKey="dia" tickFormatter={diaCurto} tick={marca} axisLine={false} tickLine={false} minTickGap={24} />
  )
  const eixoDosValores = (
    <YAxis
      tickFormatter={metrica.formatarEixo}
      tick={marca}
      axisLine={false}
      tickLine={false}
      allowDecimals={metrica.aceitaDecimais}
      width="auto"
    />
  )
  const descricao = `${metrica.rotulo} por dia`

  if (metrica.natureza === 'contagem') {
    return (
      <ResponsiveContainer width="100%" height={ALTURA_GRAFICO} role="figure" aria-label={descricao}>
        <BarChart data={serie} margin={MARGEM}>
          {grade}
          {eixoDosDias}
          {eixoDosValores}
          <Tooltip
            content={<DicaSerie metrica={metrica} />}
            cursor={{ fill: cores.realce }}
            isAnimationActive={false}
          />
          <Bar
            dataKey="valor"
            name={metrica.rotulo}
            fill={cores.serie}
            radius={[2, 2, 0, 0]}
            maxBarSize={32}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={ALTURA_GRAFICO} role="figure" aria-label={descricao}>
      <LineChart data={serie} margin={MARGEM}>
        {grade}
        {eixoDosDias}
        {eixoDosValores}
        <Tooltip
          content={<DicaSerie metrica={metrica} />}
          cursor={{ stroke: cores.grade }}
          isAnimationActive={false}
          filterNull={false}
        />
        <Line
          type="linear"
          dataKey="valor"
          name={metrica.rotulo}
          stroke={cores.serie}
          strokeWidth={2}
          dot={{ r: 2, fill: cores.serie, strokeWidth: 0 }}
          activeDot={{ r: 4 }}
          connectNulls={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
