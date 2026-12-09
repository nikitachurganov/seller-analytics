// Показатели за выбранные даты по выбранным товарам
import { lots, payoutRate, products, returns, totalStock, type Item, type Pair } from './analytics'
import { DATA_END, DATA_START } from './period'

export interface Stats {
  /** Оформлено за период */
  orders: Pair
  /** Получено за период, когда бы ни заказали */
  sales: Pair
  /** В резерве на конец периода */
  reserve: Pair
  cancels: Pair
  returns: Pair
  /** Остаток на конец периода */
  stock: Pair
  payout: number
  // Части от orders: что стало с заказами этого же периода
  receivedNew: Pair
  cancelledNew: Pair
  reserveNew: Pair
}

export type Product = Item & Stats

const PAIRS = [
  'orders',
  'sales',
  'reserve',
  'cancels',
  'returns',
  'stock',
  'receivedNew',
  'cancelledNew',
  'reserveNew',
] as const

const empty = (): Stats => ({
  orders: [0, 0],
  sales: [0, 0],
  reserve: [0, 0],
  cancels: [0, 0],
  returns: [0, 0],
  stock: [0, 0],
  payout: 0,
  receivedNew: [0, 0],
  cancelledNew: [0, 0],
  reserveNew: [0, 0],
})

const add = (pair: Pair, [count, sum]: Pair) => {
  pair[0] += count
  pair[1] += sum
}

// Остаток по дням известен только общий: делим его между товарами в пропорции последних остатков.
// Округляем нарастающим итогом, чтобы по всем товарам сумма сошлась до единицы
const stockShare = (index: number, total: number, column: 0 | 1) => {
  const weights = products.map((item) => item.stock[column])
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
  const upTo = (n: number) => Math.round((total * sum(weights.slice(0, n))) / sum(weights))
  return upTo(index + 1) - upTo(index)
}

const productStats = (index: number, from: Date, to: Date): Stats => {
  const result = empty()
  // Вне дат, за которые есть данные, всё по нулям
  if (to < DATA_START || from > DATA_END) return result

  const first = from < DATA_START ? DATA_START : from
  const last = to > DATA_END ? DATA_END : to
  const inside = (date?: Date) => !!date && date >= first && date <= last
  const { code } = products[index]!

  for (const lot of lots) {
    if (lot.code !== code || lot.ordered > last) continue
    const amount: Pair = [lot.count, lot.sum]
    const isNew = inside(lot.ordered)
    if (isNew) add(result.orders, amount)

    if (!lot.closed || lot.closed > last) {
      add(result.reserve, amount)
      if (isNew) add(result.reserveNew, amount)
      continue
    }
    if (!inside(lot.closed)) continue

    if (lot.outcome === 'received') {
      add(result.sales, amount)
      result.payout += lot.sum * payoutRate(lot.closed)
      if (isNew) add(result.receivedNew, amount)
    } else {
      add(result.cancels, amount)
      if (isNew) add(result.cancelledNew, amount)
    }
  }

  for (const item of returns) {
    if (item.code === code && inside(item.date)) add(result.returns, [item.count, item.sum])
  }

  const [count, sum] = totalStock(last)
  result.stock = [stockShare(index, count, 0), stockShare(index, sum, 1)]
  return result
}

/** Строки таблицы: показатели каждого из выбранных товаров */
export const byProduct = (codes: string[], from: Date, to: Date): Product[] =>
  products.flatMap((item, index) =>
    codes.includes(item.code) ? [{ ...item, ...productStats(index, from, to) }] : [],
  )

/** Итог по выбранным товарам */
export const totalStats = (codes: string[], from: Date, to: Date): Stats =>
  byProduct(codes, from, to).reduce((total, item) => {
    for (const key of PAIRS) add(total[key], item[key])
    total.payout += item.payout
    return total
  }, empty())
