import { test, expect, type Page } from '@playwright/test'
import { createServer } from 'node:http'
import { readFile, cp, mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, extname } from 'node:path'
import { writeWorker } from '../../scripts/pwa'

async function unlock(page: Page) {
  const input = page.getByLabel('รหัสเข้าเล่น')
  await input.fill(process.env.WONGPAI_E2E_INPUT!)
  await input.press('Enter')
  await expect(page.locator('#hub')).toBeVisible()
}

test('cold starts in airplane mode on a subpath and opens all ten previously unseen games', async ({
  page,
  context,
}) => {
  await page.goto('./')
  await unlock(page)
  await expect(page.locator('#offline')).toContainText('พร้อมเล่นออฟไลน์', { timeout: 15000 })
  await page.locator('#lock').click()
  await page.close()
  await context.setOffline(true)
  const cold = await context.newPage()
  const failures: string[] = []
  cold.on('requestfailed', (request) => failures.push(request.url()))
  await cold.goto('./')
  await unlock(cold)
  for (let i = 0; i < 10; i++) {
    await cold.locator('.tile').nth(i).click()
    await expect(cold.locator('#hub')).toHaveCount(0)
    await expect(cold.locator('main')).toBeVisible()
    await cold.evaluate(async () => {
      await document.fonts.ready
    })
    await cold.goBack()
  }
  await cold.locator('#guide').click()
  await expect(cold.getByRole('button', { name: '7 คน', exact: true })).toBeVisible()
  expect(failures).toEqual([])
})

test('v1 survives a partial download, deferral and a busy peer, then v2 preserves the exact game', async ({
  page,
  context,
}) => {
  test.setTimeout(60000)
  const dir = await mkdtemp(join(tmpdir(), 'wong-pai-release-'))
  const mime: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.png': 'image/png',
    '.webmanifest': 'application/manifest+json',
    '.css': 'text/css',
  }
  let broken = false
  const server = createServer(async (req, res) => {
    const file = req.url === '/' ? 'index.html' : req.url?.slice(1)
    if (!file || !/^[\w/-]+\.[\w]+$/.test(file) || (broken && file === 'icons/192.png')) {
      res.writeHead(404).end()
      return
    }
    try {
      const bytes = await readFile(join(dir, file))
      res
        .writeHead(200, {
          'Content-Type': mime[extname(file)] ?? 'application/octet-stream',
          'Cache-Control': 'no-store',
        })
        .end(bytes)
    } catch {
      res.writeHead(404).end()
    }
  })
  try {
    await cp('artifacts/ci/dist', dir, { recursive: true })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const addr = server.address()
    if (!addr || typeof addr === 'string') throw Error('Missing local test port')
    const base = 'http://127.0.0.1:' + addr.port + '/'
    await page.goto(base)
    await unlock(page)
    await expect(page.locator('#offline')).toContainText('พร้อมเล่นออฟไลน์', { timeout: 15000 })
    await page.evaluate(async () => {
      await caches.open('neighbor-cache')
    })
    await page.locator('#toDice').click()
    await page.locator('#roll').click()
    await expect(page.locator('#goal')).toHaveText(/^\+\d+ หรือ −\d+$/)
    const target = await page.locator('#goal').innerText()
    const html = await readFile(join(dir, 'index.html'), 'utf8')
    const release = async (version: string) => {
      await writeFile(
        join(dir, 'index.html'),
        html.replace('<title>วงไพ่</title>', '<title>' + version + '</title>'),
      )
      await writeWorker(dir)
      return page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready
        await registration.update()
        if (registration.waiting) return 'installed'
        const worker = registration.installing
        if (!worker) return 'redundant'
        return new Promise<string>((resolve) => {
          const check = () => {
            if (['installed', 'redundant'].includes(worker.state)) resolve(worker.state)
          }
          worker.addEventListener('statechange', check)
          check()
        })
      })
    }
    broken = true
    expect(await release('incomplete')).toBe('redundant')
    await page.reload()
    await expect(page).toHaveTitle('วงไพ่')
    await expect(page.locator('#goal')).toHaveText(target)
    broken = false
    expect(await release('v2')).toBe('installed')
    await expect(page.locator('#offline')).toHaveCount(0)
    await page.locator('#lobby').click()
    await page.getByRole('button', { name: 'ไว้ก่อน' }).click()
    await page.locator('#toDice').click()
    await expect(page.locator('#goal')).toHaveText(target)
    const peer = await context.newPage()
    await peer.goto(base + '#/game/02')
    await expect(peer.locator('#goal')).toHaveText(target)
    await page.locator('#lobby').click()
    const apply = page.getByRole('button', { name: 'อัปเดต' })
    await apply.click()
    await expect(page.locator('#offline')).toContainText('ปิดแท็บ')
    await peer.close()
    await apply.click()
    await expect(page).toHaveTitle('v2', { timeout: 15000 })
    await page.locator('#toDice').click()
    await expect(page.locator('#goal')).toHaveText(target)
    expect(await page.evaluate(() => caches.has('neighbor-cache'))).toBe(true)
  } finally {
    server.closeAllConnections()
    server.close()
    await rm(dir, { recursive: true, force: true })
  }
})
