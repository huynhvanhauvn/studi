import type { ReviewSchedule } from './indexeddb'

export function scheduleReview(previous: ReviewSchedule | undefined, quality: 0 | 3 | 4 | 5, now = new Date()): ReviewSchedule {
  const oldEase = previous?.ease ?? 2.5
  const distance = 5 - quality
  const ease = Math.max(1.3, oldEase + 0.1 - distance * (0.08 + distance * 0.02))
  const reps = quality < 3 ? 0 : (previous?.reps ?? 0) + 1
  const interval = reps === 0 ? 0 : reps === 1 ? 1 : reps === 2 ? 6 : Math.round((previous?.interval ?? 6) * oldEase)
  const dueDate = new Date(now)
  if (reps === 0) dueDate.setMinutes(dueDate.getMinutes() + 10)
  else dueDate.setDate(dueDate.getDate() + interval)
  return { reps, interval, ease, dueDate: dueDate.toISOString() }
}
