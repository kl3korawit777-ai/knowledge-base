---
title: "โครงสร้างเซลล์: เซลล์สัตว์และเซลล์พืช"
summary: ดูออร์แกเนลล์แต่ละชนิดในเซลล์ 3 มิติ รู้หน้าที่ และแยกให้ออกว่าอะไรมีเฉพาะในเซลล์พืชหรือเซลล์สัตว์
level: highschool
subject: biology
order: 1
tags: [เซลล์, ออร์แกเนลล์, เซลล์พืช, เซลล์สัตว์, นิวเคลียส, ไมโทคอนเดรีย, organelle, cell]
updated: 2026-12-27
draft: false
---

บทนี้เปิดดูว่าข้างในเซลล์มีอะไร แต่ละส่วนทำหน้าที่อะไร และเซลล์สัตว์ต่างจากเซลล์พืชตรงไหน

## ทฤษฎีเซลล์

- **Hooke** (ค.ศ. 1665) ตั้งคำว่า cell จากการดูจุกไม้คอร์ก
- **Leeuwenhoek** เห็นสิ่งมีชีวิตเซลล์เดียว
- **Schleiden และ Schwann** เสนอทฤษฎีเซลล์ปลายทศวรรษ 1830

ทฤษฎีเซลล์มีสาระสามข้อ ([OpenStax 4.1](https://openstax.org/books/biology-2e/pages/4-1-studying-cells))

1. สิ่งมีชีวิตประกอบด้วยเซลล์อย่างน้อยหนึ่งเซลล์
2. เซลล์เป็นหน่วยพื้นฐานของสิ่งมีชีวิต
3. เซลล์ใหม่มาจากเซลล์เดิม ข้อนี้มักยกให้ Virchow (ค.ศ. 1855) ([Wikipedia](https://en.wikipedia.org/wiki/Cell_theory))

## เซลล์สองแบบ

| | โพรแคริโอต | ยูแคริโอต |
|---|---|---|
| ขนาด | 0.1–5.0 µm | ใหญ่กว่า ราว 10–100 µm |
| เยื่อหุ้มนิวเคลียส | ไม่มี | มี |
| ออร์แกเนลล์ที่มีเยื่อหุ้ม | ไม่มี | มี |
| ไรโบโซม | **มี** ชนิด 70S | 80S ในไซโทพลาซึม และ 70S ในไมโทคอนเดรียกับคลอโรพลาสต์ |
| DNA | โครโมโซมวงกลม | โครโมโซมเส้นตรง พันรอบฮิสโตน |
| ตัวอย่าง | แบคทีเรีย อาร์เคีย | โพรทิสต์ ฟังไจ พืช สัตว์ |

ที่มา: [OpenStax 4.2](https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells), [4.3](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells) และเรื่องไรโบโซมจาก [Microbiology 3.3](https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells), [3.4](https://openstax.org/books/microbiology/pages/3-4-unique-characteristics-of-eukaryotic-cells)

![แผนภาพเซลล์โพรแคริโอต มี DNA ในบริเวณ nucleoid ไรโบโซม เยื่อหุ้มเซลล์ และผนังเซลล์](./prokaryote.jpg)
เซลล์โพรแคริโอต: DNA อยู่ในบริเวณ nucleoid ไม่มีเยื่อหุ้มนิวเคลียส แต่มีไรโบโซม
*ภาพ: OpenStax, Biology 2e, CC BY-NC-SA 4.0*

### ทำไมเซลล์จึงเล็ก

เมื่อเซลล์ใหญ่ขึ้น อัตราส่วนพื้นที่ผิวต่อปริมาตรจะลดลง การแพร่จึงไม่พอ ([OpenStax 4.2](https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells)) ถ้าให้เซลล์เป็นลูกบาศก์ด้าน $a$

$$
\frac{\text{พื้นที่ผิว}}{\text{ปริมาตร}}=\frac{6a^2}{a^3}=\frac{6}{a}
$$

ด้าน 1, 2 และ 3 หน่วย ได้อัตราส่วน 6:1, 3:1 และ 2:1 ตามลำดับ

## ดูข้างในเซลล์

สลับระหว่างเซลล์สัตว์กับเซลล์พืช แล้วลองเลือกส่วนที่เซลล์นั้นไม่มีด้วย

```3d
scene: cell-structure
title: เซลล์สัตว์และเซลล์พืชผ่าครึ่ง
caption: เป็นแผนภาพ ขนาด สี และจำนวนไม่ตรงของจริง เช่น ไรโบโซมถูกขยายให้มองเห็น ลากเพื่อหมุน เครื่องหมาย † คือยังไม่พบแหล่งอ้างอิงที่ยืนยันโดยตรง
```

## หน้าที่ของแต่ละส่วน

| โครงสร้าง | เยื่อหุ้ม | หน้าที่ | พบในหรือจุดหลอก |
|---|---|---|---|
| นิวเคลียส | 2 ชั้น มีรู | เก็บ DNA มี**นิวคลีโอลัส**ประกอบไรโบโซม | เม็ดเลือดแดงคนที่โตเต็มที่และ sieve tube ไม่มี |
| ไรโบโซม | **ไม่มี** | สังเคราะห์โปรตีน | แบบอิสระสร้างโปรตีนใช้ในเซลล์ แบบเกาะ RER สร้างโปรตีนส่งออก โปรตีนของเยื่อ และของไลโซโซม |
| RER | 1 ชั้น | ดัดแปรโปรตีน สร้างฟอสโฟลิพิดของเยื่อ | มีมากในเซลล์หลั่งเอนไซม์และพลาสมาเซลล์ |
| SER | 1 ชั้น | สร้างลิพิดและสเตอรอยด์ กำจัดพิษ เก็บ Ca²⁺ | มีมากในตับ อัณฑะ รังไข่ และกล้ามเนื้อ |
| กอลจิ (Golgi) | 1 ชั้น | คัดแยก ติดฉลาก บรรจุ และส่ง | สร้าง cell plate |
| ไลโซโซม | 1 ชั้น | ย่อยสารโมเลกุลใหญ่ ออร์แกเนลล์เก่า และเชื้อโรค | เซลล์สัตว์ |
| เพอรอกซิโซม | 1 ชั้น | สลายกรดไขมัน กรดอะมิโน และสารพิษ | มี catalase สลาย H₂O₂ |
| ไมโทคอนเดรีย | 2 ชั้น | หายใจระดับเซลล์ สร้าง ATP ส่วนใหญ่ | **เซลล์พืชก็มี** มี DNA เอง |
| คลอโรพลาสต์ | 2 ชั้น และมีไทลาคอยด์ | สังเคราะห์ด้วยแสง | เซลล์รากไม่มี † |
| แวคิวโอล | 1 ชั้น (tonoplast) | สะสมสาร ขยายได้โดยไม่ต้องเพิ่มไซโทพลาซึม | มีแบบ food, contractile และ central |
| เซนทริโอล | ไม่มี | จัดไมโครทิวบูล เซนโทรโซมมีเซนทริโอล 2 อันตั้งฉากกัน | พืชและฟังไจส่วนใหญ่ไม่มี แต่ยังสร้าง spindle ได้ |
| ผนังเซลล์ | ไม่ใช่เยื่อ | ปกป้อง ค้ำจุน และคงรูป | พืชเป็น cellulose ฟังไจเป็น chitin แบคทีเรียเป็น peptidoglycan |

† ยังไม่พบแหล่งอ้างอิงที่ยืนยันข้อความนี้โดยตรง

**ที่มาของตาราง**

- หน้าที่และเยื่อหุ้ม: [OpenStax 4.3](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells), [4.4](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins)
- cell plate และเซนทริโอลในพืชกับฟังไจ: [OpenStax 10.2](https://openstax.org/books/biology-2e/pages/10-2-the-cell-cycle)
- เซลล์ที่ไม่มีนิวเคลียส: [OpenStax 40.2](https://openstax.org/books/biology-2e/pages/40-2-components-of-the-blood), [30.2](https://openstax.org/books/biology-2e/pages/30-2-stems)
- ไรโบโซมอิสระกับไรโบโซมที่เกาะ RER และ catalase: [Microbiology 3.4](https://openstax.org/books/microbiology/pages/3-4-unique-characteristics-of-eukaryotic-cells)
- เซลล์ที่มี SER มาก และเอนไซม์ของไลโซโซม: [Wikipedia: Endoplasmic reticulum](https://en.wikipedia.org/wiki/Endoplasmic_reticulum)
- พลาสมาเซลล์: [Wikipedia: Plasma cell](https://en.wikipedia.org/wiki/Plasma_cell)
- tonoplast และชนิดของแวคิวโอล: [Wikipedia: Vacuole](https://en.wikipedia.org/wiki/Vacuole)
- ชนิดของผนังเซลล์: [OpenStax 4.2](https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells), [4.3](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells), [24.1](https://openstax.org/books/biology-2e/pages/24-1-characteristics-of-fungi)

![แผนภาพเซลล์พืชพร้อมชื่อส่วนประกอบภาษาอังกฤษ](./plant-cell.png)
เซลล์พืชพร้อมชื่อส่วนประกอบ
*ภาพ: OpenStax, Biology 2e, CC BY-NC-SA 4.0*

### เทียบเซลล์สัตว์กับเซลล์พืช

ตารางนี้จัดจากคอลัมน์สุดท้ายของตารางข้างบน

| โครงสร้าง | เซลล์สัตว์ | เซลล์พืช |
|---|---|---|
| ผนังเซลล์ | ไม่มี | **มี** เป็น cellulose |
| คลอโรพลาสต์ | ไม่มี | **มี** แต่เซลล์รากไม่มี † |
| เซนทริโอล | **มี** | ไม่มี |
| ไมโทคอนเดรีย | มี | มี |

### เซนทริโอลกับ spindle

แหล่งอ้างอิงพูดเรื่องนี้ไม่ตรงกัน [OpenStax 10.2](https://openstax.org/books/biology-2e/pages/10-2-the-cell-cycle) ระบุว่าเซนโทรโซมเป็นต้นกำเนิดของ spindle แต่ [OpenStax บท 4](https://openstax.org/books/biology-2e/pages/4-chapter-summary) ระบุว่าบทบาทของเซนทริโอลต่อการแบ่งเซลล์ยังไม่ชัด ส่วนตำราไทยมักตอบว่าเซนทริโอลเกี่ยวกับการสร้าง spindle †

## เส้นทางของโปรตีนที่ส่งออก

**ไรโบโซม → RER → ถุงลำเลียง (vesicle) → กอลจิ → ถุงลำเลียง → เยื่อหุ้มเซลล์** ขั้นสุดท้ายที่ปล่อยออกนอกเซลล์เรียกว่า exocytosis ([OpenStax 4.4](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins), [5.4](https://openstax.org/books/biology-2e/pages/5-4-bulk-transport))

![โปรตีนเดินทางจาก RER ผ่านถุงลำเลียงไปกอลจิ แล้วไปเยื่อหุ้มเซลล์](./endomembrane.png)
เส้นทางจาก RER ผ่านถุงลำเลียงและกอลจิไปเยื่อหุ้มเซลล์
*ภาพ: modification of work by Magnus Manske ใน OpenStax, Biology 2e, CC BY-NC-SA 4.0*

**ระบบเยื่อภายใน** (endomembrane system) ได้แก่ เยื่อหุ้มนิวเคลียส ER กอลจิ ไลโซโซม ถุงลำเลียง และเยื่อหุ้มเซลล์ **ไมโทคอนเดรีย คลอโรพลาสต์ และเพอรอกซิโซมไม่นับ** ([OpenStax 4.4](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins), [Microbiology 3.4](https://openstax.org/books/microbiology/pages/3-4-unique-characteristics-of-eukaryotic-cells))

## ไมโทคอนเดรียและคลอโรพลาสต์

![ภาพถ่ายภายในไมโทคอนเดรียจากกล้องจุลทรรศน์อิเล็กตรอน](./mitochondrion.jpg)
ภายในไมโทคอนเดรีย การดูโครงสร้างระดับนี้ใช้กล้องจุลทรรศน์อิเล็กตรอนแบบส่องผ่าน (TEM)
*ภาพ: modification of work by Matthew Britton; scale-bar data from Matt Russell ใน OpenStax, Biology 2e, CC BY-NC-SA 4.0*

![แผนภาพคลอโรพลาสต์ เห็นเยื่อสองชั้นและไทลาคอยด์ข้างใน](./chloroplast.jpg)
คลอโรพลาสต์ มีเยื่อสองชั้นและไทลาคอยด์ข้างใน
*ภาพ: OpenStax, Biology 2e, CC BY-NC-SA 4.0*

**Endosymbiosis (เนื้อหาเสริม)** หลักฐานคือไมโทคอนเดรียและคลอโรพลาสต์มี DNA วงกลม มีไรโบโซม 70S มีเยื่อสองชั้น และแบ่งตัวเองได้แบบ binary fission ([OpenStax 23.1](https://openstax.org/books/biology-2e/pages/23-1-eukaryotic-origins), [Microbiology 3.4](https://openstax.org/books/microbiology/pages/3-4-unique-characteristics-of-eukaryotic-cells))

## ไซโทสเกเลตันและรอยต่อระหว่างเซลล์

| ไซโทสเกเลตัน | โปรตีน | เส้นผ่านศูนย์กลาง | หน้าที่ |
|---|---|---|---|
| Microfilament | actin | ราว 7 nm | ทำงานกับ myosin ให้เคลื่อนไหว และคงรูป |
| Intermediate filament | เช่น keratin | ราว 8–12 nm | รับแรงดึง ยึดนิวเคลียส |
| Microtubule | tubulin | ราว 25 nm | ต้านแรงอัด เป็นรางลำเลียง สร้าง spindle ซิเลีย และแฟลเจลลัม |

ที่มา: [OpenStax 4.5](https://openstax.org/books/biology-2e/pages/4-5-the-cytoskeleton) ส่วนช่วง 8–12 nm มาจาก [Wikipedia: Cytoskeleton](https://en.wikipedia.org/wiki/Cytoskeleton)

- **9+2** คือการเรียงไมโครทิวบูลในซิเลียและแฟลเจลลัมของยูแคริโอต ([OpenStax 4.5](https://openstax.org/books/biology-2e/pages/4-5-the-cytoskeleton))
- **9+0** † (9 triplet) คือการเรียงในเซนทริโอลและ basal body ([Wikipedia: Centriole](https://en.wikipedia.org/wiki/Centriole), [Basal body](https://en.wikipedia.org/wiki/Basal_body))

รอยต่อระหว่างเซลล์ ([OpenStax 4.6](https://openstax.org/books/biology-2e/pages/4-6-connections-between-cells-and-cellular-activities))

- **Tight junction** กันรั่ว
- **Desmosome** ยึดเป็นจุด
- **Gap junction** (สัตว์) และ **plasmodesmata** (พืช) เป็นช่องสื่อสาร

## จุดที่มักสับสน

| มักเข้าใจผิด | ที่ถูก |
|---|---|
| พืชไม่มีไมโทคอนเดรีย หรือหายใจเฉพาะกลางคืน | มี และหายใจตลอด 24 ชั่วโมง |
| โพรแคริโอตไม่มีไรโบโซม | มี ชนิด 70S |
| เซลล์พืชไม่มีเซนทริโอลจึงแบ่งเซลล์ไม่ได้ | แบ่งได้และสร้าง spindle ได้ ดูบท[การแบ่งเซลล์](/lessons/biology/cell-division/) |
| ผนังเซลล์คัดเลือกสารผ่าน | ผนังเซลล์ยอมให้น้ำและสารโมเลกุลเล็กผ่านเกือบทั้งหมด **เยื่อหุ้มเซลล์**เป็นตัวคัดเลือก † |

## แบบฝึกหัด

```quiz
- question: ออร์แกเนลล์ใดมีเยื่อหุ้มสองชั้นและมี DNA ของตัวเอง
  choices: ["กอลจิและไลโซโซม", "ไมโทคอนเดรียและคลอโรพลาสต์", "นิวเคลียสและไรโบโซม", "RER และ SER"]
  answer: 2
  explain: นิวเคลียสมีเยื่อสองชั้นเหมือนกัน แต่ไรโบโซมไม่มีเยื่อหุ้ม ตัวเลือกที่ถูกทั้งคู่จึงมีข้อเดียว
- question: โปรตีนที่เซลล์ส่งออกเดินทางตามลำดับใด
  choices: ["กอลจิ → RER → ถุงลำเลียง → เยื่อหุ้มเซลล์", "RER → ถุงลำเลียง → กอลจิ → ถุงลำเลียง → เยื่อหุ้มเซลล์", "SER → ไมโทคอนเดรีย → กอลจิ → เยื่อหุ้มเซลล์", "นิวเคลียส → ไลโซโซม → เยื่อหุ้มเซลล์"]
  answer: 2
  explain: โปรตีนสร้างที่ RER ไปคัดแยกที่กอลจิ แล้วออกจากเซลล์ด้วย exocytosis
- question: โครงสร้างใดพบได้ทั้งในแบคทีเรียและเซลล์สัตว์
  choices: ["ไรโบโซม", "นิวเคลียส", "ไมโทคอนเดรีย", "กอลจิ"]
  answer: 1
  explain: ไรโบโซมไม่มีเยื่อหุ้มและพบในเซลล์ทุกแบบ ต่างกันที่ขนาด 70S กับ 80S
- question: เซลล์หนึ่งมีผนังเซลล์และไมโทคอนเดรีย แต่ไม่มีเซนทริโอล เซลล์นี้น่าจะเป็นเซลล์ใด
  choices: ["แบคทีเรีย", "เซลล์สัตว์", "เซลล์พืช", "เม็ดเลือดแดงของคน"]
  answer: 3
  explain: แบคทีเรียมีผนังเซลล์แต่ไม่มีไมโทคอนเดรีย ส่วนเซลล์สัตว์ไม่มีผนังเซลล์
- question: เซลล์ที่หลั่งโปรตีนจำนวนมากควรมีออร์แกเนลล์ใดมากเป็นพิเศษ
  choices: ["SER", "RER", "เพอรอกซิโซม", "เซนทริโอล"]
  answer: 2
  explain: ไรโบโซมบน RER สร้างโปรตีนที่จะส่งออก เซลล์ที่หลั่งโปรตีนจึงมี RER มาก
- question: เซลล์รูปลูกบาศก์ด้าน 4 µm มีอัตราส่วนพื้นที่ผิวต่อปริมาตรเท่าใด (ต่อ µm)
  choices: ["0.67", "1.5", "4", "6"]
  answer: 2
  explain: 6 ÷ 4 = 1.5 ตรวจได้จากพื้นที่ผิว 96 หารด้วยปริมาตร 64
- question: ข้อใดไม่อยู่ในระบบเยื่อภายใน
  choices: ["เยื่อหุ้มนิวเคลียส", "กอลจิ", "ไลโซโซม", "ไมโทคอนเดรีย"]
  answer: 4
  explain: ไมโทคอนเดรีย คลอโรพลาสต์ และเพอรอกซิโซมไม่นับอยู่ในระบบนี้
- question: ข้อใดเป็นหลักฐานของทฤษฎีเอนโดซิมไบโอซิส
  choices: ["ไมโทคอนเดรียมี DNA วงกลมและไรโบโซม 70S", "นิวเคลียสมีรูที่เยื่อหุ้ม", "กอลจิคัดแยกและติดฉลากโปรตีน", "เซลล์พืชมีผนังเซลล์"]
  answer: 1
  explain: หลักฐานคือเยื่อสองชั้น DNA วงกลม ไรโบโซม 70S และการแบ่งแบบ binary fission
```
