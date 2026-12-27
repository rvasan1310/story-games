import { describe, expect, it } from 'vitest';
import { chapters } from '../../src/games/regex/chapters';
import { compare, compile, light, readTray, search } from '../../src/games/regex/search';

const r = String.raw;
const problem = (typed: string) => {
  try {
    compile(typed);
  } catch (e: any) {
    return e.t as string;
  }
  return '';
};
const tasks = Object.values(chapters).flatMap((c) => c.steps!.filter((s: any) => s.tray) as any[]);

describe('regex', () => {
  it('every hint solves its own tray, and the next one', () => {
    for (const task of tasks.filter((t) => !t.swap)) {
      for (const marked of [task.tray, task.more].filter(Boolean)) {
        const { lines, wanted } = readTray(marked);
        expect(compare(search(compile(task.hint), lines), wanted), task.goal).toBe(true);
      }
    }
    for (const { tray, swap, hint, result } of tasks.filter((t) => t.swap))
      expect(tray.map((line: string) => line.replace(new RegExp(swap, 'g'), hint))).toEqual(result);
  });

  it('explains broken patterns', () => {
    expect(problem('(abc')).toContain('needs a');
    expect(problem('[abc')).toContain('never closed');
    expect(problem('+3')).toContain('in front');
    expect(problem('[z-a]')).toContain('wrong way around');
    expect(problem('abc\\')).toContain('needs something after it');
  });

  it('refuses patterns that could freeze the page, and allows normal groups', () => {
    for (const bad of [r`(a+)+$`, r`(\w+\s?)*$`, r`(a|a)*b`, r`(\d{1,})+`])
      expect(problem(bad), bad).toContain('busy for years');
    for (const good of [r`(\d+)\.(\d+)`, r`(\w+), (\w+)`, r`(ab)+`, r`(cat|dog)`, r`(\d+)?`])
      expect(problem(good), good).toBe('');
  });

  it('accepts slashes and the quotes that phones type', () => {
    expect(compile('/ab+/g').source).toBe('ab+');
    expect(compile('“.*?”').source).toBe('".*?"');
  });

  it('says what is wrong with an answer', () => {
    const { lines, wanted } = readTray(['«14» Mill', 'flat «3»']);
    const say = (typed: string) => compare(search(compile(typed), lines), wanted);
    expect(say(r`\d+`)).toBe(true);
    expect(say(r`\d`)).toContain('only a part of');
    expect(say(r`\d+ .*`)).toContain('more than');
    expect(say('14')).toContain('missed');
    expect(say(r`\d+|flat`)).toContain('also found');
    expect(say('zebra')).toContain('nothing at all');
  });

  it('never lets letters become HTML', () => {
    const lines = ['<b>hi</b>'];
    expect(light(lines, search(compile('<b>'), lines))).toBe(
      '<mark>&#60;b&#62;</mark>hi&#60;/b&#62;',
    );
  });
});
