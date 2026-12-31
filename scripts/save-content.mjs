import { readFileSync, writeFileSync, renameSync, openSync, closeSync, unlinkSync, existsSync, copyFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { isId, isContentPack } from '../src/ota/validate.mjs'

export function save(root, changes, allowCreate = false) {
  if (!Array.isArray(changes) || !changes.length) throw Error('Thiếu chương.')
  const input = join(root, 'content')
  const lock = join(input, '.author.lock')
  const fd = openSync(lock, 'wx')
  const originals = new Map()
  const build = () => execFileSync(process.execPath, [join(root, 'scripts/build-ota.mjs')], { cwd: root })
  try {
    const manifest = JSON.parse(readFileSync(join(root, 'public/ota/manifest.json')))
    for (const { pack, before, hash } of changes) {
      if (!isContentPack(pack) || !isId(pack.packId) || manifest.packs[pack.packId]?.hash !== hash) {
        throw Error('Chương đã thay đổi. Hãy kiểm tra cập nhật.')
      }
      const file = join(input, pack.packId + '.json')
      if (!existsSync(file) && allowCreate && !before && !hash && !manifest.packs[pack.packId]) {
        originals.set(file, null)
        continue
      }
      const raw = readFileSync(file, 'utf8')
      const original = JSON.parse(raw)
      const stripAudio = value => JSON.stringify(value, (key, data) => key === 'listening' ? undefined : data)
      if (stripAudio(original) !== stripAudio(before) || originals.has(file)) throw Error('Nguồn đã đổi. Hãy đồng bộ học liệu.')
      for (const lesson of pack.lessons) {
        const prior = original.lessons.find(item => item.id === lesson.id)
        if (prior?.listening) lesson.listening = prior.listening
        else delete lesson.listening
      }
      originals.set(file, raw)
    }
    function write(file, data) {
      const temp = join(input, randomUUID() + '.tmp')
      writeFileSync(temp, data)
      renameSync(temp, file)
    }
    try {
      for (const {pack} of changes) write(join(input, pack.packId + '.json'), JSON.stringify(pack, null, 2) + '\n')
      build()
      const next = JSON.parse(readFileSync(join(root, 'public/ota/manifest.json')))
      const dist = join(root, 'dist/ota')
      if (existsSync(dist)) {
        mkdirSync(join(dist,'packs'), {recursive:true})
        for (const entry of Object.values(next.packs)) {
          copyFileSync(join(root,'public',entry.url), join(root,'dist',entry.url))
        }
        copyFileSync(join(root,'public/ota/manifest.json'), join(dist,'manifest.json'))
      }
      return next
    } catch (error) {
      for (const [file, raw] of originals) raw === null ? (existsSync(file) && unlinkSync(file)) : write(file, raw)
      build()
      throw error
    }
  } finally {
    closeSync(fd)
    unlinkSync(lock)
  }
}

