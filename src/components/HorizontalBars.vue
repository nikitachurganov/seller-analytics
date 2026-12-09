<script setup lang="ts">
import { computed } from 'vue'
import { BaseUiTooltip } from '@dns-modules/base-ui-tooltip'

// Одна полоса из цветных отрезков: длина отрезка — доля от итога, между отрезками зазор.
// Сделано на flex, а не на Chart.js: canvas криво скругляет углы у отрезков в стопке.
const props = defineProps<{
  label: string
  unit: string
  parts: { label: string; value: number; color: string }[]
}>()

const total = computed(() => props.parts.reduce((sum, part) => sum + part.value, 0))
const segments = computed(() => props.parts.filter((part) => part.value > 0))
const percent = (value: number) => Math.round((value / total.value) * 100)
</script>

<template>
  <div class="bars" role="group" :aria-label="label">
    <!-- Подсказка отрезка — тултип из ДС; открывается наведением и фокусом с клавиатуры -->
    <BaseUiTooltip
      v-for="part in segments"
      :key="part.label"
      tag="i"
      position="top"
      tabindex="0"
      :style="{ flexGrow: part.value, background: part.color }"
      :aria-label="`${part.label}: ${part.value} ${unit} · ${percent(part.value)}%`"
    >
      <template #content>
        <p>{{ part.label }}: {{ part.value }} {{ unit }} · {{ percent(part.value) }}%</p>
      </template>
    </BaseUiTooltip>
    <i v-if="!total" class="empty" />
  </div>
</template>

<style scoped>
.bars {
  display: flex;
  gap: 4px;
  height: 10px;
}

.bars i {
  flex-basis: 0;
  min-width: 6px;
  border-radius: 4px;
}

.bars .empty {
  flex-grow: 1;
  background: var(--surface-3);
}
</style>
