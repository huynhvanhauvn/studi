import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { assertValidCatalog, isContentPack, isId, isRecord } from '../src/ota/validate.mjs'

const input = new URL('../content/', import.meta.url)
const output = new URL('../public/ota/', import.meta.url)
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const files = (await readdir(input)).filter((name) => name.endsWith('.json')).sort()

async function embedListening(lesson) {
  if (!isRecord(lesson) || !isRecord(lesson.listening) || !Object.hasOwn(lesson.listening, 'audioFile')) return lesson
  const { audioFile, ...listening } = lesson.listening
  if (!isId(lesson.id) || audioFile !== `${lesson.id}.mp3`) {
    throw new Error(`Tệp bài nghe không khớp ID bài học: ${lesson.id}`)
  }
  const audio = await readFile(new URL(`audio/${audioFile}`, input))
  return { ...lesson, listening: { ...listening, audioBase64: audio.toString('base64') } }
}

const bundles = await Promise.all(files.map(async (file) => {
  const source = await readFile(new URL(file, input))
  const original = JSON.parse(source.toString('utf8'))
  const lessons = isRecord(original) && Array.isArray(original.lessons)
    ? await Promise.all(original.lessons.map(embedListening))
    : []
  const embedded = lessons.some((lesson, index) => lesson !== original.lessons[index])
  const pack = embedded ? { ...original, lessons } : original
  if (!isContentPack(pack) || `${pack.packId}.json` !== file) {
    throw new Error(`Gói học liệu không hợp lệ: ${file}`)
  }
  // Embed clips so the same verified snapshot includes everything the lesson needs offline.
  const bytes = embedded ? Buffer.from(JSON.stringify(pack)) : source
  const hash = createHash('sha256').update(bytes).digest('hex')
  const filename = `${pack.packId}.${hash.slice(0, 8)}.json`
  return { pack, bytes, filename, entry: { hash, url: `./ota/packs/${filename}`, sizeBytes: bytes.length } }
}))
assertValidCatalog(bundles.map(({ pack }) => pack))

await rm(output, { recursive: true, force: true })
await mkdir(new URL('packs/', output), { recursive: true })
await Promise.all(bundles.map(({ filename, bytes }) => writeFile(new URL(`packs/${filename}`, output), bytes)))

const manifest = {
  contentVersion: new Date().toISOString(),
  minAppVersion: version,
  packs: Object.fromEntries(bundles.map(({ pack, entry }) => [pack.packId, entry])),
}
await writeFile(new URL('manifest.json', output), JSON.stringify(manifest, null, 2) + '\n')
console.log(`Đã đóng gói ${bundles.length} gói học liệu.`)
