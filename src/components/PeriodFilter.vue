<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BaseUiButton } from '@dns-modules/base-ui-button'
import { IconNavChevronLeft, IconNavChevronRight } from '@dns-modules/font-icon'
import FilterDropdown from '@/components/FilterDropdown.vue'
import {
  addDays,
  makePeriod,
  monday,
  MONTHS,
  MONTHS_SHORT,
  PERIOD_TYPES,
  periodTitle,
  QUARTERS,
  type Period,
  type PeriodType,
} from '@/data/period'

const period = defineModel<Period>({ required: true })

const open = ref(false)
const type = ref<PeriodType>('month')
// Что сейчас листаем: год и месяц
const year = ref(2026)
const month = ref(11)
// Первый клик диапазона
const anchor = ref<Date>()
const today = ref(new Date())

watch(open, (isOpen) => {
  if (!isOpen) return
  today.value = new Date()
  type.value = period.value.type
  // По концу периода: неделя «30 нояб. – 6 дек.» открывается на декабре
  year.value = period.value.end.getFullYear()
  month.value = period.value.end.getMonth()
  anchor.value = undefined
})
watch(type, () => (anchor.value = undefined))

const byDays = computed(() => ['week', 'twoWeeks', 'range'].includes(type.value))
// Годы показываем страницами по двенадцать
const firstYear = computed(() => year.value - (year.value % 12))

const heading = computed(() => {
  if (byDays.value) return `${MONTHS[month.value]} ${year.value}`
  if (type.value === 'year') return `${firstYear.value} – ${firstYear.value + 11}`
  return String(year.value)
})

const step = (direction: number) => {
  if (byDays.value) {
    const next = new Date(year.value, month.value + direction, 1)
    year.value = next.getFullYear()
    month.value = next.getMonth()
  } else {
    year.value += direction * (type.value === 'year' ? 12 : 1)
  }
}

const choose = (next: Period) => {
  period.value = next
  open.value = false
}

// Плитки месяцев, кварталов и лет
const tiles = computed(() => {
  const tile = (label: string, kind: 'month' | 'quarter' | 'year', date: Date) => {
    const value = makePeriod(kind, date)
    const active =
      period.value.type === kind && period.value.start.getTime() === value.start.getTime()
    return { label, value, active }
  }

  if (type.value === 'month') {
    return MONTHS_SHORT.map((label, i) => tile(label, 'month', new Date(year.value, i, 1)))
  }
  if (type.value === 'quarter') {
    return QUARTERS.map((roman, i) =>
      tile(`${roman} квартал`, 'quarter', new Date(year.value, i * 3, 1)),
    )
  }
  return Array.from({ length: 12 }, (_, i) =>
    tile(String(firstYear.value + i), 'year', new Date(firstYear.value + i, 0, 1)),
  )
})

const days = computed(() => {
  const first = monday(new Date(year.value, month.value, 1))
  const last = new Date(year.value, month.value + 1, 0)
  const leadingDays = (new Date(year.value, month.value, 1).getDay() + 6) % 7
  const cellCount = Math.ceil((leadingDays + last.getDate()) / 7) * 7
  return Array.from({ length: cellCount }, (_, i) => {
    const date = addDays(first, i)
    const picked = anchor.value
      ? date.getTime() === anchor.value.getTime()
      : period.value.type === type.value && date >= period.value.start && date <= period.value.end
    const edge = anchor.value
      ? picked
      : picked && (date.getTime() === period.value.start.getTime() || date.getTime() === period.value.end.getTime())
    const isToday = date.getFullYear() === today.value.getFullYear() &&
      date.getMonth() === today.value.getMonth() && date.getDate() === today.value.getDate()
    return { date, picked, edge, isToday, outside: date.getMonth() !== month.value, weekend: date.getDay() === 0 || date.getDay() === 6 }
  })
})

const chooseDay = (date: Date) => {
  if (type.value === 'week' || type.value === 'twoWeeks') {
    return choose(makePeriod(type.value, date))
  }
  if (!anchor.value) {
    anchor.value = date
    return
  }
  const [start, end] = [anchor.value, date].sort((a, b) => a.getTime() - b.getTime())
  choose({ type: 'range', start: start!, end: end! })
}
</script>

