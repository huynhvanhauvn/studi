import { fileURLToPath } from 'node:url'
import { createServer } from 'node:http'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'
import { isId } from '../src/ota/validate.mjs'
import { validate, catalog, revision, sections, propose, publish, snapshot, records, mode } from './mcp-store.mjs'

const root = fileURLToPath(new URL('../',import.meta.url))
const str = z.string().min(1)
const id = str.refine(isId)
const packKey = { packId:id }
const lessonKey = {...packKey,lessonId:id}
const edit = { ...packKey, base:str.describe('revision from get_chapter'), preview:z.boolean().default(false) }
const quiz = z.strictObject({id,question:str,options:z.array(str),answerIndex:z.number().int(),explanation:str})
const card = z.strictObject({id,front:str,back:str})
const fields = {title:str,bodyMarkdown:str,summary:str.optional(),minutes:z.number().int().positive().optional(),
  quizzes:z.array(quiz).default([]),flashcards:z.array(card).default([]),solutionMarkdown:str.optional()}
const lesson = z.strictObject({id,...fields})
const pack = key => {
  const value = catalog(root).find(p=>p.packId===key)
  if (!value) throw Error('Không tìm thấy chương.')
  return value
}
const find = (p,key) => {
  const value = p.lessons.find(l=>l.id===key)
  if (!value) throw Error('Không tìm thấy bài.')
  return value
}
const outline = p => ({packId:p.packId,title:p.title,course:p.course,revision:revision(p),
  lessons:p.lessons.map(({id,title,summary})=>({id,title,summary}))})
