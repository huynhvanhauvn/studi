import { isId } from '../src/ota/validate.mjs'

function check(condition, message) {
  if (!condition) throw new Error(message)
}

export function parse(source) {
  const sections = []
  const introduction = []
  let fence
  let section
  const text = source.trim().replace(/^(`{3,}|~{3,})(?:markdown|md)?[ \t]*\r?\n([\s\S]*)\r?\n\1$/i, '$2')
  for (const line of text.split(/\r?\n/)) {
    const marker = !fence && line.match(/^\s*@(lesson|solution|quiz|card)(?:\s+(.*))?$/)
    if (marker) {
      check(section || marker[1] === 'lesson', 'Đặt @lesson trước lời giải, câu hỏi và thẻ.')
      const prefix = !section && introduction.length ? [...introduction, ''] : []
      section = { kind: marker[1], value: marker[2]?.trim() ?? '', lines: prefix }
      sections.push(section)
      continue
    }
    if (section) section.lines.push(line)
    else introduction.push(line)
    if (fence) {
      if (fence.test(line)) fence = undefined
    } else {
      const start = line.match(/^ {0,3}([`]{3,}|~{3,})/)
      if (start) fence = new RegExp('^ {0,3}' + start[1][0] + '{' + start[1].length + ',}\\s*$')
    }
  }
  check(!fence, 'Có khối mã chưa đóng. Kiểm tra dấu đóng khối trong bản nháp.')
  check(section, 'Chưa tìm thấy dòng @lesson. Sao chép dòng @lesson ID Tên bài từ prompt và đặt trước nội dung.')
  if (introduction.length) {
    check(sections[0].lines.slice(introduction.length + 1).join('\n').trim(), 'Thiếu nội dung sau dòng @lesson đầu tiên.')
  }
  return sections
}

export function applyDraft(pack, source, { update, append }) {
  const seen = new Set()
  let lesson
  let solution
  for (const { kind, value, lines } of parse(source)) {
    const body = lines.join('\n').trim()
    if (kind === 'lesson') {
      const [id, ...words] = value.split(/\s+/)
      check(isId(id) && words.length && body, 'Cần @lesson ID Tên bài và nội dung: ' + value)
      check(!seen.has(id), 'Bài lặp trong tệp: ' + id)
      seen.add(id)
      lesson = pack.lessons.find(item => item.id === id)
      if (update || append) {
        check(lesson, 'Không có bài để sửa: ' + id)
      } else {
        check(!lesson, 'Bài đã có, dùng --update để sửa: ' + id)
        lesson = { id, quizzes: [], flashcards: [] }
        pack.lessons.push(lesson)
      }
      if (append) {
        check(lesson.title === words.join(' '), 'Tên bài không khớp: ' + id)
        check(!lesson.bodyMarkdown.includes(body), 'Nội dung đã có: ' + id)
        lesson.bodyMarkdown = lesson.bodyMarkdown.trimEnd() + '\n\n' + body + '\n'
      } else {
        lesson.title = words.join(' ')
        lesson.bodyMarkdown = body + '\n'
      }
      solution = false
    } else if (kind === 'solution') {
      check(!append || !lesson.solutionMarkdown, 'Chế độ nối thêm giữ nguyên lời giải đã có.')
      check(!value && body && !solution, 'Mỗi bài chỉ có một @solution, nội dung từ dòng sau.')
      solution = true
      lesson.solutionMarkdown = body + '\n'
    } else {
      check(!body, '@quiz và @card phải nằm trên một dòng JSON.')
      const fields = JSON.parse(value)
      check(Array.isArray(fields), 'Cần mảng JSON sau @' + kind)
      const [id, first, second, answerIndex, explanation] = fields
      const quiz = kind === 'quiz'
      check(fields.length === (quiz ? 5 : 3), 'Sai số trường: ' + value)
      const items = quiz ? lesson.quizzes : lesson.flashcards
      check(!items.some(item => item.id === id), 'ID đã có trong bài: ' + id)
      items.push(quiz ? { id, question: first, options: second, answerIndex, explanation }
        : { id, front: first, back: second })
    }
  }
  return [...seen]
}

