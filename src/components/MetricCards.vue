<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { TrendingDown, TrendingUp } from '@lucide/vue'
import { useResizeObserver } from '@vueuse/core'
import FlowGroup, { type Group } from '@/components/FlowGroup.vue'
import ReturnsChart from '@/components/ReturnsChart.vue'
import type { Pair } from '@/data/analytics'
import type { Stats } from '@/data/stats'

const props = defineProps<{
  /** Есть ли данные за выбранный период */
  hasData: boolean
  current: Stats
  previous: Stats
  /** Подписи предыдущего и выбранного периодов */
  periodLabels: string[]
}>()

interface Value {
  text: string
  delta?: string
}
interface Metric {
  title: string
  values?: Value[]
  previous?: string
  /** Рост отмен — плохо, поэтому цвета изменения наоборот */
  growthIsBad?: boolean
  /** Разбивка по периодам: такая карточка занимает правую колонку на две строки */
  breakdown?: Group[]
}

const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
const money = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const percent = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

// Изменение к прошлому периоду: не с чем сравнивать или не изменилось — не пишем
const delta = (value: number, before: number) => {
  if (!before) return undefined
  const change = ((value - before) / before) * 100
  if (Math.abs(change) < 0.05) return undefined
  return `${change > 0 ? '+' : '−'}${percent.format(Math.abs(change))}%`
}

const pairMetric = (title: string, value: Pair, before: Pair): Metric => ({
  title,
  values: [
    { text: `${number.format(value[0])} шт.`, delta: delta(value[0], before[0]) },
    { text: `${money.format(value[1])} ₽`, delta: delta(value[1], before[1]) },
  ],
  previous: `${number.format(before[0])} шт. · ${number.format(before[1])} ₽`,
})

const group = (title: string, [count, sum]: Pair, rows: [string, Pair, string][]): Group => ({
  title,
  count,
  sum,
  rows: rows.map(([label, [rowCount, rowSum], color]) => ({
    label,
    count: rowCount,
    sum: rowSum,
    color: `var(--${color})`,
  })),
})

const minus = (a: Pair, b: Pair): Pair => [a[0] - b[0], a[1] - b[1]]

const returnsTotal = ({ cancels, returns }: Stats): Pair => [
  cancels[0] + returns[0],
  cancels[1] + returns[1],
]

const returnsGroup = (title: string, stats: Stats) =>
  group(title, returnsTotal(stats), [
    ['Отмены', stats.cancels, 'red'],
    ['Возвраты', stats.returns, 'warning'],
  ])

const metrics = computed(() => {
  const { current, previous } = props
  // Без данных за выбранный период сравнивать не с чем: оба столбца пустые
  const before = props.hasData ? previous : current
  const list: Metric[] = [
    pairMetric('Заказы', current.orders, previous.orders),
    pairMetric('Доступно к продаже', current.stock, previous.stock),
    {
      title: 'Выплата',
      values: [
        {
          text: `${money.format(current.payout)} ₽`,
          delta: delta(current.payout, previous.payout),
        },
      ],
      previous: `${number.format(previous.payout)} ₽`,
    },
    {
      ...pairMetric('Отмены и возвраты', returnsTotal(current), returnsTotal(before)),
      values: returnsTotal(current).map((value, index) => ({
        text: index === 0 ? `${number.format(value)} шт.` : `${money.format(value)} ₽`,
        delta: delta(value, returnsTotal(before)[index]!) ??
          (returnsTotal(before)[index] === 0 && value > 0 ? '+100,0%' : '0,0%'),
      })),
      // Прошлый период здесь показан полосой на диаграмме, а не строкой внизу
      previous: undefined,
      growthIsBad: true,
      breakdown: [returnsGroup('Прошлый период', before), returnsGroup('Текущий период', current)],
    },
  ]
  // Пустое состояние: только нули, без сравнения
  if (props.hasData) return list
  return list.map((metric) => ({
    ...metric,
    previous: undefined,
    values: metric.values?.map(({ text }) => ({ text, delta: undefined })),
  }))
})

// Что происходило с заказами: итог и из чего он складывается
const flow = computed(() => {
  const { orders, sales, reserve, receivedNew, cancelledNew, reserveNew } = props.current
  return [
    group('Оформлено', orders, [
      ['Получены', receivedNew, 'green'],
      ['Отменены', cancelledNew, 'red'],
      ['Ожидают', reserveNew, 'orange'],
    ]),
    group('Получено', sales, [
      ['За текущий период', receivedNew, 'orange'],
      ['За прошлый период', minus(sales, receivedNew), 'blue'],
    ]),
    group('В резерве', reserve, [
      ['С текущего периода', reserveNew, 'orange'],
      ['С прошлого периода', minus(reserve, reserveNew), 'blue'],
    ]),
  ]
})

// Расшифровка отмен должна начинаться на одной линии с расшифровкой «Оформлено». Низ карточек
// общий, поэтому отдаём ей высоту от этой линии до конца самой длинной расшифровки: подписи
// переносятся по-разному в зависимости от ширины, и заранее эту высоту не посчитать
const flowCard = useTemplateRef<HTMLElement>('flowCard')
const legendHeight = ref('0px')

