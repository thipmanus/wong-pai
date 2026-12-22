# ที่มาของหน้าจอ

ต้นฉบับอยู่ใน `WongPai-Handoff/prototypes` ไฟล์ในตารางระบุส่วนที่ย้ายเข้า production เทียบภาพจาก HTML ต้นฉบับที่ viewport และ fixture เดียวกัน

| Route | HTML ต้นฉบับ | ส่วนที่ใช้ |
|---|---|---|
| `#/` | WongPai | `#hub`, tile, ภาพไพ่และ D20 |
| `#/game/01` | WongPai | `#game1`, SVG, dialog และ engine 200 กฎ |
| `#/game/02` | WongPai | `#poles`, polygon D20, สี่ดอก, สกิล J/Q/K และ dialog |
| `#/game/03` | LiamJad | กริดอาชีพ ภาพ sprite การ์ด และ dialog |
| `#/game/04` | RiangJai | การ์ดโจทย์ ช่วง MIN/MAX ลำดับ 1,000 โจทย์และ dialog |
| `#/game/05` | ThaewTaek | วงรอบ ความจุแถว ตัวอย่างโต้ตอบและสรุป |
| `#/game/06` | LakMuengPaiDuai | ไพ่สกิล ตัวอย่างผลซ้อนและสรุป |
| `#/game/07` | PhuakMueng | ตัวอย่างทายสี หักล้าง 10 สลับไพ่และสรุป |
| `#/game/08` | SamDaiSiPlon | ตัวอย่างต่ำ/สูง/กลางและกติกาใบที่สี่ |
| `#/game/09` | KhraiFangWai | ตัวนับ Bid ภาพกะโหลกและ dialog กับดัก |
| `#/game/10` | ChueKuDi | ธีมม่วง ตารางคำตอบและวงที่นั่ง |
| `#/guide` | WongPai-Guide | จำนวนคน รายการพับ สุ่มที่นั่งและพิมพ์ |

ส่วนที่เพิ่มตาม DESIGN.md ได้แก่ หน้าล็อก ลิงก์คู่มือและล็อกบน Hub ปุ่มกลับ Hub ในเกมหรือคู่มือ แสดงจำนวนคนจริง และข้อความแจ้งสถานะระบบ
