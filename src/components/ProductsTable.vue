<script setup lang="ts">
import { computed, defineComponent, h, inject, provide, ref } from 'vue'
import type { Component, InjectionKey } from 'vue'
import { ArrowDown, ArrowUp, ChevronsUpDown } from '@lucide/vue'
import HeaderCell from '@/components/table/cells/header-cell/header-cell.vue'
import ConfigurableTable from '@/components/table/configurable-table/configurable-table.vue'
import type { Column as TableColumn } from '@/components/table/configurable-table/types'
import type { Pair } from '@/data/analytics'
import type { Product } from '@/data/stats'

const props = defineProps<{ products: Product[] }>()

type Metric = 'orders' | 'sales' | 'reserve' | 'cancels' | 'returns' | 'stock'
interface Column {
  metric: Metric
  index: 0 | 1
  title: string
}

const TITLES: [Metric, string][] = [
  ['orders', 'Заказы'],
  ['sales', 'Продажи'],
  ['reserve', 'Резерв'],
  ['cancels', 'Отмены до выкупа'],
  ['returns', 'Возвраты'],
  ['stock', 'Доступно'],
]
const columns: Column[] = TITLES.flatMap(([metric, title]) => [
  { metric, index: 0, title: `${title}, шт.` },
  { metric, index: 1, title: `${title}, ₽` },
])

const sortBy = ref<{ title: string; desc: boolean }>({ title: columns[0]!.title, desc: true })
const NAME = 'Товар'
const sort = (title: string) => {
  sortBy.value =
    sortBy.value.title === title
      ? { title, desc: !sortBy.value.desc }
      : { title, desc: title !== NAME }
}

const money = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2 })
const format = (pair: Pair, index: 0 | 1) => (index ? `${money.format(pair[1])} ₽` : pair[0])
const direction = (title: string) =>
  sortBy.value.title !== title ? ChevronsUpDown : sortBy.value.desc ? ArrowDown : ArrowUp
const ariaSort = (title: string) =>
  sortBy.value.title !== title ? undefined : sortBy.value.desc ? 'descending' : 'ascending'

type TableRow = Product & { id: string }

const rows = computed<TableRow[]>(() => {
  const { title, desc } = sortBy.value
  const column = columns.find((c) => c.title === title)
  return props.products
    .map((item) => ({ ...item, id: item.code }))
    .sort((a, b) => {
      const diff = column
        ? a[column.metric][column.index] - b[column.metric][column.index]
        : a.name.localeCompare(b.name, 'ru')
      return desc ? -diff : diff
    })
})

// Ячейки таблицы не получают пропсов: строку им передаёт провайдер строки
const ROW: InjectionKey<() => TableRow> = Symbol('row')
const RowProvider = defineComponent({
  props: { value: { type: Object, required: true } },
  setup(rowProps, { slots }) {
    provide(ROW, () => rowProps.value as TableRow)
    return () => slots.default?.()
  },
})
const rowProvider = RowProvider as unknown as Component<{ value: TableRow }>

const cell = (render: (item: TableRow) => ReturnType<typeof h>) =>
  defineComponent(() => {
    const row = inject(ROW)!
    return () => render(row())
  })

// Своя шапка колонки — чтобы вставить кнопку сортировки в слот sort
const header = (title: string, width: number) =>
  defineComponent(() => () => {
    return h(
      HeaderCell,
      {
        tag: 'div',
        align: 'left',
        style: { flex: `1 0 ${width}px` },
        'aria-sort': ariaSort(title),
      },
      {
        default: () => title,
        sort: () =>
          h(
            'button',
            {
              type: 'button',
              class: 'sort',
              'aria-label': `Сортировать: ${title}`,
              onClick: () => sort(title),
            },
            [h(direction(title), { size: 14 })],
          ),
      },
    )
  })

const NAME_WIDTH = 260
const WIDTH = 150

const tableColumns: TableColumn[] = [
  {
    id: 'product',
    minWidth: NAME_WIDTH,
    headerCell: header(NAME, NAME_WIDTH),
    cell: cell((item) => h('div', [item.name, h('small', { class: 'code' }, item.code)])),
  },
  ...columns.map((column): TableColumn => ({
    id: `${column.metric}-${column.index}`,
    align: 'right',
    minWidth: WIDTH,
    headerCell: header(column.title, WIDTH),
    cell: cell((item) =>
      h(
        'span',
        { class: { zero: !item[column.metric][column.index] } },
        String(format(item[column.metric], column.index)),
      ),
    ),
  })),
]
</script>

<template>
  <div class="products">
    <ConfigurableTable
      class="grid"
      :data="rows"
      :columns="tableColumns"
      :row-provider="rowProvider"
      :row-height="74"
      is-separators
    />
    <p class="footer">Показано {{ rows.length }} из {{ rows.length }}</p>
  </div>
</template>

<style scoped>
.grid {
  max-height: 500px;
  background: var(--surface);
}

/* Ширина колонок не зависит от текста, иначе строки расходятся с шапкой.
   2060 = колонка «Товар» 260 + 12 колонок по 150 */
.grid :deep([role='row']) {
  min-width: 2060px;
}

.grid :deep([role='row'] > *) {
  min-width: 0;
}

.grid :deep([role='cell']) {
  flex-grow: 1;
  flex-shrink: 0;
}

/* Колонка «Товар» остаётся на месте при прокрутке вбок */

.grid :deep([role='row'] > :first-child) {
  position: sticky;
  left: 0;
  z-index: 1;
  /* Граница показывает, что цифры уезжают под колонку, а не обрезаны */
  box-shadow: 1px 0 0 rgb(128 128 128 / 35%);
}

.grid :deep([role='cell']:first-child) {
  background: var(--surface);
}

.grid :deep([role='row']:hover > [role='cell']:first-child) {
  background: var(--background-primary);
}

.grid :deep([role='columnheader']:first-child) {
  background: var(--background-primary);
}

.grid :deep(.sort) {
  display: inline-flex;
  align-self: flex-start;
  margin-left: 4px;
  padding: 2px;
}

.grid :deep([aria-sort]) {
  color: var(--text-primary);
}

.grid :deep(.code) {
  display: block;
  color: var(--text-muted);
  font-size: 12px;
}

.grid :deep(.zero) {
  color: var(--text-muted);
}

.footer {
  padding: 10px 16px 0;
  color: var(--text-muted);
}

/* На телефоне колонка «Товар» уже, иначе она закрывает все цифры */
@media (max-width: 960px) {
  /* Хотя бы одна колонка с цифрами должна помещаться рядом с названием.
     1570 = 130 + 12 колонок по 120 */
  .grid :deep([role='row']) {
    min-width: 1570px;
  }

  .grid :deep([role='row'] > :not(:first-child)) {
    flex: 0 0 120px !important;
    padding-inline: 10px;
  }

  .grid :deep([role='row'] > :first-child) {
    flex: 0 0 130px !important;
    padding-inline: 10px;
    font-size: 12px;
    overflow-wrap: anywhere;
  }
}
</style>
