import { BookOpen, Check, Clock3, Layers3, NotebookPen, CircleHelp } from 'lucide-react'
import { LessonContents } from './LessonContents'
import { useRef, useState } from 'react'
import type { UserData } from '../db/indexeddb'
import type { ContentPack, Lesson } from '../ota/types'
import { FlashcardDeck, type DeckCard } from './FlashcardDeck'
import { QuizBlock } from './QuizBlock'
import { MarkdownContent } from './MarkdownContent'
import { ListeningPractice } from './ListeningPractice'

interface Props {
  pack: ContentPack
  lesson: Lesson
  user: UserData
  dueCards: DeckCard[]
  onComplete: () => void
  onNote: (note: string) => Promise<boolean>
  onGrade: (quizId: string, score: number) => Promise<boolean>
  onReview: (key: string, rating: 0 | 3 | 4 | 5) => Promise<boolean>
}

export function LessonReader({ pack, lesson, user, dueCards, onComplete, onNote, onGrade, onReview }: Props) {
  const article = useRef<HTMLElement>(null)
  const [draft, setDraft] = useState<string>()
  const [saveState, setSaveState] = useState('')
  const completed = Boolean(user.completedLessons[lesson.id])

  return (
    <>
      <header className="reader-heading">
        <p className="muted breadcrumb"><BookOpen size={16} /> {pack.course?.title ?? pack.subject ?? pack.title}{(pack.course || pack.subject) && ` / ${pack.title}`}</p>
        <h1>{lesson.title}</h1>
        {lesson.minutes && <p className="inline-muted"><Clock3 size={16} /> {lesson.minutes} phút đọc</p>}
      </header>
      <div className="reader-grid">
        <div className="lesson-column">
          {lesson.listening && <ListeningPractice listening={lesson.listening} />}
          <article ref={article} className="panel markdown">
            <MarkdownContent source={lesson.bodyMarkdown} />
            <button className={`button ${completed ? 'secondary' : 'primary'}`} onClick={onComplete} disabled={completed}>
              <Check size={17} /> {completed ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
            </button>
          </article>
          {lesson.solutionMarkdown && <details className="panel markdown reader-section lab-solution">
            <summary>Lời giải và đối chiếu lab</summary>
            <MarkdownContent source={lesson.solutionMarkdown} />
          </details>}
          {lesson.quizzes.length > 0 && <section className="panel reader-section">
            <h2><CircleHelp size={22} /> Câu hỏi luyện tập</h2>
            {lesson.quizzes.map((quiz) => (
              <QuizBlock
                key={JSON.stringify(quiz)}
                quiz={quiz}
                lastScore={user.quizResults[`${lesson.id}/${quiz.id}`]?.score}
                onGrade={(score) => onGrade(quiz.id, score)}
              />
            ))}
          </section>}
        </div>
        <aside className="lesson-column reader-tools">
          <LessonContents article={article} source={lesson.bodyMarkdown} />
          <section className="panel reader-section">
            <h2><NotebookPen size={21} /><label htmlFor="notes">Ghi chú của mình</label></h2>
            <textarea id="notes" value={draft ?? user.notes[lesson.id] ?? ''} placeholder="Viết ghi chú của bạn…" onChange={(event) => {
              const value = event.currentTarget.value
              setDraft(value)
              setSaveState('Đang lưu…')
              void onNote(value).then((saved) => setSaveState(saved ? 'Đã lưu trên thiết bị' : 'Lưu thất bại'))
            }} />
            <p className="save-status" role="status">{saveState || 'Ghi chú được lưu tự động.'}</p>
            {saveState === 'Lưu thất bại' && <button className="button secondary" onClick={() => {
              if (draft !== undefined) void onNote(draft).then((saved) => setSaveState(saved ? 'Đã lưu trên thiết bị' : 'Lưu thất bại'))
            }}>Thử lưu lại</button>}
          </section>
          {lesson.flashcards.length > 0 && <section className="panel reader-section">
            <h2><Layers3 size={21} /> Thẻ ôn tập</h2>
            <FlashcardDeck cards={dueCards} onReview={onReview} />
          </section>}
        </aside>
      </div>
    </>
  )
}
