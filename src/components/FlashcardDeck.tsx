import { Layers3, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import type { Flashcard } from '../ota/types'

export interface DeckCard extends Flashcard {
  key: string
  lessonTitle: string
}

const grades = [[0, 'Quên'], [3, 'Khó'], [4, 'Nhớ được'], [5, 'Dễ']] as const

export function FlashcardDeck({ cards, onReview }: {
  cards: DeckCard[]
  onReview: (key: string, rating: 0 | 3 | 4 | 5) => Promise<boolean>
}) {
  const [revealed, setRevealed] = useState(false)
  const [reviewedCount, setReviewedCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const card = cards[0]

  async function rate(rating: 0 | 3 | 4 | 5) {
    if (!card) return
    setSaving(true)
    try {
      if (await onReview(card.key, rating)) {
        setReviewedCount((count) => count + 1)
        setRevealed(false)
      }
    } finally {
      setSaving(false)
    }
  }

  if (!card) return (
    <div className="empty inline-empty">
      <Layers3 size={26} />
      <p>{reviewedCount ? 'Bạn đã ôn hết các thẻ trong lượt này.' : 'Bạn chưa có thẻ nào đến lịch ôn.'}</p>
    </div>
  )

  return (
    <div className="deck">
      <div className="deck-meta"><span>{card.lessonTitle}</span><span>{cards.length} thẻ đến lịch</span></div>
      <div className="flashcard">
        <span className="card-face">{revealed ? 'Đáp án' : 'Câu hỏi'}</span>
        <strong>{revealed ? card.back : card.front}</strong>
      </div>
      {revealed ? (
        <div className="actions ratings" aria-label="Mức độ ghi nhớ">
          {grades.map(([rating, label]) => <button key={rating} className="button secondary" disabled={saving} onClick={() => void rate(rating)}>{label}</button>)}
        </div>
      ) : (
        <button className="button primary" onClick={() => setRevealed(true)}><RotateCcw size={17} /> Lật thẻ</button>
      )}
    </div>
  )
}
