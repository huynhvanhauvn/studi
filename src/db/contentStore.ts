import { database } from './indexeddb'
import type { ContentSnapshot } from '../ota/types'

export async function readContent() {
  return (await database()).get('content', 'current')
}

export async function replaceContent(expectedRevision: string | undefined, next: ContentSnapshot) {
  const transaction = (await database()).transaction('content', 'readwrite')
  const current = await transaction.store.get('current')
  if (current?.revision !== expectedRevision) {
    await transaction.done
    return false
  }
  await transaction.store.put(next, 'current')
  await transaction.done
  return true
}
