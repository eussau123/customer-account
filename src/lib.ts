import type { OrderItem } from './types'

const whole = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const fractional = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** 13178600 → «131 786 ₽». Копейки показываются, только если они есть. */
export function formatMoney(kopecks: number): string {
  const format = kopecks % 100 === 0 ? whole : fractional
  return `${format.format(kopecks / 100)}\u00a0₽`
}

export function summarize(items: OrderItem[]) {
  const priced = items.filter((i) => i.lineTotalKopecks !== null)
  return {
    totalKopecks: priced.reduce((sum, i) => sum + (i.lineTotalKopecks ?? 0), 0),
    pricedCount: priced.length,
    totalCount: items.length,
    unpriced: items.filter((i) => i.lineTotalKopecks === null),
  }
}
