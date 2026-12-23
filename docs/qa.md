# QA

## Milestone 1

| ข้อกำหนด | ผล | สภาพแวดล้อมและหลักฐาน |
|---|---|---|
| ชุดอ้างอิง | PASS | Node 24.22.2, `node qa/check.cjs` ใน handoff |
| Game predicates 01 | PASS | ผลทุก ordered triple เทียบกับ oracle จาก prototype, 26,520,000 กรณี |
| Typecheck, lint, production build | PASS | `npm run lint` และ `npm run build` บน Node 24.22.2 |
| Unit และ DOM integration | PASS | `npm run coverage`, 132 tests, statements 95.05%, branches 89.19%, functions 96.76%, lines 97.31% |
| Lock deep link, รหัสนำศูนย์, D20 reload และส่งเครื่อง | PASS | In-app browser จาก production build บน `/wong-pai/` ด้วย verifier ชั่วคราว |
| Playwright E2E และภาพ 45 คู่ | ตรวจซ้ำในรอบ QA | ดูผลล่าสุดในหัวข้อการตรวจซ้ำด้านล่าง |

## Milestones 2–3

| ข้อกำหนด | ผล | สภาพแวดล้อมและหลักฐาน |
|---|---|---|
| Regression และ coverage | PASS | `npm run coverage` บน Node 24.22.2, 190 tests, statements 96.56%, branches 90.85%, functions 98.41%, lines 98.36% |
| Lint, TypeScript และ build | PASS | `npm run lint` และ `npm run build` เกมเหลี่ยมจัดมี chunk ขนาดประมาณ 1 MB ก่อนบีบอัด เนื่องจาก sprite จากต้นฉบับ |
| Cold start บน path ย่อย | PASS | เตรียมแคชแล้วล็อกและปิดแท็บ หยุด localhost และยืนยันว่าต่อเซิร์ฟเวอร์ไม่ได้ เปิดแท็บใหม่ ปลดล็อก เปิดครบ 10 เกม และเปลี่ยนจำนวนในคู่มือได้ |
| Cache และ update logic | PASS | Vitest ตรวจ worker build, รายการ precache, ขอบเขตแคช และการยืนยันอัปเดต |
| อัปเดตจาก Hub และคืนเซฟ | PASS | In-app browser โหลดรุ่นเดิมพร้อม D20 ที่บันทึกไว้ เลือกไว้ก่อนแล้วกลับไปเล่นต่อ จากนั้นเลือกอัปเดตและเห็นหน้าเวอร์ชันใหม่พร้อมเป้าหมายเดิม |
| Update เมื่อโหลดไฟล์ไม่ครบหรือมีแท็บอื่น | PASS | Playwright จำลองไฟล์หาย ตรวจว่ารุ่นเดิมยังใช้ได้ แล้วทดสอบการเลื่อนอัปเดต ปิดแท็บที่ใช้งานอยู่ และคงผล D20 หลังอัปเดต |
| ติดตั้งและเปิดจากไอคอนบน iOS และ Android | UNVERIFIED | ยังไม่มีผลทดสอบจากเครื่องจริง |

## ตรวจซ้ำด้วย Chromium

ใช้ Chromium headless 161.0.8219.4 บน macOS arm64, Node 24.22.2, locale `th-TH`, DPR 1 และ reduced motion เปิด Chromium แบบ single-process สำหรับ sandbox และใช้ browser คนละ process ต่อเคสเพื่อเลี่ยงปัญหาจากการปิด browser context

- **Playwright 7/7** ผ่านบน production build ใต้ `/wong-pai/` รวมการคุม route, การซ่อนกฎลับ, cold start และการอัปเดต
- **190 tests** ผ่าน Coverage รอบล่าสุด 98.42% lines และ 90.79% branches รวม lint, TypeScript และ production build ผ่าน
- รอบแรกได้ **86/130 คู่** แก้พื้นหลัง SVG ของจับทางและพื้นภาพของเหลี่ยมจัดให้เหมือนต้นฉบับ และตรวจขอบ dialog เรียงใจ
- ภาพเต็มแสดงแถวกลับ Hub และลิงก์ล็อก/คู่มือตามขอบเขตที่อนุญาต สคริปต์จัดตำแหน่งเฉพาะ tile ให้ตรงขอบ CSS pixel ก่อนตัดภาพ และตัด main ของคู่มือจากภาพเต็มที่ scroll 0 เพื่อไม่ให้ sticky bar บังเนื้อหา เก็บทั้งภาพก่อนปรับวิธีจับและหลังปรับไว้คนละโฟลเดอร์

