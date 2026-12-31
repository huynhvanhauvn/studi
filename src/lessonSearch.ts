import { markdown } from './markdown'
import type { ContentPack } from './ota/types'

export function normalizeSearch(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim()
}

function searchText(value: string) {
  const text = value.replace(/\s+/g, ' ').trim()
  return { text, normalized: normalizeSearch(text) }
}

export function catalogTitle(group: ContentPack[]) {
  const first = group[0]
  return first.course?.title ?? (group.length > 1 ? first.subject ?? first.title : first.title)
}

export function buildSearchIndex(courses: ReadonlyMap<string, ContentPack[]>) {
  return Array.from(courses, ([courseId, group]) => {
    const courseTitle = catalogTitle(group)
    return group.flatMap((pack) => {
      const context = normalizeSearch([courseTitle, pack.subject, pack.title, pack.description].join(' '))
      return pack.lessons.map((lesson) => {
        const blocks = markdown.parse(lesson.bodyMarkdown, {}).flatMap((token) => {
          if (token.type === 'fence' || token.type === 'code_block') return [searchText(token.content)]
          if (token.type !== 'inline') return []
          const text = token.children?.map((child) => {
            if (child.type === 'text' || child.type === 'code_inline') return child.content
            return child.type === 'softbreak' || child.type === 'hardbreak' ? ' ' : ''
          }).join('') ?? token.content
          return text ? [searchText(text)] : []
        })
        if (lesson.listening) {
          blocks.push(...lesson.listening.lines.map(({ text }) => searchText(text)))
        }
        const title = searchText(lesson.title)
        const summary = searchText(lesson.summary ?? '')
        return {
          courseId, courseTitle, packId: pack.packId, chapterTitle: pack.title, lessonId: lesson.id, title, summary,
          blocks,
          normalized: [title.normalized, summary.normalized, context, ...blocks.map((block) => block.normalized)].join(' '),
        }
      })
    })
  }).flat()
}

function excerpt(block: ReturnType<typeof searchText>, query: string, terms: string[]) {
  if (block.text.length <= 160) return block.text
  const phrase = block.normalized.indexOf(query)
  const firstTerm = terms.map((term) => block.normalized.indexOf(term)).find((index) => index >= 0) ?? 0
  const start = Math.max(0, (phrase >= 0 ? phrase : firstTerm) - 35)
  const end = start + 155
  return `${start > 0 ? '…' : ''}${block.text.slice(start, end).trim()}${end < block.text.length ? '…' : ''}`
}

export function findLessons(index: ReturnType<typeof buildSearchIndex>, query: string, courseId: string) {
  const normalized = normalizeSearch(query)
  const terms = normalized ? [...new Set(normalized.split(' '))] : []
  return index.flatMap((item) => {
    if (courseId && item.courseId !== courseId) return []
    if (!terms.every((term) => item.normalized.includes(term))) return []
    if (!terms.length) return [{ item, snippet: item.summary.text, score: 0 }]

    const score = (item.title.normalized.includes(normalized) ? 60 : 0)
      + (item.summary.normalized.includes(normalized) ? 18 : 0)
      + terms.reduce((total, term) => total
        + (item.title.normalized.includes(term) ? 8 : 0)
        + (item.summary.normalized.includes(term) ? 3 : 0), 0)
    let best = item.summary
    let bestScore = 0
    for (const block of [item.summary, ...item.blocks]) {
      const blockScore = (block.normalized.includes(normalized) ? 4 : 0)
        + terms.filter((term) => block.normalized.includes(term)).length
      if (blockScore > bestScore) {
        best = block
        bestScore = blockScore
      }
    }
    return [{ item, score: score + bestScore, snippet: excerpt(best, normalized, terms) }]
  }).sort((a, b) => b.score - a.score)
}
