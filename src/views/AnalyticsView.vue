<script setup lang="ts">
import { computed, ref } from 'vue'
import { Checkbox } from '@dns-modules/checkbox'
import { FilledTab, SIZES, TabList, TYPES } from '@dns-modules/base-ui-tabs'
import { BaseUiTooltip } from '@dns-modules/base-ui-tooltip'
import { BaseUiButton } from '@dns-modules/base-ui-button'
import {
  IconActionDialog,
  IconActionDownload,
  IconBusinessPackageSide,
  IconSystemInfoCircle,
} from '@dns-modules/font-icon'
import DynamicsChart, { type ChartSeries } from '@/components/DynamicsChart.vue'
import MetricCards from '@/components/MetricCards.vue'
import PeriodFilter from '@/components/PeriodFilter.vue'
import ProductFilter from '@/components/ProductFilter.vue'
import ProductsTable from '@/components/ProductsTable.vue'
import { products } from '@/data/analytics'
import {
  buckets,
  bucketValues,
  DATA_END,
  hasActivity,
  makePeriod,
  periodLabel,
  previousPeriod,
} from '@/data/period'
import { byProduct, totalStats, type Stats } from '@/data/stats'

const tabs = [
  'Заказы и остатки',
  'Остатки и резерв',
  'Заказы, отмены и возвраты',
  'Топ товаров',
].map((title, index) => ({ id: String(index), title }))
const activeTab = ref(0)
const units = ['Штуки', 'Рубли']
const activeUnit = ref(0)
const showZero = ref(false)

const selected = ref(products.map((item) => item.code))
const period = ref(makePeriod('month', DATA_END))

const hasData = computed(() => hasActivity(period.value))
const before = computed(() => previousPeriod(period.value))
const current = computed(() => totalStats(selected.value, period.value.start, period.value.end))
const previous = computed(() => totalStats(selected.value, before.value.start, before.value.end))
const rows = computed(() =>
  hasData.value ? byProduct(selected.value, period.value.start, period.value.end) : [],
)
const periodLabels = computed(() => [periodLabel(before.value), periodLabel(period.value)])
const chartLabels = computed(() => buckets(period.value).map((bucket) => bucket.label))

const series = computed<ChartSeries[]>(() => {
  const index = activeUnit.value === 0 ? 0 : 1
  const pick = (value: (stats: Stats) => number, kind: ChartSeries['type']) =>
    bucketValues(period.value, (from, to) => value(totalStats(selected.value, from, to)), kind)

  const available: ChartSeries = {
    name: 'Доступно к продаже',
    color: 'var(--blue)',
    type: 'line',
    values: pick((stats) => stats.stock[index], 'line'),
  }
  const orders: ChartSeries = {
    name: 'Заказы',
    color: 'var(--orange)',
    type: 'bar',
    values: pick((stats) => stats.orders[index], 'bar'),
  }

  if (activeTab.value === 1) {
    return [
      available,
      {
        name: 'Резерв',
        color: 'var(--green)',
        type: 'line',
        values: pick((stats) => stats.reserve[index], 'line'),
      },
    ]
  }
  if (activeTab.value === 2) {
    return [
      orders,
      {
        name: 'Отмены и возвраты',
        color: 'var(--red)',
        type: 'bar',
        values: pick((stats) => stats.cancels[index] + stats.returns[index], 'bar'),
      },
    ]
  }
  return [available, orders]
})

const number = new Intl.NumberFormat('ru-RU')
const top = computed(() => {
  const index = activeUnit.value === 0 ? 0 : 1
  const best = [...rows.value].sort((x, y) => y.orders[index] - x.orders[index]).slice(0, 5)
  const max = best[0]?.orders[index] || 1
  return best.map((item) => ({
    code: item.code,
    name: item.name,
    value: `${number.format(item.orders[index])} ${index ? '₽' : 'шт.'}`,
    share: (item.orders[index] / max) * 100,
  }))
})
</script>

