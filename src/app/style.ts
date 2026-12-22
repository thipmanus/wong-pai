import type { Context } from './types'
export function style({ signal }: Pick<Context, 'signal'>, css: string) {
  if (signal.aborted) return
  const sheet = document.createElement('style')
  sheet.textContent = css
  document.head.appendChild(sheet)
  signal.addEventListener('abort', () => sheet.remove(), { once: true })
}
