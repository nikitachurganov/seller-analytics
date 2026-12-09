<script setup lang="ts">
import BaseCell from '@/components/table/cells/base-cell/base-cell.vue'
import InfoSkeleton from '@/components/table/shared/info-skeleton.vue'
import WithSkeleton from '@/components/table/shared/with-skeleton.vue'
import type { Props } from './types'

/**
 * Строковая ячейка таблицы
 */

withDefaults(defineProps<Props>(), {
  isLoading: false,
  tag: 'td',
  paddingInline: 'md',
  paddingVertical: 'sm',
  align: 'left',
})
</script>

<template>
  <base-cell
    :tag="tag"
    :padding-inline="paddingInline"
    :padding-vertical="paddingVertical"
    :class="{
      [$style.cell!]: true,
      [$style.right!]: align === 'right',
    }"
  >
    <with-skeleton :is-loading="isLoading">
      <template #skeleton>
        <slot name="skeleton">
          <info-skeleton />
        </slot>
      </template>

      <slot />
    </with-skeleton>
  </base-cell>
</template>

<style lang="scss" module src="./row-cell.module.scss" />
