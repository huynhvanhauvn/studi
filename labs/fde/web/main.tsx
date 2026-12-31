import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

type Ticket = { ticket_id: string; subject: string; team: string }
type Stock = { rows: { warehouse: string; sku: string; available: number }[];
  discrepancies: { id: string; received: number | null; expected: number | null }[] }
type Answer = { status: 'answered'; text: string; citation: string } | { status: 'manual'; reason: string }

async function read<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  if (!response.ok) throw new Error(`Yêu cầu không thành công (${response.status}).`)
  return response.json()
}

function App() {
  const [tab, setTab] = useState<'tickets' | 'stock' | 'policy'>('tickets')
  const [role, setRole] = useState<'operator' | 'viewer'>('operator')
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [stock, setStock] = useState<Stock>()
  const [answer, setAnswer] = useState<Answer>()
  const [question, setQuestion] = useState('What is the refund policy?')
  const [manual, setManual] = useState(false)
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState('')
  const [team, setTeam] = useState('it')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const abort = new AbortController()
    setNotice('')
    setSelected('')
    setTickets([])
    setStock(undefined)
    setAnswer(undefined)
    if (tab === 'tickets') {
      void read<Ticket[]>(`/api/tickets?role=${role}`, { signal: abort.signal }).then(setTickets, fail)
    }
    if (tab === 'stock') {
      void read<Stock>(`/api/stock?role=${role}`, { signal: abort.signal }).then(setStock, fail)
    }
    function fail(error: Error) {
      if (!abort.signal.aborted) setNotice(error.message)
    }
    return () => abort.abort()
  }, [tab, role])

  async function assign(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    try {
      await read('/api/assign', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: selected, team, reason }),
      })
      setTickets(await read<Ticket[]>('/api/tickets'))
      setNotice('Đã cập nhật tuyến và ghi audit.')
      setSelected('')
      setReason('')
    } catch (error) {
      setNotice((error as Error).message)
    } finally { setBusy(false) }
  }

  async function ask(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setAnswer(undefined)
    setNotice('')
    try {
      const query = new URLSearchParams({ question, role, mode: manual ? 'manual' : 'retrieval' })
      setAnswer(await read<Answer>(`/api/policy?${query}`))
    } catch (error) {
      setNotice((error as Error).message)
    } finally { setBusy(false) }
  }

  return (
    <main>
      <header><h1>FDE Workbench</h1><p>Môi trường học tập với dữ liệu và vai trò giả lập.</p></header>
      <nav aria-label="Ba dự án">
        <button aria-pressed={tab === 'tickets'} disabled={busy} onClick={() => setTab('tickets')}>Ticket</button>
        <button aria-pressed={tab === 'stock'} disabled={busy} onClick={() => setTab('stock')}>Tồn kho</button>
        <button aria-pressed={tab === 'policy'} disabled={busy} onClick={() => setTab('policy')}>Chính sách</button>
      </nav>
      <label>Vai
        <select aria-label="Vai" value={role} disabled={busy} onChange={(event) => setRole(event.target.value as typeof role)}>
          <option value="operator">Lumen · vận hành</option>
          <option value="viewer">Orbit · chỉ đọc</option>
        </select>
      </label>
      <p role="status">{notice}</p>
      {tab === 'tickets' && <section>
        <h2>Hàng đợi ticket</h2>
        <ul>{tickets.map(item => <li key={item.ticket_id}>
          <strong>{item.ticket_id}</strong> {item.subject} · {item.team}
          {role === 'operator' && <button disabled={busy} onClick={() => setSelected(item.ticket_id)}>Đổi tuyến {item.ticket_id}</button>}
        </li>)}</ul>
        {selected && <form onSubmit={assign}>
          <label>Nhóm xử lý<select value={team} onChange={(event) => setTeam(event.target.value)}>
            <option value="it">IT</option><option value="finance">Tài chính</option><option value="manual">Duyệt thủ công</option>
          </select></label>
          <label>Lý do<input required value={reason} onChange={(event) => setReason(event.target.value)} /></label>
          <button disabled={busy}>Lưu tuyến</button>
        </form>}
      </section>}
      {tab === 'stock' && stock && <section>
        <h2>Tồn kho và đối chiếu</h2>
        <table><thead><tr><th>Kho</th><th>SKU</th><th>Số lượng</th></tr></thead>
          <tbody>{stock.rows.map(row => <tr key={`${row.warehouse}/${row.sku}`}><td>{row.warehouse}</td><td>{row.sku}</td><td>{row.available}</td></tr>)}</tbody></table>
        <h3>Chênh lệch nguồn–đích</h3>
        <ul>{stock.discrepancies.map(row => <li key={row.id}>{row.id} · nhận {row.received ?? 'thiếu'} · kỳ vọng {row.expected ?? 'không có'}</li>)}</ul>
      </section>}
      {tab === 'policy' && <section>
        <h2>Tra cứu chính sách</h2>
        <form onSubmit={ask}>
          <label>Câu hỏi<input value={question} onChange={(event) => setQuestion(event.target.value)} required /></label>
          <label><input type="checkbox" checked={manual} onChange={(event) => setManual(event.target.checked)} /> Chuyển thủ công</label>
          <button disabled={busy}>Tra cứu</button>
        </form>
        {answer?.status === 'answered' && <p lang="en">{answer.text} <strong>{answer.citation}</strong></p>}
        {answer?.status === 'manual' && <p>Chuyển người xử lý. {answer.reason}</p>}
      </section>}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
