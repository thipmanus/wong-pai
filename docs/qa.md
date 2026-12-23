# QA

## Milestone 1

| ข้อกำหนด | ผล | สภาพแวดล้อมและหลักฐาน |
|---|---|---|
| ชุดอ้างอิง | PASS | Node 24.22.2, `node qa/check.cjs` ใน handoff |
| Game predicates 01 | PASS | ผลทุก ordered triple เทียบกับ oracle จาก prototype, 26,520,000 กรณี |
| Typecheck, lint, production build | PASS | `npm run lint` และ `npm run build` บน Node 24.22.2 |
| Unit และ DOM integration | PASS | `npm run coverage`, 132 tests, statements 95.05%, branches 89.19%, functions 96.76%, lines 97.31% |
| Lock deep link, รหัสนำศูนย์, D20 reload และส่งเครื่อง | PASS | In-app browser จาก production build บน `/wong-pai/` ด้วย verifier ชั่วคราว |
| Playwright E2E และภาพ 45 คู่ | UNVERIFIED | Chromium headless เปิดไม่ได้ใน sandbox ของ macOS ที่ขั้น Mach port rendezvous ก่อนเริ่มเทสต์ |

## Milestones 2–3

| ข้อกำหนด | ผล | สภาพแวดล้อมและหลักฐาน |
|---|---|---|
| Regression และ coverage | PASS | `npm run coverage` บน Node 24.22.2, 190 tests, statements 96.56%, branches 90.85%, functions 98.41%, lines 98.36% |
| Lint, TypeScript และ build | PASS | `npm run lint` และ `npm run build` เกมเหลี่ยมจัดมี chunk ขนาดประมาณ 1 MB ก่อนบีบอัด เนื่องจาก sprite จากต้นฉบับ |
| Cold start บน path ย่อย | PASS | เตรียมแคชแล้วล็อกและปิดแท็บ หยุด localhost และยืนยันว่าต่อเซิร์ฟเวอร์ไม่ได้ เปิดแท็บใหม่ ปลดล็อก เปิดครบ 10 เกม และเปลี่ยนจำนวนในคู่มือได้ |
| Cache และ update logic | PASS | Vitest ตรวจ worker build, รายการ precache, ขอบเขตแคช และการยืนยันอัปเดต |
| อัปเดตจาก Hub และคืนเซฟ | PASS | In-app browser โหลดรุ่นเดิมพร้อม D20 ที่บันทึกไว้ เลือกไว้ก่อนแล้วกลับไปเล่นต่อ จากนั้นเลือกอัปเดตและเห็นหน้าเวอร์ชันใหม่พร้อมเป้าหมายเดิม |
| Update เมื่อโหลดไฟล์ไม่ครบหรือมีแท็บอื่น, Playwright E2E และภาพ 130 คู่ | UNVERIFIED | มีชุดทดสอบและสคริปต์จับภาพ Chromium headless ถูกปฏิเสธใน macOS sandbox ก่อนเริ่มรันทดสอบ |
| ติดตั้งและเปิดจากไอคอนบน iOS และ Android | UNVERIFIED | ยังไม่มีผลทดสอบจากเครื่องจริง |

คู่มือปรับข้อความให้ชัดว่าจำนวนคนใหม่ใช้กับเกมใหม่เท่านั้น ผลตรวจ pixel diff และภาพเปรียบเทียบยังรอการรันบนสภาพแวดล้อมที่เปิด Chromium ได้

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
