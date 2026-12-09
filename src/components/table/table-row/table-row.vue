<script setup lang="ts">
import { ref } from 'vue'

/**
 * Строка таблицы
 */

withDefaults(
  defineProps<{
    /** Тег */
    tag?: keyof HTMLElementTagNameMap
    /** Активна ли строка */
    isActive?: boolean
  }>(),
  {
    tag: 'tr',
    isActive: false,
  },
)

const element = ref(null)

defineExpose({ element })
</script>

<template>
  <component
    :is="tag"
    ref="element"
    :class="{
      [$style.row!]: true,
      [$style.active!]: isActive,
    }"
  >
    <slot />
  </component>
</template>

<style lang="scss" module src="./table-row.module.scss" />
