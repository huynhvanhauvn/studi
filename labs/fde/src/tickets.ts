import type { PGlite } from '@electric-sql/pglite'
import { identifier, integer, record } from './db.ts'

const teams = { billing: 'finance', access: 'it', other: 'manual' } as const
type Category = keyof typeof teams
export type Role = 'operator' | 'viewer'

export interface Principal {
  id: string
  tenant: string
  role: Role
}

interface Event {
  tenant: string
  eventId: string
  ticketId: string
  version: number
  subject: string
  category: Category
}

interface Ticket {
  ticket_id: string
  tenant: string
  version: number
  subject: string
  category: Category
  team: string
}

function validEvent(input: unknown): input is Event {
  return record(input) && identifier(input.tenant) && identifier(input.eventId)
    && identifier(input.ticketId) && integer(input.version, 1)
    && typeof input.subject === 'string' && input.subject.trim().length > 0 && input.subject.length <= 240
    && typeof input.category === 'string' && Object.hasOwn(teams, input.category)
}

export async function ingestTickets(db: PGlite, events: unknown[]) {
  const counts = { applied: 0, duplicate: 0, stale: 0, rejected: 0 }
  for (const event of events) {
    if (!validEvent(event)) {
      counts.rejected++
      continue
    }
    const outcome = await db.transaction(async (tx) => {
      const inserted = await tx.query(
        'INSERT INTO ingestion VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING event_id',
        ['helpdesk', event.tenant, event.eventId],
      )
      if (!inserted.rows.length) return 'duplicate'
      const saved = await tx.query(
        `INSERT INTO tickets (tenant,ticket_id,version,subject,category,team) VALUES ($1,$2,$3,$4,$5,$6)
        ON CONFLICT (tenant,ticket_id) DO UPDATE
        SET version = EXCLUDED.version, subject = EXCLUDED.subject, category = EXCLUDED.category
        WHERE EXCLUDED.version > tickets.version RETURNING ticket_id`,
        [event.tenant, event.ticketId, event.version, event.subject, event.category, teams[event.category]],
      )
      return saved.rows.length ? 'applied' : 'stale'
    })
    counts[outcome]++
  }
  return counts
}

export async function listTickets(db: PGlite, actor: Principal) {
  const result = await db.query<Ticket>(
    'SELECT ticket_id,tenant,version,subject,category,team FROM tickets WHERE tenant=$1 ORDER BY ticket_id',
    [actor.tenant],
  )
  return result.rows
}

export async function assignTicket(db: PGlite, actor: Principal, ticketId: string, team: string, reason: string) {
  if (actor.role !== 'operator') return 'forbidden'
  if (!Object.values(teams).some(value => value === team) || !reason.trim()) return 'invalid'
  return db.transaction(async (tx) => {
    const prior = (await tx.query<Pick<Ticket, 'team'>>(
      'SELECT team FROM tickets WHERE tenant=$1 AND ticket_id=$2 FOR UPDATE', [actor.tenant, ticketId],
    )).rows[0]
    if (!prior) return 'missing'
    if (prior.team === team) return 'unchanged'
    await tx.query('UPDATE tickets SET team=$3 WHERE tenant=$1 AND ticket_id=$2', [actor.tenant, ticketId, team])
    await tx.query(
      'INSERT INTO ticket_audit (tenant,ticket_id,actor,old_team,new_team,reason) VALUES ($1,$2,$3,$4,$5,$6)',
      [actor.tenant, ticketId, actor.id, prior.team, team, reason.trim()],
    )
    return 'assigned'
  })
}

export async function reconcileTickets(db: PGlite, actor: Principal, sourceIds: string[]) {
  const actual = (await listTickets(db, actor)).map((ticket) => ticket.ticket_id)
  const expected = new Set(sourceIds)
  const received = new Set(actual)
  return {
    missing: [...expected].filter((id) => !received.has(id)),
    unexpected: [...received].filter((id) => !expected.has(id)),
  }
}
