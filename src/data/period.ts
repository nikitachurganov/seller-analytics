// Периоды фильтра: границы, подписи и разбиение на точки графика

export type PeriodType = 'week' | 'twoWeeks' | 'month' | 'quarter' | 'year' | 'range'

/** Границы включительно, без времени */
export interface Period {
  type: PeriodType
  start: Date
  end: Date
}

export const PERIOD_TYPES: { id: PeriodType; title: string }[] = [
  { id: 'week', title: 'Неделя' },
  { id: 'twoWeeks', title: 'Две недели' },
  { id: 'month', title: 'Месяц' },
  { id: 'quarter', title: 'Квартал' },
  { id: 'year', title: 'Год' },
  { id: 'range', title: 'Диапазон' },
]

export const MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

export const MONTHS_SHORT = [
  'янв.',
  'февр.',
  'март',
  'апр.',
  'май',
  'июнь',
  'июль',
  'авг.',
  'сент.',
  'окт.',
  'нояб.',
  'дек.',
]

export const QUARTERS = ['I', 'II', 'III', 'IV']

/** Тестовые данные есть с 1 ноября по 7 декабря 2026, 7-е декабря — последний прошедший день */
export const DATA_START = new Date(2026, 10, 1)
export const DATA_END = new Date(2026, 11, 7)

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export const monday = (date: Date) => addDays(date, -((date.getDay() + 6) % 7))

const dayCount = (from: Date, to: Date) =>
  Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1

/** Период нужного типа, в который попадает дата */
export const makePeriod = (type: Exclude<PeriodType, 'range'>, date: Date): Period => {
  const year = date.getFullYear()
  const month = date.getMonth()

  if (type === 'week' || type === 'twoWeeks') {
    const start = monday(date)
    return { type, start, end: addDays(start, type === 'week' ? 6 : 13) }
  }
  if (type === 'month') {
    return { type, start: new Date(year, month, 1), end: new Date(year, month + 1, 0) }
  }
  if (type === 'quarter') {
    const first = month - (month % 3)
    return { type, start: new Date(year, first, 1), end: new Date(year, first + 3, 0) }
  }
  return { type, start: new Date(year, 0, 1), end: new Date(year, 11, 31) }
}

/** Такой же по длине период прямо перед выбранным */
export const previousPeriod = ({ type, start, end }: Period): Period => {
  if (type !== 'range') return makePeriod(type, addDays(start, type === 'twoWeeks' ? -14 : -1))
  const length = dayCount(start, end)
  return { type, start: addDays(start, -length), end: addDays(start, -1) }
}

const shortDate = (date: Date) => `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`

const span = (from: Date, to: Date) => {
  if (from.getTime() === to.getTime()) return shortDate(from)
  if (from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear()) {
    return `${from.getDate()}–${shortDate(to)}`
  }
  return `${shortDate(from)} – ${shortDate(to)}`
}

/** Подпись в поле фильтра */
export const periodTitle = ({ type, start, end }: Period) => {
  const year = start.getFullYear()
  if (type === 'month') return `${MONTHS[start.getMonth()]} ${year}`
  if (type === 'quarter') return `${QUARTERS[start.getMonth() / 3]} квартал ${year}`
  if (type === 'year') return `${year} год`
  return `${span(start, end)} ${end.getFullYear()}`
}

/** Короткая подпись на оси сравнения периодов */
export const periodLabel = ({ type, start, end }: Period) => {
  if (type === 'month') return MONTHS[start.getMonth()]!
  if (type === 'quarter') return `${QUARTERS[start.getMonth() / 3]} кв.`
  if (type === 'year') return String(start.getFullYear())
  return span(start, end)
}

export const hasActivity = ({ start, end }: Period) => start <= DATA_END && end >= DATA_START

export interface Bucket {
  label: string
  from: Date
  to: Date
}

/** Точки графика динамики: по дням, а длиннее квартала — по месяцам */
export const buckets = ({ start, end }: Period): Bucket[] => {
  const days = dayCount(start, end)
  if (days <= 92) {
    return Array.from({ length: days }, (_, i) => {
      const date = addDays(start, i)
      return { label: shortDate(date), from: date, to: date }
    })
  }

  const list: Bucket[] = []
  for (let from = start; from <= end; from = new Date(from.getFullYear(), from.getMonth() + 1, 1)) {
    const last = new Date(from.getFullYear(), from.getMonth() + 1, 0)
    list.push({ label: MONTHS_SHORT[from.getMonth()]!, from, to: last < end ? last : end })
  }
  return list
}

/**
 * Значения по точкам графика. Будущее не рисуем; где данных нет — ноль,
 * а у линии рядом с данными разрыв
 */
export const bucketValues = (
  period: Period,
  value: (from: Date, to: Date) => number,
  kind: 'bar' | 'line',
) =>
  buckets(period)
    .filter((bucket) => bucket.from <= DATA_END)
    .map(({ from, to }) => {
      if (to < DATA_START) return kind === 'line' && hasActivity(period) ? null : 0
      return value(from, to)
    })
