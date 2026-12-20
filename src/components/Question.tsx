import { useState } from 'react'

const options = [
  'Подойдёт аналог — предложите варианты',
  'Нужно точно по заявке, готовы подождать',
  'Исключите позицию из заявки',
]

/** Вопрос менеджера. В прототипе ответ никуда не отправляется. */
export function Question({ onContinue }: { onContinue: () => void }) {
  const [choice, setChoice] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <section className="card question" id="question" aria-labelledby="question-title">
      <p className="eyebrow">Вопрос менеджера · позиция 10</p>
      <h2 id="question-title">Тройника DN160/110 45° нет в точном исполнении. Как поступить?</h2>
      {sent ? (
        <div role="status">
          <p>
            Ваш ответ: <b>{choice}</b>
          </p>
          <p className="muted">Это демонстрация: ответ никуда не отправлен и не сохранится.</p>
          <button className="button button--secondary" type="button" onClick={onContinue}>
            Показать следующее состояние
          </button>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSent(true)
          }}
        >
          <fieldset>
            <legend className="sr-only">Варианты ответа</legend>
            {options.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="answer"
                  checked={choice === option}
                  onChange={() => setChoice(option)}
                />
                {option}
              </label>
            ))}
          </fieldset>
          <button className="button" type="submit" disabled={!choice}>
            Ответить
          </button>
        </form>
      )}
    </section>
  )
}
