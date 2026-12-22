// @vitest-environment jsdom
import { expect, test } from 'vitest'
import type { Context } from '../../app/types'
import { mount } from './index'

test('Q shows the count from the saved game even after the guide changes', () => {
  const root = document.createElement('div')
  const controller = new AbortController()
  const ctx: Context = {
    root,
    n: 5,
    guideN: 2,
    saved: 13,
    signal: controller.signal,
    save: () => true,
    end: () => true,
    go: () => {},
    active: () => true,
    setCount: () => true,
    lock: () => {},
  }
  mount(ctx)
  try {
    root.querySelector('dialog')!.showModal = () => {}
    root.querySelector<HTMLButtonElement>('#queen')!.click()
    expect(root.querySelector('#content')?.textContent).toContain('ไพ่บนสุด 5 ใบ')
  } finally {
    controller.abort()
  }
})
