import packageInfo from '../../package.json'
import type { ContentSnapshot, Manifest } from './types'
import { isManifest } from './validate.mjs'

export const appRoot = new URL(import.meta.env.BASE_URL, location.origin)

function versionAtLeast(current: string, required: string) {
  const currentParts = current.split('.').map(Number)
  const requiredParts = required.split('.').map(Number)
  for (const [index, part] of requiredParts.entries()) {
    if (currentParts[index] !== part) return currentParts[index] > part
  }
  return true
}

export async function checkForUpdate(current: ContentSnapshot | undefined) {
  const url = new URL('./ota/manifest.json', appRoot)
  url.searchParams.set('t', String(Date.now()))
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error('Không tải được danh sách học liệu.')
  const manifest: unknown = await response.json()
  if (!isManifest(manifest)) throw new Error('Danh sách học liệu không hợp lệ.')
  if (!versionAtLeast(packageInfo.version, manifest.minAppVersion)) {
    throw new Error('Hãy mở lại Studi để tải phiên bản ứng dụng mới hơn.')
  }
  return contentDiffers(manifest, current) ? manifest : undefined
}

function contentDiffers(manifest: Manifest, current: ContentSnapshot | undefined) {
  if (!current) return true
  const entries = Object.entries(manifest.packs)
  return entries.length !== current.packs.length
    || entries.some(([id, entry]) => current.otaMeta[id]?.hash !== entry.hash)
}
