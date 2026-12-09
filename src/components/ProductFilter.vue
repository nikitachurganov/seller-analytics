<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BaseUiButton } from '@dns-modules/base-ui-button'
import { Checkbox } from '@dns-modules/checkbox'
import { CustomInput } from '@dns-modules/custom-input'
import { IconActionSearch } from '@dns-modules/font-icon'
import FilterDropdown from '@/components/FilterDropdown.vue'

const props = defineProps<{ products: { code: string; name: string }[] }>()
/** Коды выбранных товаров */
const selected = defineModel<string[]>({ required: true })

const open = ref(false)
const query = ref('')
// Отметки копятся в черновике и уходят наружу только по «Применить»
const draft = ref(new Set<string>())

watch(open, (isOpen) => {
  if (!isOpen) return
  query.value = ''
  draft.value = new Set(selected.value)
})

const found = computed(() => {
  const text = query.value.trim().toLowerCase()
  return props.products.filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(text))
})
const all = computed(() => draft.value.size === props.products.length)

const rules = new Intl.PluralRules('ru-RU')
const forms: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'товар', few: 'товара' }
const goods = (count: number) => `${count} ${forms[rules.select(count)] ?? 'товаров'}`

const title = computed(() => {
  if (selected.value.length === props.products.length) return 'Все товары'
  if (selected.value.length === 1) {
    return props.products.find((p) => p.code === selected.value[0])?.name ?? goods(1)
  }
  return `Выбрано: ${goods(selected.value.length)}`
})

const mark = (codes: string[], on: boolean) => {
  const next = new Set(draft.value)
  codes.forEach((code) => (on ? next.add(code) : next.delete(code)))
  draft.value = next
}
const codes = (list: { code: string }[]) => list.map((p) => p.code)

const apply = () => {
  selected.value = codes(props.products).filter((code) => draft.value.has(code))
  open.value = false
}
</script>

<template>
  <FilterDropdown id="products" v-model:open="open" label="Товары" :value="title">
    <div class="head">
      <CustomInput
        id="product-search"
        color="grey"
        placeholder="Название или код товара…"
        @input="query = String($event)"
      >
        <template #icon-left><IconActionSearch class="icon" /></template>
      </CustomInput>

      <p class="count">Найдено: {{ goods(found.length) }}</p>

      <Checkbox class="all" :checked="all" @vue-click="mark(codes(products), !all)">
        <template #label><strong>Все товары</strong></template>
      </Checkbox>
    </div>

    <ul class="list">
      <li v-for="product in found" :key="product.code">
        <Checkbox
          :checked="draft.has(product.code)"
          :title="product.name"
          @vue-click="mark([product.code], !draft.has(product.code))"
        >
          <template #label>
            <span class="name">{{ product.name }}</span>
            <span class="code">{{ product.code }}</span>
          </template>
        </Checkbox>
      </li>
      <li v-if="!found.length" class="nothing">Ничего не найдено</li>
    </ul>

    <div class="foot">
      <BaseUiButton
        variant="tertiary"
        size="small"
        :disabled="all"
        @click="mark(codes(products), true)"
      >
        Сбросить
      </BaseUiButton>
      <BaseUiButton variant="primary" size="small" :disabled="!draft.size" @click="apply">
        Применить
      </BaseUiButton>
    </div>
  </FilterDropdown>
</template>

<style scoped>
.icon {
  flex-shrink: 0;
  font-size: 18px;
}

/* Поля по бокам даёт сам список ДС (8px) */
.head {
  display: grid;
  gap: 12px;
  margin: 0 4px;
  padding: 4px 0 12px;
  border-bottom: 1px solid var(--border-strong);
}

.count {
  margin-left: 8px;
  color: var(--text-secondary);
  font-size: 12px;
}

/* Второстепенное действие — без рамки, одним текстом, как на макете */
.foot :deep(button:first-of-type) {
  border-color: transparent;
  background: transparent;
}

/* Серое поле на сером списке не видно — берём токен серого поля ДС */
.head :deep(div:has(> input)) {
  background-color: var(--background-input-gray-default);
}

/* Галочка в одну колонку с галочками товаров */
.all {
  margin-left: 8px;
}

.list {
  max-height: min(270px, 36dvh);
  margin: 0 4px;
  padding: 8px 0;
  overflow-y: auto;
  list-style: none;
}

.list::-webkit-scrollbar {
  width: 4px;
  border-radius: var(--xs-4px);
  background-color: transparent;
}

.list::-webkit-scrollbar-track {
  background: var(--background-tab-bg);
  border-radius: var(--xs-4px);
}

.list::-webkit-scrollbar-thumb {
  border-radius: var(--xs-4px);
  background-color: var(--icon-primary);
}

.list li {
  padding: 8px;
}

/* Подпись чекбокса занимает остаток строки, иначе длинное название не обрежется */
.list :deep(label),
.list :deep(label > span) {
  max-width: 100%;
  min-width: 0;
}

.list :deep(label > span > span:last-child) {
  display: grid;
  min-width: 0;
}

.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.code,
.nothing {
  color: var(--text-muted);
  font-size: 12px;
}

.foot {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  margin: 0 4px;
  padding: 12px 0 4px;
  border-top: 1px solid var(--border-strong);
}
</style>
