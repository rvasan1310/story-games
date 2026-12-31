import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the built site works from any folder.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1600 },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    setupFiles: 'tests/unit/helpers/setup.ts',
    // The computers at GitHub are slower than ours, and some tests play a whole chapter.
    testTimeout: 60_000,
  },
});
