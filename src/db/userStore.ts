import { database, type UserData } from './indexeddb'
import { isDate, isHash, isId, isRecord } from '../ota/validate.mjs'
import type { PackMeta } from '../ota/types'

const channel = typeof BroadcastChannel === 'undefined'
  ? undefined
  : new BroadcastChannel(`studi-user:${import.meta.env.BASE_URL}`)

export function emptyUser(): UserData {
  return { completedLessons: {}, quizResults: {}, notes: {}, sm2Cards: {} }
}

export async function readUser() {
  return await (await database()).get('user', 'data') ?? emptyUser()
}

export function onUserChanged(listener: () => void) {
  channel?.addEventListener('message', listener)
  return () => channel?.removeEventListener('message', listener)
}

export async function editUser(edit: (data: UserData) => void) {
  const transaction = (await database()).transaction('user', 'readwrite')
  const data = await transaction.store.get('data') ?? emptyUser()
  edit(data)
  await transaction.store.put(data, 'data')
  await transaction.done
  channel?.postMessage('changed')
  return data
}

export async function createBackup() {
  const transaction = (await database()).transaction(['user', 'content', 'backupMeta'])
  const [user, content, imported] = await Promise.all([
    transaction.objectStore('user').get('data'),
    transaction.objectStore('content').get('current'),
    transaction.objectStore('backupMeta').get('imported'),
  ])
  await transaction.done
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    ...user ?? emptyUser(),
    otaMeta: { ...imported, ...content?.otaMeta },
  }
}

interface Backup extends UserData {
  schemaVersion: 1
  exportedAt: string
  otaMeta: Record<string, PackMeta>
}

function validMap(value: unknown, validValue: (item: unknown) => boolean, validKey: (key: string) => boolean = isId) {
  return isRecord(value) && Object.entries(value).every(([key, item]) => validKey(key) && validValue(item))
}

function itemKey(key: string) {
  const parts = key.split('/')
  return parts.length === 2 && parts.every(isId)
}

function nonnegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isBackup(value: unknown): value is Backup {
  return isRecord(value) && value.schemaVersion === 1 && isDate(value.exportedAt)
    && validMap(value.completedLessons, (item) => isRecord(item) && isDate(item.completedAt))
    && validMap(value.notes, (item) => typeof item === 'string')
    && validMap(value.quizResults, (item) => isRecord(item) && nonnegativeInteger(item.score)
      && nonnegativeInteger(item.total) && item.total > 0 && item.score <= item.total && isDate(item.updatedAt), itemKey)
    && validMap(value.sm2Cards, (item) => isRecord(item) && nonnegativeInteger(item.reps)
      && nonnegativeInteger(item.interval) && typeof item.ease === 'number' && Number.isFinite(item.ease)
      && item.ease >= 1.3 && isDate(item.dueDate), itemKey)
    && validMap(value.otaMeta, (item) => isRecord(item) && isHash(item.hash) && isDate(item.appliedAt))
}

export function parseBackup(text: string) {
  const value: unknown = JSON.parse(text)
  if (!isBackup(value)) throw new Error('Tệp sao lưu có định dạng không hợp lệ.')
  return value
}

export async function restoreBackup(backup: Backup) {
  const { completedLessons, quizResults, notes, sm2Cards, otaMeta } = backup
  const data = { completedLessons, quizResults, notes, sm2Cards }
  const transaction = (await database()).transaction(['user', 'backupMeta'], 'readwrite')
  await Promise.all([
    transaction.objectStore('user').put(data, 'data'),
    transaction.objectStore('backupMeta').put(otaMeta, 'imported'),
    transaction.done,
  ])
  channel?.postMessage('changed')
  return data
}
