<script setup lang="ts">
import type { Props } from '@/components/table/table-header-row/types'

/**
 * Строка в шапке таблицы
 */

withDefaults(defineProps<Props>(), {
  tag: 'tr',
  isSeparators: false,
})
</script>

<template>
  <component
    :is="tag"
    :class="{
      [$style.row!]: true,
      [$style.separators!]: isSeparators,
    }"
  >
    <slot />
  </component>
</template>

<style lang="scss" module src="./table-header-row.module.scss" />
