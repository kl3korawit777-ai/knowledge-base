export type CellKind = 'animal' | 'plant';

export interface CellPart {
  /** ตรงกับชื่อวัตถุในโมเดล: <animal|plant>_<key>_<ลำดับ> */
  key: string;
  name: string;
  text: string;
  /** ชนิดของเซลล์ที่มีส่วนนี้ */
  cells: CellKind[];
  /** อธิบายเมื่อเลือกส่วนนี้ในเซลล์ที่ไม่มี */
  missing?: string;
}

const both: CellKind[] = ['animal', 'plant'];

export const cellParts: CellPart[] = [
  { key: 'nucleus', name: 'นิวเคลียส', cells: both, text: 'เก็บ DNA มีเยื่อหุ้มสองชั้นและมีรูให้สารผ่าน ก้อนเข้มข้างในคือนิวคลีโอลัส ซึ่งประกอบไรโบโซม' },
  { key: 'ribosomes', name: 'ไรโบโซม', cells: both, text: 'สังเคราะห์โปรตีน ไม่มีเยื่อหุ้ม ที่เห็นนี้คือแบบอิสระ สร้างโปรตีนใช้ในเซลล์ ส่วนแบบที่เกาะ RER สร้างโปรตีนส่งออก โปรตีนของเยื่อ และของไลโซโซม' },
  { key: 'rer', name: 'RER', cells: both, text: 'เอนโดพลาสมิกเรติคูลัมแบบผิวขรุขระ มีไรโบโซมเกาะ ดัดแปรโปรตีนและสร้างฟอสโฟลิพิดของเยื่อ' },
  { key: 'ser', name: 'SER', cells: both, text: 'เอนโดพลาสมิกเรติคูลัมแบบผิวเรียบ สร้างลิพิดและสเตอรอยด์ กำจัดพิษ และเก็บ Ca²⁺' },
  { key: 'golgi', name: 'กอลจิ', cells: both, text: 'คัดแยก ติดฉลาก บรรจุ และส่ง ในเซลล์พืชยังสร้าง cell plate' },
  { key: 'vesicles', name: 'ถุงลำเลียง', cells: both, text: 'ขนโปรตีนส่งออกจาก RER ไปกอลจิ และจากกอลจิไปเยื่อหุ้มเซลล์' },
  { key: 'mitochondria', name: 'ไมโทคอนเดรีย', cells: both, text: 'หายใจระดับเซลล์ สร้าง ATP ส่วนใหญ่ มีเยื่อสองชั้นและมี DNA เอง พบทั้งในเซลล์สัตว์และเซลล์พืช' },
  { key: 'peroxisomes', name: 'เพอรอกซิโซม', cells: both, text: 'สลายกรดไขมัน กรดอะมิโน และสารพิษ มี catalase สลาย H₂O₂' },
  { key: 'cytoskeleton', name: 'ไซโทสเกเลตัน', cells: both, text: 'มี microfilament, intermediate filament และ microtubule ภาพนี้แสดงเฉพาะ microtubule ซึ่งต้านแรงอัดและเป็นรางลำเลียง' },
  { key: 'membrane', name: 'เยื่อหุ้มเซลล์', cells: both, text: 'เป็นตัวคัดเลือกสารที่ผ่านเข้าออกเซลล์ †' },
  { key: 'lysosomes', name: 'ไลโซโซม', cells: ['animal'], text: 'ย่อยสารโมเลกุลใหญ่ ออร์แกเนลล์เก่า และเชื้อโรค', missing: 'ไลโซโซมเป็นออร์แกเนลล์ของเซลล์สัตว์' },
  { key: 'centrosome', name: 'เซนทริโอล', cells: ['animal'], text: 'จัดไมโครทิวบูล เซนโทรโซมมีเซนทริโอล 2 อันตั้งฉากกัน แต่ละอันเรียงแบบ 9+0 † (9 triplet)', missing: 'พืชไม่มีเซนทริโอล แต่ยังสร้าง spindle และแบ่งเซลล์ได้' },
  { key: 'wall', name: 'ผนังเซลล์', cells: ['plant'], text: 'ปกป้อง ค้ำจุน และคงรูป ผนังเซลล์พืชเป็น cellulose', missing: 'เซลล์สัตว์ไม่มีผนังเซลล์' },
  { key: 'chloroplasts', name: 'คลอโรพลาสต์', cells: ['plant'], text: 'สังเคราะห์ด้วยแสง มีเยื่อสองชั้นและไทลาคอยด์ข้างใน มี DNA เอง เซลล์รากไม่มีคลอโรพลาสต์ †', missing: 'เซลล์สัตว์ไม่มีคลอโรพลาสต์ จึงสังเคราะห์ด้วยแสงไม่ได้' },
  { key: 'vacuole', name: 'เซนทรัลแวคิวโอล', cells: ['plant'], text: 'สะสมสาร และขยายได้โดยไม่ต้องเพิ่มไซโทพลาซึม เยื่อหุ้มชั้นเดียวชื่อ tonoplast', missing: 'เซลล์สัตว์ไม่มีเซนทรัลแวคิวโอลขนาดใหญ่' },
];
