import { useState } from 'react'
import { formatMoney } from '../lib'
import type { ItemStatus, OrderItem } from '../types'

const statusLabels: Record<ItemStatus, string> = {
  matched: 'Подобрано',
  pending: 'Ожидает подбора',
  question: 'Ждём ваш ответ',
  unavailable: 'Не сможем поставить',
}

const emptyOffer: Record<Exclude<ItemStatus, 'matched'>, string> = {
  pending: 'Подбираем товар. Цена и срок появятся позже — это не бесплатная позиция.',
  question: 'Подбор приостановлен, пока вы не ответите на вопрос менеджера.',
  unavailable: 'Предложения не будет. Позиция не входит в счёт и итог.',
}

function Item({ item }: { item: OrderItem }) {
  const matched = item.status === 'matched'

  return (
    <li className={`item item--${item.status}`} id={`item-${item.id}`}>
      <span className="item__number">
        <span className="sr-only">Позиция </span>
        {item.id}
      </span>

      <div className="item__request">
        <p className="label">Вы просили</p>
        <p className="name">{item.clientName}</p>
        <p className="muted">
          {item.quantity} {item.unit}
        </p>
      </div>

      <div className="item__offer">
        <p className="label">
          {matched ? 'Мы предлагаем' : 'Предложение'}
          <span className={`badge badge--${item.status}`}>{statusLabels[item.status]}</span>
        </p>
        {item.status === 'matched' ? (
          <>
            <p className="name">{item.supplierName}</p>
            <p className="muted">Артикул {item.supplierSku}</p>
            <p className="muted">
              Отгрузка: {item.shippingEta ?? 'срок уточняется'}
            </p>
          </>
        ) : (
          <p className="muted">{emptyOffer[item.status]}</p>
        )}
      </div>

      <dl className="item__money">
        <div>
          <dt>Цена за {item.unit.replace(/\.$/, '')}</dt>
          <dd>{item.unitPriceKopecks === null ? 'не определена' : formatMoney(item.unitPriceKopecks)}</dd>
        </div>
        <div className="item__sum">
          <dt>Сумма</dt>
          <dd>{item.lineTotalKopecks === null ? 'не в итоге' : formatMoney(item.lineTotalKopecks)}</dd>
        </div>
      </dl>
    </li>
  )
}

export function Items({ items }: { items: OrderItem[] }) {
  const [onlyOpen, setOnlyOpen] = useState(false)
  const open = items.filter((i) => i.status !== 'matched')
  const showFilter = open.length > 0 && open.length < items.length
  const visible = onlyOpen && showFilter ? open : items

  return (
    <section aria-labelledby="items-title">
      <div className="section-head">
        <h2 id="items-title">Товары в заявке</h2>
        {showFilter && (
          <div className="filter" role="group" aria-label="Фильтр позиций">
            <button type="button" aria-pressed={!onlyOpen} onClick={() => setOnlyOpen(false)}>
              Все {items.length}
            </button>
            <button type="button" aria-pressed={onlyOpen} onClick={() => setOnlyOpen(true)}>
              Без предложения {open.length}
            </button>
          </div>
        )}
      </div>
      <ol className="items">
        {visible.map((item) => (
          <Item key={item.id} item={item} />
        ))}
      </ol>
    </section>
  )
}
