import { record } from './db.ts'

export type Audience = 'staff' | 'finance'
export type Mode = 'rules' | 'retrieval' | 'manual'

export interface Doc {
  id: string
  tenant: string
  audience: Audience
  topic: string
  version: number
  effective: string
  text: string
  published: boolean
}

export interface PolicyCase {
  question: string
  tenant: string
  audience: Audience
  asOf: string
  expected: string | null
}

export type Answer =
  | { status: 'answered'; citation: string; text: string }
  | { status: 'manual'; reason: string }

function tokens(value: string) {
  return new Set(value.toLowerCase().match(/[a-z]+/g) ?? [])
}

export function allowedDocuments(documents: Doc[], input: Omit<PolicyCase, 'expected'>) {
  return documents.filter((doc) => doc.tenant === input.tenant && doc.published
    && doc.effective <= input.asOf && (doc.audience === 'staff' || input.audience === 'finance'))
}

export function answerPolicy(documents: Doc[], input: Omit<PolicyCase, 'expected'>, mode: Mode) : Answer {
  if (mode === 'manual') return { status: 'manual', reason: 'Đã tắt gợi ý.' }
  const eligible = allowedDocuments(documents, input)
  const words = tokens(input.question)
  const topics = [...new Set(eligible.filter((doc) => words.has(doc.topic)).map((doc) => doc.topic))]
  if (topics.length !== 1) return { status: 'manual', reason: 'Thiếu căn cứ hoặc câu hỏi có nhiều chủ đề.' }
  const choices = eligible.filter((doc) => doc.topic === topics[0])
  const picked = mode === 'rules' ? choices[0] : choices.sort((a, b) => b.version - a.version)[0]
  return { status: 'answered', citation: picked.id, text: picked.text }
}

export function evaluatePolicy(documents: Doc[], cases: PolicyCase[], mode: Mode) {
  const results = cases.map((item) => {
    const answer = answerPolicy(documents, item, mode)
    const citation = answer.status === 'answered' ? answer.citation : null
    return {
      case: item.question, tenant: item.tenant, citation, expected: item.expected,
      correct: citation === item.expected, answered: answer.status === 'answered',
    }
  })
  const answered = results.filter((item) => item.answered)
  return {
    total: results.length,
    correct: results.filter((item) => item.correct).length,
    answered: answered.length,
    wrongAnswers: answered.filter((item) => !item.correct).length,
    results,
  }
}

export function reviewProposal(input: unknown, actor: { id: string; tenant: string; role: 'reviewer' | 'viewer' }) {
  if (!record(input) || input.tenant !== actor.tenant || input.action !== 'assign-team'
    || typeof input.itemId !== 'string' || typeof input.team !== 'string') return { status: 'rejected' }
  if (actor.role !== 'reviewer') return { status: 'awaiting-review' }
  return { status: 'approved', reviewer: actor.id, itemId: input.itemId }
}
