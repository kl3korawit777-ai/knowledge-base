import type { Vector3 } from 'three';
import type { Stage } from './stage';

export interface LessonContext extends Stage {
  /** เพิ่มแถบเลื่อนใต้ภาพ คืนฟังก์ชันอ่านค่าปัจจุบัน ใช้ format แทน unit ถ้าค่าเป็นข้อความ */
  slider(
    label: string,
    options: { min: number; max: number; value: number; step?: number; unit?: string; format?: (value: number) => string },
    onInput?: () => void,
  ): (() => number) & { set(value: number): void };
  button(label: string, onClick: () => void): void;
  /** กลุ่มปุ่มที่เลือกได้ทีละปุ่ม คืนฟังก์ชันที่ทำเครื่องหมายว่าเลือกปุ่มใดอยู่ */
  choices(label: string, names: string[], onPick: (index: number) => void): (index: number) => void;
  /** ป้ายชื่อที่ตามจุดในภาพ at เขียนพิกัดโลกลงใน out และคืน false เมื่อต้องซ่อน เรียกฟังก์ชันที่คืนมาทุกเฟรม */
  label(text: string, at: (out: Vector3) => boolean): () => void;
  /** ข้อความสรุปใต้ภาพ ขึ้นบรรทัดใหม่ด้วย \n */
  readout(text: string, title?: string): void;
}

/** ไฟล์ใน src/three/scenes/ ต้อง export default ฟังก์ชันชนิดนี้ */
export type LessonScene = (ctx: LessonContext) => void | Promise<void>;
