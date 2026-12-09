<script setup lang="ts" generic="TData extends Row">
import { ref } from 'vue'
import type { Component } from 'vue'
import type { StyleValue } from 'vue'
import type { ComponentExposed } from 'vue-component-type-helpers'
import HeaderCell from '@/components/table/cells/header-cell/header-cell.vue'
import RowCell from '@/components/table/cells/row-cell/row-cell.vue'
import { type Props as RowCellProps } from '@/components/table/cells/row-cell/types.ts'
import ScrollableTable from '@/components/table/scrollable-table/scrollable-table.vue'
import {
  type Row,
  type Props as ScrollableTableProps,
} from '@/components/table/scrollable-table/types.ts'
import type { Column } from './types.ts'

/**
 * Настраиваемая таблица
 */

type Props = ScrollableTableProps<TData> & {
  /** Колонки */
  columns: Column[]
  /** Провайдер строки */
  rowProvider: Component<{
    /** Значение строки */
    value: TData
  }>
  /** Итоговые данные */
  total?: TData
} & Pick<RowCellProps, 'isLoading'>

defineProps<Props>()

const tableRef = ref<ComponentExposed<typeof ScrollableTable> | null>(null)

/**
 * Стили ячейки
 *
 * @param minWidth Минимальная ширина
 * @param maxWidth Максимальная ширина
 */
const getCellStyles = (minWidth?: number, maxWidth?: number) => {
  const DEFAULT_CELL_WIDTH = 180
  const value = minWidth ?? DEFAULT_CELL_WIDTH
  const styles: StyleValue = { flexBasis: `${value}px` }

  if (maxWidth) {
    styles.maxWidth = `${maxWidth}px`
  }

  return styles
}

/** Проскроллить наверх содержимое таблицы */
const scrollTop = () => tableRef.value?.scrollTop()

defineExpose({ scrollTop })
</script>

<template>
  <scrollable-table
    ref="tableRef"
    :data="data"
    :row-height="rowHeight"
    :is-separators="isSeparators"
    :is-dynamic-row-height="isDynamicRowHeight"
  >
    <template #header>
      <template
        v-for="{
          id,
          title,
          tooltip,
          align,
          minWidth,
          isHidden,
          maxWidth,
          headerCell,
          isOptional,
        } in columns"
        :key="id"
      >
        <component v-if="headerCell" :is="headerCell" />

        <header-cell
          v-else-if="!isHidden"
          :key="id"
          tag="div"
          role="columnheader"
          :is-optional="isOptional"
          :tooltip="tooltip"
          :align="align"
          :class="$style.cell"
          :style="getCellStyles(minWidth, maxWidth)"
        >
          {{ title }}
        </header-cell>
      </template>
    </template>

    <template v-if="total" #total>
      <component :is="rowProvider" :value="total">
        <template
          v-for="{ id, totalCell, align, minWidth, isHidden, maxWidth } in columns"
          :key="id"
        >
          <row-cell
            v-if="!isHidden"
            :key="id"
            tag="div"
            role="columnheader"
            :is-loading="isLoading"
            :align="align"
            :class="[$style.cell, $style.total]"
            :style="getCellStyles(minWidth, maxWidth)"
          >
            <component :is="totalCell" />
          </row-cell>
        </template>
      </component>
    </template>

    <template #row="{ row }">
      <component :is="rowProvider" :value="row">
        <template
          v-for="{ id, cell, align, minWidth, isHidden, maxWidth, skeleton } in columns"
          :key="id"
        >
          <row-cell
            v-if="!isHidden"
            :key="id"
            tag="div"
            :is-loading="isLoading"
            :class="$style.cell"
            :align="align"
            :style="getCellStyles(minWidth, maxWidth)"
            role="cell"
          >
            <template v-if="skeleton" #skeleton>
              <component :is="skeleton" />
            </template>

            <component :is="cell" />
          </row-cell>
        </template>
      </component>
    </template>
  </scrollable-table>
</template>

<style module lang="scss" src="./configurable-table.module.scss" />
