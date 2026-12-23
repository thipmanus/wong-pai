# WongPai Progress

## Milestone 1 · Hub และเกม 01–02

- ใช้ Node 24.22.2, TypeScript strict และ Vite
- มีหน้าล็อกและ hash routing, migration ของเกม 01–02, บันทึกสถานะรายเกม และการตั้งจำนวนผู้เล่นร่วม
- Hub และทั้งสองเกมมาจาก `WongPai.html` ใช้ DOM, CSS, SVG และกติกาเดิม
- PASS บนเครื่องด้วย `npm run coverage` จำนวน 132 tests, statements 95.05%, branches 89.19%, functions 96.76%, lines 97.31%
- PASS ด้วย `npm run build` และ `npm run lint`
- PASS ใน in-app browser สำหรับ lock deep link, รหัสนำศูนย์, ผล D20 หลัง reload และส่งเครื่อง เกม 01
- Workflow `Check` อยู่ที่ `.github/workflows/check.yml` รัน lint, tests, production build และ Playwright E2E บน Ubuntu ด้วย Node 24
- ตรวจภาพจากต้นฉบับด้วย `node tests/visual/capture.ts expected --m1` และ candidate ด้วย `node tests/visual/capture.ts actual --m1` ใช้ `HANDOFF` เดียวกัน เก็บผลใน `artifacts/m1/`

## Milestone 2 · คู่มือและเกม 03–10

- เพิ่มครบสิบเกมและคู่มือ ตรวจเปิดสลับทุก route สามรอบ และยืนยันว่าการแก้จำนวนในคู่มือคงเซฟเกมที่เล่นอยู่
- ย้าย guide จาก `WongPai-Guide.html` และเกมที่เหลือโดยคง DOM, CSS และ assets ตาม DESIGN.md
- Regression tests ครอบคลุมการจัดโต๊ะ 70 รูปแบบ และ logic ตามเกณฑ์รายเกม ดู [QA](docs/qa.md)
- Lint และ production build ผ่าน

## Milestone 3 · PWA และ QA

- เพิ่ม manifest และไอคอนสำหรับติดตั้ง รวมถึง service worker ที่ตรวจ integrity ของ shell และ assets ทุก route ก่อนพร้อมออฟไลน์
- รองรับ scope ใต้ path ย่อย การลองเตรียมแคชซ้ำ และการอัปเดตจาก Hub เมื่อผู้ใช้เลือกและปิดแท็บอื่นแล้ว
- PASS บน Node 24.22.2 จำนวน 190 tests, statements 96.56%, branches 90.85%, functions 98.41%, lines 98.36% พร้อม lint และ production build
- PASS เปิดแท็บใหม่ ปลดล็อก และเข้าได้ครบ 10 เกมพร้อมคู่มือหลังปิดเซิร์ฟเวอร์ที่ `/wong-pai/` ใน in-app browser
- PASS ทดสอบไว้ก่อน กลับเข้าเกม และอัปเดตสองรุ่นจาก Hub โดยคงเป้าหมาย D20 เดิม
- PASS Playwright E2E 7/7 บน Chromium 161 แบบ single-process
- PASS Visual regression 130/130 คู่ตามเกณฑ์เดิม 0.5% และ baseline เดิม ปรับตำแหน่งหน้าเรียงใจและข้อความท้ายคู่มือ โดยคงข้อความว่าจำนวนใหม่ใช้กับเกมใหม่เท่านั้น
- UNVERIFIED การติดตั้งบน iOS/Android จริง ดูวิธีรันซ้ำและหลักฐานที่ [QA](docs/qa.md)
