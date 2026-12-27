/** จำนวนต่อหนึ่งเซลล์ คิดเป็นกี่เท่าของ n: [โครโมโซม, โมเลกุล DNA] และจำนวนเซลล์ */
const table = {
  g1: [2, 2, 1],
  g2: [2, 4, 1],
  prophase: [2, 4, 1],
  prometaphase: [2, 4, 1],
  metaphase: [2, 4, 1],
  anaphase: [4, 4, 1],
  telophase: [4, 4, 1],
  cytokinesis: [2, 2, 2],
  prophase1: [2, 4, 1],
  crossing: [2, 4, 1],
  metaphase1: [2, 4, 1],
  anaphase1: [2, 4, 1],
  telophase1: [1, 2, 2],
  prophase2: [1, 2, 2],
  metaphase2: [1, 2, 2],
  anaphase2: [2, 2, 2],
  gametes: [1, 1, 4],
} as const;

export type Phase = keyof typeof table;

/** นับโครโมโซมจากเซนโทรเมียร์ นับโมเลกุล DNA จากโครมาทิด และ 1C คือ DNA ของเซลล์สืบพันธุ์ */
export function cellCounts(phase: Phase, n: number) {
  const [chromosomes, molecules, cells] = table[phase];
  return { chromosomes: chromosomes * n, molecules: molecules * n, c: molecules, cells };
}
