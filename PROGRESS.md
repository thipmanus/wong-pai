# WongPai Progress

## Milestone 1 · Hub และเกม 01–02

- ใช้ Node 24.22.2, TypeScript strict และ Vite
- มีหน้าล็อกและ hash routing, migration ของเกม 01–02, บันทึกสถานะรายเกม และการตั้งจำนวนผู้เล่นร่วม
- Hub และทั้งสองเกมมาจาก `WongPai.html` ใช้ DOM, CSS, SVG และกติกาเดิม
- PASS บนเครื่องด้วย `npm run coverage` จำนวน 132 tests, statements 95.05%, branches 89.19%, functions 96.76%, lines 97.31%
- PASS ด้วย `npm run build` และ `npm run lint`
- PASS ใน in-app browser สำหรับ lock deep link, รหัสนำศูนย์, ผล D20 หลัง reload และส่งเครื่อง เกม 01
- Browser E2E และ visual parity ยัง UNVERIFIED ใน sandbox macOS ไฟล์ workflow อยู่ที่ `docs/github-actions-check.yml` เพราะ credential ที่ใช้ push ไม่มี scope `workflow`
- ตรวจภาพจากต้นฉบับด้วย `node tests/visual/capture.ts expected --m1` และ candidate ด้วย `node tests/visual/capture.ts actual --m1` ใช้ `HANDOFF` เดียวกัน เก็บผลใน `artifacts/m1/`

## Milestone 2 · คู่มือและเกม 03–10

- เพิ่มครบสิบเกมและคู่มือ ตรวจเปิดสลับทุก route สามรอบ และยืนยันว่าการแก้จำนวนในคู่มือคงเซฟเกมที่เล่นอยู่
- ย้าย guide จาก `WongPai-Guide.html` และเกมที่เหลือโดยคง DOM, CSS และ assets ตาม DESIGN.md
- Regression tests ครอบคลุมการจัดโต๊ะ 70 รูปแบบ และ logic ตามเกณฑ์รายเกม ดู [QA](docs/qa.md)
- Lint และ production build ผ่าน

## Milestone 3 · PWA และ QA

- เพิ่ม manifest, icons, service worker และการควบคุม update
- ตรวจ cold start offline, app scope, cache isolation, migration, E2E และภาพ 130 คู่
- เพิ่มวิธีติดตั้ง iOS และ Android แล้ว commit และ push
