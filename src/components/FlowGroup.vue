<script lang="ts">
export interface Row {
  label: string
  count: number
  sum: number
  color: string
}

export interface Group {
  title: string
  count: number
  sum: number
  rows: Row[]
}
</script>

<script setup lang="ts">
import HorizontalBars from '@/components/HorizontalBars.vue'

// Итог группы, полоса с долями и расшифровка по строкам
defineProps<Group>()

const money = new Intl.NumberFormat('ru-RU')
</script>

<template>
  <div class="flow-group">
    <p class="caption">
      <strong>{{ title }}</strong>
      <span
        ><b>{{ count }} шт.</b> · {{ money.format(sum) }} ₽</span
      >
    </p>

    <!-- Нулевые части в полосе не рисуем: у отрезка есть минимальная ширина -->
    <HorizontalBars
      :label="title"
      unit="шт."
      :parts="
        rows
          .filter((row) => row.count)
          .map((row) => ({ label: row.label, value: row.count, color: row.color }))
      "
    />

    <ul>
      <li v-for="row in rows" :key="row.label">
        <i :style="{ background: row.color }" />
        <span>{{ row.label }}</span>
        <b>{{ row.count }}</b>
        <small>{{ money.format(row.sum) }} ₽</small>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.flow-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.caption {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 2px 8px;
}

/* Подзаголовок группы — обычным регистром, с заглавной буквы */
.caption strong {
  font-size: 14px;
}

.caption span {
  color: var(--text-muted);
  font-size: 14px;
}

/* Итог в штуках — главное число группы */
.caption b {
  color: var(--text);
}

ul {
  display: grid;
  gap: 4px;
  list-style: none;
  font-size: 14px;
}

li {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) auto 58px;
  align-items: baseline;
  gap: 0 6px;
}

li i {
  width: 10px;
  height: 10px;
  border-radius: 4px;
}

li b,
li small {
  text-align: right;
  white-space: nowrap;
}

li small {
  color: var(--text-muted);
  font-size: 12px;
}
</style>
