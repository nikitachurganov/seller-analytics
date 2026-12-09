<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { ChartConfiguration } from 'chart.js'
import { Chart, resolveColor, tooltipTheme, useThemeVersion } from '@/charts/theme'

// Спидометр: полукольцо Chart.js, части идут подряд, в центре итог
const props = defineProps<{
  label: string
  total: number
  unit: string
  parts: { label: string; value: number; color: string }[]
}>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const theme = useThemeVersion()
let chart: Chart<'doughnut'> | undefined

const config = (): ChartConfiguration<'doughnut'> => {
  const empty = props.parts.every((part) => !part.value)
  // Пустой период — серая дорожка вместо дуг
  const parts = empty
    ? [{ label: 'Нет данных', value: 1, color: resolveColor('--surface-3') }]
    : props.parts
  return {
    type: 'doughnut',
    data: {
      labels: parts.map((part) => part.label),
      datasets: [
        {
          data: parts.map((part) => part.value),
          backgroundColor: parts.map((part) => resolveColor(part.color)),
          hoverBackgroundColor: parts.map((part) => resolveColor(part.color)),
          borderWidth: 0,
          borderRadius: 2,
          spacing: 2,
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      rotation: -90,
      circumference: 180,
      cutout: '76%',
      layout: { padding: 4 },
      plugins: {
        legend: { display: false },
        tooltip: { ...tooltipTheme(), enabled: !empty },
      },
    },
  }
}

const render = () => {
  if (!canvas.value) return
  chart?.destroy()
  chart = new Chart(canvas.value, config())
}

onMounted(render)
onBeforeUnmount(() => chart?.destroy())
watch(
  () => props.parts,
  () => {
    if (!chart) return
    chart.data = config().data
    chart.update()
  },
)
watch(theme, render)
</script>

<template>
  <div class="gauge">
    <canvas ref="canvas" role="img" :aria-label="`${label}: ${total} ${unit}`" />
    <p class="center">
      <strong>{{ total }}</strong>
      <span>{{ unit }}</span>
    </p>
  </div>
</template>

<style scoped>
/* Высота чуть больше половины ширины: полукольцо плюс место под подпись */
.gauge {
  position: relative;
  align-self: center;
  width: 100%;
  max-width: 180px;
  aspect-ratio: 2 / 1.1;
}

.center {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.1;
  pointer-events: none;
}

.center strong {
  font-size: 32px;
}

.center span {
  color: var(--text-muted);
  font-size: 13px;
}
</style>
