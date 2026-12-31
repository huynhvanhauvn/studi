import { createServer } from 'node:http'
import { openDatabase, record } from './db.ts'
import { assignTicket, ingestTickets, listTickets } from './tickets.ts'
import { ingestStock, listStock, reconcileStock } from './stock.ts'
import { answerPolicy, evaluatePolicy } from './policies.ts'
import { policyData, staff, stockData, ticketData, viewer } from './scenarios.ts'

const port = Number(process.env.STUDI_FDE_API_PORT ?? 4179)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('STUDI_FDE_API_PORT is invalid')
const origin = `http://127.0.0.1:${port}`
const db = await openDatabase(process.env.STUDI_FDE_DB_PATH ?? '.fde-db')
await ingestTickets(db, (await ticketData()).events)
const stock = await stockData()
await ingestStock(db, 'lumen', 'warehouse', stock.events)
const policy = await policyData()

// Các quyền dưới đây là vai giả lập cố định; server chỉ lắng nghe loopback.
const server = createServer(async (request, response) => {
  const started = performance.now()
  const url = new URL(request.url ?? '/', origin)
  const actor = url.searchParams.get('role') === 'viewer' ? viewer : staff
  function send(status: number, body: unknown) {
    response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    response.end(JSON.stringify(body))
    console.log(JSON.stringify({ method: request.method, path: url.pathname, status, durationMs: Math.round(performance.now() - started) }))
  }

  try {
    if (request.method === 'GET' && url.pathname === '/api/health') return send(200, { status: 'ready' })
    if (request.method === 'GET' && url.pathname === '/api/tickets') return send(200, await listTickets(db, actor))
    if (request.method === 'GET' && url.pathname === '/api/stock') {
      const rows = await listStock(db, actor.tenant)
      return send(200, { rows, discrepancies: actor.tenant === 'lumen' ? reconcileStock(rows, stock.mirror) : [] })
    }
    if (request.method === 'GET' && url.pathname === '/api/policy') {
      const mode = url.searchParams.get('mode') === 'manual' ? 'manual' : 'retrieval'
      return send(200, answerPolicy(policy.documents, {
        tenant: actor.tenant, audience: 'staff', asOf: '2026-02-01',
        question: url.searchParams.get('question')?.slice(0, 250) ?? '',
      }, mode))
    }
    if (request.method === 'GET' && url.pathname === '/api/evaluation') {
      return send(200, { rules: evaluatePolicy(policy.documents, policy.holdout, 'rules'), retrieval: evaluatePolicy(policy.documents, policy.holdout, 'retrieval') })
    }
    if (request.method === 'POST' && url.pathname === '/api/assign') {
      let raw = ''
      for await (const chunk of request) {
        raw += String(chunk)
        if (raw.length > 4096) return send(413, { error: 'body-too-large' })
      }
      let body: unknown
      try { body = JSON.parse(raw) }
      catch { return send(400, { error: 'invalid-json' }) }
      if (!record(body) || typeof body.id !== 'string' || typeof body.team !== 'string' || typeof body.reason !== 'string') {
        return send(400, { error: 'invalid-assignment' })
      }
      const result = await assignTicket(db, actor, body.id, body.team, body.reason)
      const status = result === 'forbidden' ? 403 : result === 'missing' ? 404 : result === 'invalid' ? 400 : 200
      return send(status, { result })
    }
    return send(404, { error: 'not-found' })
  } catch {
    return send(500, { error: 'workbench-error' })
  }
})

server.listen(port, '127.0.0.1', () => console.log(`FDE lab API ${origin}`))
