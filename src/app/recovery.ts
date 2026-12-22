export function recover(
  root: HTMLElement,
  retry: () => void,
  back: () => void,
  reset?: () => void,
) {
  root.innerHTML = `<main class="felt">
 <h1>${reset ? 'อ่านข้อมูลเกมไม่ได้' : 'เปิดหน้านี้ไม่ได้'}</h1>
 <p>${reset ? 'เก็บข้อมูลเดิมไว้แล้ว ลองเปิดอีกครั้งหรืออัปเดตแอปก่อนล้างข้อมูล' : 'ตรวจการเชื่อมต่อและลองอีกครั้ง'}</p>
 <button>ลองอีกครั้ง</button>
 <button>เลือกเกม</button>
 ${
   reset
     ? `<button>ล้างเฉพาะเกมนี้</button>
 <section hidden><p>ข้อมูลเกมนี้จะหายถาวร</p><button>ยกเลิก</button><button>ยืนยันล้าง</button></section>`
     : ''
 }
 </main>`
  const [again, hub, clear, cancel, yes] = root.querySelectorAll('button')
  again.onclick = retry
  hub.onclick = back
  if (!reset) return
  const panel = root.querySelector('section')!
  clear.onclick = () => {
    panel.hidden = false
    clear.hidden = true
    cancel.focus()
  }
  cancel.onclick = () => {
    panel.hidden = true
    clear.hidden = false
    clear.focus()
  }
  yes.onclick = reset
}
