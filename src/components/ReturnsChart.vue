<script setup lang="ts">
import { computed } from 'vue'
import type { Group } from '@/components/FlowGroup.vue'

// Горизонтальная диаграмма по периодам: по вертикали время, по горизонтали штуки.
// Под ней цифры только за выбранный период: прошлый виден по своей полосе
const props = defineProps<{
  /** Периоды от раннего к позднему */
  periods: Group[]
  /** Подписи периодов на оси времени, в том же порядке */
  labels: string[]
}>()

const money = new Intl.NumberFormat('ru-RU')

const current = computed(() => props.periods.at(-1)!)

// На диаграмме выбранный период сверху, прошлый под ним
const bars = computed(() =>
  props.periods.map((period, i) => ({ ...period, label: props.labels[i]! })).reverse(),
)

// Ось значений: не больше пяти делений с «круглым» шагом (1, 2 или 5 × 10ⁿ)
const axis = computed(() => {
  const peak = Math.max(4, ...props.periods.map((period) => period.count))
  const power = 10 ** Math.floor(Math.log10(peak / 4))
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= peak / 4)!
  const max = Math.ceil(peak / step) * step
  return { max, ticks: Array.from({ length: max / step + 1 }, (_, i) => i * step) }
})
</script>

<template>
  <div class="returns-chart">
    <!-- Цифры есть текстом под рисунком, поэтому для чтения с экрана он скрыт -->
    <div class="plot" aria-hidden="true">
      <div v-for="tick in axis.ticks" :key="tick" class="line" :style="{ '--at': tick / axis.max }">
        <span>{{ tick }}</span>
      </div>

      <div
        v-for="(period, i) in bars"
        :key="i"
        class="bar"
        :title="`${period.label}: ${period.count} шт.`"
      >
        <b>{{ period.label }}</b>
        <div class="stack" :style="{ width: `${(period.count / axis.max) * 100}%` }">
          <i
            v-for="row in period.rows.filter((r) => r.count)"
            :key="row.label"
            :style="{ flexGrow: row.count, background: row.color }"
          />
        </div>
      </div>
    </div>

    <ul>
      <li v-for="row in current.rows" :key="row.label">
        <i :style="{ background: row.color }" />
        <span>{{ row.label }}</span>
        <b>{{ row.count }}</b>
        <small>{{ money.format(row.sum) }} ₽</small>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.returns-chart {
  /* Ширина колонки с названиями периодов */
  --names: 84px;
  display: flex;
  flex: 1;
  flex-direction: column;
}

/* Снизу место под подписи оси, справа — под половину последней из них */
.plot {
  --axis: 22px;
  position: relative;
  display: grid;
  flex: 1;
  grid-auto-rows: minmax(0, 1fr);
  min-height: 140px;
  margin: 8px 12px 8px 0;
  padding-bottom: var(--axis);
}

.line {
  position: absolute;
  top: 0;
  bottom: var(--axis);
  left: calc(var(--names) + (100% - var(--names)) * var(--at));
  border-left: 1px dashed var(--border-strong);
}

.line span {
  position: absolute;
  top: 100%;
  margin-top: 4px;
  translate: -50% 0;
  color: var(--text-muted);
  font-size: 12px;
}

.bar {
  position: relative;
  display: grid;
  grid-template-columns: var(--names) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  align-items: center;
}

.bar b {
  padding-right: 8px;
  font-size: 14px;
}

/* Части полосы слева направо в том же порядке, что строки таблицы */
.stack {
  display: flex;
  gap: 2px;
  height: min(40px, 70%);
  transition: width 0.3s;
}

.stack i {
  flex-basis: 0;
}

.stack i:last-child {
  border-radius: 0 6px 6px 0;
}

/* Тот же вид, что у расшифровок в «Движении заказов» */
ul {
  display: grid;
  align-content: start;
  gap: 4px;
  list-style: none;
  font-size: 14px;
}

/* Рядом с «Движением заказов» расшифровки начинаются на одной линии:
   высоту считает MetricCards */
@container (min-width: 980px) {
  ul {
    min-height: var(--legend-height);
  }
}

li {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) auto 64px;
  align-items: baseline;
  gap: 0 6px;
}

li i {
  width: 10px;
  height: 10px;
  border-radius: 4px;
}

li b,
li small {
  text-align: right;
  white-space: nowrap;
}

li small {
  color: var(--text-muted);
  font-size: 12px;
}
</style>
