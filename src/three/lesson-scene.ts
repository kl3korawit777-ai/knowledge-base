import type { Stage } from './stage';

export interface LessonContext extends Stage {
  /** เพิ่มแถบเลื่อนใต้ภาพ คืนฟังก์ชันอ่านค่าปัจจุบัน */
  slider(label: string, options: { min: number; max: number; value: number; step?: number; unit?: string }, onInput?: () => void): () => number;
  button(label: string, onClick: () => void): void;
  /** ข้อความสรุปค่าใต้ภาพ */
  readout(text: string): void;
}

/** ไฟล์ใน src/three/scenes/ ต้อง export default ฟังก์ชันชนิดนี้ */
export type LessonScene = (ctx: LessonContext) => void | Promise<void>;
