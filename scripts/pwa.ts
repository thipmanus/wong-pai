import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { build, type Plugin } from 'vite'

export async function writeWorker(outDir: string) {
  const files: Record<string, string> = {}
  const names = (await readdir(outDir, { recursive: true }))
    .map((path) => path.replaceAll('\\', '/'))
    .sort()
  for (const file of names) {
    if (!/^(index\.html|manifest\.webmanifest|icons\/.+\.png|assets\/.+)$/.test(file)) continue
    const bytes = await readFile(join(outDir, file))
    files[file] = 'sha256-' + createHash('sha256').update(bytes).digest('base64')
  }
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    define: { __PRECACHE__: JSON.stringify(files) },
    build: {
      write: false,
      lib: { entry: 'src/pwa/worker.ts', formats: ['iife'], name: 'WongPai' },
    },
  })
  const bundle = Array.isArray(result) ? result[0] : result
  if (!('output' in bundle)) throw Error('Worker build expected one bundle')
  const output = bundle.output[0].code
  const version = createHash('sha256').update(output).digest('hex')
  await writeFile(join(outDir, 'sw.js'), output.replace('__BUILD_HASH__', version))
}

export function pwa(): Plugin {
  return {
    name: 'wongpai-offline',
    apply: 'build',
    async writeBundle({ dir }) {
      if (!dir) throw Error('Expected an output directory')
      await writeWorker(dir)
    },
  }
}
