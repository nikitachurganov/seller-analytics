<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watchEffect, type Component } from 'vue'
import { RouterLink } from 'vue-router'
import { BaseUiButton } from '@dns-modules/base-ui-button'
import { Toggle } from '@dns-modules/toggle'
import {
  IconActionDialog,
  IconActionSearch,
  IconBusinessCart,
  IconBusinessDocument,
  IconBusinessPackageSide,
  IconBusinessRuble,
  IconBusinessStore,
  IconBusinessTruck,
  IconDataGraph,
  IconNavChevronLeft,
  IconNavChevronRight,
  IconNavHome,
  IconSystemDarkMode,
} from '@dns-modules/font-icon'
import SystemAlerts from '@/components/SystemAlerts.vue'
import logo from '@/assets/dns-logo.svg'

const groups: { title?: string; items: { label: string; icon: Component; to?: string }[] }[] = [
  {
    items: [
      { label: 'Главная', icon: IconNavHome },
      { label: 'Товары', icon: IconBusinessPackageSide },
      { label: 'Поставки', icon: IconBusinessTruck },
      { label: 'Цены', icon: IconBusinessRuble },
      { label: 'Заказы', icon: IconBusinessCart },
      { label: 'Аналитика', icon: IconDataGraph, to: '/analytics' },
    ],
  },
  {
    title: 'Компания',
    items: [
      { label: 'Данные компании', icon: IconBusinessStore },
      { label: 'Документы', icon: IconBusinessDocument },
    ],
  },
]

// На узком экране меню всегда свёрнуто
const media = window.matchMedia('(max-width: 960px)')
const narrow = ref(media.matches)
const onMedia = (event: MediaQueryListEvent) => (narrow.value = event.matches)
media.addEventListener('change', onMedia)
onBeforeUnmount(() => media.removeEventListener('change', onMedia))

const folded = ref(false)
const collapsed = computed(() => folded.value || narrow.value)

// Из свёрнутого меню лупа разворачивает его и ставит курсор в поле
const searchInput = ref<HTMLInputElement | null>(null)
const openSearch = async () => {
  folded.value = false
  await nextTick()
  searchInput.value?.focus()
}

const dark = ref(localStorage.getItem('theme') !== 'light')
watchEffect(() => {
  const theme = dark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  localStorage.setItem('theme', theme)
})
</script>

<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div>
      <div v-if="!narrow" class="head">
        <template v-if="!collapsed">
          <img :src="logo" alt="DNS" width="88" height="24" />
          <span class="product">Селлер</span>
        </template>
        <button
          v-if="!narrow"
          type="button"
          class="fold"
          :aria-label="folded ? 'Развернуть меню' : 'Свернуть меню'"
          @click="folded = !folded"
        >
          <component :is="folded ? IconNavChevronRight : IconNavChevronLeft" />
        </button>
      </div>

      <template v-if="!narrow">
        <button
          v-if="folded"
          type="button"
          class="search-btn"
          aria-label="Поиск"
          @click="openSearch"
        >
          <IconActionSearch class="icon" />
        </button>
        <div v-else class="search">
          <IconActionSearch class="search-icon" />
          <input
            ref="searchInput"
            placeholder="Поиск по кабинету"
            title="Поиск товаров, заказов, поставок"
            aria-label="Поиск товаров, заказов, поставок"
          />
          <kbd>⌘K</kbd>
        </div>
      </template>

      <nav>
        <template v-for="(group, i) in groups" :key="i">
          <p v-if="group.title && !collapsed" class="group">{{ group.title }}</p>
          <component
            :is="item.to ? RouterLink : 'button'"
            v-for="item in group.items"
            :key="item.label"
            :to="item.to"
            :title="item.label"
            class="item"
          >
            <component :is="item.icon" class="icon" />
            <span v-if="!collapsed">{{ item.label }}</span>
          </component>
        </template>
      </nav>
    </div>

    <SystemAlerts
      v-if="!narrow"
      :variant="folded ? 'collapsed' : 'sidebar'"
      @expand="folded = false"
    />

    <div class="bottom">
      <div class="theme">
        <template v-if="!collapsed">
          <IconSystemDarkMode class="icon" />
          <span>Тёмная тема</span>
        </template>
        <Toggle :checked="dark" aria-label="Тёмная тема" @click="dark = !dark" />
      </div>
      <BaseUiButton variant="tertiary" size="small" class="contact" title="Связаться с нами">
        <template #icon-left><IconActionDialog /></template>
        <template v-if="!collapsed">Связаться с нами</template>
      </BaseUiButton>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  justify-content: space-between;
  gap: 12px;
  width: 280px;
  overflow: hidden auto;
  scrollbar-width: none;
  border-radius: 16px;
  background: var(--background-secondary);
  box-shadow: 0 1px 2px rgb(0 0 0 / 10%);
}

.sidebar.collapsed {
  width: 64px;
}

.head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 18px 16px 16px;
}

.product {
  padding: 4px 8px;
  border-radius: 8px;
  background: var(--background-tertiary);
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
}

.fold {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 36px;
  height: 36px;
  margin-left: auto;
  border-radius: 8px;
  background: var(--background-primary);
  color: var(--icon-primary);
  font-size: 20px;
}

.collapsed .head {
  justify-content: center;
  min-height: 68px;
  padding: 16px 0;
}

.collapsed .fold {
  margin: 0;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  margin: 0 16px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--background-primary);
  color: var(--text-tertiary);
}

.search:focus-within {
  outline: 2px solid var(--stroke-border-brand);
}

.search-icon {
  flex-shrink: 0;
  font-size: 20px;
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
}

.search kbd {
  font-family: inherit;
  font-size: 12px;
}

.search-btn {
  display: grid;
  place-items: center;
  width: 100%;
  height: 36px;
}

/* Меню не сжимается: по высоте уступают оповещения */
.sidebar > :first-child,
.bottom {
  flex-shrink: 0;
}

nav {
  display: flex;
  flex-direction: column;
  padding: 12px 0;
}

.item {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 12px;
  height: 48px;
  padding: 0 24px 0 16px;
  border-left: 2px solid transparent;
  color: var(--text-primary);
  font-size: 16px;
  text-align: left;
}

.item:hover {
  background: var(--background-tab-bg);
}

.item.router-link-active {
  border-left-color: var(--stroke-border-brand);
  color: var(--text-brand);
}

.icon {
  flex-shrink: 0;
  color: var(--icon-primary);
  font-size: 24px;
}

.router-link-active .icon {
  color: var(--icon-brand);
}

.collapsed .item {
  justify-content: center;
  padding: 0 2px 0 0;
}

.group {
  padding: 16px 18px 8px;
  color: var(--text-tertiary);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.bottom {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 16px 20px;
}

.theme {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  color: var(--text-primary);
  font-size: 16px;
}

.theme > :last-child {
  margin-left: auto;
}

.contact {
  width: 100%;
}

.collapsed .bottom {
  align-items: center;
  padding: 0 8px 16px;
}

.collapsed .theme > :last-child {
  margin: 0;
}
</style>
