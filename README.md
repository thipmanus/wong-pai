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
