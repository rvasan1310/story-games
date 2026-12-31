/** A page that is not there, for tests without a browser. It accepts everything, and remembers the text. */
export const said: string[] = [];
const nothing: any = () =>
  new Proxy({ dataset: {}, children: [], classList: { toggle() {} }, style: {} } as any, {
    get: (it, key) => (key in it ? it[key] : key === 'innerHTML' ? '' : () => undefined),
    set: (it, key, value) => {
      if (key === 'innerHTML' && value) said.push(String(value));
      it[key] = value;
      return true;
    },
  });
(globalThis as any).document = {
  getElementById: nothing,
  createElement: nothing,
  documentElement: nothing(),
};
(globalThis as any).localStorage = {};
