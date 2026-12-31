import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,cpSync,symlinkSync,readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {manage} from './mcp-store.mjs'

test('Studi stdio: scopes, review, publish, stale writes, restore and privacy',async t=>{
  const root=mkdtempSync(join(tmpdir(),'studi-test-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  for(const f of ['package.json','scripts','src/ota']) cpSync(f,join(root,f),{recursive:true})
  symlinkSync(resolve('node_modules'),join(root,'node_modules'))
  mkdirSync(join(root,'content'))
  const file=join(root,'content/demo.json')
  const l={id:'lesson',title:'Demo',bodyMarkdown:'## One\nA\n~~~js\n## ignore\n~~~\n### Sub\nB\n## Two\nC',quizzes:[],flashcards:[{id:'a',front:'A',back:'B'}]}
  writeFileSync(file,JSON.stringify({packId:'demo',title:'Demo',lessons:[l]}))
  execFileSync(process.execPath,['scripts/build-ota.mjs'],{cwd:root})
  const client=new Client({name:'test',version:'1.0.0'})
  await client.connect(new StdioClientTransport({command:process.execPath,args:[join(root,'scripts/mcp.mjs')]}))
  t.after(()=>client.close())
  const call=async(name,args={},fail=false)=>{
    const r=await client.callTool({name,arguments:args})
    assert.equal(!!r.isError,fail,name+' '+r.content[0].text)
    if(!fail)return JSON.parse(r.content[0].text)
  }
  const key={packId:'demo',lessonId:'lesson'}
  assert.ok((await client.listTools()).tools.length>=20)
  const {sections,revision:base}=await call('get_lesson_outline',key)
  assert.equal(sections.length,3)
  const input={...key,base,number:2,markdown:'### New\nD'}
  assert.equal((await call('update_section',{...input,preview:true})).valid,true)
  const draft=await call('update_section',input)
  const change={id:draft.id}
  await call('publish_content',change,true)
  assert.deepEqual((await call('get_lesson',key)).lesson,l)
  manage(root,{action:'approve',...change})
  assert.match((await call('get_lesson',key)).lesson.bodyMarkdown,/### New\nD\n\n## Two/)
  await call('update_section',input,true)
  manage(root,{action:'mode',mode:'auto'})
  const restore=await call('rollback_lesson',{...key,historyId:draft.id,base:(await call('get_lesson',key)).revision})
  await call('publish_content',{id:restore.id})
  assert.deepEqual(JSON.parse(readFileSync(file)).lessons[0],l)
  const patch=await call('update_lesson',{...key,base,patch:{title:'Edited'}})
  assert.deepEqual((await call('preview_changes',{id:patch.id})).pack.lessons[0].flashcards,l.flashcards)
  const course=await call('create_course',{packId:'new',courseId:'new',courseTitle:'New',chapter:1,title:'New',lessons:[{id:'another',title:'A',bodyMarkdown:'A'}]})
  await call('publish_content',{id:course.id})
  assert.equal((await call('list_courses')).courses.length,2)
  manage(root,{action:'mode',mode:'read'})
  await call('update_section',input,true)
  await call('get_notes',{},true)
  manage(root,{action:'share',learning:{notes:{lesson:'x'}}})
  assert.equal((await call('get_notes')).items.lesson,'x')
  manage(root,{action:'clear'})
  await call('get_notes',{},true)
})