**ผลล่าสุด 130/130 คู่ผ่าน** เทียบกับ baseline ต้นฉบับเดิมทุกไฟล์ด้วยเกณฑ์เดิม 0.5% สำหรับพิกเซลที่ต่างเกิน 16/255 ต่อช่องสี

| สถานะที่แก้ | ก่อนแก้ | หลังแก้ | การเปลี่ยนแปลง |
|---|---:|---:|---|
| เรียงใจ · ยืนยันจบ · 320×660 | 0.558% | 0.000% | จัดพื้นที่ปุ่มกลับ Hub ให้เนื้อหาเกมยังอยู่กึ่งกลางเมื่อมีพื้นที่พอ รองรับการเลื่อนเมื่อเนื้อหายาว |
| คู่มือ · 1280×900 | 0.540% | 0.389% | ปรับข้อความท้ายหน้าให้อธิบายการจัดโต๊ะตามจำนวนคน แถบจำนวนคนยังระบุ “ใช้กับเกมใหม่เท่านั้น” |

จับภาพ production build ใหม่ครบ 130 คู่และเก็บไว้ใน `artifacts/visual-qa2/{expected,actual}` ภาพเต็มของแอปอยู่ใน `artifacts/visual-qa2/full/actual` พร้อม [รายงาน pixel diff](../artifacts/visual-qa2/report/report.json) ตำแหน่งไฟล์เหล่านี้อยู่ใน workspace ส่วนรายงานรอบก่อนอยู่ใน `artifacts/visual-final/report-verified/report.json`

## GitHub Actions

Workflow `Check` รันเมื่อ push และเมื่อเปิดหรืออัปเดต pull request บน Ubuntu ด้วย Node 24 ตรวจ lint, Vitest, production build และ Playwright E2E ด้วย Chromium ใช้ verifier ชั่วคราวสำหรับ build และ E2E ส่วน test ที่เทียบชุดข้อมูลโดยตรงกับ handoff จะรันบนเครื่องที่ตั้ง `HANDOFF` ไว้

## ทำซ้ำบนเครื่องที่รัน Chromium ได้

```sh
export HANDOFF=/absolute/path/to/WongPai-Handoff
export WONGPAI_ACCESS="$HANDOFF/contracts/access.json"
npm run coverage
npm run build
npx playwright install chromium
npm run e2e
node tests/visual/capture.ts expected
node tests/visual/capture.ts actual
python3 "$HANDOFF/qa/compare.py" artifacts/visual/expected artifacts/visual/actual artifacts/visual/report
```

จับภาพจากไฟล์ต้นฉบับด้วย `expected` และใช้ build ที่ต้องการตรวจด้วย `actual` เก็บทั้งภาพเต็มและ diff ใน `artifacts/visual` ติดตั้ง Pillow สำหรับขั้นตอนเทียบภาพ ตรวจด้วยตาตามเกณฑ์ใน handoff และบันทึกความต่างที่อนุญาตไว้แยกจากผล pixel diff


บน macOS sandbox ใช้ `WONGPAI_CHROMIUM_SINGLE_PROCESS=1` และรัน E2E ด้วย `npm run e2e -- --fully-parallel --workers=7` เมื่อใช้ชุดนี้ที่มี 7 เคส ใช้ `WONGPAI_PYTHON` ระบุ interpreter ที่มี Pillow และ `WONGPAI_VISUAL_DIR` ระบุโฟลเดอร์หลักฐานใหม่สำหรับการจับ baseline จาก prototype