useResizeObserver(flowCard, () => {
  const lists = [...flowCard.value!.querySelectorAll('ul')].map((el) => el.getBoundingClientRect())
  const bottom = Math.max(...lists.map((list) => list.bottom))
  legendHeight.value = `${bottom - lists[0]!.top}px`
})
</script>

<template>
  <div class="box">
    <div class="summary" :style="{ '--legend-height': legendHeight }">
      <article v-for="m in metrics" :key="m.title" class="metric" :class="{ returns: m.breakdown }">
        <header>
          <h3>{{ m.title }}</h3>
        </header>

        <div v-if="m.values" class="values">
          <p v-for="value in m.values" :key="value.text + value.delta">
            <strong>{{ value.text }}</strong>
            <!-- Знак не пишем: направление показывает иконка -->
            <span
              v-if="value.delta && value.delta !== '0,0%'"
              class="delta"
              :class="value.delta.startsWith('−') === !!m.growthIsBad ? 'good' : 'bad'"
            >
              <component
                :is="value.delta.startsWith('−') ? TrendingDown : TrendingUp"
                :size="16"
                role="img"
                :aria-label="value.delta.startsWith('−') ? 'Снижение' : 'Рост'"
              />
              {{ value.delta.slice(1) }}
            </span>
            <span v-else-if="value.delta === '0,0%'" class="delta unavailable">0,0%</span>
          </p>
        </div>

        <ReturnsChart v-if="m.breakdown" :periods="m.breakdown" :labels="periodLabels" />

        <dl v-if="m.previous" class="previous">
          <dt>Прошлый период</dt>
          <dd>{{ m.previous }}</dd>
        </dl>
      </article>

      <section ref="flowCard" class="flow">
        <h3>Движение заказов</h3>
        <FlowGroup v-for="group in flow" :key="group.title" v-bind="group" class="group" />
      </section>
    </div>

    <!-- Под карточками на всю ширину встаёт график -->
    <div class="split">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.box {
  container-type: inline-size;
}

/* Узко — всё столбиком, средне — метрики в 3 колонки, остальное на всю ширину,
   широко — «Отмены и возвраты» справа на две строки, слева метрики и движение заказов */
.summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}

.returns {
  order: 1;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(0 0 0 / 10%);
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  min-height: 32px;
}

h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  line-height: 1.3;
  text-transform: uppercase;
}

/* Штуки и рубли в одну строку; если не помещаются — переносятся */
.values {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px 24px;
}

.values p {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
}

.returns .values p {
  flex-direction: column;
  align-items: flex-start;
}

.values strong {
  font-size: 24px;
  line-height: 1.3;
  white-space: nowrap;
}

.values p + p strong {
  font-size: 18px;
}

.delta {
  display: inline-flex;
  /* Базовую линию задаёт текст, а не иконка */
  align-items: baseline;
  gap: 4px;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

.delta svg {
  align-self: center;
}

.delta.good {
  color: var(--green);
}

.delta.bad {
  color: var(--red);
}

/* Подпись сверху, значение под ней — оба у левого края, читаются по порядку */
.previous {
  display: grid;
  gap: 2px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--border-strong);
}

.previous dt {
  color: var(--text-muted);
  font-size: 12px;
}

.previous dd {
  font-size: 14px;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 12px;
}

.flow {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-content: start;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(0 0 0 / 10%);
}

.flow h3 {
  grid-column: 1 / -1;
  min-height: 32px;
  margin-bottom: 16px;
}

.group {
  padding: 0 16px;
}

.group:nth-child(2) {
  padding-left: 0;
}

.group:last-child {
  padding-right: 0;
}

.group + .group {
  border-left: 1px solid var(--border-strong);
}

@container (min-width: 761px) {
  .summary {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .flow,
  .returns {
    grid-column: 1 / -1;
  }
}

@container (min-width: 980px) {
  .summary {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .flow {
    grid-column: 1 / span 3;
    grid-row: 2;
  }

  .returns {
    grid-column: 4;
    grid-row: 1 / span 2;
  }

  /* Пустой период не меняет высоту карточек */
  .metric {
    min-height: 204px;
  }

  /* Штуки и рубли колонками одного размера, изменение — под своим числом */
  .values {
    align-items: flex-start;
  }

  .values p {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .values strong,
  .values p + p strong {
    font-size: 18px;
  }
}

@container (max-width: 760px) {
  .flow {
    grid-template-columns: minmax(0, 1fr);
  }

  .group,
  .group:nth-child(n) {
    padding: 16px 0 0;
  }

  .group + .group {
    margin-top: 16px;
    border-top: 1px solid var(--border-strong);
    border-left: 0;
  }

  /* Первой группе отступ уже даёт заголовок */
  .group:nth-child(2) {
    padding-top: 0;
  }
}
</style>
