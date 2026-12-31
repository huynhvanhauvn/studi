import assert from 'node:assert/strict'
import test from 'node:test'
import { openDatabase } from '../src/db.ts'
import { ingestTickets, listTickets } from '../src/tickets.ts'
import { ingestStock, listStock, stockOffset } from '../src/stock.ts'
import { answerPolicy, reviewProposal } from '../src/policies.ts'
import { policyData, policyScenario, staff, stockData, stockScenario, ticketData, ticketsScenario, viewer } from '../src/scenarios.ts'

test('ticket ingest deduplicates, preserves the newer record and reconciles the rejected input', async () => {
  const report = await ticketsScenario()
  assert.deepEqual(report.replay, { applied: 4, duplicate: 1, stale: 1, rejected: 1 })
  assert.equal(report.rows.length, 3)
  assert.equal(report.rows.find(item => item.ticket_id === 't101')?.version, 2)
  assert.deepEqual(report.reconciliation, { missing: ['missing-category'], unexpected: [] })
  assert.equal(report.assigned, 'assigned')
  assert.equal(report.denied, 'forbidden')
  assert.equal(report.auditCount, 1)
})

test('tenant isolation returns different records for the same ticket ID', async (t) => {
  const db = await openDatabase()
  t.after(() => db.close())
  const { events } = await ticketData()
  await ingestTickets(db, events)
  assert.deepEqual((await listTickets(db, viewer)).map(item => item.tenant), ['orbit'])
  assert.equal((await listTickets(db, staff)).find(item => item.ticket_id === 't100')?.team, 'finance')
  assert.equal((await listTickets(db, viewer))[0]?.team, 'it')
})

test('stock resumes after partial ingest and reports missing, extra and mismatched records', async () => {
  const report = await stockScenario()
  assert.equal(report.firstBatch.offset, 3)
  assert.equal(report.resumed.skipped, 3)
  assert.equal(report.resumed.stale, 1)
  assert.equal(report.checkpoint, 6)
  assert.deepEqual(report.reconciliation, [
    { id: 'south/coffee', received: null, expected: 3 },
    { id: 'south/milk', received: 20, expected: 18 },
    { id: 'south/tea', received: 9, expected: null },
  ])
})

test('stock gap rolls back both write and checkpoint', async (t) => {
  const db = await openDatabase()
  t.after(() => db.close())
  const { events } = await stockData()
  await assert.rejects(ingestStock(db, 'lumen', 'warehouse', [events[0], events[3]]), /Thiếu offset/)
  assert.equal(await stockOffset(db, 'lumen', 'warehouse'), 0)
  assert.deepEqual(await listStock(db, 'lumen'), [])
})

test('policy versioning and abstention are evaluated on held-out fixtures', async () => {
  const report = await policyScenario()
  assert.equal(report.rules.correct, 7)
  assert.equal(report.retrieval.correct, 8)
  assert.equal(report.retrieval.answered, 5)
  assert.equal(report.afterDisable.status, 'manual')
  assert.equal(report.review.status, 'awaiting-review')
  assert.equal(report.approval.status, 'approved')
})

test('retrieval excludes unpublished, restricted and cross-tenant policy', async () => {
  const { documents } = await policyData()
  const principal = { tenant: 'lumen', audience: 'staff', asOf: '2026-04-01' } as const
  assert.equal(answerPolicy(documents, { ...principal, question: 'payroll' }, 'retrieval').status, 'manual')
  const answer = answerPolicy(documents, { ...principal, question: 'refund' }, 'retrieval')
  assert.equal(answer.status === 'answered' && answer.citation, 'refund-v2')
  assert.equal(reviewProposal(
    { tenant: 'orbit', action: 'assign-team', itemId: 'sample', team: 'it' },
    { id: 'operator-lumen', tenant: 'lumen', role: 'reviewer' },
  ).status, 'rejected')
})