<template>
  <FilterDropdown id="period" v-model:open="open" label="Период" :value="periodTitle(period)">
    <div class="body">
      <div class="types">
        <button
          v-for="item in PERIOD_TYPES"
          :key="item.id"
          type="button"
          :aria-pressed="type === item.id"
          @click="type = item.id"
        >
          {{ item.title }}
        </button>
      </div>

      <div class="nav">
        <button type="button" aria-label="Назад" @click="step(-1)">
          <IconNavChevronLeft class="icon" />
        </button>
        <strong>{{ heading }}</strong>
        <button type="button" aria-label="Вперёд" @click="step(1)">
          <IconNavChevronRight class="icon" />
        </button>
      </div>

      <template v-if="byDays">
        <div class="calendar">
          <span v-for="name in ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']" :key="name">
            {{ name }}
          </span>
          <template
            v-for="day in days"
            :key="day.date.getTime()"
          >
          <span v-if="day.outside" aria-hidden="true"></span>
          <button
            v-else
            type="button"
            :class="{ picked: day.picked, edge: day.edge, weekend: day.weekend, today: day.isToday }"
            :aria-current="day.isToday ? 'date' : undefined"
            :aria-pressed="day.picked"
            :aria-label="`${day.date.getDate()} ${MONTHS_SHORT[day.date.getMonth()]}`"
            @click="chooseDay(day.date)"
          >
            {{ day.date.getDate() }}
          </button>
          </template>
        </div>
        <p v-if="type === 'range'" class="hint">
          Выберите {{ anchor ? 'конец' : 'начало' }} диапазона
        </p>
      </template>

      <div v-else class="tiles" :class="{ two: type === 'quarter' }">
        <BaseUiButton
          v-for="tile in tiles"
          :key="tile.label"
          :variant="tile.active ? 'primary' : 'tertiary'"
          size="medium"
          :aria-pressed="tile.active"
          @click="choose(tile.value)"
        >
          {{ tile.label }}
        </BaseUiButton>
      </div>
    </div>
  </FilterDropdown>
</template>

<style scoped>
.icon {
  flex-shrink: 0;
  font-size: 18px;
}

.body {
  display: grid;
  gap: 12px;
  padding: 4px;
}

.types {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: var(--background-input-gray-default);
}

.types button {
  min-height: 36px;
  border-radius: 10px;
  color: var(--text-muted);
}

.types button[aria-pressed='true'] {
  background: var(--background-secondary-surface);
  color: var(--text);
  font-weight: 700;
}

.types button:hover {
  box-shadow: inset 0 0 0 50px var(--transparency-dark-dark-4, rgba(0, 0, 0, 0.04));
  color: var(--text-primary);
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--stroke-border);
  padding-bottom: 8px;
}

.nav strong {
  font-size: 16px;
}

.nav button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  color: var(--text-muted);
}

.nav button:hover {
  color: var(--icon-brand);
}

.tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

/* Рамка и заливка только у выбранной плитки */
.tiles :deep(button[aria-pressed='false']) {
  border-color: transparent;
  background: transparent;
}

.tiles :deep(button[aria-pressed='false']:hover) {
  background: var(--background-input-gray-default);
}

.tiles.two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0;
  text-align: center;
}

.calendar span {
  padding: 8px 0;
  color: var(--text-tertiary);
  font-size: 12px;
}

.calendar button {
  position: relative;
  height: 40px;
  border-radius: 0;
  color: var(--text-primary);
}

.calendar button:hover {
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--stroke-border-brand);
}

.calendar button.today::after {
  position: absolute;
  bottom: 4px;
  left: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--icon-brand);
  content: '';
  transform: translateX(-50%);
}

.calendar button.today.edge::after {
  background: var(--text-primary-inverse);
}

.calendar button.weekend {
  color: var(--text-error);
}

.calendar button.picked {
  background: var(--background-date-range);
}

.calendar button.edge {
  background: var(--controls-selected);
  border-radius: 8px;
  color: var(--text-primary-inverse);
  font-weight: 700;
}

.hint {
  color: var(--text-muted);
  font-size: 12px;
  text-align: center;
}
</style>
