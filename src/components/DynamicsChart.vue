<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { ChartConfiguration, ChartDataset, TooltipModel } from 'chart.js'
import { BaseUiTooltip } from '@dns-modules/base-ui-tooltip'
import { Chart, fadeDown, resolveColor, useThemeVersion } from '@/charts/theme'

export interface ChartSeries {
  name: string
  color: string
  type: 'line' | 'bar'
  /** Значения по точкам оси с начала периода; null — разрыв */
  values: (number | null)[]
}

const props = defineProps<{
  series: ChartSeries[]
  unit: string
  /** Подписи всех точек оси, включая будущие */
  labels: string[]
}>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const box = useTemplateRef<HTMLDivElement>('box')
const theme = useThemeVersion()
const narrow = ref(false)
let chart: Chart | undefined
let observer: ResizeObserver | undefined

// Максимум оси: четыре равных «круглых» шага (1, 2, 3 или 5 × 10ⁿ)
const niceMax = (values: (number | null)[]) => {
  const raw = Math.max(4, ...values.map((value) => value ?? 0)) / 4
  const power = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 3, 5, 10].map((m) => m * power).find((step) => step >= raw)! * 4
}

const lines = computed(() => props.series.filter((s) => s.type === 'line'))
const bars = computed(() => props.series.filter((s) => s.type === 'bar'))
// Шкалы разные только когда на графике есть и линии, и столбики
const twoScales = computed(() => lines.value.length > 0 && bars.value.length > 0)

const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('ru-RU')

// Подсказка — тултип из ДС. Он умеет открываться только по наведению на свой элемент,
// поэтому ставим невидимый якорь в точку графика и сообщаем ему о наведении
const anchor = useTemplateRef<InstanceType<typeof BaseUiTooltip>>('anchor')
const tip = ref({ x: 0, y: 0, title: '', rows: [] as { color: string; text: string }[] })
let tipShown = false

const toggleTip = (show: boolean) => {
  if (show === tipShown) return
  tipShown = show
  anchor.value?.$el.dispatchEvent(new MouseEvent(show ? 'mouseenter' : 'mouseleave'))
}

const showTip = ({ tooltip }: { tooltip: TooltipModel<'bar' | 'line'> }) => {
  const points = tooltip.dataPoints ?? []
  if (!tooltip.opacity || !points.length) return toggleTip(false)

  const next = {
    x: tooltip.caretX,
    y: tooltip.caretY,
    title: tooltip.title.join(' '),
    rows: points.map((item) => ({
      color: props.series[item.datasetIndex]!.color,
      text: `${item.dataset.label}: ${full.format(Number(item.raw))} ${props.unit}`,
    })),
  }
  // Chart.js зовёт обработчик на каждом кадре анимации — обновляем только при изменении
  if (JSON.stringify(next) !== JSON.stringify(tip.value)) tip.value = next
  toggleTip(true)
}

const config = (): ChartConfiguration<'bar' | 'line'> => {
  const lineValues = lines.value.flatMap((s) => s.values)
  const barValues = bars.value.flatMap((s) => s.values)
  const max = {
    y: niceMax(lineValues.length ? lineValues : barValues),
    y1: niceMax(barValues.length ? barValues : lineValues),
  }
  const muted = resolveColor('--text-muted')
  const grid = resolveColor('--border-strong')
  const fontSize = narrow.value ? 12 : 14

  // Точки без данных остаются пустыми, чтобы ось показывала весь период
  const pad = (values: (number | null)[]) => props.labels.map((_, i) => values[i] ?? null)

  const datasets = props.series.map((s, index): ChartDataset<'bar' | 'line'> => {
    const color = resolveColor(s.color)
    if (s.type === 'bar') {
      // Столбик по макету: градиент, кромка 3px сверху, скругление 6px
      return {
        type: 'bar',
        label: s.name,
        data: pad(s.values).map((v) => v || null),
        yAxisID: 'y1',
        backgroundColor: fadeDown(color),
        hoverBackgroundColor: fadeDown(color),
        borderColor: color,
        borderWidth: { top: 3, right: 0, bottom: 0, left: 0 },
        borderSkipped: 'bottom',
        borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
        maxBarThickness: 36,
        categoryPercentage: 0.75,
        barPercentage: 0.9,
        order: 2,
      }
    }
    return {
      type: 'line',
      label: s.name,
      data: pad(s.values),
      yAxisID: 'y',
      borderColor: color,
      borderWidth: 3,
      borderCapStyle: 'round',
      borderJoinStyle: 'round',
      // Заливка градиентом только под первой линией, чтобы не было каши
      fill: index === 0 ? 'origin' : false,
      backgroundColor: fadeDown(color),
      pointRadius: 3,
      pointHoverRadius: 5,
      pointBackgroundColor: color,
      pointBorderWidth: 0,
      tension: 0.3,
      order: 1,
    }
  })

  const axis = (position: 'left' | 'right', key: 'y' | 'y1') => ({
    position,
    min: 0,
    max: max[key],
    // Ширина оси не зависит от подписей, иначе при смене единиц график сдвигается вбок
    afterFit: (scale: { width: number }) => {
      scale.width = narrow.value ? 64 : 76
    },
    border: { display: false, dash: [8, 8] },
    grid: { color: grid, drawTicks: false, display: key === 'y' },
    ticks: {
      stepSize: max[key] / 4,
      color: muted,
      padding: 12,
      font: { size: fontSize },
      callback: (value: string | number) => compact.format(Number(value)),
    },
  })

  return {
    type: 'bar',
    data: {
      labels: props.labels,
      datasets,
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      layout: { padding: { top: 8 } },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: muted,
            font: { size: fontSize },
            maxRotation: 0,
            autoSkipPadding: 16,
          },
        },
        y: axis('left', 'y'),
        y1: axis('right', 'y1'),
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: false,
          external: showTip,
          filter: (item) => item.raw !== null,
        },
      },
    },
  }
}

