import { style } from '../../app/style'
import type { Context, Page } from '../../app/types'
import css from '../../hub/wongpai.css?inline'
import html from './view.html?raw'
import { esc } from '../../hub/art'
import { setup } from '../../shared/setup'
import { levels } from './engine'
import { type Round, start, cover, draw, choices, submit } from './round'
import { screen } from './view'
export { valid, migrate, legacyKey } from './save'

export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  const { root, signal } = ctx
  const table = root.querySelector<HTMLElement>('#table')!
  const modal = root.querySelector<HTMLDialogElement>('#modal')!
  const guideCount = () => ctx.guideN ?? ctx.n
  let current: Round = ctx.saved ? (structuredClone(ctx.saved) as Round) : start(guideCount() - 1)
  if (current.screen === 'home') current.count = guideCount() - 1
  cover(current)
  function paint() {
    if (current.screen === 'home' && guideCount() < 3) {
      const row = setup(guideCount())[0]
      table.innerHTML =
        '<div class="felt"><h2>จับทาง</h2><p>' +
        row.summary +
        '<br>' +
        row.math +
        '</p><button data-act="help">วิธีเล่น</button><button data-act="lobby">เลือกเกม</button></div>'
    } else table.innerHTML = screen(current)
  }
  function hide() {
    modal.close()
    cover(current)
    paint()
  }
  const b = (s: string, a: string, p = false) =>
    '<button data-act="' + a + '" class="' + (p ? 'prime' : '') + '">' + s + '</button>'
  function show(title: string, body: string, close = true) {
    modal.innerHTML =
      '<header><h2>' +
      esc(title) +
      '</h2>' +
      (close ? '<button class="close" data-act="close" aria-label="ปิด">×</button>' : '') +
      '</header>' +
      body
    modal.setAttribute('aria-label', title)
    if (!modal.open) modal.showModal()
    modal.scrollTop = 0
  }

  function act(a: string) {
    if (signal.aborted) return
    let v = structuredClone(current)
    if (a === 'lobby') {
      hide()
      ctx.go('hub')
      return
    }
    if (a === 'close') {
      modal.close()
      return
    }
    if (a === 'help')
      return show(
        'วิธีใช้โต๊ะนี้',
        '<h3>ผู้คุม 1 คน</h3><p>เลือกจำนวนคนทายโดยไม่รวมผู้คุม แล้วเลือกระดับความยาก ตัวเลขใต้ปุ่มคือจำนวนโจทย์ในคลัง</p><p>โหมดสุ่มเลือกง่าย 25% ปานกลาง 40% ยาก 25% และยากมาก 10% แต่ละระดับใช้ประวัติร่วมกับการเลือกเอง เปิดโจทย์แล้วนับว่าใช้ไป แม้กดสุ่มใหม่ หมดคลังระดับไหนก็เริ่มรอบใหม่เฉพาะระดับนั้น</p><h3>เล่นด้วยไพ่จริง</h3><p>ไม่ใช้โจ๊กเกอร์ แจกคนละ 5 ใบ (ถ้าเกิน 9 คนทาย ให้แจกคนละ 3 ใบ) เปิดไพ่กลาง 2 ใบเรียงจากซ้ายไปขวา ใบซ้ายคือใบเก่า ใบขวาคือใบล่าสุด แล้วให้ผู้คุมดูโจทย์คนเดียว</p><p>วนตามเข็มนาฬิกา ลองลงครั้งละ 1 ใบ ผู้คุมบอกแค่ “ผ่าน” หรือ “ไม่ผ่าน” ถ้าผ่านให้วางต่อทางขวา ถ้าไม่ผ่านให้คืนมือ ใช้เฉพาะสองใบล่าสุดที่ผ่านรวมถึงไพ่ตั้งต้น</p><p>หากลงไม่ได้ ให้แลกไพ่ 1 ใบกับกองจั่วแล้วผ่านตา ถ้ากองหมดให้สับกองทิ้งกับไพ่ที่ลงแล้ว เก็บสองใบล่าสุดไว้ หากไม่มีใครลงได้ครบวง ให้เปิดไพ่กลางใหม่ 2 ใบและใช้กฎเดิม</p><p>A = 1 · J = 11 · Q = 12 · K = 13</p><h3>ไพ่หมดแล้ว</h3><p>ผู้คุมกด “มีคนไพ่หมด” ก่อนส่งเครื่อง คนแรกที่ไพ่หมดได้ทายก่อน ถ้าผิดให้ส่งต่อทีละคน ข้ามผู้คุม คนละหนึ่งสิทธิ์ กฎจริงคงเดิมแต่ตัวลวงเปลี่ยนทุกครั้ง</p>' +
          b('เข้าใจแล้ว', 'close', true),
      )
    if (v.screen === 'home' && /^level[0-4]$/.test(a)) v.mode = Number(a.at(-1))
    if (a === 'inc' || a === 'dec')
      v.count = Math.max(2, Math.min(12, v.count + (a === 'inc' ? 1 : -1)))
    if (a === 'redraw')
      return show(
        'เปลี่ยนโจทย์?',
        '<p>' +
          (v.mode ? 'สุ่มกฎใหม่ในระดับ' + levels[v.mode] : 'สุ่มกฎใหม่จากทุกระดับ') +
          '</p>' +
          b('สุ่มใหม่', 'draw', true) +
          b('ใช้โจทย์เดิม', 'close'),
      )
    if (a === 'draw') {
      modal.close()
      draw(v)
    }
    if (a === 'hide') v.screen = 'hide'
    if (a === 'unhide') v.screen = 'rule'
    if (a === 'empty')
      return show(
        'เริ่มให้ทายกฎ?',
        '<p>แอปจะซ่อนโจทย์ก่อนส่งมือถือให้คนที่ไพ่หมด เมื่อเริ่มแล้วจะย้อนกลับไปดูกฎไม่ได้</p>' +
          b('ซ่อนโจทย์และเริ่มทาย', 'ready', true) +
          b('ยังเล่นอยู่', 'close'),
      )
    if (a === 'ready') {
      modal.close()
      choices(v)
      v.screen = 'pass'
    }
    if (a === 'open') v.screen = 'guess'
    if (/^guess[012]$/.test(a)) v.chosen = Number(a.slice(-1))
    if (a === 'submit') {
      if (v.screen !== 'guess' || v.chosen === null) return
      submit(v)
    }
    if (a === 'end')
      return show(
        'จบเกมและเปิดเฉลย?',
        '<p>ทุกคนจะเห็นกฎลับและหมดสิทธิ์ทายในรอบนี้</p>' +
          b('จบเกมและเปิดเฉลย', 'stop', true) +
          b('กลับไปเล่น', 'close'),
      )
    if (a === 'stop') {
      modal.close()
      v.screen = 'stop'
    }
    if (a === 'home') {
      v = { ...start(Math.max(2, guideCount() - 1)), id: v.id, mode: v.mode, seen: v.seen }
    }

    // Store a handoff-safe snapshot before revealing the rule or changing turns.
    // Draft selections and the displayed secret never need to be persisted.
    if (['draw', 'ready', 'submit', 'stop', 'home'].includes(a)) {
      const snapshot = structuredClone(v)
      cover(snapshot)
      if (!ctx.save(snapshot, v.count + 1)) return
    }
    current = v
    paint()
    if (a.startsWith('level'))
      root.querySelector<SVGGElement>('[data-act="' + a + '"]')?.focus({ preventScroll: true })
  }
  root.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) return
      const control = event.target.closest<HTMLElement>('[data-act]')
      if (!control || !root.contains(control) || (modal.contains(control) && !modal.open)) return
      act(control.dataset.act!)
    },
    { signal },
  )
  root.addEventListener(
    'keydown',
    (event) => {
      const control = event.target
      if (
        control instanceof Element &&
        control.matches('g[role=button]') &&
        ['Enter', ' '].includes(event.key)
      ) {
        event.preventDefault()
        if (!event.repeat) act(control.getAttribute('data-act')!)
      }
    },
    { signal },
  )
  paint()
  return { cover: hide }
}