function section(l,n) {
  const s = sections(l.bodyMarkdown)[n-1]
  if (!s) throw Error('Không tìm thấy mục.')
  return s
}
function create() {
  const server = new McpServer({name:'studi',version:'1.0.0'})
  function tool(name,description,inputSchema,fn,readOnlyHint=true) {
    server.registerTool(name,{description,inputSchema:z.strictObject(inputSchema),
      annotations:{readOnlyHint,openWorldHint:false}},async args=>{
      try {
        const result = fn(args)
        return {content:[{type:'text',text:JSON.stringify(result)}]}
      } catch(error) {
        return {isError:true,content:[{type:'text',text:error.message.slice(0,500)}]}
      }
    })
  }
  tool('list_courses','Danh mục và chế độ MCP.',{},()=>{
    const courses = new Map()
    for(const p of catalog(root)) {
      const key = p.course?.id ?? p.packId
      const c = courses.get(key) ?? {id:key,title:p.course?.title ?? p.title,chapters:0,lessons:0}
      c.chapters++
      c.lessons+=p.lessons.length
      courses.set(key,c)
    }
    return {mode:mode(root),courses:[...courses.values()]}
  })
  tool('get_course_outline','Đề cương khóa, tùy chọn kèm tên bài.',{courseId:id,includeLessons:z.boolean().default(false)},a=>
    catalog(root).filter(p=>(p.course?.id??p.packId)===a.courseId).sort((x,y)=>x.course?.chapter-y.course?.chapter)
      .map(p=>({packId:p.packId,title:p.title,chapter:p.course?.chapter,lessons:a.includeLessons?p.lessons.map(({id,title})=>({id,title})):p.lessons.length})))
  tool('get_chapter','Đọc revision và mục tiêu từng bài.',packKey,a=>outline(pack(a.packId)))
  tool('get_lesson','Đọc bài đầy đủ, không tải tệp âm thanh.',lessonKey,a=>{
    const p=pack(a.packId)
    return {revision:revision(p),lesson:find(p,a.lessonId)}
  })
  tool('get_lesson_outline','Danh sách tiêu đề và số mục, kể cả mục con.',lessonKey,a=>{
    const p=pack(a.packId)
    return {revision:revision(p),sections:sections(find(p,a.lessonId).bodyMarkdown).map(({number,title})=>({number,title}))}
  })
  const numbered = {...lessonKey,number:z.number().int().positive()}
  tool('get_section','Đọc mục gồm tiêu đề và mục con.',numbered,a=>{
    const p=pack(a.packId),l=find(p,a.lessonId),s=section(l,a.number)
    return {revision:revision(p),markdown:l.bodyMarkdown.split('\n').slice(s.start,s.end).join('\n')}
  })
  tool('search_content','Tìm trong tên và Markdown.',{query:str,courseId:id.optional(),limit:z.number().int().min(1).max(100).default(20)},a=>
    catalog(root).filter(p=>!a.courseId||p.course?.id===a.courseId).flatMap(p=>p.lessons.flatMap(l=>{
      const body=l.title+' '+l.bodyMarkdown
      const i=body.toLowerCase().indexOf(a.query.toLowerCase())
      return i<0?[]:[{packId:p.packId,lessonId:l.id,title:l.title,excerpt:body.slice(Math.max(0,i-40),i+100)}]
    })).slice(0,a.limit))
  tool('audit_course','Thống kê độ dài và phần thiếu theo cấu trúc, không đánh giá tính đúng của kiến thức.',{courseId:id},a=>
    catalog(root).filter(p=>p.course?.id===a.courseId).flatMap(p=>p.lessons.map(l=>({id:l.id,chars:l.bodyMarkdown.length,headings:sections(l.bodyMarkdown).length,quizzes:l.quizzes.length,cards:l.flashcards.length}))))
  function change(name,description,input,fn) {
    tool(name,description+' Tạo bản chờ, dùng preview=true để chỉ kiểm tra. Gọi publish_content nếu được phép.',{...edit,...input},a=>{
      const before=pack(a.packId)
      if(revision(before)!==a.base) throw Error('Phiên bản cũ. Đọc lại chương.')
      const next=structuredClone(before)
      fn(next,a,a.lessonId?find(next,a.lessonId):undefined)
      return propose(root,before,next,name+' '+(a.lessonId??a.packId),a.preview)
    },false)
  }
  const chapter={packId:id,courseId:id,courseTitle:str,chapter:z.number().int().positive(),title:str,lessons:z.array(lesson).min(1),preview:z.boolean().default(false)}
  for(const name of ['create_course','create_chapter']) tool(name,'Tạo bản chờ cho chương mới. Khóa mới bắt đầu bằng chương 1.',chapter,a=>{
    const all=catalog(root)
    const course=all.find(p=>p.course?.id===a.courseId)
    if (all.some(p=>p.packId.toLowerCase()===a.packId.toLowerCase()) ||
      (name==='create_course'?course||a.chapter!==1:!course)) throw Error('Kiểm tra ID khóa và chương.')
    return propose(root,null,{packId:a.packId,title:a.title,course:{id:a.courseId,title:a.courseTitle,chapter:a.chapter},lessons:a.lessons},name,a.preview)
  },false)
  change('create_lesson','Thêm bài.',{lesson},(p,a)=>p.lessons.push(a.lesson))
  change('update_chapter','Sửa thông tin chương.',{title:str,description:str.optional()},(p,a)=>{
    p.title=a.title
    if(a.description) p.description=a.description
  })
  change('update_lesson','Chỉ thay các trường cung cấp. Mảng được thay toàn bộ.',{lessonId:id,patch:z.strictObject({...fields,quizzes:z.array(quiz),flashcards:z.array(card)}).partial()},(p,a,l)=>{
    for(const key of Object.keys(a.patch)) l[key]=a.patch[key]
  })
  change('append_lesson','Nối Markdown cuối bài.',{lessonId:id,markdown:str},(p,a,l)=>{l.bodyMarkdown+='\n\n'+a.markdown})
  change('update_section','Thay toàn bộ mục và mục con, gồm cả tiêu đề cùng cấp.',{...numbered,markdown:str},(p,a,l)=>{
    const s=section(l,a.number)
    const lines=l.bodyMarkdown.split('\n')
    const replaced=sections(a.markdown)
    if(replaced[0]?.start!==0 || replaced[0].end!==a.markdown.split('\n').length || replaced[0].level!==s.level) throw Error('Cần đúng một mục cùng cấp.')
    lines.splice(s.start,s.end-s.start,a.markdown.trimEnd()+'\n')
    l.bodyMarkdown=lines.join('\n')
  })
  for(const [name,key,schema] of [['update_quiz','quizzes',quiz],['update_flashcard','flashcards',card]]) {
    change(name,'Thêm hoặc thay theo ID.',{lessonId:id,item:schema},(p,a,l)=>{
      const i=l[key].findIndex(x=>x.id===a.item.id)
      l[key][i<0?l[key].length:i]=a.item
    })
  }
  change('update_solution','Thay lời giải.',{lessonId:id,markdown:str},(p,a,l)=>{l.solutionMarkdown=a.markdown})
  change('rollback_lesson','Khôi phục riêng bài từ bản trước lần xuất bản đã chọn.',{lessonId:id,historyId:str},(p,a,l)=>{
    const {before}=snapshot(root,a.historyId)
    if(before?.packId!==p.packId) throw Error('Không có bản trước phù hợp.')
    p.lessons[p.lessons.indexOf(l)]=find(before,a.lessonId)
  })
  tool('validate_content','Kiểm tra cấu trúc chương với danh mục hiện tại. Có thể truyền bài thay thế để kiểm tra trước khi sửa.',{...packKey, candidate:lesson.optional()},a=>{
    const p=pack(a.packId)
    const next=structuredClone(p)
    if(a.candidate){
      const i=next.lessons.findIndex(l=>l.id===a.candidate.id)
      next.lessons[i<0?next.lessons.length:i]=a.candidate
    }
    validate(catalog(root),next)
    return {valid:true,revision:revision(p)}
  })
  tool('get_history','Lịch sử và bản chờ.',{packId:id.optional()},a=>Object.fromEntries(['pending','history'].map(k=>[k,records(root,k).filter(x=>!a.packId||x.packId===a.packId).slice(0,30)])))
  tool('preview_changes','Đọc bản trước và sau, tùy chọn riêng một bài.',{id:str,lessonId:id.optional()},a=>{
    const r=snapshot(root,a.id)
    return a.lessonId?{before:r.before?.lessons.find(l=>l.id===a.lessonId),after:find(r.pack,a.lessonId)}:r
  })
  tool('publish_content','Xuất bản một bản chờ khi chế độ auto được bật.',{id:str},a=>publish(root,a.id),false)
  for(const [name,key] of Object.entries({get_learning_progress:'completedLessons',get_quiz_results:'quizResults',get_notes:'notes',get_due_flashcards:'sm2Cards',get_weak_topics:'quizResults'})){
    tool(name,'Đọc ảnh chụp học tập được chia sẻ thủ công trong Cài đặt.',{lessonId:id.optional()},a=>{
      const data=records(root,'learning')
      if(!data[key]) throw Error('Chưa chia sẻ dữ liệu này.')
      return {date:data.date,items:Object.fromEntries(Object.entries(data[key]).filter(([k,v])=>
        (!a.lessonId||k.split('/')[0]===a.lessonId) && (name!=='get_due_flashcards'||Date.parse(v.dueDate)<=Date.now()) &&
        (name!=='get_weak_topics'||v.score<v.total)))}
    })
  }
  return server
}

if(process.argv.includes('--http')){
  const secret=process.env.STUDI_MCP_TOKEN
  if(!secret||secret.length<32) throw Error('Cần STUDI_MCP_TOKEN dài ít nhất 32 ký tự.')
  createServer(async(req,res)=>{
    if(req.headers.host!=='127.0.0.1:4198'||req.headers.origin||req.url!=='/mcp'||req.headers.authorization!=='Bearer '+secret) return res.writeHead(403).end()
    if(req.method!=='POST') return res.writeHead(405,{Allow:'POST'}).end()
    const server=create()
    const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true})
    res.on('close',()=>void server.close())
    try {await server.connect(transport); await transport.handleRequest(req,res)}
    catch {if(!res.headersSent) res.writeHead(500); res.end()}
  }).listen(4198,'127.0.0.1')
} else await create().connect(new StdioServerTransport())
