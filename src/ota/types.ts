export interface Quiz {
  id: string
  question: string
  options: string[]
  answerIndex: number
  explanation: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
}

export interface Listening {
  audioBase64: string
  lines: { speaker: string; text: string }[]
}

export interface Lesson {
  id: string
  title: string
  bodyMarkdown: string
  quizzes: Quiz[]
  flashcards: Flashcard[]
  listening?: Listening
  solutionMarkdown?: string
  summary?: string
  minutes?: number
}

export interface ContentPack {
  packId: string
  title: string
  lessons: Lesson[]
  course?: {
    id: string
    title: string
    chapter: number
  }
  subject?: string
  description?: string
}

export interface PackEntry {
  hash: string
  url: string
  sizeBytes: number
}

export interface Manifest {
  contentVersion: string
  minAppVersion: string
  packs: Record<string, PackEntry>
}

export interface PackMeta {
  hash: string
  appliedAt: string
}

export interface ContentSnapshot {
  revision: string
  contentVersion: string
  packs: ContentPack[]
  otaMeta: Record<string, PackMeta>
}
