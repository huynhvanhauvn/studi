import { useEffect, useMemo, useState } from 'react'
import { Copy, Download, Sparkles } from 'lucide-react'
import { applyDraft, parse } from '../../scripts/draft.mjs'
import { assertValidCatalog, isContentPack } from '../ota/validate.mjs'
import type { ContentPack, ContentSnapshot, Lesson, Manifest } from '../ota/types'
import { replaceContent } from '../db/contentStore'
import { MarkdownContent } from './MarkdownContent'

type Props = {
  courses: Map<string, ContentPack[]>
  content: ContentSnapshot
  onSave: (next: ContentSnapshot) => void
}
type Mode = 'append' | 'update' | 'add'
type Target = { pack: ContentPack, lessons: Lesson[] }

function prepare(source: string, mode: Mode, targets: Target[], content: ContentSnapshot) {
  const sections = parse(source)
  const drafts = new Map<ContentPack, string[]>()
  let lines: string[] = []
  for (const section of sections) {
    if (section.kind === 'lesson') {
      const id = section.value.split(/\s+/)[0]
      const target = mode === 'add' ? targets[0] : targets.find(t => t.lessons.some(l => l.id === id))
      if (!target || (mode === 'add' && targets.length !== 1)) throw Error('Bài ngoài phạm vi đã chọn: ' + id)
      lines = drafts.get(target.pack) ?? []
      drafts.set(target.pack, lines)
    }
    lines.push('@' + section.kind + ' ' + section.value, ...section.lines)
  }
  const changes = Array.from(drafts, ([before, lines]) => {
    const pack = structuredClone(before)
    const ids = applyDraft(pack, lines.join('\n'), { append: mode === 'append', update: mode === 'update' })
    if (!isContentPack(pack)) throw Error('Kiểm tra định dạng câu hỏi, thẻ và chỉ số đáp án.')
    return { before, pack, ids, hash: content.otaMeta[pack.packId].hash }
  })
  const packs = content.packs.map(p => changes.find(c => c.before === p)?.pack ?? p)
  assertValidCatalog(packs)
  return { changes, packs }
}

async function post(path: string, data: unknown = {}) {
  const response = await fetch('/__studi/' + path, {
    method: 'POST', headers: {'X-Studi':'author', 'Content-Type':'application/json'}, body: JSON.stringify(data),
  })
  const result = await response.json()
  if (!response.ok) throw Error(result.error ?? 'Không kết nối được Studi.')
  return result
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'Không thể xử lý bản nháp.'
}

