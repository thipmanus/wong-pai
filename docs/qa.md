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
