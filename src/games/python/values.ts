/** Writes a JavaScript value the way Python would: true becomes True. */
export const showValue = (v: any): string =>
  v === true
    ? 'True'
    : v === false
      ? 'False'
      : typeof v === 'string'
        ? `"${v}"`
        : Array.isArray(v)
          ? `[${v.map(showValue).join(', ')}]`
          : v && typeof v === 'object'
            ? `{${Object.entries(v)
                .map(([k, x]) => `"${k}": ${showValue(x)}`)
                .join(', ')}}`
            : String(v);
