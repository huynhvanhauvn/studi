import { openSync, closeSync, existsSync, readFileSync, writeFileSync, mkdirSync, renameSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID, createHash } from 'node:crypto'
import MarkdownIt from 'markdown-it'
import { assertValidCatalog, isContentPack, isId } from '../src/ota/validate.mjs'
import { save } from './save-content.mjs'

const md = new MarkdownIt()
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const revision = pack => createHash('sha256').update(JSON.stringify(pack)).digest('hex')
const local = (root, name) => join(root, '.studi-local', name)
function write(root, name, value) {
  mkdirSync(local(root, '.'), { recursive: true, mode: 0o700 })
  const temp = local(root, randomUUID())
  writeFileSync(temp, JSON.stringify(value), { mode: 0o600 })
  renameSync(temp, local(root, name))
}
function load(root, name, fallback) {
  return existsSync(local(root, name)) ? read(local(root, name)) : fallback
}
export const mode = root => load(root, 'mode', 'review')
export const records = (root, type) => load(root, type, [])
export function catalog(root) {
  return readdirSync(join(root,'content')).filter(f => f.endsWith('.json')).sort()
    .map(file => read(join(root,'content',file)))
}
export function sections(body) {
  const lines = body.split('\n')
  const heads = md.parse(body, {}).filter(t => t.type === 'heading_open' && t.level === 0)
  return heads.map((t,i) => {
    const start = t.map[0]
    const end = heads.slice(i+1).find(h => h.tag <= t.tag)?.map[0] ?? lines.length
    return { number: i+1, level:t.tag, title: lines[start], start, end }
  })
}
export function validate(packs, next) {
  const plain = packs.map(p => p.packId === next.packId ? next : p)
  if (!plain.includes(next)) plain.push(next)
  if (!isContentPack({...next, lessons: next.lessons.map(({listening, ...l}) => l)})) throw Error('Chương, bài, quiz hoặc thẻ không hợp lệ.')
  assertValidCatalog(plain)
}
function locked(root, operation) {
  mkdirSync(local(root,'.'), {recursive:true,mode:0o700})
  const file = local(root,'write.lock')
  const fd = openSync(file,'wx')
  try { return operation() }
  finally { closeSync(fd); rmSync(file) }
}
export function propose(root, ...args) {
  return locked(root,()=>stage(root,...args))
}
function stage(root, before, pack, action, preview) {
  validate(catalog(root), pack)
  const base = before ? revision(before) : 'new'
  if (base === revision(pack)) throw Error('Không có thay đổi.')
  const info = {id:randomUUID(), date:new Date().toISOString(), action, packId:pack.packId, base}
  if (preview) return {valid:true, base, packId:pack.packId, action, lessons:pack.lessons.length}
  if (mode(root) === 'read') throw Error('MCP chỉ được đọc.')
  write(root, info.id, {before, pack})
  write(root,'pending',[info,...records(root,'pending')])
  return {status:'pending', ...info}
}
export function publish(root,id) {
  return locked(root,()=>commit(root,id,false))
}
function commit(root,id,approved) {
  const pending = records(root,'pending')
  const info = pending.find(r => r.id === id)
  if (!info) throw Error('Không tìm thấy bản chờ.')
  if (mode(root)==='read' || (!approved && mode(root)!=='auto')) throw Error('Cần duyệt trong Cài đặt → MCP & AI Agents.')
  const {before,pack} = read(local(root,id))
  const current = catalog(root)
  const prior = current.find(p => p.packId === pack.packId)
  if ((prior ? revision(prior) : 'new') !== info.base) throw Error('Phiên bản đã đổi. Hãy đọc lại chương.')
  validate(current,pack)
  const manifest = read(join(root,'public/ota/manifest.json'))
  const hash = manifest.packs[pack.packId]?.hash
  const next = save(root,[{before,pack,hash}],true)
  const entry = {...info, date:new Date().toISOString(), revision:revision(pack), version:next.contentVersion}
  write(root,'history',[entry,...records(root,'history')])
  write(root,'pending',pending.filter(r => r.id !== id))
  return {status:'published', ...entry}
}
export function snapshot(root,id) {
  if (![...records(root,'history'), ...records(root,'pending')].some(r => r.id===id)) throw Error('Không tìm thấy phiên bản.')
  return read(local(root,id))
}
export {revision}

export function manage(root, data) {
  if (['status','version','preview'].includes(data.action)) return manageRequest(root,data)
  return locked(root,()=>manageRequest(root,data))
}
function manageRequest(root, data) {
  const {action,id} = data
  if (action==='version') return {version:records(root,'history')[0]?.version}
  if (action==='mode' && ['read','review','auto'].includes(data.mode)) write(root,'mode',data.mode)
  if (action==='approve') commit(root,id,true)
  if (action==='reject') {
    const pending = records(root,'pending')
    if (pending.some(r=>r.id===id)) {
      write(root,'pending',pending.filter(r=>r.id!==id))
      rmSync(local(root,id),{force:true})
    }
  }
  if (action==='preview') return snapshot(root,id)
  if (action==='restore') {
    const {before,pack} = snapshot(root,id)
    if (!before) throw Error('Không có bản trước khi tạo chương.')
    const current = catalog(root).find(p=>p.packId===pack.packId)
    if (!current) throw Error('Chương không tồn tại.')
    stage(root,current,before,'Khôi phục chương ' + pack.packId)
  }
  if (action==='share') write(root,'learning',{date:new Date().toISOString(), ...data.learning})
  if (action==='clear') rmSync(local(root,'learning'),{force:true})
  return {
    mode:mode(root), pending:records(root,'pending'), history:records(root,'history').slice(0,30),
    shared:load(root,'learning',{})?.date,
    config: {command:process.execPath,args:[join(root,'scripts/mcp.mjs')]}
  }
}
