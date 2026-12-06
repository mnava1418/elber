// The geometry of the progress charts, apart from the component so it can be
// tested. Same math as web/src/training/LineChart.tsx.

export interface ChartPoint {
  // Position on the x axis: a day number for dates, the index for plans.
  x: number
  value: number
  // Under the axis and in the tooltip: "20 nov", "Fuerza base".
  label: string
  // Extra line in the tooltip: "4×6".
  detail?: string
}

export const CHART_HEIGHT = 220
export const PAD = { top: 16, right: 16, bottom: 28, left: 44 }
// Fewer labels than this many px apart would collide.
const MIN_LABEL_GAP = 64

// Round steps for the y axis: 1, 2, 2.5, 5 × 10ⁿ, about four lines.
export function ticks(min: number, max: number) {
  const span = max - min || Math.abs(max) || 1
  const raw = span / 4
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw)!
  const start = Math.floor((min - span * 0.1) / step) * step
  const end = Math.ceil((max + span * 0.1) / step) * step
  const out: number[] = []
  for (let t = start; t <= end + step / 2; t += step) out.push(Number(t.toFixed(6)))
  return out
}

export const formatValue = (n: number) => n.toLocaleString('es-MX', { maximumFractionDigits: 1 })

// Where everything goes for a chart `width` px wide.
export function layoutChart(points: ChartPoint[], width: number) {
  const values = points.map((p) => p.value)
  const yTicks = ticks(Math.min(...values), Math.max(...values))
  const yMin = yTicks[0]!
  const yMax = yTicks.at(-1)!
  const xMin = points[0]!.x
  const xSpan = points.at(-1)!.x - xMin
  const plotW = Math.max(width - PAD.left - PAD.right, 1)
  const plotH = CHART_HEIGHT - PAD.top - PAD.bottom
  // A single point sits in the middle.
  const xOf = (x: number) => PAD.left + (xSpan === 0 ? plotW / 2 : ((x - xMin) / xSpan) * plotW)
  const yOf = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH
  const coords = points.map((p) => ({ ...p, cx: xOf(p.x), cy: yOf(p.value) }))

  // Every label that fits, always the first and the last.
  const shown = new Set<number>()
  let lastX = -Infinity
  coords.forEach((c, i) => {
    const isLast = i === coords.length - 1
    if (c.cx - lastX >= MIN_LABEL_GAP || (isLast && c.cx - lastX >= MIN_LABEL_GAP / 2)) {
      shown.add(i)
      lastX = c.cx
    }
  })

  return { coords, yTicks: yTicks.map((t) => ({ value: t, y: yOf(t) })), shown, plotH }
}

// The point nearest to a touch, so the whole plot is the hit area.
export function nearest(coords: { cx: number }[], x: number) {
  let best = 0
  coords.forEach((c, i) => {
    if (Math.abs(c.cx - x) < Math.abs(coords[best]!.cx - x)) best = i
  })
  return best
}

// Long plan names are cut under the axis; the tooltip shows them whole.
export const axisLabel = (label: string) => (label.length > 14 ? `${label.slice(0, 13)}…` : label)
