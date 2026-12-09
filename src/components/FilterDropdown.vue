<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { BaseSelect } from '@dns-modules/select'

// Поле и выпадающий список — из ДС, своё здесь только содержимое списка
defineProps<{ id: string; label: string; value: string }>()
const open = defineModel<boolean>('open', { required: true })

onKeyStroke('Escape', () => (open.value = false))

// BaseSelect рисует слот по разу на каждую опцию, поэтому опция одна
const options = [{ id: 'content', title: '' }]
</script>

<template>
  <div class="filter">
    <BaseSelect
      :id="id"
      :label="label"
      :placeholder="label"
      :value="value"
      :options="options"
      :is-open="open"
      :is-search="false"
      @click:header="open = !open"
      @close="open = false"
    >
      <div class="filter-panel" role="dialog" :aria-label="label">
        <slot />
      </div>
    </BaseSelect>
  </div>
</template>

<style scoped>
.filter {
  width: 320px;
  max-width: 100%;
}

@media (max-width: 960px) {
  .filter {
    flex: 1 1 240px;
  }
}
</style>

<!-- Без scoped: список ДС переносится в body -->
<style>
/* Высота списка в ДС ограничена под обычные опции, а календарю и списку товаров нужно больше.
   Цвет: внутри пакета select лежат старые стили списка с фоном карточки, и на странице он
   теряется. Берём тот же токен, что в актуальном @dns-modules/select-list */
div:has(> div > .filter-panel) {
  max-height: none;
  background-color: var(--background-secondary-surface);
}

/* Длинные названия обрезаются, а не растягивают список */
.filter-panel {
  min-width: 0;
}
</style>
