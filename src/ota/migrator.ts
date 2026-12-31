import { replaceContent } from '../db/contentStore'
import { downloadPack } from './downloader'
import type { ContentSnapshot, Manifest } from './types'
import { assertValidCatalog } from './validate.mjs'

export async function applyUpdate(manifest: Manifest, current: ContentSnapshot | undefined) {
  const appliedAt = new Date().toISOString()
  const installed = new Map(current?.packs.map((pack) => [pack.packId, pack]))
  const bundles = await Promise.all(Object.entries(manifest.packs).map(async ([id, entry]) => {
    const previous = installed.get(id)
    const meta = current?.otaMeta[id]
    if (previous && meta?.hash === entry.hash) return { id, pack: previous, meta }
    return { id, pack: await downloadPack(id, entry), meta: { hash: entry.hash, appliedAt } }
  }))
  const packs = bundles.map(({ pack }) => pack)
  assertValidCatalog(packs)

  // Write the verified snapshot in one transaction. User records are in a separate store.
  const next = {
    revision: crypto.randomUUID(),
    contentVersion: manifest.contentVersion,
    packs,
    otaMeta: Object.fromEntries(bundles.map(({ id, meta }) => [id, meta])),
  }
  return await replaceContent(current?.revision, next) ? next : undefined
}
