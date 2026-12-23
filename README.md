# วงไพ่

เว็บภาษาไทยสำหรับใช้มือถือเครื่องเดียวช่วยเล่นไพ่จริง 52 ใบ ดูสถานะและผลทดสอบล่าสุดใน [PROGRESS.md](PROGRESS.md)

## เปิดบนเครื่อง

```sh
nvm use
npm ci
export HANDOFF=/absolute/path/to/WongPai-Handoff
export WONGPAI_ACCESS="$HANDOFF/contracts/access.json"
npm run dev
```

ใช้ verifier จาก handoff ผ่าน path ภายนอก Git ที่ระบุใน `WONGPAI_ACCESS` สำหรับทั้ง dev และ production build แอปใช้หน้าล็อกเพื่อความเป็นส่วนตัวบนเครื่องที่ใช้ร่วมกัน ค่า verifier อยู่ใน browser bundle ตามข้อกำหนดของ static app

## ตรวจและ build

```sh
npm run lint
npm run coverage
npm run build
npx playwright install chromium
npm run e2e
```

`npm run build` เขียนผลไปที่ `dist/` ส่วน Playwright build ด้วย verifier ชั่วคราวแยกจาก production และเสิร์ฟใต้ `/wong-pai/` ชุดอ้างอิงและหลักฐานภาพเก็บแยกในเครื่อง

## ติดตั้งบนมือถือและเตรียมเล่นออฟไลน์

1. เปิดแอปจาก URL ที่ใช้ HTTPS บน **Android Chrome** ใช้เมนูติดตั้งแอปหรือเพิ่มไปยังหน้าจอหลัก บน **iOS Safari** ใช้เมนูแชร์แล้วเลือกเพิ่มไปยังหน้าจอโฮม
2. เปิดจากไอคอนบนหน้าจอโฮม ปลดล็อก และรอข้อความ **พร้อมเล่นออฟไลน์** โดยยังเชื่อมต่ออินเทอร์เน็ต
3. เปิดโหมดเครื่องบิน ปิดแอปแล้วเปิดจากไอคอน ลองเปิดคู่มือและเกมก่อนออกเดินทาง แต่ละ browser profile และแอปที่ติดตั้งอาจเก็บแคชแยกกัน
4. หากมีรุ่นใหม่ เลือกอัปเดตจาก Hub เมื่อพักจากเกมและปิดแท็บวงไพ่อื่น หรือเลือกไว้ก่อน ข้อมูลเกมเก็บอยู่ใน browser storage ของ origin นั้น

โฮสต์เฉพาะ `dist/` บน HTTPS รองรับ root และ path ย่อย เปิดแอปที่ URL ลงท้ายด้วย `/` เพื่อให้ manifest และ service worker ใช้ scope เดียวกัน การล้างข้อมูลเว็บหรือการเปลี่ยน origin จะต้องเตรียมออฟไลน์ใหม่

ดูวิธีตรวจเทียบภาพและรายการที่ยังรอตรวจใน [QA](docs/qa.md) และที่มาของหน้าจอใน [Source map](docs/source-map.md)
