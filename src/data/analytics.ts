// Тестовые данные прототипа: операции по товарам за ноябрь 2026 и 1–7 декабря 2026.
// Из них считаются карточки, графики и таблица (src/data/stats.ts).
// Подобраны так, чтобы за декабрь по всем товарам получались цифры со скрина.

/** Пара «штуки, рубли» */
export type Pair = [count: number, sum: number]

export interface Item {
  code: string
  name: string
  /** Остаток на 7 декабря */
  stock: Pair
}

export const products: Item[] = [
  { code: '9399364', name: 'Аэрогриль DEMIAND SANDERS MAX DK-2400 Черный', stock: [96, 1670304] },
  { code: '9399363', name: 'Аэрогриль DEMIAND SANDERS MAX DK-2400 Металл', stock: [84, 1461516] },
  { code: '9399362', name: 'Аэрогриль DEMIAND SANDERS DK-2200 Черный', stock: [71, 1064929] },
  { code: '9399361', name: 'Аэрогриль DEMIAND SANDERS DK-2200 Белый', stock: [64, 1023936] },
  { code: '9399360', name: 'Аэрогриль DEMIAND TASTY DK-1700 Черный', stock: [58, 864142] },
  { code: '9399359', name: 'Аэрогриль DEMIAND TASTY DK-1700 Бежевый', stock: [52, 727480] },
  { code: '9399358', name: 'Гриль DEMIAND CHEF DK-1500 Черный', stock: [47, 634453] },
  { code: '9399357', name: 'Печь DEMIAND COMBO DK-3000 Металл', stock: [38, 493962] },
  { code: '9399356', name: 'Мультипечь DEMIAND MINI DK-900 Белый', stock: [29, 344810] },
  { code: '9399355', name: 'Мультипечь DEMIAND MINI DK-900 Черный', stock: [19, 189981] },
  { code: '9399354', name: 'Блендер DEMIAND FRESH DB-800', stock: [12, 107880] },
  { code: '9399353', name: 'Тостер DEMIAND CRISP DT-200', stock: [7, 45994] },
]

const oct = (day: number) => new Date(2026, 9, day)
const nov = (day: number) => new Date(2026, 10, day)
const dec = (day: number) => new Date(2026, 11, day)

/** Заказанные вместе штуки: когда оформлены и чем закончились. Без `outcome` — ещё в резерве */
export interface Lot {
  code: string
  count: number
  sum: number
  ordered: Date
  outcome?: 'received' | 'cancelled'
  closed?: Date
}

const lot = (
  code: string,
  count: number,
  sum: number,
  ordered: Date,
  outcome?: Lot['outcome'],
  closed?: Date,
): Lot => ({ code, count, sum, ordered, outcome, closed })

export const lots: Lot[] = [
  // Заказаны в октябре, получены в ноябре
  lot('9399364', 3, 46797, oct(31), 'received', nov(6)),
  lot('9399363', 2, 34798, oct(31), 'received', nov(12)),
  lot('9399362', 2, 29998, oct(31), 'received', nov(18)),
  lot('9399360', 1, 15899, oct(31), 'received', nov(25)),
  lot('9399359', 1, 19990, oct(31), 'received', nov(27)),

  // Заказаны раньше декабря, получены в декабре или ещё в резерве
  lot('9399359', 1, 9990, oct(31), 'received', dec(5)),
  lot('9399361', 1, 14999, oct(31)),
  lot('9399358', 1, 25486, oct(31)),
  lot('9399364', 1, 17399, nov(5), 'received', dec(1)),
  lot('9399363', 2, 34798, nov(11), 'received', dec(1)),
  lot('9399362', 1, 14999, nov(17), 'received', dec(3)),
  lot('9399361', 1, 18381, nov(24), 'received', dec(4)),
  lot('9399360', 1, 15899, nov(26), 'received', dec(5)),
  lot('9399357', 1, 15505, nov(28)),

  // Декабрь
  lot('9399364', 1, 17399, dec(1), 'cancelled', dec(3)),
  lot('9399364', 1, 14699, dec(1), 'received', dec(4)),
  lot('9399363', 1, 17399, dec(2), 'cancelled', dec(4)),
  lot('9399364', 1, 14699, dec(3), 'received', dec(5)),
  lot('9399364', 1, 14699, dec(3)),
  lot('9399363', 1, 17399, dec(3), 'cancelled', dec(6)),
  lot('9399363', 1, 17399, dec(3), 'received', dec(6)),
  lot('9399362', 2, 29998, dec(3), 'received', dec(6)),
  lot('9399361', 1, 14999, dec(4), 'received', dec(6)),
  lot('9399361', 2, 38998, dec(4)),
  lot('9399364', 2, 29398, dec(4)),
  lot('9399360', 2, 29798, dec(4)),
  lot('9399364', 2, 29398, dec(5)),
  lot('9399359', 2, 39980, dec(5)),
  lot('9399358', 1, 17999, dec(5)),
  lot('9399364', 3, 44097, dec(6)),
  lot('9399363', 3, 51397, dec(6)),
  lot('9399362', 2, 29398, dec(6)),
  lot('9399360', 1, 14899, dec(6)),
  lot('9399357', 1, 15499, dec(6)),
  lot('9399356', 1, 11890, dec(6)),
]

export const returns = [
  { code: '9399354', count: 1, sum: 25179, date: dec(4) },
  { code: '9399355', count: 1, sum: 25990, date: dec(6) },
]

/** Доля выплаты от суммы полученного: за ноябрь выплачено 89 928 ₽, за декабрь 121 672,80 ₽ */
export const payoutRate = (received: Date) =>
  received.getMonth() === 11 ? 121672.8 / 203260 : 89928 / 147482

// Остаток всех товаров на конец дня с 1 декабря; в ноябре он не менялся
const stockNovember: Pair = [653, 11788780]
const stockDecember: Pair[] = [
  [606, 9064000],
  [606, 9064000],
  [600, 8974000],
  [594, 8884000],
  [588, 8794000],
  [577, 8629387],
  [577, 8629387],
]

export const totalStock = (date: Date): Pair =>
  date.getMonth() === 11 ? stockDecember[date.getDate() - 1]! : stockNovember
