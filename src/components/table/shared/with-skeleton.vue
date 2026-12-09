<script setup lang="ts">
defineProps<{ isLoading?: boolean }>()
</script>

<template>
  <slot v-if="isLoading" name="skeleton" />
  <slot v-else />
</template>
