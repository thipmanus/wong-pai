import { expect, test } from '@playwright/test'

test('every Hub tile opens its intended game and returns through the shared router', async ({
  page,
}) => {
  const titles = [
    'จับทาง',
    'สองขั้ว',
    'เหลี่ยมจัด',
    'เรียงใจ',
    'แถวแตก',
    'ลากมึงไปด้วย',
    'พวกมึงไม่ใช่พวกกู',
    'สามได้ สี่ปล้น',
    'ใครฝังไว้',
    'เชื่อกูดิ',
  ]
  await page.goto('./#/')
  const input = page.getByLabel('รหัสเข้าเล่น')
  await input.fill(process.env.WONGPAI_E2E_INPUT!)
  await input.press('Enter')
  await expect(page.locator('.tile')).toHaveCount(10)
  for (const [i, title] of titles.entries()) {
    await expect(page.locator('.tile').nth(i)).toContainText(title)
    await page.locator('.tile').nth(i).click()
    await expect(page).toHaveURL(new RegExp('#/game/' + String(i + 1).padStart(2, '0') + '$'))
    await expect(page.locator('#hub')).toHaveCount(0)
    await expect(page.locator('main')).toBeVisible()
    await page.goBack()
    await expect(page.locator('#hub')).toBeVisible()
  }
})

test('guide changes the next game count and preserves a completed D20 roll', async ({ page }) => {
  await page.goto('./#/game/02')
  const input = page.getByLabel('รหัสเข้าเล่น')
  await input.fill(process.env.WONGPAI_E2E_INPUT!)
  await input.press('Enter')
  await page.locator('#roll').click()
  await expect(page.locator('#goal')).toHaveText(/^\+\d+ หรือ −\d+$/)
  const target = await page.locator('#goal').textContent()
  await page.locator('#lobby').click()
  await page.goto('./#/guide')
  await page.getByRole('button', { name: '2 คน', exact: true }).click()
  await page.goto('./#/game/02')
  await expect(page.locator('#goal')).toHaveText(target!)
  await expect(page.getByText('เกมนี้ 8 คน')).toBeVisible()
  await page.locator('#lobby').click()
  await page.locator('#toCards').click()
  await expect(page.getByText(/ต้องมีผู้คุม 1 คน/)).toBeVisible()
  await expect(page.locator('[data-act=draw]')).toHaveCount(0)
})
