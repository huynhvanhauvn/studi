import { useState } from 'react'
import { CircleCheck, CircleX } from 'lucide-react'
import type { Quiz } from '../ota/types'

export function QuizBlock({ quiz, lastScore, onGrade }: {
  quiz: Quiz
  lastScore?: number
  onGrade: (score: number) => Promise<boolean>
}) {
  const [choice, setChoice] = useState<number>()
  const [graded, setGraded] = useState(false)
  const [saving, setSaving] = useState(false)
  const correct = choice === quiz.answerIndex

  async function grade() {
    setSaving(true)
    try {
      if (await onGrade(correct ? 1 : 0)) setGraded(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="quiz" onSubmit={(event) => { event.preventDefault(); void grade() }}>
      <fieldset disabled={graded || saving}>
        <legend>{quiz.question}</legend>
        {quiz.options.map((option, index) => (
          <label key={index} className={`choice ${choice === index ? 'selected' : ''}`}>
            <input type="radio" name={quiz.id} checked={choice === index} onChange={() => setChoice(index)} />
            {option}
          </label>
        ))}
      </fieldset>
      {graded ? (
        <>
          <p className={`quiz-result ${correct ? 'correct' : ''}`} role="status">
            {correct ? <CircleCheck size={19} /> : <CircleX size={19} />}
            <span><strong>{correct ? 'Chính xác! ' : 'Chưa đúng. '}</strong>{quiz.explanation}</span>
          </p>
          <button type="button" className="button secondary" onClick={() => { setChoice(undefined); setGraded(false) }}>Làm lại</button>
        </>
      ) : (
        <div className="actions">
          <button className="button primary" disabled={choice === undefined || saving}>Kiểm tra đáp án</button>
          {lastScore !== undefined && <span className="muted">Điểm gần nhất {lastScore}/1</span>}
        </div>
      )}
    </form>
  )
}
