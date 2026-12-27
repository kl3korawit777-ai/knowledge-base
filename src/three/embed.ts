import { Vector3 } from 'three';
import type { LessonContext, LessonScene } from './lesson-scene';
import { createStage, type Stage } from './stage';

const scenes = import.meta.glob<{ default: LessonScene }>('./scenes/*.ts');

export function playButton(stage: Stage, button = document.createElement('button')) {
  button.type = 'button';
  button.hidden = false;
  stage.onPlaying((playing) => (button.textContent = playing ? 'หยุดภาพ' : 'เล่นภาพ'));
  button.addEventListener('click', () => stage.setPlaying(!stage.playing));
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
      slider(label: string, { min, max, value, step = 0.1, unit = '', format }: Parameters<LessonContext['slider']>[1], onInput?: () => void) {
        const wrap = document.createElement('label');
        const name = document.createElement('span');
        const input = Object.assign(document.createElement('input'), { type: 'range' });
        Object.assign(input, { min: String(min), max: String(max), step: String(step), value: String(value) });
        const show = () => {
          const value = format?.(input.valueAsNumber) ?? `${input.valueAsNumber.toLocaleString('th-TH')} ${unit}`.trim();
          name.textContent = `${label} ${value}`;
          if (format) input.ariaValueText = value;
        };
        input.addEventListener('input', () => {
          show();
          onInput?.();
          stage.invalidate();
        });
        show();
        wrap.append(name, input);
        controls.append(wrap);
        return Object.assign(() => input.valueAsNumber, {
          set(value: number) {
            input.valueAsNumber = value;
            show();
          },
        });
      },
      button(label: string, onClick: () => void) {
        const button = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
        button.addEventListener('click', () => {
          onClick();
          stage.invalidate();
        });
        controls.append(button);
      },
      choices(label: string, names: string[], onPick: (index: number) => void) {
        const group = Object.assign(document.createElement('div'), { className: 'three-choices', role: 'group', ariaLabel: label });
        const buttons = names.map((name, i) => {
          const button = Object.assign(document.createElement('button'), { type: 'button', textContent: name });
          button.addEventListener('click', () => {
            onPick(i);
            stage.invalidate();
          });
          return button;
        });
        group.append(...buttons);
        controls.append(group);
        return (index: number) => buttons.forEach((button, i) => (button.ariaPressed = String(i === index)));
      },
      label(text: string, at: (out: Vector3) => boolean) {
        const tag = Object.assign(document.createElement('span'), { className: 'three-label', textContent: text });
        host.append(tag);
        const point = new Vector3();
        return () => {
          tag.hidden = !at(point);
          if (tag.hidden) return;
          point.project(stage.camera);
          tag.style.left = `${(point.x + 1) * 50}%`;
          tag.style.top = `${(1 - point.y) * 50}%`;
          tag.toggleAttribute('data-below', point.y < 0);
        };
      },
      readout(text: string, title = '') {
        if (!out) {
          out = document.createElement('p');
          controls.after(out);
          out.className = 'three-readout';
        }
        if (out.textContent === title + text) return;
        // ระหว่างเล่นเองไม่ให้โปรแกรมอ่านหน้าจออ่านทุกระยะ
        out.ariaLive = title && !stage.playing ? 'polite' : 'off';
        const strong = Object.assign(document.createElement('strong'), { textContent: title });
        out.replaceChildren(...(title ? [strong] : []), text);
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
