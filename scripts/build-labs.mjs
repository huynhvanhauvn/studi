import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const lab = fileURLToPath(new URL('../labs/fde/', import.meta.url))
const output = fileURLToPath(new URL('../public/labs/', import.meta.url))
await mkdir(output, { recursive: true })
const cache = await mkdtemp(join(tmpdir(), 'studi-npm-pack-'))
try {
  execFileSync(process.execPath, [
    process.env.npm_execpath,
    'pack', lab, '--pack-destination', output, '--ignore-scripts', '--cache', cache, '--loglevel=error',
  ], { stdio: 'inherit' })
} finally {
  await rm(cache, { recursive: true, force: true })
}
