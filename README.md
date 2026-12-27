# Knowledge Base

เว็บเก็บเนื้อหาการเรียนรู้ระดับ ม.ปลายและมหาวิทยาลัย บทเรียนเป็นไฟล์ Markdown ไม่ต้องมีฐานข้อมูล

## เปิดเว็บในเครื่อง

ต้องมี Node.js 22.12 ขึ้นไป

```powershell
npm install
npm run dev
```

แล้วเปิด <http://localhost:4321/knowledge-base/>

## เพิ่มบทเรียน

1. คัดลอก `templates/lesson.md` ไปไว้ใน `src/content/lessons/<วิชา>/` แล้วตั้งชื่อไฟล์ ชื่อไฟล์จะเป็นที่อยู่ของหน้า
2. แก้ข้อมูลส่วนหัวและเขียนเนื้อหา
3. เปลี่ยน `draft: true` เป็น `false` เมื่อพร้อมเผยแพร่ (ฉบับร่างเห็นได้เฉพาะตอน `npm run dev`)

ใช้ Obsidian ได้โดยเปิดโฟลเดอร์ `src/content/lessons` เป็น vault แต่ลิงก์แบบ `[[...]]` จะไม่ทำงานบนเว็บ ให้ใช้ `[ข้อความ](/lessons/วิชา/ชื่อไฟล์/)`

| ข้อมูลส่วนหัว | ความหมาย |
|---|---|
| `title`, `summary` | ชื่อและสรุป |
| `level` | `highschool` หรือ `university` |
| `subject` | รหัสวิชาใน `src/config.ts` เช่น `math`, `biochemistry` |
| `order` | ลำดับในวิชา เลขน้อยมาก่อน |
| `tags` | คำที่ช่วยให้ค้นเจอ |
| `updated` | วันที่ปรับปรุง เช่น `2026-12-27` |

### วิดีโอ PDF และลิงก์

วางลิงก์ให้อยู่ลำพังในบรรทัดของตัวเอง โดยเว้นบรรทัดว่างด้านบนและด้านล่าง

```md
[ชื่อวิดีโอ](https://www.youtube.com/watch?v=WUvTyaaNkzM)

[ชื่อเอกสาร](/files/enzyme-kinetics.pdf)
```

วางไฟล์ PDF ไว้ใน `public/files/` และบันทึกสไลด์เป็น PDF ก่อน ลิงก์อื่น ๆ เขียนแบบ Markdown ปกติ

### แบบฝึกหัด

ดูตัวอย่างบล็อก `quiz` ใน `templates/lesson.md` ค่า `answer` คือลำดับของข้อที่ถูก เริ่มจาก 1 ถ้าข้อความมีเครื่องหมาย `:` ให้ครอบด้วย `"..."` คำตอบอยู่ในหน้าเว็บ จึงเหมาะกับการฝึกแต่ไม่เหมาะกับการสอบ

### ภาพและแอนิเมชัน 3D

ผู้อ่านลากเพื่อหมุนและกดหยุดได้ ใส่ได้สองแบบ ทั้งสองแบบต้องมี `title` ส่วน `caption` ไม่ใส่ก็ได้

**ไฟล์โมเดล** ส่งออกจาก Blender หรือโปรแกรมอื่นเป็น `.glb` แล้ววางใน `public/files/` แอนิเมชันในไฟล์จะเล่นเอง (ยังไม่รองรับไฟล์ที่บีบอัดด้วย Draco, Meshopt หรือ KTX2)

````md
```3d
model: /files/heart.glb
title: หัวใจมนุษย์
caption: ลากเพื่อดูด้านหลัง
```
````

**ฉากที่เขียนเอง** มีแถบเลื่อนปรับค่าได้ ดูตัวอย่างใน `src/three/scenes/spring.ts` ชื่อไฟล์คือชื่อฉาก

````md
```3d
scene: spring
title: มวลติดสปริง
```
````

**โมเดลแบบทีละระยะ** มีปุ่มเลือกระยะ แถบเลื่อน ป้ายชื่อ และคำอธิบายใต้ภาพ ดูตัวอย่างใน `src/three/scenes/mitosis.ts` ซึ่งเรียก `playSteps` จาก `src/three/stages.ts` ไฟล์ `.glb` ต้องมีวัตถุว่างชื่อ `stages` ที่มี custom property `marks` เป็น JSON ของเวลาแต่ละระยะ (วินาที) เช่น `{"g1": 0.5, "g2": 2.4}`

โมเดลการแบ่งเซลล์สร้างจากสคริปต์ แก้แล้วส่งออกใหม่ด้วย Blender 5.3

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --factory-startup --python blender/cell-division.py
```

ฉากหน้าแรกอยู่ใน `src/three/hero.ts` และรูปทรงของแต่ละกลุ่มวิชาอยู่ใน `src/three/shapes.ts`

## เปลี่ยนชื่อเว็บหรือเพิ่มวิชา

แก้ `src/config.ts`

## เว็บที่เชื่อมไว้

Microsearch 2.0, The Picture และ Pharrex ค้นรวมกับบทเรียนได้ หน้าค้นหาโหลดดัชนีสดจากแต่ละเว็บ เนื้อหาใหม่จึงขึ้นเองโดยไม่ต้องสร้างเว็บนี้ใหม่ แก้ชื่อ คำอธิบาย และวิชาที่แสดงได้ใน `sites` ของ `src/config.ts` ถ้าเพิ่มเว็บหรือเว็บใดเปลี่ยนรูปแบบไฟล์ดัชนี ให้แก้ `src/lib/sites.ts`

## ตรวจและสร้างเว็บ

```powershell
npm test
npm run check
npm run build
```

ผลลัพธ์อยู่ใน `dist/` ถ้าบทเรียนผิดรูปแบบ build จะหยุดและบอกชื่อไฟล์

## นำขึ้นออนไลน์

เว็บอยู่ที่ <https://kl3korawit777-ai.github.io/knowledge-base/> ทุกครั้งที่ push เข้า `main` GitHub จะตรวจ สร้าง และเผยแพร่เว็บให้เอง

```powershell
git add .
git commit -m "เพิ่มบทเรียน"
git push
```

ถ้าบทเรียนผิดรูปแบบ เว็บเดิมจะยังอยู่ ดูสาเหตุได้ที่แท็บ Actions ของ repo

repo นี้เป็นสาธารณะ ทุกคนจึงเห็นไฟล์ทั้งหมด รวมถึงบทเรียนที่ตั้ง `draft: true`

ถ้าเปลี่ยนชื่อ repo หรือใช้โดเมนของตัวเอง ให้แก้ `site` และ `base` ใน `astro.config.ts` ส่วนลิงก์ในบทเรียนเขียนขึ้นต้นด้วย `/` เหมือนเดิม

## หมายเหตุเรื่องเวอร์ชัน

ใช้ Astro 6 เพราะ Smart App Control ของ Windows บล็อกคอมไพเลอร์ของ Astro 7 (`astro.win32-x64-msvc.node`) เมื่อ Windows ยอมรับไฟล์นี้แล้ว ให้อัปเกรดด้วย `npm i astro@7 @astrojs/markdown-remark@latest`
