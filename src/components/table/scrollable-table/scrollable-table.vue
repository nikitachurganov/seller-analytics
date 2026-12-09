<script setup lang="ts" generic="TData extends Row">
import { computed, ref, toRefs } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import { type Row, type Props } from '@/components/table/scrollable-table/types.ts'
import useSyncScrollTable from '@/components/table/scrollable-table/use-sync-scroll-table.ts'
import useVirtualRows, {
  type VirtualizerOptions,
} from '@/components/table/scrollable-table/use-virtual-rows.ts'
import TableHeaderRow from '@/components/table/table-header-row/table-header-row.vue'
import TableRow from '@/components/table/table-row/table-row.vue'

/**
 * Таблица c виртуальным скроллом
 */

const props = withDefaults(defineProps<Props<TData>>(), {
  isSeparators: false,
  isDynamicRowHeight: false,
})

const { data, isSeparators, rowHeight, isDynamicRowHeight } = toRefs(props)

const containerRef = ref<HTMLElement | null>(null)

const { placeholderStyles, headerRef } = useSyncScrollTable(containerRef)

const virtualizerOptions = computed<VirtualizerOptions>(() => {
  const result: VirtualizerOptions = {
    count: data.value.length,
    getScrollElement: () => containerRef.value,
    estimateSize: () => rowHeight.value,
    overscan: 2,
  }

  return result
})

const { containerStyle, virtualRows, getRowStyle, measureElement } = useVirtualRows(
  virtualizerOptions,
  0,
  rowHeight.value,
  isDynamicRowHeight.value,
)

/**
 * Получить ключ
 *
 * @param index Индекс
 */
const getKey = (index: number) => data.value[index]!.id

/**
 * Измеряет реальную высоту строки для виртуализатора
 *
 * @param instance Инстанс компонента TableRow
 */
const setRowRef = (instance: Element | ComponentPublicInstance | null) => {
  if (!instance || instance instanceof Element) {
    return
  }

  const el = 'element' in instance ? instance.element : null

  if (el instanceof HTMLElement) {
    measureElement(el)
  }
}

/** Проскролить наверх содержимое таблицы */
const scrollTop = () => containerRef.value?.scrollTo({ top: 0 })

defineExpose({ scrollTop })
</script>

<template>
  <div :class="$style.main" role="table">
    <div ref="headerRef" :class="$style.headers">
      <div :class="$style.header">
        <table-header-row :is-separators="isSeparators" :class="$style.row" role="row" tag="div">
          <slot name="header" />
        </table-header-row>

        <div :style="placeholderStyles" :class="$style.placeholder" />
      </div>

      <div v-if="$slots.total" :class="$style.header">
        <table-header-row :class="$style.row" tag="div" role="row">
          <slot name="total" />
        </table-header-row>

        <div :style="placeholderStyles" :class="$style.placeholder" />
      </div>
    </div>

    <div ref="containerRef" :class="$style.wrapper">
      <div :style="containerStyle">
        <table-row
          v-for="(virtualRow, index) in virtualRows"
          :key="getKey(virtualRow.key as number)"
          :ref="(instance) => setRowRef(instance)"
          role="row"
          :data-index="virtualRow.index"
          :is-active="data[virtualRow.index]?.isActive"
          tag="div"
          :class="$style.row"
          :style="getRowStyle(virtualRow.start, index)"
        >
          <slot name="row" :row="data[virtualRow.index]" />
        </table-row>
      </div>
    </div>
  </div>
</template>

<style lang="scss" module src="./scrollable-table.module.scss" />
