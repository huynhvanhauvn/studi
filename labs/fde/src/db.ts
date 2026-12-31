import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

export async function openDatabase(path?: string) {
  const db = new PGlite(path)
  await db.exec(await readFile(new URL('../sql/001_lab.sql', import.meta.url), 'utf8'))
  return db
}

export async function fixture<T>(name: string): Promise<T> {
  return JSON.parse(await readFile(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8')) as T
}

export function record(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input)
}

export function identifier(input: unknown): input is string {
  return typeof input === 'string' && /^[a-z0-9-]{1,48}$/i.test(input)
}

export function integer(input: unknown, min: number): input is number {
  return typeof input === 'number' && Number.isSafeInteger(input) && input >= min && input <= 2_147_483_647
}
