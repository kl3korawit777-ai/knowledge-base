import { cellCounts, type Phase } from '../cell-counts';
import type { LessonScene } from '../lesson-scene';
import { playSteps, type Step } from '../stages';

/** บรรทัดสรุปจำนวนของเซลล์ในโมเดล (2n = 4) */
export const count = (phase: Phase) => {
  const { chromosomes, molecules, c, cells } = cellCounts(phase, 2);
  return `${cells > 1 ? `มี ${cells} เซลล์ แต่ละเซลล์มี` : 'ในเซลล์มี'}โครโมโซม ${chromosomes} แท่ง DNA ${molecules} โมเลกุล (${c}C)`;
};
const zoom: Partial<Record<Phase, number>> = { g1: 1.5, g2: 1.5, prophase: 1.5, prometaphase: 1.5, metaphase: 1.5, anaphase: 1.3, telophase: 1.1 };
const step = (key: Phase, name: string, text: string, labels?: Step['labels']): Step => ({ key, name, text: `${text}\n${count(key)}`, labels, zoom: zoom[key] });

export const steps: Step[] = [
  step('g1', 'G1', 'เซลล์โตขึ้น โครโมโซมยังคลายเป็นเส้นบาง แต่ละแท่งมีโครมาทิดเดียว', [
    ['เยื่อหุ้มนิวเคลียส', 'envelope', [0.7, 0.7, 0]],
    ['นิวคลีโอลัส', 'nucleolus_old'],
  ]),
  step('g2', 'G2', 'ผ่านระยะ S มาแล้ว DNA จำลองเป็นสองชุด แต่ละโครโมโซมจึงมีสองโครมาทิดที่ติดกันที่เซนโทรเมียร์', [
    ['เซนโทรโซม 2 อัน', ['centrosome_left', 'centrosome_right']],
  ]),
  step('prophase', 'Prophase', 'โครโมโซมขดแน่นจนเห็นเป็นแท่ง นิวคลีโอลัสหายไป เยื่อหุ้มนิวเคลียสสลาย และเริ่มสร้างสปินเดิล', [
    ['ซิสเตอร์โครมาทิด', ['chromatid_long_mother_a', 'chromatid_long_mother_b']],
  ]),
  step('prometaphase', 'Prometaphase', 'ระยะนี้เป็นเนื้อหาเสริม เส้นใยสปินเดิลเข้าจับไคนีโทคอร์ที่เซนโทรเมียร์', [
    ['เส้นใยสปินเดิล', 'spindle', [0.5, 0.8, 0]],
    ['เซนโทรโซม', 'centrosome_right'],
  ]),
  step('metaphase', 'Metaphase', 'โครโมโซมขดแน่นที่สุด และเรียงแถวเดียวกลางเซลล์', [
    ['แนวกลางเซลล์', ['chromatid_long_mother_a', 'chromatid_long_mother_b'], [0, 0.45, 0]],
  ]),
  step('anaphase', 'Anaphase', 'ซิสเตอร์โครมาทิดแยกจากกันไปคนละขั้ว แต่ละเส้นนับเป็นโครโมโซมหนึ่งแท่งแล้ว จำนวนจึงเพิ่มเป็นสองเท่าชั่วคราว', [
    ['โครโมโซมลูก', 'chromatid_long_mother_a'],
  ]),
  step('telophase', 'Telophase', 'โครโมโซมคลายตัว เยื่อหุ้มนิวเคลียสสร้างกลับมาสองชุด เยื่อหุ้มเซลล์เริ่มคอด', [
    ['เยื่อหุ้มนิวเคลียสใหม่', 'envelope_right', [0, 1, 0]],
  ]),
  step('cytokinesis', 'Cytokinesis', 'ไซโทพลาซึมแยกจากกัน ได้สองเซลล์ที่มีโครโมโซมชุดเดียวกับเซลล์เดิม'),
];

export default (async (ctx) => playSteps(ctx, '/files/mitosis.glb', steps, 0.95)) satisfies LessonScene;
