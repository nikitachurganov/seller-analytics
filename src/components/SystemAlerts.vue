<script lang="ts">
import { ref } from 'vue'

// Плашку про тестирование можно закрыть; закрытие помнится при смене ширины экрана
const showNotice = ref(true)
</script>

<script setup lang="ts">
import { TriangleAlert } from '@lucide/vue'
import { Alert, TYPES } from '@dns-modules/alert'
import { BaseLink } from '@dns-modules/base-link'
import { BaseUiTooltip } from '@dns-modules/base-ui-tooltip'

/**
 * Системные оповещения кабинета.
 * Диагностический доступ — в меню (sidebar — карточка, collapsed — значок),
 * уведомление о тестировании — в шапке (header). На телефоне меню всегда свёрнуто,
 * поэтому шапка с withAccess показывает оба
 */
defineProps<{ variant: 'sidebar' | 'collapsed' | 'header'; withAccess?: boolean }>()
defineEmits<{ expand: [] }>()
</script>

<template>
  <div v-if="variant === 'collapsed'" class="alerts in-folded">
    <BaseUiTooltip
      tag="button"
      type="button"
      position="right"
      class="mark warning"
      aria-label="Диагностический доступ активен"
      @click="$emit('expand')"
    >
      <TriangleAlert :size="20" />
      <template #content>Диагностический доступ активен</template>
    </BaseUiTooltip>
  </div>

  <div v-else class="alerts" :class="`in-${variant}`">
    <Alert
      v-if="variant === 'sidebar' || withAccess"
      :type="TYPES.WARNING"
      :is-closable="false"
      class="alert"
    >
      <template #title>Диагностический доступ активен</template>
      <template #text>
        Вы работаете от имени Селлер «А А». Доступ действует до 07.12.2026, 13:43.
      </template>
      <template #link>
        <BaseLink href="#" size="small" class="link">Вернуться к своему профилю</BaseLink>
      </template>
    </Alert>

    <!-- Полный алерт, а не компактный: компактный обрезает длинный текст в одну строку -->
    <Alert
      v-if="showNotice && variant === 'header'"
      :type="TYPES.INFO"
      class="alert"
      @close="showNotice = false"
    >
      <template #text>
        На период тестирования доступен ограниченный список классов товаров — он будет дополняться.
        Для каждого товара устанавливается ставка комиссии, которая будет ниже либо равна текущей.
        Вознаграждение DNS не увеличится.
      </template>
      <template #link>
        <BaseLink href="#" size="small" class="link">Посмотреть доступные классы</BaseLink>
      </template>
    </Alert>
  </div>
</template>

<style scoped>
.alerts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* У алерта ДС ширина по содержимому — растягиваем на всю строку (не шире 1380px, как в ДС) */
.alert {
  flex-shrink: 0;
  width: 100%;
  max-width: 1380px;
}

.alert :deep(h3) {
  font-size: 18px;
  line-height: 1.3;
}

.alert :deep(p),
.link {
  font-size: 16px;
  line-height: 22px;
}

/* Ссылка ДС в колонке алерта — по ширине текста, а не на всю колонку */
.link {
  align-self: flex-start;
}

/* Меню узкое: без крупного значка (тип виден по цвету) */
.in-sidebar {
  flex-shrink: 0;
  margin-top: auto;
  padding: 0 16px;
}

.in-sidebar .alert {
  padding: 8px;
  border-radius: 12px;
}

.in-sidebar .alert > :deep(div:first-child) {
  padding: 8px 0 8px 8px;
}

.in-sidebar .alert > :deep(div:first-child > div:first-child) {
  display: none;
}

.in-folded {
  align-items: center;
  margin-top: auto;
}

.mark {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
}

.warning {
  background: var(--background-warning-light);
}

.in-header {
  flex-basis: 100%;
  order: 2;
  padding-bottom: 18px;
}

/* Уведомление закрыто — пустой блок не оставляет отступ в шапке */
.in-header:empty {
  display: none;
}

@media (max-width: 960px) {
  .in-header {
    padding: 2px 0 0;
  }
}
</style>
