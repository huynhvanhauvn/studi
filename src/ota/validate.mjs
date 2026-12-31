/** @param {unknown} value @returns {value is Record<string, unknown>} */
export function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

/** @param {unknown} value @returns {value is string} */
export function isId(value) {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(value)
    && !Object.hasOwn(Object.prototype, value) && value !== 'prototype'
}

/** @param {unknown} value @returns {value is string} */
export function isDate(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

/** @param {unknown} value @returns {value is string} */
export function isHash(value) {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)
}

/** @param {unknown} value @returns {value is string} */
function nonempty(value) {
  return typeof value === 'string' && value.trim().length > 0
}

/** @param {unknown} value @returns {value is number} */
function positiveInteger(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

/** @template T @param {unknown} values @param {(value: unknown) => value is T & { id: string }} isItem */
function validList(values, isItem) {
  return Array.isArray(values) && values.every(isItem)
    && new Set(values.map(({ id }) => id)).size === values.length
}

/** @param {unknown} value @returns {value is import('./types').Quiz} */
function isQuiz(value) {
  return isRecord(value) && isId(value.id) && nonempty(value.question)
    && Array.isArray(value.options) && value.options.length >= 2 && value.options.every(nonempty)
    && typeof value.answerIndex === 'number' && Number.isInteger(value.answerIndex)
    && value.answerIndex >= 0 && value.answerIndex < value.options.length && nonempty(value.explanation)
}

/** @param {unknown} value @returns {value is import('./types').Flashcard} */
function isCard(value) {
  return isRecord(value) && isId(value.id) && nonempty(value.front) && nonempty(value.back)
}

/** @param {unknown} value @returns {value is import('./types').Listening} */
function isListening(value) {
  return isRecord(value) && typeof value.audioBase64 === 'string'
    && value.audioBase64.length <= 350_000 && value.audioBase64.length % 4 === 0
    && /^[a-z0-9+/]+={0,2}$/i.test(value.audioBase64)
    && Array.isArray(value.lines) && value.lines.length > 0
    && value.lines.every((line) => isRecord(line) && nonempty(line.speaker) && nonempty(line.text))
}

/** @param {unknown} value @returns {value is import('./types').Lesson} */
function isLesson(value) {
  return isRecord(value) && isId(value.id) && nonempty(value.title)
    && nonempty(value.bodyMarkdown) && validList(value.quizzes, isQuiz) && validList(value.flashcards, isCard)
    && (value.listening === undefined || isListening(value.listening))
    && (value.solutionMarkdown === undefined || nonempty(value.solutionMarkdown))
    && (value.summary === undefined || nonempty(value.summary))
    && (value.minutes === undefined || positiveInteger(value.minutes))
}

/** @param {unknown} value @returns {value is import('./types').ContentPack} */
export function isContentPack(value) {
  return isRecord(value) && isId(value.packId) && nonempty(value.title)
    && validList(value.lessons, isLesson)
    && (value.course === undefined || (isRecord(value.course)
      && isId(value.course.id) && nonempty(value.course.title) && positiveInteger(value.course.chapter)))
    && (value.subject === undefined || nonempty(value.subject))
    && (value.description === undefined || nonempty(value.description))
}

/** @param {import('./types').ContentPack[]} packs */
export function assertValidCatalog(packs) {
  const ids = new Set()
  const courses = new Map()
  for (const pack of packs) {
    if (pack.course) {
      const { id, title, chapter } = pack.course
      const course = courses.get(id) ?? { title, chapters: new Set() }
      if (course.title !== title) throw new Error(`Tên khóa học không thống nhất: ${id}`)
      if (course.chapters.has(chapter)) throw new Error(`Số chương bị trùng: ${id}/${chapter}`)
      course.chapters.add(chapter)
      courses.set(id, course)
    }
    for (const lesson of pack.lessons) {
      if (ids.has(lesson.id)) throw new Error(`ID bài học bị trùng: ${lesson.id}`)
      ids.add(lesson.id)
    }
  }
}

/** @param {unknown} value @returns {value is import('./types').Manifest} */
export function isManifest(value) {
  return isRecord(value) && isDate(value.contentVersion) && typeof value.minAppVersion === 'string'
    && /^\d+\.\d+\.\d+$/.test(value.minAppVersion) && isRecord(value.packs)
    && Object.entries(value.packs).every(([id, entry]) =>
      isId(id) && isRecord(entry) && isHash(entry.hash) && positiveInteger(entry.sizeBytes)
      && entry.url === `./ota/packs/${id}.${entry.hash.slice(0, 8)}.json`,
    )
}
