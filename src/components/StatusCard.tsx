import type { Payment, Scenario, Stage } from '../scenarios'

const stages: { id: Stage; title: string; hint: string }[] = [
  { id: 'accepted', title: 'Заявка принята', hint: 'Список товаров у нас' },
  { id: 'matching', title: 'Подбор товаров', hint: 'Ищем у поставщиков' },
  { id: 'offer', title: 'Предложение готово', hint: 'Окончательные цены и счёт' },
]

export const paymentLabels: Record<Payment, string> = {
  not_issued: 'Счёт ещё не выставлен',
  unpaid: 'Не оплачено',
  checking: 'Платёж проверяется',
  paid: 'Оплачено',
}

export function StatusCard({ scenario }: { scenario: Scenario }) {
  const current = stages.findIndex((s) => s.id === scenario.stage)

  return (
    <section className="card status" aria-labelledby="status-title">
      <p className="eyebrow">Что происходит сейчас</p>
      <h2 id="status-title">{scenario.title}</h2>
      <p className="lead">{scenario.now}</p>

      <div className={scenario.action ? 'action action--required' : 'action'}>
        <strong>{scenario.action ? 'Нужно ваше действие' : 'От вас ничего не требуется'}</strong>
        {scenario.action && <span>{scenario.action}</span>}
        {scenario.id === 'question' && <a href="#question">Перейти к вопросу</a>}
      </div>

      <h3 className="sr-only">Этапы обработки заявки</h3>
      <ol className="steps">
        {stages.map((stage, index) => {
          // Последний этап считается пройденным, когда предложение уже готово.
          const done = index < current || (index === current && scenario.stage === 'offer')
          const state = done ? 'done' : index === current ? 'current' : 'todo'
          return (
            <li key={stage.id} className={`step step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step__mark" aria-hidden="true">
                {done ? '✓' : index + 1}
              </span>
              <span>
                <b>{stage.title}</b>
                <small>
                  {stage.hint}
                  <span className="sr-only">
                    {state === 'done' ? ' — пройдено' : state === 'current' ? ' — сейчас' : ' — впереди'}
                  </span>
                </small>
              </span>
            </li>
          )
        })}
      </ol>

      <dl className="facts">
        <div>
          <dt>Что дальше</dt>
          <dd>{scenario.next}</dd>
        </div>
        <div>
          <dt>Оплата</dt>
          <dd>
            <span className={`badge badge--${scenario.payment}`}>{paymentLabels[scenario.payment]}</span>
          </dd>
        </div>
      </dl>
    </section>
  )
}
