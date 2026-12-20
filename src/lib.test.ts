import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import data from './data/order.json'
import { formatMoney, summarize } from './lib'
import { scenarios, findScenario, defaultScenarioId } from './scenarios'
import type { Order } from './types'

const order = data as Order

describe('учебные данные', () => {
  it('сумма каждой позиции равна цене, умноженной на количество', () => {
    for (const item of order.items.filter((i) => i.unitPriceKopecks !== null)) {
      expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks! * item.quantity)
    }
  })

  it('итог по 9 позициям — 131 786 ₽ и совпадает с order.json', () => {
    const summary = summarize(order.items)
    expect(summary.pricedCount).toBe(9)
    expect(summary.totalCount).toBe(10)
    expect(summary.totalKopecks).toBe(13178600)
    expect(summary.totalKopecks).toBe(order.totalKopecks)
  })

  it('файл счёта лежит в public', () => {
    expect(existsSync(`public${order.invoice.url}`)).toBe(true)
  })
})

describe('состояния заявки', () => {
  it('там, где доступен счёт, итог совпадает с суммой в PDF', () => {
    for (const s of scenarios.filter((s) => s.invoiceAvailable)) {
      expect(summarize(s.items(order.items)).totalKopecks).toBe(order.totalKopecks)
    }
  })

  it('позиция без предложения не получает нулевую цену', () => {
    for (const s of scenarios) {
      for (const item of s.items(order.items).filter((i) => i.status !== 'matched')) {
        expect(item.unitPriceKopecks).toBeNull()
        expect(item.lineTotalKopecks).toBeNull()
      }
    }
  })

  it('неизвестное значение ?state открывает состояние по умолчанию', () => {
    expect(findScenario('nope').id).toBe(defaultScenarioId)
  })
})

describe('formatMoney', () => {
  it('показывает копейки только когда они есть', () => {
    expect(formatMoney(13178600).replace(/\s/g, ' ')).toBe('131 786 ₽')
    expect(formatMoney(150).replace(/\s/g, ' ')).toBe('1,50 ₽')
  })
})
