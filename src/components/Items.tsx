import { useState } from 'react'
import { formatMoney } from '../lib'
import type { ItemStatus, OrderItem } from '../types'
import { ProductIcon } from './ProductIcon'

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
      <ProductIcon name={item.clientName} />

      <div className="item__info">
        {matched && <p className="name">{item.supplierName}</p>}
        <p className={matched ? 'request' : 'name'}>
          <span>
            {item.id}. {matched ? 'В вашей заявке' : 'Вы просили'}:
          </span>{' '}
          {item.clientName}
        </p>
        {item.status === 'matched' ? (
          <p className="muted">Артикул {item.supplierSku}</p>
        ) : (
          <p className="muted">{emptyOffer[item.status]}</p>
        )}
        <span className={`badge badge--${item.status}`}>{statusLabels[item.status]}</span>
      </div>

      <div className="item__money">
        <p className="item__sum">
          {item.lineTotalKopecks === null ? 'Не в итоге' : formatMoney(item.lineTotalKopecks)}
        </p>
        <p className="muted">
          {item.quantity} {item.unit}
          {item.unitPriceKopecks === null ? ' · цена не определена' : ` × ${formatMoney(item.unitPriceKopecks)}`}
        </p>
      </div>
    </li>
  )
}

/** Позиции группируются по сроку отгрузки, как доставки в интернет-магазине. */
function groupByShipping(items: OrderItem[]) {
  const groups = new Map<string, OrderItem[]>()
  for (const item of items) {
    const title =
      item.status !== 'matched'
        ? 'Пока без предложения'
        : item.shippingEta
          ? `Отгрузка: ${item.shippingEta}`
          : 'Срок отгрузки уточняется'
    groups.set(title, [...(groups.get(title) ?? []), item])
  }
  return [...groups]
}

export function Items({ items }: { items: OrderItem[] }) {
  const [onlyOpen, setOnlyOpen] = useState(false)
  const open = items.filter((i) => i.status !== 'matched')
  const showFilter = open.length > 0 && open.length < items.length
  const visible = onlyOpen && showFilter ? open : items

  return (
    <section className="goods" aria-labelledby="items-title">
      <div className="section-head">
        <h2 id="items-title">Товары в заявке</h2>
        {showFilter && (
          <div className="chips" role="group" aria-label="Фильтр позиций">
            <button type="button" aria-pressed={!onlyOpen} onClick={() => setOnlyOpen(false)}>
              Все {items.length}
            </button>
            <button type="button" aria-pressed={onlyOpen} onClick={() => setOnlyOpen(true)}>
              Без предложения {open.length}
            </button>
          </div>
        )}
      </div>

      {groupByShipping(visible).map(([title, group]) => (
        <div className="card group" key={title}>
          <h3>{title}</h3>
          <ul>
            {group.map((item) => (
              <Item key={item.id} item={item} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
