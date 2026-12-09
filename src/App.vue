<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { Bell, MessagesSquare, Search, UserRound } from '@lucide/vue'
import { useMediaQuery } from '@vueuse/core'
import { IconNavChevronDown } from '@dns-modules/font-icon'
import AppSidebar from '@/components/AppSidebar.vue'
import SystemAlerts from '@/components/SystemAlerts.vue'

const route = useRoute()
// На узком экране меню свёрнуто, поэтому в шапке показываются все оповещения
const narrow = useMediaQuery('(max-width: 960px)')
</script>

<template>
  <div class="layout">
    <AppSidebar />

    <div class="panel">
      <header class="topbar">
        <h1>{{ route.meta.title }}</h1>
        <div class="search">
          <Search :size="14" />
          <input placeholder="Поиск товаров, заказов, поставок..." aria-label="Поиск" />
        </div>
        <button class="icon-btn chats" aria-label="Сообщения">
          <MessagesSquare :size="20" />
          <i>8</i>
        </button>
        <button class="icon-btn" aria-label="Уведомления"><Bell :size="20" /></button>
        <button type="button" class="user" aria-label="Профиль: Пьянников Е.">
          <UserRound :size="20" class="user-icon" />
          <span>Пьянников Е.</span>
          <IconNavChevronDown />
        </button>
        <SystemAlerts variant="header" :with-access="narrow" />
      </header>

      <main>
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
/* Шапка: заголовок и иконки (54px); на телефоне ниже — алерты на всю ширину */
.topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 20px;
  min-height: 54px;
  padding: 0 20px;
  border-bottom: 1px solid var(--border-strong);
}

h1 {
  display: flex;
  align-items: center;
  min-height: 54px;
  margin-right: auto;
  font-size: 20px;
  line-height: 1.3;
}

/* Правая часть шапки — кнопки с иконками 20×20, имя 16px */
.user {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  height: 40px;
  font-size: 16px;
  white-space: nowrap;
}

.user-icon {
  display: none;
}

.icon-btn {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  color: var(--text-muted);
}

.search {
  display: none;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--text-muted);
}

.search:focus-within {
  outline: 2px solid var(--orange);
}

.search input {
  outline: none;
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  font-size: 14px;
}

.chats {
  position: relative;
}

.chats i {
  position: absolute;
  top: -6px;
  right: -8px;
  display: grid;
  place-items: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: var(--orange);
  color: #fff;
  font-size: 11px;
  font-style: normal;
}

.layout {
  display: flex;
  flex: 1;
  gap: 8px;
  min-height: 0;
  padding: 12px;
  background: var(--background-primary);
}

.panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border-radius: 16px;
  background: var(--background-secondary);
}

.topbar {
  flex-shrink: 0;
}

/* Прокручивается только содержимое, шапка остаётся на месте */
main {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0 24px;
}

@media (max-width: 960px) {
  .topbar {
    flex-wrap: wrap;
    gap: 8px;
    height: auto;
    padding: 10px;
  }

  h1 {
    font-size: 18px;
  }

  .user span {
    display: none;
  }

  .user-icon {
    display: block;
  }

  .search {
    display: flex;
    order: 1;
    width: 100%;
  }

  .layout {
    gap: 6px;
    padding: 6px;
  }

  main {
    padding: 0 10px;
  }

  h1 {
    min-height: 0;
  }

  /* На телефоне алерты съедают пол-экрана: прокручиваем всю карточку вместе с шапкой */
  .panel {
    overflow: auto;
  }

  main {
    flex: none;
    overflow: visible;
  }
}
</style>
