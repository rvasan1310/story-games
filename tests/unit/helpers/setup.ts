/** The unit tests run without a browser, so this stands in for the one thing they miss. */
(globalThis as any).matchMedia ??= () => ({ matches: false });
