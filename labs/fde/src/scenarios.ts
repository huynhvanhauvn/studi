import { openDatabase, fixture } from './db.ts'
import { assignTicket, ingestTickets, listTickets, reconcileTickets } from './tickets.ts'
import { ingestStock, listStock, reconcileStock, stockOffset, type Quantity } from './stock.ts'
import { answerPolicy, evaluatePolicy, reviewProposal, type Doc, type PolicyCase } from './policies.ts'

export const staff = { id: 'lumen-operator', tenant: 'lumen', role: 'operator' } as const
export const viewer = { id: 'orbit-viewer', tenant: 'orbit', role: 'viewer' } as const
export const ticketData = () => fixture<{
  events: unknown[]; sourceLumen: string[];
  pilot: { baselineMinutes: number[]; pilotMinutes: number[]; eligibleOperators: number; activeOperators: number }
}>('tickets')
export const stockData = () => fixture<{ events: unknown[]; mirror: Quantity[] }>('stock')
export const policyData = () => fixture<{ documents: Doc[]; development: PolicyCase[]; holdout: PolicyCase[] }>('policies')

export function percentile(values: number[], p: number) {
  if (!values.length) throw new Error('Không có mẫu')
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.ceil(p * sorted.length) - 1]
}

export async function ticketsScenario() {
  const db = await openDatabase()
  try {
    const data = await ticketData()
    const replay = await ingestTickets(db, data.events)
    const assigned = await assignTicket(db, staff, 't102', 'it', 'Operator verified the workflow')
    const denied = await assignTicket(db, viewer, 't100', 'finance', 'Read-only role')
    const rows = await listTickets(db, staff)
    const auditCount = (await db.query('SELECT audit_id FROM ticket_audit')).rows.length
    return {
      replay, assigned, denied, rows, auditCount,
      reconciliation: await reconcileTickets(db, staff, data.sourceLumen),
    }
  } finally {
    await db.close()
  }
}

export async function stockScenario() {
  const db = await openDatabase()
  try {
    const data = await stockData()
    const firstBatch = await ingestStock(db, 'lumen', 'warehouse', data.events, 3)
    const resumed = await ingestStock(db, 'lumen', 'warehouse', data.events)
    const rows = await listStock(db, 'lumen')
    return {
      firstBatch, resumed, rows,
      checkpoint: await stockOffset(db, 'lumen', 'warehouse'),
      reconciliation: reconcileStock(rows, data.mirror),
    }
  } finally {
    await db.close()
  }
}

export async function policyScenario() {
  const { documents, holdout } = await policyData()
  const input = { question: 'What is the refund policy?', tenant: 'lumen', audience: 'staff', asOf: '2026-02-01' } as const
  const proposal = { tenant: 'lumen', action: 'assign-team', itemId: 'sample-1', team: 'finance' }
  return {
    rules: evaluatePolicy(documents, holdout, 'rules'),
    retrieval: evaluatePolicy(documents, holdout, 'retrieval'),
    afterDisable: answerPolicy(documents, input, 'manual'),
    review: reviewProposal(proposal, { id: 'staff', tenant: 'lumen', role: 'viewer' }),
    approval: reviewProposal(proposal, { id: 'reviewer', tenant: 'lumen', role: 'reviewer' }),
  }
}
