import { test, expect } from '@playwright/test'

test('locked routes never fetch game content and a leading zero is significant', async ({
  page,
  context,
}) => {
  const loaded: string[] = []
  page.on('request', (req) => loaded.push(req.url()))
  await page.goto('./#/game/02')
  const input = page.getByLabel('รหัสเข้าเล่น', { exact: true })
  await expect(input).toHaveAttribute('type', 'password')
  await expect(page.locator('#poles,#game1,#hub')).toHaveCount(0)
  const code = process.env.WONGPAI_E2E_INPUT!
  await input.fill(code.slice(1))
  await input.press('Enter')
  await expect(page.getByText('รหัสไม่ถูกต้อง ลองอีกครั้ง')).toBeVisible()
  await expect(input).toHaveValue('')
  expect(loaded.every((url) => url.startsWith('http://127.0.0.1:'))).toBeTruthy()
  await input.fill(code)
  await input.press('Enter')
  await expect(page.locator('#poles')).toBeVisible()
  await page.locator('#queen').click()
  await expect(page.locator('dialog[open]')).toBeVisible()
  const hub = await context.newPage()
  await hub.goto('./#/')
  await hub.getByRole('button', { name: 'ล็อกแอป' }).click()
  await expect(input).toBeVisible()
  await expect(page.locator('dialog[open],#poles')).toHaveCount(0)
  await hub.goBack()
  await expect(hub.locator('#hub')).toHaveCount(0)
})

test('cover the secret across navigation, never reveal it during handoff', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('wongpai.access.v1', JSON.stringify({ version: 1, unlocked: true })),
  )
  await page.goto('./#/')
  const act = (a: string) => page.locator('[data-act="' + a + '"]').click()
  await page.locator('#toCards').click()
  await act('draw')
  await act('lobby')
  await page.locator('#toCards').click()
  await expect(page.locator('[data-act=empty]')).toHaveCount(0)
  await act('unhide')
  await act('empty')
  await act('ready')
  await act('open')
  await expect(page.locator('[data-act^=guess]')).toHaveCount(3)
  await page.reload()
  await expect(page.locator('[data-act=open]')).toBeVisible()
  await expect(page.locator('[data-act=unhide]')).toHaveCount(0)
})

test('existing D20 target survives Back from a dialog, cancellation and reload', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('wongpai.access.v1', JSON.stringify({ version: 1, unlocked: true }))
    localStorage.setItem('table-duo-target', '13')
  })
  await page.goto('./#/')
  await page.locator('#toDice').click()
  await page.locator('#queen').click()
  await expect(page.locator('dialog[open]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page.locator('#goal')).toContainText('13')
  await page.locator('#roll').click()
  await page.locator('#cancel').click()
  await page.reload()
  await expect(page.locator('#goal')).toContainText('13')
})