<template>
  <div class="page">
    <div class="filters">
      <ProductFilter v-model="selected" :products="products" />
      <PeriodFilter v-model="period" />

      <div class="zero">
        <Checkbox :checked="showZero" @vue-click="showZero = !showZero">
          <template #label>Показывать товары с нулевыми показателями</template>
        </Checkbox>
        <BaseUiTooltip tag="button" type="button" class="info" aria-label="Пояснение">
          <IconSystemInfoCircle />
          <template #content>
            <p class="tooltip">
              Влияет только на таблицу и Excel. Товары с операциями, остатками или неизвестными
              значениями остаются в отчёте.
            </p>
          </template>
        </BaseUiTooltip>
      </div>
    </div>

    <div class="overview">
      <MetricCards
        :has-data="hasData"
        :current="current"
        :previous="previous"
        :period-labels="periodLabels"
      >
        <section class="card chart">
          <div class="chart-head">
            <h2>Динамика показателей</h2>
            <div class="segmented" :style="{ '--index': activeUnit, '--count': units.length }">
              <button
                v-for="(unit, i) in units"
                :key="unit"
                :class="{ active: activeUnit === i }"
                :aria-pressed="activeUnit === i"
                @click="activeUnit = i"
              >
                {{ unit }}
              </button>
            </div>
          </div>
          <TabList :type="TYPES.filled" :tabs="tabs" class="tabs">
            <template #default="{ id, title }">
              <FilledTab
                :size="SIZES.small"
                :is-active="activeTab === Number(id)"
                :aria-pressed="activeTab === Number(id)"
                @click="activeTab = Number(id)"
              >
                {{ title }}
              </FilledTab>
            </template>
          </TabList>
          <template v-if="activeTab === 3">
            <ol v-if="top.length" class="top">
              <li v-for="item in top" :key="item.code">
                <span>{{ item.name }}</span>
                <strong>{{ item.value }}</strong>
                <i :style="{ width: `${item.share}%` }" />
              </li>
            </ol>
            <p v-else class="no-data">Нет продаж за выбранный период</p>
          </template>
          <DynamicsChart
            v-else
            :series="series"
            :unit="activeUnit === 0 ? 'шт.' : '₽'"
            :labels="chartLabels"
          />
        </section>
      </MetricCards>
    </div>

    <div class="table-head">
      <h2>Статистика по товарам</h2>
      <BaseUiButton variant="secondary" size="small">
        <template #icon-left><IconActionDialog /></template>
        Оценить отчёт
      </BaseUiButton>
      <BaseUiButton variant="secondary" size="small" :disabled="!rows.length && !showZero">
        <template #icon-left><IconActionDownload /></template>
        Скачать Excel
      </BaseUiButton>
    </div>

    <ProductsTable v-if="rows.length" :products="rows" />

    <div v-else class="card empty">
      <IconBusinessPackageSide class="empty-icon" />
      <template v-if="showZero">
        <strong>Нет товаров</strong>
        <p>За выбранный период данных по товарам нет.</p>
      </template>
      <template v-else>
        <strong>Товары с нулевыми показателями скрыты</strong>
        <p>Включите показ товаров с нулевыми показателями, чтобы увидеть их.</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding: 20px 0 40px;
}

/* Тот же вид, что и у заголовков карточек */
h2 {
  font-size: 14px;
  line-height: 1.3;
  text-transform: uppercase;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 20px;
}

.zero {
  display: flex;
  align-items: center;
  min-height: 43px;
  gap: 6px;
  font-size: 16px;
}

.info {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  color: var(--icon-primary);
  font-size: 18px;
}

.tooltip {
  max-width: 280px;
}

.overview {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}

.top {
  display: grid;
  align-content: start;
  gap: 18px;
  min-height: 350px;
  padding: 8px 0;
  list-style: none;
}

.top li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 6px 12px;
}

.top i {
  grid-column: 1 / -1;
  height: 8px;
  border-right: 3px solid var(--orange);
  border-radius: 4px;
  background: linear-gradient(
    to left,
    color-mix(in srgb, var(--orange) 40%, transparent),
    color-mix(in srgb, var(--orange) 4%, transparent)
  );
  /* Как на графиках Chart.js: 300 мс (src/charts/theme.ts), easeOutQuart, все столбики разом */
  transition: width 0.3s cubic-bezier(0.25, 1, 0.5, 1);
  animation: top-grow 0.3s cubic-bezier(0.25, 1, 0.5, 1) backwards;
}

@keyframes top-grow {
  from {
    width: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .top i {
    animation: none;
    transition: none;
  }
}

.chart {
  display: flex;
  flex-direction: column;
  padding: 20px;
  border-radius: 16px;
}

.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 32px;
  margin-bottom: 16px;
}

.segmented {
  --gap: 2px;
  --pad: 3px;
  position: relative;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: var(--gap);
  padding: var(--pad);
  border-radius: 10px;
  /* Цвета как у filled-табов ДС */
  background: var(--background-tertiary);
}

/* Плашка выбранного пункта: колонки равные, поэтому она просто сдвигается на свою ширину */
.segmented::before {
  content: '';
  position: absolute;
  top: var(--pad);
  bottom: var(--pad);
  left: var(--pad);
  width: calc((100% - 2 * var(--pad) - (var(--count) - 1) * var(--gap)) / var(--count));
  border-radius: 8px;
  background: var(--background-secondary);
  transform: translateX(calc(var(--index) * (100% + var(--gap))));
  transition: transform 0.25s ease;
}

.segmented button {
  position: relative;
  padding: 5px 11px;
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 12px;
  transition: color 0.25s ease;
}

.segmented button.active {
  color: var(--text-primary);
}

@media (prefers-reduced-motion: reduce) {
  .segmented::before,
  .segmented button {
    transition: none;
  }
}

/* Список табов ДС в одну строку; на узком экране переносится */
.tabs {
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.no-data {
  display: grid;
  place-items: center;
  height: 350px;
  color: var(--text-muted);
}

.table-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 24px 0 14px;
}

.table-head h2 {
  margin-right: auto;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 152px;
  padding: 20px;
  text-align: center;
}

.empty-icon,
.empty p {
  color: var(--text-muted);
}

.empty-icon {
  font-size: 34px;
}

.empty p {
  max-width: 320px;
  font-size: 12px;
}
</style>
