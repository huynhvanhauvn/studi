import { applyDraft } from './draft.mjs'
import { readFileSync, readdirSync, writeFileSync, renameSync, unlinkSync, closeSync, openSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { parseArgs } from 'node:util'
import { isId, isContentPack, assertValidCatalog } from '../src/ota/validate.mjs'

const content = new URL('../content/', import.meta.url)
const [command, packId, ...args] = process.argv.slice(2)

function check(condition, message) {
  if (!condition) throw new Error(message)
}

function catalog() {
  return readdirSync(content).filter(file => file.endsWith('.json')).map(file => {
    const pack = JSON.parse(readFileSync(new URL(file, content), 'utf8'))
    check(file === pack.packId + '.json', 'Tên tệp sai: ' + file)
    return pack
  })
}

function prompt(pack, ids) {
  const selected = ids.map(id => {
    const lesson = pack.lessons.find(item => item.id === id)
    check(lesson, 'Không tìm thấy bài ' + id)
    return lesson
  })
  const targets = ids.length ? selected : pack.lessons
  check(targets.length, 'Chưa có bài trong chương.')
  console.log(`Bạn là giảng viên thực hành. Viết bằng tiếng Việt, chỉ trả Markdown thuần, không bọc cả câu trả lời trong khối mã.
Khóa: ${pack.course?.title ?? pack.subject}. Chương: ${pack.title}. ${pack.description ?? ''}
Thứ tự bài trong chương: ${pack.lessons.map(l => l.title).join(' → ')}.
Chỉ soạn các bài sau, giữ nguyên dòng mở đầu từng bài:
${targets.map(l => '@lesson ' + l.id + ' ' + l.title + '\nMục tiêu: ' + (l.summary ?? l.title)).join('\n')}
Sau mỗi dòng @lesson viết thẳng nội dung với tiêu đề ##. Giải thích cơ chế và điều kiện áp dụng, làm mẫu từng bước với dữ liệu đầu vào và kết quả có thể kiểm, phân tích lỗi thường gặp, giao bài tự làm có tiêu chí đạt. Dùng ví dụ xuyên suốt, giải thích thuật ngữ khi xuất hiện. Phân biệt giả định và số đo. Không bịa nguồn hoặc kết quả chạy. Tránh lặp lý thuyết bài khác. Chỉ viết thân bài, giữ quiz, thẻ và lời giải ở hệ thống.`)
}

function run() {
  check(isId(packId), 'Cần ID chương. Xem docs/authoring.md')
  const packs = catalog()
  let pack = packs.find(item => item.packId === packId)
  if (command === 'prompt') {
    check(pack, 'Chưa có chương ' + packId)
    return prompt(pack, args)
  }
  const [file, ...flags] = args
  check(command === 'import' && file, 'Dùng import ID-chương tệp.md [--update] [--write]')
  const options = { strict: true, options: {
    update: { type: 'boolean' }, append: { type: 'boolean' },
    write: { type: 'boolean' }, create: { type: 'string' },
  }, args: flags }
  const { values } = parseArgs(options)
  check(!(values.update && values.append), 'Chọn một trong --update và --append.')
  if (values.create) {
    check(!pack && !values.update && !values.append, 'Chỉ dùng --create cho chương mới.')
    const { course, title, description, subject } = JSON.parse(readFileSync(values.create, 'utf8'))
    check(course && isId(course.id), 'Thiếu course.id')
    pack = { packId, course, title, description, subject, lessons: [] }
    packs.push(pack)
  }
  check(pack, 'Chưa có chương. Dùng --create metadata.json')
  const changed = applyDraft(pack, readFileSync(file, 'utf8'), values)
  const lessons = pack.lessons.map(lesson => {
    if (!lesson.listening?.audioFile) return lesson
    const { audioFile, lines } = lesson.listening
    check(audioFile === lesson.id + '.mp3' && isId(lesson.id), 'Sai tệp nghe')
    const audioBase64 = readFileSync(new URL('audio/' + audioFile, content), 'base64')
    return { ...lesson, listening: { lines, audioBase64 } }
  })
  check(isContentPack({ ...pack, lessons }), 'Sai cấu trúc chương, câu hỏi, chỉ số đáp án hoặc thẻ.')
  assertValidCatalog(packs)
  console.log(packId, values.append ? 'Nối thêm' : values.update ? 'Sửa' : 'Thêm', changed.join(', '), '· Tổng số bài', lessons.length)
  if (!values.write) return console.log('Hợp lệ. Thêm --write để ghi.')
  const temp = new URL(randomUUID() + '.tmp', content)
  writeFileSync(temp, JSON.stringify(pack, null, 2) + '\n', { flag: 'wx' })
  renameSync(temp, new URL(packId + '.json', content))
  console.log('Đã ghi. Chạy npm run build:ota để cập nhật học liệu.')
}

const lock = new URL('.author.lock', content)
let fd
try {
  if (command === 'import') fd = openSync(lock, 'wx')
  run()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  if (fd !== undefined) {
    closeSync(fd)
    unlinkSync(lock)
  }
}
