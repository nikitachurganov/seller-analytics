<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { ChartConfiguration, ChartDataset, TooltipModel } from 'chart.js'
import { BaseUiTooltip } from '@dns-modules/base-ui-tooltip'
import { Chart, resolveColor, useThemeVersion } from '@/charts/theme'

export interface Ring {
  label: string
  parts: { label: string; value: number; color: string }[]
}

const props = defineProps<{
  label: string
  unit: string
  /** Кольца от внешнего к внутреннему */
  rings: Ring[]
}>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const theme = useThemeVersion()
let chart: Chart<'doughnut'> | undefined

// Подсказка — тултип из ДС: ставим невидимый якорь в точку кольца и сообщаем ему о наведении
const anchor = useTemplateRef<InstanceType<typeof BaseUiTooltip>>('anchor')
const tip = ref({ x: 0, y: 0, text: '' })
let tipShown = false

const toggleTip = (show: boolean) => {
  if (show === tipShown) return
  tipShown = show
  anchor.value?.$el.dispatchEvent(new MouseEvent(show ? 'mouseenter' : 'mouseleave'))
}

const showTip = ({ tooltip }: { tooltip: TooltipModel<'doughnut'> }) => {
  const point = tooltip.dataPoints?.[0]
  // Нечётные наборы — прозрачные зазоры между кольцами
  const ring = point && props.rings[point.datasetIndex / 2]
  const part = ring?.parts.filter((p) => p.value)[point!.dataIndex]
  if (!tooltip.opacity || !ring || !part) return toggleTip(false)

  const next = {
    x: tooltip.caretX,
    y: tooltip.caretY,
    text: `${ring.label} · ${part.label}: ${part.value} ${props.unit}`,
  }
  if (JSON.stringify(next) !== JSON.stringify(tip.value)) tip.value = next
  toggleTip(true)
}

const filled = (ring: Ring) => ring.parts.filter((p) => p.value)

/** Одноцветное кольцо без значений: пустое — серое, зазор между кольцами — прозрачный */
const blank = (color: string, weight: number): ChartDataset<'doughnut'> => ({
  data: [1],
  backgroundColor: color,
  hoverBackgroundColor: color,
  borderWidth: 0,
  weight,
})

const ringDataset = (ring: Ring): ChartDataset<'doughnut'> => {
  const parts = filled(ring)
  if (!parts.length) return blank(resolveColor('--border-strong'), 1)
  return {
    data: parts.map((p) => p.value),
    backgroundColor: parts.map((p) => resolveColor(p.color)),
    borderWidth: 0,
    spacing: parts.length > 1 ? 3 : 0,
    borderRadius: 4,
    weight: 1,
  }
}

const config = (): ChartConfiguration<'doughnut'> => ({
  type: 'doughnut',
  data: {
    datasets: props.rings.flatMap((ring, index) =>
      index ? [blank('transparent', 0.4), ringDataset(ring)] : [ringDataset(ring)],
    ),
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '40%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false, external: showTip },
    },
  },
})

const render = () => {
  if (!canvas.value) return
  toggleTip(false)
  chart?.destroy()
  chart = new Chart(canvas.value, config())
}

onMounted(render)
onBeforeUnmount(() => chart?.destroy())
watch([() => JSON.stringify(props.rings), theme], render)
</script>

<template>
  <div class="donut">
    <canvas
      ref="canvas"
      role="img"
      :aria-label="`${label}: внешнее кольцо — ${rings[0]?.label}, внутреннее — ${rings[1]?.label}`"
    />
    <BaseUiTooltip
      ref="anchor"
      class="anchor"
      position="top"
      :style="{ left: `${tip.x}px`, top: `${tip.y}px` }"
    >
      <template #content>{{ tip.text }}</template>
    </BaseUiTooltip>
  </div>
</template>

<style scoped>
.donut {
  position: relative;
  flex-shrink: 0;
  width: 132px;
  height: 132px;
}

canvas {
  position: absolute;
  inset: 0;
}

/* Якорь тултипа: сам не виден и не перехватывает мышь у диаграммы */
.anchor {
  position: absolute;
  width: 1px;
  height: 1px;
  pointer-events: none;
}
</style>
