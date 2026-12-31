import { openDB, type DBSchema } from 'idb'
import type { ContentSnapshot, PackMeta } from '../ota/types'

export interface ReviewSchedule {
  reps: number
  interval: number
  ease: number
  dueDate: string
}

export interface UserData {
  completedLessons: Record<string, { completedAt: string }>
  quizResults: Record<string, { score: number; total: number; updatedAt: string }>
  notes: Record<string, string>
  sm2Cards: Record<string, ReviewSchedule>
}

interface StudiDB extends DBSchema {
  content: { key: 'current'; value: ContentSnapshot }
  user: { key: 'data'; value: UserData }
  // Imported metadata is archival. Installed hashes live beside their verified packs.
  backupMeta: { key: 'imported'; value: Record<string, PackMeta> }
}

const scope = new URL(import.meta.env.BASE_URL, location.origin).pathname.replace(/\/?$/, '/')
let connection: ReturnType<typeof openDB<StudiDB>> | undefined

export function database() {
  connection ??= openDB<StudiDB>(`studi:${scope}`, 1, {
    upgrade(db) {
      db.createObjectStore('content')
      db.createObjectStore('user')
      db.createObjectStore('backupMeta')
    },
  })
  return connection
}
