import {expect, it, vi} from 'vitest';
import {HudValues} from '../../src/components/HudValues';

function fixture() {
  const write = vi.fn();
  const node = {
    set textContent(value: string) { write(value); },
    classList: {toggle: vi.fn()},
    style: {setProperty: vi.fn()},
    dataset: {score: ''},
    querySelector: vi.fn((): unknown => node),
    querySelectorAll: vi.fn((): unknown[] => [node, node])
  };
  const hud = new HudValues(node as unknown as HTMLElement, ['a','b'] as const, true);
  const counts = {a:0,b:1}, targets = {a:3,b:3};
  hud.update(5,105,60000,counts,targets);
  vi.clearAllMocks();
  return {hud, node, write, counts, targets};
}

it('skips unchanged frames, including milliseconds within a visible second', () => {
  const {hud,node,write,counts,targets} = fixture();
  for (let i=0;i<60;i++) hud.update(5,105,60000-i*16,counts,targets);
  expect(write).not.toHaveBeenCalled();
  expect(node.querySelector).not.toHaveBeenCalled();
  expect(node.querySelectorAll).not.toHaveBeenCalled();
  expect(node.classList.toggle).not.toHaveBeenCalled();
  expect(node.style.setProperty).not.toHaveBeenCalled();
});

it('tracks in-place changes to counts and targets independently', () => {
  const {hud,node,write,counts,targets} = fixture();
  counts.a=2;
  hud.update(5,105,60000,counts,targets);
  targets.a=2;
  hud.update(5,105,60000,counts,targets);
  expect(write.mock.calls).toEqual([['2 / 3'],['2 / 2']]);
  expect(node.style.setProperty).toHaveBeenLastCalledWith('--progress','100%');
  expect(node.classList.toggle).toHaveBeenLastCalledWith('complete',true);
});

it('separates total and stage points and activates urgency at ten seconds', () => {
  const {hud,node,write,counts,targets} = fixture();
  hud.update(8,105,60000,counts,targets);
  expect(node.dataset.score).toBe('8');
  expect(write).not.toHaveBeenCalled();
  hud.update(8,108,10000,counts,targets);
  expect(write.mock.calls).toEqual([['00108'],['00:10']]);
  expect(node.classList.toggle).toHaveBeenCalledWith('urgent',true);
});
