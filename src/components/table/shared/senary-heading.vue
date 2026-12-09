<script setup lang="ts">
// Замена заголовка H6 из исходного проекта
withDefaults(defineProps<{ tag?: string }>(), { tag: 'h6' })
</script>

<template>
  <component :is="tag" class="heading"><slot /></component>
</template>

<style scoped>
.heading {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
}
</style>
