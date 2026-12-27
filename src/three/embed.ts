import type { LessonContext, LessonScene } from './lesson-scene';
import { createStage, type Stage } from './stage';

const scenes = import.meta.glob<{ default: LessonScene }>('./scenes/*.ts');

export function playButton(stage: Stage, button = document.createElement('button')) {
  const label = () => (button.textContent = stage.playing ? 'หยุดภาพ' : 'เล่นภาพ');
  button.type = 'button';
  button.hidden = false;
  label();
  button.addEventListener('click', () => {
    stage.setPlaying(!stage.playing);
    label();
  });
  return button;
}

/** ใส่ภาพ 3 มิติลงใน <figure class="three"> ที่สร้างจากบล็อก 3d */
export async function mountLesson(figure: HTMLElement) {
  const host = figure.querySelector<HTMLElement>('.three-stage')!;
  const controls = figure.querySelector<HTMLElement>('.three-controls')!;
  const note = host.querySelector<HTMLElement>('.three-note')!;
  try {
    const stage = createStage(host, { radius: 2.4, tilt: 0.32, turn: -0.3 });
    controls.append(playButton(stage));
    let out: HTMLElement | undefined;
    const ctx: LessonContext = Object.assign(Object.create(stage) as Stage, {
      slider(label: string, { min, max, value, step = 0.1, unit = '' }: Parameters<LessonContext['slider']>[1], onInput?: () => void) {
        const wrap = document.createElement('label');
        const name = document.createElement('span');
        const input = Object.assign(document.createElement('input'), { type: 'range' });
        Object.assign(input, { min: String(min), max: String(max), step: String(step), value: String(value) });
        const show = () => {
          name.textContent = `${label} ${input.valueAsNumber.toLocaleString('th-TH')} ${unit}`.trim();
        };
        input.addEventListener('input', () => {
          show();
          onInput?.();
          stage.invalidate();
        });
        show();
        wrap.append(name, input);
        controls.append(wrap);
        return () => input.valueAsNumber;
      },
      button(label: string, onClick: () => void) {
        const button = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
        button.addEventListener('click', () => {
          onClick();
          stage.invalidate();
        });
        controls.append(button);
      },
      readout(text: string) {
        if (!out) {
          out = document.createElement('p');
          controls.after(out);
          out.className = 'three-readout';
        }
        if (out.textContent !== text) out.textContent = text;
      },
    });
    const { scene, model } = figure.dataset;
    if (model) await (await import('./model')).showModel(ctx, model);
    else await (await scenes[`./scenes/${scene}.ts`]!()).default(ctx);
    note.remove();
    stage.invalidate();
  } catch (error) {
    console.error(error);
    host.querySelector('canvas')?.remove();
    controls.replaceChildren();
    note.textContent = 'แสดงภาพ 3D ในเบราว์เซอร์นี้ไม่ได้ อ่านเนื้อหาส่วนอื่นได้ตามปกติ';
  }
}
