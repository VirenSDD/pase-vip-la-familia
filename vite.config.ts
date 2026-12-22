import { defineConfig } from 'vitest/config';
import { sealedPassPlugin } from './build/sealedPassPlugin';

export default defineConfig({
  base: './',
  plugins: [sealedPassPlugin()],
  test: { include: ['tests/**/*.test.ts'] },
});