export function Author({courses, content, onSave}: Props) {
  const [course, setCourse] = useState('')
  const [chapter, setChapter] = useState('')
  const [lesson, setLesson] = useState('')
  const [mode, setMode] = useState<Mode>('append')
  const [extra, setExtra] = useState('')
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const [local, setLocal] = useState(false)
  const [busy, setBusy] = useState(false)
  const [token, setToken] = useState('')
  const [auto, setAuto] = useState(false)
  const [endpoint, setEndpoint] = useState('')
  const [model, setModel] = useState('')
  const [key, setKey] = useState('')
  const selected = courses.get(course) ?? []
  const targets = useMemo(() => selected.filter(p => !chapter || p.packId === chapter)
    .map(pack => ({pack, lessons:pack.lessons.filter(l => !lesson || l.id === lesson)})), [selected,chapter,lesson])
  const count = targets.reduce((sum,t) => sum + t.lessons.length, 0)
  const ready = mode === 'add' ? !!chapter : count > 0
  const prompt = ready ? [
    'Viết tiếng Việt, trả Markdown thuần. Không bọc toàn bài trong khối mã.',
    'Khóa: ' + (selected[0].course?.title ?? selected[0].subject),
    mode === 'add' ? 'Mỗi bài mới bắt đầu bằng @lesson ID Tên bài. Thay ID bằng mã duy nhất dạng ' + chapter + '-new01. Sau thân bài thêm từng dòng @quiz ["q1","Câu hỏi",["A","B"],0,"Giải thích"] và @card ["fc1","Mặt trước","Mặt sau"].'
      : 'Giữ nguyên từng dòng @lesson dưới đây. ' + (mode === 'append' ? 'Chỉ viết phần bổ sung.' : 'Viết lại đầy đủ thân bài.') + ' Giữ quiz, thẻ và lời giải ở hệ thống.',
    ...targets.map(({pack,lessons}) => pack.title + ' · ' + (pack.description ?? '') + '\n' +
      (mode === 'add' ? 'Đã có: ' + lessons.map(l => l.title).join(', ') :
        lessons.map(l => '@lesson ' + l.id + ' ' + l.title + '\nMục tiêu: ' + (l.summary ?? l.title)).join('\n'))),
    'Dùng tiêu đề ##, giải thích cơ chế, ví dụ từng bước, kết quả kiểm được, lỗi thường gặp và bài tự luyện. Không bịa nguồn hay số đo.',
    extra,
  ].join('\n') : ''
  const preview = useMemo(() => {
    if (!ready || !draft.trim()) return
    try { return prepare(draft,mode,targets,content) }
    catch (error) { return message(error) }
  },[draft,mode,targets,content,ready])
  const valid = typeof preview === 'object' ? preview : undefined
  const total = valid?.changes.reduce((n,c) => n + c.ids.length,0)
  const locked = busy || !!token

  useEffect(() => {
    if (['localhost','127.0.0.1'].includes(location.hostname)) {
      void fetch('/__studi/status').then(r => r.json()).then(data => setLocal(data.author === true)).catch(() => {})
    }
  }, [])

  async function save(result: ReturnType<typeof prepare>) {
    setBusy(true)
    try {
      const next = {...content, packs: result.packs, revision: crypto.randomUUID(), otaMeta:{...content.otaMeta}}
      if (local) {
        const manifest: Manifest = await post('save', result.changes)
        next.contentVersion = manifest.contentVersion
        for (const {pack} of result.changes) {
          next.otaMeta[pack.packId] = {hash:manifest.packs[pack.packId].hash, appliedAt:new Date().toISOString()}
        }
      }
      if (!await replaceContent(content.revision,next)) throw Error('Học liệu đã thay đổi ở cửa sổ khác. Hãy tải lại để đồng bộ.')
      onSave(next)
      setDraft('')
      setStatus(local ? 'Đã nhập vào dự án và cập nhật học liệu.' : 'Đã nhập vào trình duyệt này.')
    } catch (error) { setStatus(message(error)) }
    finally { setBusy(false) }
  }

  function receive(text: string) {
    setDraft(text)
    setStatus('Đã nhận bản nháp từ AI.')
    if (auto) {
      try {
        const result = prepare(text,mode,targets,content)
        if (mode !== 'add' && result.changes.flatMap(c => c.ids).length !== count) {
          throw Error('AI trả thiếu bài. Hãy kiểm tra bản nháp.')
        }
        return save(result)
      } catch (error) { setStatus(message(error)) }
    }
  }

  useEffect(() => {
    if (!token) return
    let active = true
    async function poll() {
      try {
        const result = await post('read',{token})
        if (active && result.text) {
          active = false
          setToken('')
          void receive(result.text)
        }
      } catch (error) {
        if (active) { setToken(''); setStatus(message(error)) }
      }
    }
    const timer = window.setInterval(poll, 1800)
    return () => {
      active = false
      window.clearInterval(timer)
      void post('close',{token}).catch(() => {})
    }
  },[token])

  async function generate() {
    setBusy(true)
    setStatus('Đang chờ AI soạn bài…')
    try {
      const url = new URL(endpoint)
      if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname))) {
        throw Error('Dùng HTTPS hoặc máy chủ localhost.')
      }
      const response = await fetch(url, {
        method:'POST', redirect:'error', credentials:'omit', signal:AbortSignal.timeout(300000),
        headers:{'Content-Type':'application/json', ...(key ? {Authorization:'Bearer ' + key} : {})},
        body:JSON.stringify({model, messages:[{role:'user',content:prompt}],stream:false}),
      })
      if (!response.ok) throw Error('API trả lỗi ' + response.status)
      const choice = (await response.json()).choices?.[0]
      if (typeof choice?.message?.content !== 'string') throw Error('API cần trả choices[0].message.content.')
      if (choice.finish_reason && choice.finish_reason !== 'stop') {
        setDraft(choice.message.content)
        throw Error('AI dừng trước khi hoàn tất. Hãy xem lại bản nháp.')
      }
      await receive(choice.message.content)
    } catch (error) { setStatus(message(error)) }
    finally { setBusy(false); setKey('') }
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setStatus('Đã sao chép.') }
    catch { setStatus('Trình duyệt chặn sao chép. Hãy chọn văn bản trong ô prompt.') }
  }
  const agentPrompt = prompt + '\nSau khi soạn xong, gửi toàn bộ Markdown làm body UTF-8 bằng HTTP POST tới ' +
    location.origin + '/__studi/draft với header Authorization: Bearer ' + token + ' và Content-Type: text/plain. Chỉ gửi một lần.'
  return <div className="author">
    <header className="page-heading"><h1>Biên soạn<span>.</span></h1>
      <p>{local ? 'Nhập trực tiếp vào dự án Studi trên máy này.' : 'Lưu trong trình duyệt này. Bản cập nhật cùng chương có thể thay thế nội dung đã nhập.'}</p>
    </header>
    <fieldset className="panel author-box" disabled={locked}>
      <div className="author-fields">
        <label>Khóa học<select value={course} onChange={e => {
          setCourse(e.target.value); setChapter(''); setLesson(''); setStatus('')
        }}><option value="">Chọn khóa học</option>
          {[...courses].map(([id,[p]]) => <option key={id} value={id}>{p.course?.title ?? p.subject ?? p.title}</option>)}
        </select></label>
        <label>Chương<select disabled={!course} value={chapter} onChange={e => {setChapter(e.target.value); setLesson('')}}>
          <option value="">Toàn khóa</option>
          {selected.map(p => <option key={p.packId} value={p.packId}>{p.title}</option>)}
        </select></label>
        <label>Bài học<select value={lesson} disabled={!chapter || mode === 'add'} onChange={e => setLesson(e.target.value)}>
          <option value="">Tất cả bài</option>
          {selected.find(p => p.packId === chapter)?.lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
        </select></label>
      </div>
      <label>Cách nhập<select value={mode} onChange={e => {setMode(e.target.value as Mode); if (e.target.value === 'add') setLesson('')}}>
        <option value="append">Bổ sung vào cuối bài</option><option value="update">Thay nội dung bài đã chọn</option>
        <option value="add">Thêm bài mới vào chương</option>
      </select></label>
      <label>Yêu cầu cho AI<input value={extra} placeholder="Ví dụ: Thêm một tình huống thực tế kèm SQL và cách kiểm tra" onChange={e => setExtra(e.target.value)}/></label>
      {ready && <><label>Prompt {mode !== 'add' && '· ' + count + ' bài'}<textarea readOnly value={prompt}/></label>
        <button className="button primary" onClick={() => copy(prompt)}><Copy size={16}/> Sao chép prompt</button></>}
    </fieldset>
    {ready && <>
      <details className="panel author-box">
        <summary><Sparkles size={17}/> Nhận trực tiếp từ AI</summary>
        <label className="author-auto"><input type="checkbox" disabled={locked} checked={auto} onChange={e => setAuto(e.target.checked)}/> Tự nhập khi AI trả đủ bài và đúng định dạng</label>
        {local && <><p>Agent có thể gọi HTTP trên máy này. Mã nhận dùng một lần trong 15 phút. Giữ trang mở khi chờ.</p>
          {token ? <div className="actions">
            <button className="button primary" onClick={() => copy(agentPrompt)}>Sao chép prompt kèm địa chỉ nhận</button>
            <button className="button secondary" onClick={() => setToken('')}>Dừng nhận</button>
          </div> : <button className="button secondary" disabled={busy || !!draft} onClick={async () => {
            try {setToken((await post('open')).token); setStatus('Đang chờ agent gửi bài…')}
            catch(error) {setStatus(message(error))}
          }}>Mở hộp nhận cho agent</button>}</>}
        <p>Hoặc gửi prompt đến API Chat Completions cho phép truy cập từ trình duyệt. Khóa chỉ dùng cho lần gửi này.</p>
        <fieldset disabled={locked}>
          <label>URL API<input type="url" placeholder="http://localhost:1234/v1/chat/completions" value={endpoint} onChange={e => setEndpoint(e.target.value)}/></label>
          <div className="author-fields"><label>Model<input value={model} onChange={e => setModel(e.target.value)}/></label>
          <label>API key (nếu cần)<input type="password" autoComplete="off" value={key} onChange={e => setKey(e.target.value)}/></label></div>
          <button className="button primary" disabled={!model || !endpoint || !!draft} onClick={generate}>Gửi prompt và nhận bài</button>
        </fieldset>
        {draft && <p>Xóa bản nháp hiện tại để nhận bài mới.</p>}
      </details>
      <section className="panel author-box">
        <label>Nội dung AI trả về<textarea disabled={locked} value={draft} placeholder="Dán Markdown bắt đầu bằng @lesson…" onChange={e => {setDraft(e.target.value); setStatus('')}}/></label>
        {typeof preview === 'string' && <p role="alert">{preview}</p>}
        {valid && <><h2>Xem trước · {total} bài</h2>
          {valid.changes.map(({pack,ids}) => <div key={pack.packId}>
            <p className="muted">{pack.title}</p>
            {pack.lessons.filter(l => ids.includes(l.id)).map(l => <details key={l.id} open={total === 1} className="markdown">
              <summary>{l.title}</summary><MarkdownContent source={l.bodyMarkdown}/>
              {l.solutionMarkdown && <MarkdownContent source={l.solutionMarkdown}/>}
              {l.quizzes.map(q => <p key={q.id}>{q.question} · {q.options.join(' / ')} · <strong>{q.options[q.answerIndex]}</strong> — {q.explanation}</p>)}
              {l.flashcards.map(c => <p key={c.id}>{c.front} → {c.back}</p>)}
            </details>)}
          </div>)}
          <button className="button primary" disabled={locked} onClick={() => save(valid)}><Download size={16}/> Nhập {total} bài{local ? ' vào dự án' : ' vào trình duyệt'}</button>
        </>}
      </section>
    </>}
    <p role="status">{status}</p>
  </div>
}
