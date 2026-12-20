import { useEffect, useState } from 'react'
import { Items } from './components/Items'
import { Question } from './components/Question'
import { StatusCard } from './components/StatusCard'
import { Summary } from './components/Summary'
import data from './data/order.json'
import { findScenario, scenarios, type ScenarioId } from './scenarios'
import type { Order } from './types'

const order = data as Order

const readState = () => findScenario(new URLSearchParams(location.search).get('state')).id

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(readState)
  const scenario = findScenario(scenarioId)
  const items = scenario.items(order.items)
  const { payer } = order

  useEffect(() => {
    const onPopState = () => setScenarioId(readState())
    addEventListener('popstate', onPopState)
    return () => removeEventListener('popstate', onPopState)
  }, [])

  // Состояние хранится в адресе: ссылкой на конкретный экран можно поделиться.
  const select = (id: ScenarioId) => {
    const url = new URL(location.href)
    url.searchParams.set('state', id)
    history.pushState(null, '', url)
    setScenarioId(id)
  }

  return (
    <>
      <aside className="demo" aria-label="Демонстрация состояний">
        <div className="page demo__inner">
          <label htmlFor="demo-state">
            <b>Демо:</b> состояние заявки
          </label>
          <select id="demo-state" value={scenarioId} onChange={(e) => select(e.target.value as ScenarioId)}>
            {scenarios.map((s, index) => (
              <option key={s.id} value={s.id}>
                {index + 1}. {s.demoLabel}
              </option>
            ))}
          </select>
        </div>
      </aside>

      <header className="page header">
        <p className="muted">Кабинет покупателя · {payer.name}</p>
        <h1>Заявка №{order.number}</h1>
      </header>

      <main className="page">
        <div className="top">
          <StatusCard scenario={scenario} />
          <Summary order={order} scenario={scenario} items={items} />
        </div>

        {scenarioId === 'question' && <Question onContinue={() => select('partial')} />}

        {/* key сбрасывает фильтр позиций при смене состояния */}
        <Items key={scenarioId} items={items} />

        <section className="card payer" aria-labelledby="payer-title">
          <h2 id="payer-title">Покупатель и плательщик</h2>
          <dl>
            <div>
              <dt>Организация</dt>
              <dd>{payer.name}</dd>
            </div>
            <div>
              <dt>ИНН</dt>
              <dd>{payer.inn}</dd>
            </div>
            <div>
              <dt>КПП</dt>
              <dd>{payer.kpp}</dd>
            </div>
            <div>
              <dt>Адрес</dt>
              <dd>{payer.address}</dd>
            </div>
            <div>
              <dt>Эл. почта</dt>
              <dd>{payer.email}</dd>
            </div>
          </dl>
          <p className="muted">{payer.note}</p>
        </section>
      </main>
    </>
  )
}
