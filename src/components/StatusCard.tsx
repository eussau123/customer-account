import type { Payment, Scenario, Stage } from '../scenarios'

const stages: { id: Stage; title: string }[] = [
  { id: 'accepted', title: 'Заявка принята' },
  { id: 'matching', title: 'Подбор товаров' },
  { id: 'offer', title: 'Предложение готово' },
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
      <h2 id="status-title">{scenario.title}</h2>
      <p className="muted">{scenario.now}</p>

      <ol className="steps">
        {stages.map((stage, index) => {
          // Последний этап считается пройденным, когда предложение уже готово.
          const done = index < current || (index === current && scenario.stage === 'offer')
          const state = done ? 'done' : index === current ? 'current' : 'todo'
          return (
            <li key={stage.id} className={`step step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step__dot" aria-hidden="true">
                {done ? '✓' : index + 1}
              </span>
              {stage.title}
              <span className="sr-only">
                {state === 'done' ? ' — пройдено' : state === 'current' ? ' — сейчас' : ' — впереди'}
              </span>
            </li>
          )
        })}
      </ol>

      <div className={scenario.action ? 'action action--required' : 'action'}>
        <strong>{scenario.action ? 'Нужно ваше действие' : 'От вас ничего не требуется'}</strong>
        {scenario.action && <span>{scenario.action}</span>}
        {scenario.id === 'question' && <a href="#question">Перейти к вопросу</a>}
      </div>
      <p className="next">
        <b>Что дальше:</b> {scenario.next}
      </p>
    </section>
  )
}
