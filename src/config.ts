/** ชื่อเว็บและหมวดวิชา: แก้ที่ไฟล์นี้ไฟล์เดียว */
export const site = {
  name: 'Knowledge Base',
  description: 'บทเรียน เอกสาร วิดีโอ และแบบฝึกหัด สำหรับ ม.ปลายและมหาวิทยาลัย',
};

export const levels = {
  highschool: 'ม.ปลาย',
  university: 'มหาวิทยาลัย',
} as const;
export type Level = keyof typeof levels;

export const kinds = {
  video: 'มีวิดีโอ',
  pdf: 'มีเอกสาร PDF',
  quiz: 'มีแบบฝึกหัด',
  '3d': 'มีภาพ 3D',
} as const;
export type Kind = keyof typeof kinds;

/** color ต้องเป็นหนึ่งใน pink, yellow, green, blue (กำหนดค่าสีใน global.css และรูปทรงของฉากหน้าแรกใน src/three/hero.ts) */
export const groups = [
  {
    name: 'วิทย์-คณิต',
    color: 'blue',
    subjects: { math: 'คณิตศาสตร์', physics: 'ฟิสิกส์', chemistry: 'เคมี', biology: 'ชีววิทยา' },
  },
  {
    name: 'ภาษาและสังคม',
    color: 'pink',
    subjects: { thai: 'ภาษาไทย', english: 'ภาษาอังกฤษ', social: 'สังคมศึกษา', history: 'ประวัติศาสตร์' },
  },
  {
    name: 'สุขภาพและชีวการแพทย์',
    color: 'green',
    subjects: { health: 'สุขศึกษา', anatomy: 'กายวิภาคศาสตร์', biochemistry: 'ชีวเคมี', pharmacology: 'เภสัชวิทยา' },
  },
  {
    name: 'คอมพิวเตอร์และธุรกิจ',
    color: 'yellow',
    subjects: { programming: 'การเขียนโปรแกรม', data: 'วิทยาการข้อมูล', economics: 'เศรษฐศาสตร์', finance: 'การเงิน' },
  },
] as const;

/** เว็บอื่นที่เชื่อมไว้: ค้นรวมกันได้ และแสดงในหน้าวิชาที่ระบุ (วิธีอ่านข้อมูลอยู่ใน src/lib/sites.ts) */
export const sites = [
  {
    id: 'microsearch',
    name: 'Microsearch 2.0',
    url: 'https://kl3korawit777-ai.github.io/microsearch2/',
    description: 'สำรวจสิ่งมีชีวิต 6 กลุ่ม ตั้งแต่โดเมนจนถึงชนิด',
    subjects: ['biology'],
  },
  {
    id: 'picture',
    name: 'The Picture',
    url: 'https://kl3korawit777-ai.github.io/the-picture/',
    description: 'บทความการแพทย์ เทคโนโลยีชีวภาพ และเทคโนโลยี',
    subjects: ['biology', 'health', 'data'],
  },
  {
    id: 'pharrex',
    name: 'Pharrex',
    url: 'https://kl3korawit777-ai.github.io/drug-info/',
    description: 'ฐานข้อมูลยาเพื่อการศึกษา สรรพคุณ ผลข้างเคียง และปฏิกิริยาระหว่างยา',
    subjects: ['pharmacology', 'health'],
  },
] as const;

export const subjects = groups.flatMap((group) =>
  Object.entries(group.subjects).map(([id, name]) => ({ id, name, group: group.name, color: group.color })),
);
export type Subject = (typeof subjects)[number];

export function getSubject(id: string): Subject {
  const found = subjects.find((s) => s.id === id);
  if (!found) throw new Error(`ไม่รู้จักวิชา "${id}" (เพิ่มได้ใน src/config.ts)`);
  return found;
}
