<script setup lang="ts">
import type { Props } from '@/components/table/cells/types'

/**
 * Базовая ячейка таблицы
 */

withDefaults(defineProps<Props>(), {
  tag: 'td',
  paddingInline: 'md',
  paddingVertical: 'sm',
})
</script>

<template>
  <component
    :is="tag"
    :class="[$style.base, $style[`inline-${paddingInline}`], $style[`vertical-${paddingVertical}`]]"
  >
    <slot />
  </component>
</template>

<style lang="scss" module src="./base-cell.module.scss" />