const render = () => {
  if (!canvas.value) return
  toggleTip(false)
  chart?.destroy()
  chart = new Chart(canvas.value, config())
}

onMounted(() => {
  render()
  observer = new ResizeObserver(([entry]) => {
    const isNarrow = (entry?.contentRect.width ?? 0) < 500
    if (isNarrow !== narrow.value) narrow.value = isNarrow
  })
  if (box.value) observer.observe(box.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  chart?.destroy()
})

// Новые данные — обновляем без пересоздания; смена темы или ширины — перерисовываем целиком
watch(
  () => [props.series, props.labels, props.unit],
  () => {
    if (!chart) return
    toggleTip(false)
    const next = config()
    // Объекты серий переиспользуем: на новый объект Chart.js рисует всё заново с нуля,
    // а у прежнего плавно переводит точки и столбики в новые значения
    const current = chart.data.datasets
    chart.data.labels = next.data.labels
    chart.data.datasets = next.data.datasets.map((dataset) => {
      const same = current.find((d) => d.label === dataset.label && d.type === dataset.type)
      return same ? Object.assign(same, dataset) : dataset
    })
    chart.options = next.options!
    chart.update()
  },
)
watch([theme, narrow], render)
</script>

<template>
  <div class="chart-body">
    <div ref="box" class="plot">
      <canvas ref="canvas" role="img" aria-label="Динамика показателей за период" />

      <BaseUiTooltip
        ref="anchor"
        class="anchor"
        position="right"
        :style="{ left: `${tip.x}px`, top: `${tip.y}px` }"
      >
        <template #content>
          <div class="tip">
            <strong>{{ tip.title }}</strong>
            <p v-for="row in tip.rows" :key="row.text">
              <i :style="{ background: row.color }" />{{ row.text }}
            </p>
          </div>
        </template>
      </BaseUiTooltip>
    </div>

    <ul class="legend">
      <li v-for="s in series" :key="s.name">
        <i :class="s.type" :style="{ background: s.color }" />
        {{ s.name }}
        <template v-if="twoScales">
          · {{ s.type === 'line' ? 'шкала слева' : 'шкала справа' }}
        </template>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.chart-body {
  display: flex;
  flex: 1;
  flex-direction: column;
}

/* Chart.js подгоняет canvas под этот блок, а блок растягивается по высоте карточки */
.plot {
  position: relative;
  flex: 1;
  min-height: 330px;
}

canvas {
  position: absolute;
  inset: 0;
}

/* Якорь тултипа: сам не виден и не перехватывает мышь у графика */
.anchor {
  position: absolute;
  width: 1px;
  height: 1px;
  pointer-events: none;
}

.tip {
  display: grid;
  gap: 4px;
  white-space: nowrap;
}

.tip p {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tip i {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 8px;
  list-style: none;
  color: var(--text-muted);
  font-size: 12px;
}

.legend li {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend .line {
  width: 14px;
  height: 3px;
  border-radius: 2px;
}

.legend .bar {
  width: 10px;
  height: 10px;
  border-radius: 4px;
}
</style>
