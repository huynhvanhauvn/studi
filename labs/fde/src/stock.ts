import type { PGlite } from '@electric-sql/pglite'
import { identifier, integer, record } from './db.ts'

interface Event {
  offset: number
  eventId: string
  warehouse: string
  sku: string
  version: number
  available: number
}

export interface Quantity {
  warehouse: string
  sku: string
  available: number
}

function validEvent(event: unknown): event is Event {
  return record(event) && integer(event.offset, 1) && identifier(event.eventId)
    && identifier(event.warehouse) && identifier(event.sku)
    && integer(event.version, 1) && integer(event.available, 0)
}

export async function stockOffset(db: PGlite, tenant: string, stream: string) {
  const result = await db.query<{ source_offset: number }>(
    'SELECT source_offset FROM stock_checkpoint WHERE tenant = $1 AND stream = $2', [tenant, stream],
  )
  return result.rows[0]?.source_offset ?? 0
}

export async function ingestStock(db: PGlite, tenant: string, stream: string, events: unknown[], limit = events.length) {
  return db.transaction(async (tx) => {
    const result = await tx.query<{ source_offset: number }>(
      'SELECT source_offset FROM stock_checkpoint WHERE tenant=$1 AND stream=$2 FOR UPDATE', [tenant, stream],
    )
    let offset = result.rows[0]?.source_offset ?? 0
    const counts = { applied: 0, duplicate: 0, stale: 0, skipped: 0 }
    let processed = 0
    for (const event of events) {
      if (!validEvent(event)) throw new Error('Bản ghi tồn kho sai định dạng')
      if (event.offset <= offset) {
        counts.skipped++
        continue
      }
      if (processed >= limit) break
      if (event.offset !== offset + 1) throw new Error('Thiếu offset; chưa xác nhận checkpoint')
      const inserted = await tx.query(
        'INSERT INTO ingestion VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING event_id',
        [`stock:${stream}`, tenant, event.eventId],
      )
      if (!inserted.rows.length) counts.duplicate++
      else {
        const saved = await tx.query(
          `INSERT INTO stock VALUES ($1,$2,$3,$4,$5)
          ON CONFLICT (tenant,warehouse,sku) DO UPDATE
          SET version = EXCLUDED.version, available = EXCLUDED.available
          WHERE EXCLUDED.version > stock.version RETURNING sku`,
          [tenant, event.warehouse, event.sku, event.version, event.available],
        )
        if (saved.rows.length) counts.applied++
        else counts.stale++
      }
      offset = event.offset
      processed++
    }
    await tx.query(
      `INSERT INTO stock_checkpoint VALUES ($1,$2,$3)
      ON CONFLICT (tenant,stream) DO UPDATE SET source_offset=EXCLUDED.source_offset`,
      [tenant, stream, offset],
    )
    return { ...counts, offset }
  })
}

export async function listStock(db: PGlite, tenant: string) {
  return (await db.query<Quantity>(
    'SELECT warehouse,sku,available FROM stock WHERE tenant=$1 ORDER BY warehouse,sku', [tenant],
  )).rows
}

export function reconcileStock(actual: Quantity[], expected: Quantity[]) {
  const key = (item: Quantity) => `${item.warehouse}/${item.sku}`
  const local = new Map(actual.map(item => [key(item), item.available]))
  const mirror = new Map(expected.map(item => [key(item), item.available]))
  return [...new Set([...local.keys(), ...mirror.keys()])].sort().flatMap((id) => {
    const received = local.get(id) ?? null
    const expected = mirror.get(id) ?? null
    return received === expected ? [] : [{ id, received, expected }]
  })
}
