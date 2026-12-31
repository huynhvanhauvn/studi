import { BookOpenText, ChevronRight, Search } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { buildSearchIndex, catalogTitle, findLessons, normalizeSearch } from '../lessonSearch'
import type { ContentPack } from '../ota/types'

export interface SearchValues {
  query: string
  courseId: string
}

interface Props {
  courses: ReadonlyMap<string, ContentPack[]>
  values: SearchValues
  onChange: (values: SearchValues) => void
  onOpen: (lessonId: string, packId: string) => void
  children: ReactNode
}

export function LessonSearch({ courses, values, onChange, onOpen, children }: Props) {
  const { query, courseId } = values
  const selected = courses.has(courseId) ? courseId : ''
  const searching = Boolean(normalizeSearch(query) || selected)
  const index = useMemo(() => buildSearchIndex(courses), [courses])
  const results = useMemo(() => searching ? findLessons(index, query, selected) : [], [index, query, searching, selected])

  return (
    <>
      <form className="panel search-panel" role="search" aria-label="Tìm trong học liệu" onSubmit={(event) => event.preventDefault()}>
        <div className="search-field">
          <label htmlFor="lesson-search">Tìm bài học</label>
          <div className="search-input">
            <Search size={19} aria-hidden="true" />
            <input id="lesson-search" type="search" value={query} placeholder="Ví dụ: lưu dữ liệu"
              onChange={(event) => onChange({ query: event.currentTarget.value, courseId: selected })} />
          </div>
        </div>
        <div className="search-field">
          <label htmlFor="lesson-course-filter">Lọc theo khóa học</label>
          <select id="lesson-course-filter" value={selected}
            onChange={(event) => onChange({ query, courseId: event.currentTarget.value })}>
            <option value="">Tất cả khóa học</option>
            {Array.from(courses, ([id, group]) => <option key={id} value={id}>{catalogTitle(group)}</option>)}
          </select>
        </div>
      </form>
      {searching ? (
        <section aria-label="Kết quả tìm kiếm">
          <div className="section-heading search-heading">
            <p className="muted" role="status">{results.length ? `${results.length} bài học` : 'Không tìm thấy bài học phù hợp.'}</p>
            <button className="button text-button" onClick={() => onChange({ query: '', courseId: '' })}>Xóa tìm kiếm</button>
          </div>
          <div className="pack-list">
            {results.map(({ item, snippet }) => (
              <button className="panel pack-row search-result" key={item.lessonId}
                onClick={() => onOpen(item.lessonId, item.packId)}>
                <span className="tile-icon"><BookOpenText size={21} /></span>
                <span className="pack-label">
                  <span className="pack-subject">{item.courseTitle} · {item.chapterTitle}</span>
                  <strong>{item.title.text}</strong>
                  {snippet && <span className="muted">{snippet}</span>}
                </span>
                <ChevronRight size={19} />
              </button>
            ))}
          </div>
        </section>
      ) : children}
    </>
  )
}
