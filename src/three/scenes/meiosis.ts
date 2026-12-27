import type { LessonScene } from '../lesson-scene';
import type { Phase } from '../cell-counts';
import { playSteps, type Step } from '../stages';
import { count } from './mitosis';

const zoom: Partial<Record<Phase, number>> = { g2: 1.5, prophase1: 1.5, crossing: 1.8, metaphase1: 1.5, anaphase1: 1.3 };
const step = (key: Phase, name: string, text: string, labels?: Step['labels']): Step => ({ key, name, text: `${text}\n${count(key)}`, labels, zoom: zoom[key] });

export const steps: Step[] = [
  step('g2', 'G2', 'DNA จำลองแล้วหนึ่งครั้งในระยะ S และจะไม่จำลองอีกจนจบไมโอซิส II'),
  step('prophase1', 'เข้าคู่', 'Prophase I: โครโมโซมคู่เหมือนมาแนบกัน (synapsis) หนึ่งคู่มีสี่โครมาทิด เรียกว่า tetrad', [
    ['คู่เหมือนคู่ที่ 1', ['chromatid_long_mother_a', 'chromatid_long_father_a'], [0, 0.32, 0]],
    ['คู่เหมือนคู่ที่ 2', ['chromatid_short_mother_a', 'chromatid_short_father_a'], [0, -0.34, 0]],
  ]),
  step('crossing', 'Crossing over', 'Prophase I: โครมาทิดของแท่งจากแม่และแท่งจากพ่อไขว้กันแล้วแลกชิ้นส่วน จุดที่ไขว้เรียกว่า chiasma', [
    ['chiasma', ['chromatid_short_father_a', 'chromatid_short_mother_b'], [0, -0.21, 0]],
  ]),
  step('metaphase1', 'Metaphase I', 'คู่เหมือนเรียงเป็นคู่กลางเซลล์ แท่งไหนหันไปขั้วใดเป็นแบบสุ่มและแต่ละคู่ไม่ขึ้นต่อกัน สังเกตปลายแขนที่สลับสีแล้ว', [
    ['ปลายแขนที่แลกแล้ว', ['recombinant_short_father_a', 'recombinant_short_mother_b'], [0, -0.27, 0]],
  ]),
  step('anaphase1', 'Anaphase I', 'คู่เหมือนแยกจากกัน ซิสเตอร์โครมาทิดยังติดกันและไปขั้วเดียวกัน', [
    ['ซิสเตอร์ยังติดกัน', ['chromatid_long_father_a', 'recombinant_long_father_b'], [0, 0.26, 0]],
  ]),
  step('telophase1', 'จบไมโอซิส I', 'ได้สองเซลล์ จำนวนชุดโครโมโซมลดจาก 2n เหลือ n แต่ละแท่งยังมีสองโครมาทิด'),
  step('prophase2', 'Prophase II', 'สร้างสปินเดิลชุดใหม่ในแต่ละเซลล์โดยไม่มีระยะ S คั่น'),
  step('metaphase2', 'Metaphase II', 'โครโมโซมเรียงแถวเดียวกลางเซลล์แต่ละเซลล์ เหมือนไมโทซิสแต่มีเพียงชุดเดียว'),
  step('anaphase2', 'Anaphase II', 'ซิสเตอร์โครมาทิดแยกจากกันไปคนละขั้ว'),
  step('gametes', 'ได้ 4 เซลล์', 'เทียบสีของแท่งและปลายแขน จะเห็นว่าไม่มีสองเซลล์ใดเหมือนกัน'),
];

export default (async (ctx) => playSteps(ctx, '/files/meiosis.glb', steps, 0.92)) satisfies LessonScene;
