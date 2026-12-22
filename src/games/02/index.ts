import { style } from '../../app/style'
import type { Context, Page } from '../../app/types'
import css from '../../hub/wongpai.css?inline'
import html from './view.html?raw'
import { suit, svg } from '../../hub/art'
import { frame } from './die'
import { valid } from './save'
export { valid, migrate, legacyKey } from './save'

export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  const el = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!
  const info = ctx.root.querySelector<HTMLDialogElement>('#info')!
  let target = valid(ctx.saved, ctx.n) ? ctx.saved : 0
  let rolling = false,
    animation = 0
  function paint() {
    el('caption').textContent = target ? 'เป้าหมาย · D20' : 'ลูกเต๋า D20'
    el('goal').textContent = target ? '+' + target + ' หรือ −' + target : 'ทอยหาเป้า'
    el('die').innerHTML = frame(target)
    el('roll').textContent = target ? 'ทอยรอบใหม่' : 'ทอย D20'
    el('stopGame').hidden = !target
  }
  function panel(name: string, html: string, ok = 'กลับโต๊ะ', action?: () => void) {
    el('infoTitle').textContent = name
    el('content').innerHTML = html
    el('confirm').textContent = ok
    el('cancel').hidden = !action
    el('confirm').onclick = () => {
      if (!info.open || ctx.signal.aborted) return
      info.close()
      action?.()
    }
    info.showModal()
    info.scrollTop = 0
  }
  el('cancel').onclick = el('dismiss').onclick = () => info.close()
  const cost =
    '<p>ใช้ได้เฉพาะไพ่ที่หงายล็อกไว้ ใช้ 1 ครั้งเสียสิทธิ์สลับ 1 ครั้งจากทั้งหมด 3 ครั้ง เมื่อ Stay แล้วจะใช้สกิลไม่ได้และไม่เป็นเป้าหมายของ J หรือ K</p>'
  el('jack').onclick = () =>
    panel(
      'J · ขโมย',
      '<p>ในตาสลับ เลือกไพ่คว่ำของตัวเอง 1 ใบ แลกกับไพ่คว่ำที่สุ่มจากเพื่อน 1 ใบ เพื่อนปฏิเสธไม่ได้ ไพ่ทั้งสองยังคว่ำอยู่ กองกลางไม่เลื่อน</p><small>ใช้ได้ 1 ครั้งแทนการสลับของเรา</small>' +
        cost,
    )
  el('king').onclick = () =>
    panel(
      'K · บงการ',
      '<p>ในตาสลับ สุ่มไพ่คว่ำของเพื่อน 1 ใบ วางไว้ใต้กอง แล้วให้เพื่อนจั่วใบบนสุดแทน มือเราไม่เปลี่ยน เพื่อนไม่เสียสิทธิ์สลับ</p><small>ใช้ได้ 1 ครั้งแทนการสลับของเรา</small>' +
        cost,
    )
  el('queen').onclick = () =>
    panel(
      'Q · จัดกอง',
      '<p>หลังทุกคนหงายไพ่ ก่อนเริ่มจั่ว หรือก่อนเริ่มแต่ละรอบสลับ ให้ประกาศใช้ก่อนใครตัดสินใจ แอบดูไพ่บนสุด' +
        (ctx.n === 8 ? 'เท่าจำนวนผู้เล่นเริ่มต้น' : ' ' + ctx.n + ' ใบตามจำนวนผู้เล่นเริ่มต้น') +
        ' เรียงใหม่แล้ววางคืนด้านบน ห้ามสับกอง</p><p>ถ้ามี Q หลายคนใช้พร้อมกัน ให้ดูชุดเดียวกันแล้วผลัดกันเลือกไพ่ลงตามลำดับจากบนสุด วนตามที่นั่ง ทุกคนที่ร่วมจัดเสียสิทธิ์</p><small>ใช้ซ้ำได้สูงสุด 3 ครั้ง ครั้งเดียวต่อช่วง</small><p>ใช้ก่อนจั่วให้หักสิทธิ์สลับรอบ 3 ใช้ก่อนรอบสลับให้ข้ามการสลับในรอบนั้น ต้องยังมีสิทธิ์ของรอบนั้นเหลืออยู่</p>' +
        cost,
    )
  el('how').onclick = () =>
    panel(
      'วิธีเล่นสองขั้ว',
      '<h3>ทอยและล็อกไพ่</h3><p>ทอย D20 หนึ่งครั้ง ลุ้นได้ทั้งบวกและลบ แจกคนละ 3 ใบ ดูไพ่ตัวเองแล้วเลือกหงายพร้อมกัน 1 ใบ ห้ามเปลี่ยนใบนี้ อีก 2 ใบคว่ำไว้</p><h3>จั่วเพิ่ม 1 ใบ</h3><p>วนตามเข็มนาฬิกา เลือก Stay เพื่อหยุดถาวร หรือจั่วเพิ่ม 1 ใบเก็บคว่ำ เกินเป้าได้</p><h3>สลับได้ 3 รอบ</h3><p>แต่ละรอบเลือก Stay ใช้สกิล หรือส่งไพ่คว่ำ 1 ใบไว้ใต้กองแล้วค่อยจั่วใบบนสุดแทน ใบที่ได้สลับซ้ำได้ในรอบถัดไป ห้ามสับกอง</p><p>เปิดดูสกิล J Q K ที่หน้าหลักเกม เตือนคนถือ Q ก่อนเริ่มจั่วและก่อนเริ่มแต่ละรอบสลับ ทุกสกิลใช้สิทธิ์สลับ 1 ครั้ง</p><h3>เปิดมือและตัดสิน</h3><p>เมื่อครบ 3 รอบหรือทุกคนหยุด รวมแต้มทุกใบก่อนแล้วตัดเครื่องหมายลบออก เทียบกับหน้าเต๋า ใกล้ที่สุดชนะ เช่น ทอยได้ 6 คนที่ได้ −5 ชนะคนที่ได้ +8</p><p>เสมอกันให้คนที่จั่วจากกองน้อยครั้งกว่าชนะ ถ้ายังเท่ากันให้ชนะร่วมกัน</p><h3>ตัวอย่างแต้ม</h3><p>9♠ = +9 · 7♥ = −7 · 9♦ = −4 · 7♣ = +3 รวม +1 ส่วน A♦ และ A♣ เท่ากับ 0</p>',
    )
  function rollD20() {
    if (rolling || ctx.signal.aborted) return
    const value = 1 + Math.floor(Math.random() * 20)
    if (!ctx.save(value)) return
    target = value
    rolling = true
    const startTime = performance.now(),
      duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 850
    for (const id of ['roll', 'lobby', 'stopGame']) (el(id) as HTMLButtonElement).disabled = true
    el('goal').textContent = 'กำลังทอย…'
    function tick(now: number) {
      if (ctx.signal.aborted) return
      const t = duration ? Math.min(1, Math.max(0, (now - startTime) / duration)) : 1
      if (t < 1) {
        el('die').innerHTML = frame(value, t)
        animation = requestAnimationFrame(tick)
      } else {
        paint()
        rolling = false
        for (const id of ['roll', 'lobby', 'stopGame'])
          (el(id) as HTMLButtonElement).disabled = false
      }
    }
    animation = requestAnimationFrame(tick)
  }
  el('roll').onclick = () =>
    target
      ? panel(
          'ทอยรอบใหม่?',
          '<p>เป้าหมาย ±' + target + ' จะถูกแทนด้วยผลทอยใหม่</p>',
          'ทอยรอบใหม่',
          rollD20,
        )
      : rollD20()
  el('stopGame').onclick = () =>
    panel('จบเกมสองขั้ว?', '<p>ล้างเป้าหมาย ±' + target + ' แล้วกลับไปหน้าเลือกเกม</p>', 'จบเกม', () => {
      if (ctx.end()) ctx.go('hub')
    })

  el('lobby').onclick = () => ctx.go('hub')
  el('scores').innerHTML = ['บวกเต็มแต้ม', 'ลบเต็มแต้ม', 'บวกครึ่งแต้ม', 'ลบครึ่งแต้ม']
    .map((s, i) => '<div>' + svg(26, 26, suit(i, 13, 13, 22)) + s + '</div>')
    .join('')

  paint()
  if (ctx.guideN !== undefined && ctx.n !== ctx.guideN) {
    const countNote = document.createElement('p')
    countNote.className = 'fine'
    countNote.textContent = 'เกมนี้ ' + ctx.n + ' คน'
    el('poles').append(countNote)
  }
  return {
    dispose() {
      cancelAnimationFrame(animation)
    },
  }
}
