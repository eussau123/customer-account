import type { OrderItem } from './types'

/** Этап обработки заявки сотрудниками компании. */
export type Stage = 'accepted' | 'matching' | 'offer'

/** Оплата — отдельная ось, не этап обработки. */
export type Payment = 'not_issued' | 'unpaid' | 'checking' | 'paid'

export type ScenarioId =
  | 'accepted'
  | 'matching'
  | 'question'
  | 'partial'
  | 'final'
  | 'checking'
  | 'paid'

export interface Scenario {
  id: ScenarioId
  /** Название в демо-переключателе. */
  demoLabel: string
  stage: Stage
  payment: Payment
  /** Короткий статус для покупателя. */
  title: string
  now: string
  next: string
  /** Что требуется от покупателя; null — ничего. */
  action: string | null
  invoiceAvailable: boolean
  /** true — сумма больше не изменится. */
  totalIsFinal: boolean
  /** Как состояние меняет позиции учебной заявки. */
  items: (source: OrderItem[]) => OrderItem[]
}

const withoutOffer = (item: OrderItem, status: OrderItem['status']): OrderItem => ({
  ...item,
  status,
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
})

const asIs = (source: OrderItem[]) => source

const replacePending = (status: OrderItem['status']) => (source: OrderItem[]) =>
  source.map((item) => (item.status === 'pending' ? withoutOffer(item, status) : item))

export const scenarios: Scenario[] = [
  {
    id: 'accepted',
    demoLabel: 'Заявка принята',
    stage: 'accepted',
    payment: 'not_issued',
    title: 'Заявка принята, скоро начнём подбор',
    now: 'Мы получили ваш список товаров. Менеджер ещё не приступил к подбору.',
    next: 'Подберём товары поставщиков, цены и сроки отгрузки.',
    action: null,
    invoiceAvailable: false,
    totalIsFinal: false,
    items: (source) => source.map((item) => withoutOffer(item, 'pending')),
  },
  {
    id: 'matching',
    demoLabel: 'Идёт подбор',
    stage: 'matching',
    payment: 'not_issued',
    title: 'Подбираем товары',
    now: 'Менеджер ищет товары у поставщиков. Найденные позиции уже видны ниже.',
    next: 'Закончим подбор, проверим цены и выставим счёт.',
    action: null,
    invoiceAvailable: false,
    totalIsFinal: false,
    items: (source) =>
      source.map((item, index) => (index < 5 ? item : withoutOffer(item, 'pending'))),
  },
  {
    id: 'question',
    demoLabel: 'Нужен ваш ответ',
    stage: 'matching',
    payment: 'not_issued',
    title: 'Нужно ваше уточнение',
    now: 'Не нашли точного соответствия для позиции 10 и ждём вашего решения.',
    next: 'После ответа завершим подбор и выставим счёт.',
    action: 'Ответьте на вопрос менеджера по позиции 10.',
    invoiceAvailable: false,
    totalIsFinal: false,
    items: replacePending('question'),
  },
  {
    id: 'partial',
    demoLabel: 'Счёт на 9 из 10',
    stage: 'matching',
    payment: 'unpaid',
    title: 'Счёт на подобранные позиции готов',
    now: 'Одна позиция ещё в подборе. На остальные уже можно получить счёт.',
    next: 'Подберём оставшуюся позицию и пришлём обновлённое предложение.',
    action: 'Проверьте предложение и скачайте счёт.',
    invoiceAvailable: true,
    totalIsFinal: false,
    items: asIs,
  },
  {
    id: 'final',
    demoLabel: 'Подбор завершён',
    stage: 'offer',
    payment: 'unpaid',
    title: 'Предложение готово, ожидает оплаты',
    now: 'Подбор завершён. Одну позицию поставить не сможем, она не входит в счёт.',
    next: 'После поступления оплаты начнётся срок отгрузки.',
    action: 'Проверьте предложение и оплатите счёт.',
    invoiceAvailable: true,
    totalIsFinal: true,
    items: replacePending('unavailable'),
  },
  {
    id: 'checking',
    demoLabel: 'Проверяем оплату',
    stage: 'offer',
    payment: 'checking',
    title: 'Проверяем поступление оплаты',
    now: 'Вы сообщили об оплате, бухгалтерия проверяет зачисление.',
    next: 'Подтвердим оплату и передадим заказ на отгрузку.',
    action: null,
    invoiceAvailable: true,
    totalIsFinal: true,
    items: replacePending('unavailable'),
  },
  {
    id: 'paid',
    demoLabel: 'Оплачено',
    stage: 'offer',
    payment: 'paid',
    title: 'Оплата получена, готовим отгрузку',
    now: 'Деньги поступили, заказ передан поставщикам.',
    next: 'Отгрузим позиции в сроки, указанные в списке товаров.',
    action: null,
    invoiceAvailable: true,
    totalIsFinal: true,
    items: replacePending('unavailable'),
  },
]

export const defaultScenarioId: ScenarioId = 'partial'

export function findScenario(id: string | null): Scenario {
  return (
    scenarios.find((s) => s.id === id) ?? scenarios.find((s) => s.id === defaultScenarioId)!
  )
}
