import { it, expect } from 'vitest'
import { mkdtemp, readFile, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writeWorker } from '../../scripts/pwa'
it('generates a versioned worker from all app output without tests or raw files', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'wp-dist-'))
  try {
    await mkdir(join(dir, 'assets'))
    await mkdir(join(dir, 'icons'))
    for (const path of [
      'manifest.webmanifest',
      'icons/192.png',
      'index.html',
      'assets/lazy.js',
      'notes.md',
      'reference.html',
    ]) {
      await writeFile(join(dir, path), 'one')
    }
    const script = () => readFile(join(dir, 'sw.js'), 'utf8')
    await writeWorker(dir)
    const first = await script()
    for (const path of ['manifest.webmanifest', 'icons/192.png', 'index.html', 'assets/lazy.js'])
      expect(first).toContain(path)
    expect(first).not.toContain('notes.md')
    expect(first).not.toContain('reference.html')
    await writeWorker(dir)
    expect(await script()).toBe(first)
    await writeFile(join(dir, 'assets/lazy.js'), 'two')
    await writeWorker(dir)
    expect(await script()).not.toBe(first)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
