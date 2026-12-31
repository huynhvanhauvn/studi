import { appRoot } from './checker'
import type { PackEntry } from './types'
import { isContentPack } from './validate.mjs'

export async function downloadPack(id: string, entry: PackEntry) {
  const response = await fetch(new URL(entry.url, appRoot), {
    cache: 'no-store',
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) throw new Error(`Không tải được gói học liệu ${id}.`)
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength !== entry.sizeBytes) throw new Error(`Sai kích thước gói học liệu ${id}.`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  if (hash !== entry.hash) throw new Error(`Mã kiểm tra SHA-256 của gói ${id} không khớp.`)
  const pack: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  if (!isContentPack(pack) || pack.packId !== id) throw new Error(`Gói học liệu ${id} không hợp lệ.`)
  return pack
}
