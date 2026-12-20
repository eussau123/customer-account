import { formatMoney, summarize } from '../lib'
import type { Scenario } from '../scenarios'
import type { Order, OrderItem } from '../types'

interface Props {
  order: Order
  scenario: Scenario
  items: OrderItem[]
}

export function Summary({ order, scenario, items }: Props) {
  const { totalKopecks, pricedCount, totalCount, unpriced } = summarize(items)
  const unpricedIds = unpriced.map((i) => i.id)
  const invoiceHref = import.meta.env.BASE_URL + order.invoice.url.replace(/^\//, '')

  let note: string
  if (pricedCount === 0) {
    note = 'Цены появятся по мере подбора.'
  } else if (scenario.totalIsFinal) {
    note = `Окончательная сумма. ${
      unpricedIds.length ? `Позиция ${unpricedIds.join(', ')} в неё не входит: поставить её не сможем.` : ''
    }`
  } else {
    note = `Итог может измениться: ${
      unpricedIds.length === 1
        ? `позиция ${unpricedIds[0]} ещё не оценена и в сумму не входит.`
        : `ещё ${unpricedIds.length} позиций не оценены и в сумму не входят.`
    }`
  }

  return (
    <section className="card summary" aria-labelledby="summary-title">
      <p className="eyebrow" id="summary-title">
        {scenario.totalIsFinal ? 'Итого по счёту' : 'Предварительный итог'}
      </p>
      <p className="total">{pricedCount ? formatMoney(totalKopecks) : 'Пока не рассчитан'}</p>
      <p className="summary__count">
        Оценено {pricedCount} из {totalCount} позиций
      </p>
      <progress value={pricedCount} max={totalCount} aria-label="Оценено позиций" />
      <p className={scenario.totalIsFinal ? 'note' : 'note note--warn'}>{note}</p>

      {scenario.invoiceAvailable ? (
        <>
          <a className="button" href={invoiceHref} download={`${order.invoice.number}.pdf`}>
            Скачать счёт (PDF)
          </a>
          <p className="muted">
            Счёт {order.invoice.number} на {pricedCount} позиций. {order.invoice.note}
          </p>
        </>
      ) : (
        <>
          <button className="button" type="button" disabled>
            Счёт пока не готов
          </button>
          <p className="muted">Кнопка заработает, когда мы выставим счёт.</p>
        </>
      )}
    </section>
  )
}
