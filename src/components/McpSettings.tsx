import { useEffect, useState } from 'react'
import { Plug } from 'lucide-react'
import type { UserData } from '../db/indexeddb'
import type { ContentPack } from '../ota/types'

type Entry = { id:string; date:string; action:string; packId:string; base:string }
type State = { mode:string; pending:Entry[]; history:Entry[]; shared?:string; config:{command:string;args:string[]} }

export const localStudi = ['localhost','127.0.0.1'].includes(location.hostname)
export async function mcpRequest<T>(action:string, data:object = {}):Promise<T> {
  const res = await fetch('/__studi/mcp', {
    method:'POST', headers:{'X-Studi':'author','Content-Type':'application/json'},
    body:JSON.stringify({action,...data}),
  })
  const result = await res.json()
  if (!res.ok || !result) throw Error(result?.error ?? 'Máy chủ chưa hỗ trợ MCP.')
  return result
}

export function McpSettings({ user }: { user:UserData }) {
  const [state,setState] = useState<State>()
  const [error,setError] = useState('')
  const [preview,setPreview] = useState<{id:string; before?:ContentPack; pack:ContentPack}>()
  const [notes,setNotes] = useState(false)
  const [busy,setBusy] = useState(false)

  async function run(action:string,data:object={}) {
    setBusy(true)
    setError('')
    try {
      if(action==='preview') {
        const change=await mcpRequest<{before?:ContentPack;pack:ContentPack}>(action,data)
        setPreview({...change,id:(data as {id:string}).id})
      } else {
        setState(await mcpRequest<State>(action,data))
        setPreview(undefined)
      }
    } catch (e) {setError(e instanceof Error ? e.message : 'Không kết nối được MCP.')}
    finally {setBusy(false)}
  }
  useEffect(()=>{
    if(!localStudi) return
    void run('status')
    const timer=setInterval(()=>void mcpRequest<State>('status').then(setState,()=>{}),5000)
    return ()=>clearInterval(timer)
  },[])

  if(!localStudi) return null
  return <section className="panel settings-panel mcp-panel">
    <h2><Plug size={21}/> MCP &amp; AI Agents</h2>
    {error && <p role="alert">{error}</p>}
    {state && <>
      <p className="muted">Quyền áp dụng cho mọi ứng dụng AI kết nối với Studi trên máy này.</p>
      <select disabled={busy} aria-label="Quyền MCP" value={state.mode} onChange={e=>void run('mode',{mode:e.target.value})}>
        <option value="read">Chỉ đọc</option>
        <option value="review">Duyệt trước khi xuất bản</option>
        <option value="auto">Cho phép AI xuất bản trực tiếp</option>
      </select>
      <details><summary>Kết nối ứng dụng AI qua stdio</summary>
        <p>Ứng dụng AI sẽ tự khởi chạy máy chủ khi kết nối. Cấu hình JSON trên máy này</p>
        <pre>{JSON.stringify({mcpServers:{studi:state.config}},null,2)}</pre>
        <button className="button secondary" onClick={()=>void navigator.clipboard.writeText(JSON.stringify({mcpServers:{studi:state.config}},null,2)).then(()=>setError('Đã sao chép cấu hình.'),()=>setError('Hãy sao chép cấu hình bên trên.'))}>Sao chép cấu hình</button>
      </details>
      <details open={state.pending.length>0}><summary>Chờ duyệt ({state.pending.length})</summary>
        {state.pending.length===0 && <p>Chưa có bản nháp MCP.</p>}
        {state.pending.map(item=><div key={item.id}>
          <p>{item.packId} · {item.action} · {new Date(item.date).toLocaleString('vi')}</p>
          <button disabled={busy} className="button secondary" onClick={()=>void run('preview',{id:item.id})}>Xem thay đổi</button>
          {preview?.id===item.id && <>
            {([preview.before,preview.pack]).map((p,i)=><div key={i}>
              <strong>{i?'Sau':'Trước'} · {p?.title ?? 'Chưa có chương'}</strong>
              <pre>{p && JSON.stringify({...p,lessons:p.lessons.filter(l=>{
                const other=(i?preview.before:preview.pack)?.lessons.find(x=>x.id===l.id)
                return JSON.stringify(l)!==JSON.stringify(other)
              })},null,2).replaceAll('\\n','\n')}</pre>
            </div>)}
            <button disabled={busy||state.mode==='read'} className="button primary" onClick={()=>void run('approve',{id:item.id})}>Duyệt và xuất bản</button>
          </>}
          <button disabled={busy} className="button text-button" onClick={()=>void run('reject',{id:item.id})}>Từ chối</button>
        </div>)}
      </details>
      <details><summary>Lịch sử xuất bản ({state.history.length} gần nhất)</summary>
        {state.history.map(item=><div key={item.id}>
          <p>{item.packId} · {item.action} · {new Date(item.date).toLocaleString('vi')}</p>
          {item.base!=='new' && <button className="button secondary" disabled={busy||state.mode==='read'} onClick={()=>void run('restore',{id:item.id})}>Tạo bản chờ khôi phục cả chương</button>}
        </div>)}
      </details>
      <details><summary>Dữ liệu học tập · {state.shared?'Đã chia sẻ':'Riêng tư'}</summary>
        <p>Chia sẻ một bản sao tiến độ, kết quả quiz và lịch ôn cho các ứng dụng AI đã kết nối. Ứng dụng có thể gửi dữ liệu đến nhà cung cấp AI. Xóa bản sao ở đây không thu hồi dữ liệu đã đọc.</p>
        {state.shared && <p>Lần chia sẻ gần nhất · {new Date(state.shared).toLocaleString('vi')}</p>}
        <label><input type="checkbox" checked={notes} onChange={e=>setNotes(e.target.checked)}/> Kèm ghi chú cá nhân</label>
        <div><button disabled={busy} className="button secondary" onClick={()=>void run('share',{learning:{...user,notes:notes?user.notes:undefined}})}>Chia sẻ bản hiện tại</button>
        {state.shared && <button disabled={busy} className="button text-button" onClick={()=>void run('clear')}>Xóa bản chia sẻ</button>}</div>
      </details>
    </>}
  </section>
}
