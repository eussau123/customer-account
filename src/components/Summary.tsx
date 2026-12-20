import { formatMoney, summarize } from '../lib'
import type { Scenario } from '../scenarios'
import type { Order, OrderItem } from '../types'
import { paymentLabels } from './StatusCard'

interface Props {
  order: Order
  scenario: Scenario
  items: OrderItem[]
}

const invoiceHref = (order: Order) => import.meta.env.BASE_URL + order.invoice.url.replace(/^\//, '')

function InvoiceButton({ order, scenario }: { order: Order; scenario: Scenario }) {
  return scenario.invoiceAvailable ? (
    <a className="button" href={invoiceHref(order)} download={`${order.invoice.number}.pdf`}>
      Скачать счёт (PDF)
    </a>
  ) : (
    <button className="button" type="button" disabled>
      Счёт пока не готов
    </button>
  )
}

export function Summary({ order, scenario, items }: Props) {
  const { totalKopecks, pricedCount, totalCount, unpriced } = summarize(items)
  const unpricedIds = unpriced.map((i) => i.id)
  const total = pricedCount ? formatMoney(totalKopecks) : 'Пока не рассчитан'
  const totalLabel = scenario.totalIsFinal ? 'Итого по счёту' : 'Предварительный итог'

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
    <>
      <section className="card summary" aria-labelledby="summary-title">
        <InvoiceButton order={order} scenario={scenario} />
        <p className="muted">
          {scenario.invoiceAvailable
            ? `Счёт ${order.invoice.number} на ${pricedCount} позиций. ${order.invoice.note}`
            : 'Кнопка заработает, когда мы выставим счёт.'}
        </p>
        <dl>
          <div>
            <dt>Оценено позиций</dt>
            <dd>
              {pricedCount} из {totalCount}
            </dd>
          </div>
          <div>
            <dt>Оплата</dt>
            <dd>
              <span className={`badge badge--${scenario.payment}`}>{paymentLabels[scenario.payment]}</span>
            </dd>
          </div>
          <div className="summary__total">
            <dt id="summary-title">{totalLabel}</dt>
            <dd>{total}</dd>
          </div>
        </dl>
        <p className={scenario.totalIsFinal ? 'note' : 'note note--warn'}>{note}</p>
      </section>

      {/* Панель для телефона: сумма и счёт всегда под рукой. */}
      <div className="bottombar">
        <p>
          <small>{totalLabel}</small>
          <b>{pricedCount ? total : '—'}</b>
        </p>
        <InvoiceButton order={order} scenario={scenario} />
      </div>
    </>
  )
}
