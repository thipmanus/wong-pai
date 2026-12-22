import cards from './cards.svg?raw'
import css from './lock.css?inline'
import { style } from '../app/style'
import type { access } from './access'

export function showLock(
  root: HTMLElement,
  signal: AbortSignal,
  gate: ReturnType<typeof access>,
  unlocked: (temporary: boolean) => void,
) {
  style({ signal }, css)
  root.innerHTML = `<main class="felt" id="access">
 ${cards}
 <h1>วงไพ่</h1>
 <form autocomplete="off">
  <label for="code">รหัสเข้าเล่น</label>
  <div><input id="code" type="password" inputmode="numeric" autocomplete="off" aria-describedby="error">
  <button type="button" aria-controls="code">แสดง</button></div>
  <button type="submit">ปลดล็อก</button>
  <p id="error" role="alert"></p>
 </form>
 </main>`
  const form = root.querySelector('form')!
  const input = form.querySelector('input')!
  const [toggle, submit] = form.querySelectorAll('button')
  const error = form.querySelector('p')!
  toggle.onclick = () => {
    input.type = input.type === 'password' ? 'text' : 'password'
    toggle.textContent = input.type === 'password' ? 'แสดง' : 'ซ่อน'
  }
  form.onsubmit = async (event) => {
    event.preventDefault()
    if (submit.disabled || signal.aborted) return
    submit.disabled = input.disabled = true
    error.textContent = ''
    const pending = gate.unlock(input.value)
    input.value = ''
    input.type = 'password'
    toggle.textContent = 'แสดง'
    const result = await pending
    if (signal.aborted) return
    if (result === 'ok' || result === 'temporary') return unlocked(result === 'temporary')
    submit.disabled = input.disabled = false
    error.textContent =
      result === 'unavailable'
        ? 'เปิดผ่าน HTTPS หรือ localhost เพื่อใช้ Web Crypto'
        : 'รหัสไม่ถูกต้อง ลองอีกครั้ง'
    input.focus()
  }
}
