import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { ...devices['Pixel 7'], baseURL: 'http://localhost:4199' },
  webServer: {
    command: 'npx vite --port 4199 --strictPort',
    port: 4199,
    env: {
      PASS_PLATE_NAME: 'PRUEBA',
      PASS_WHATSAPP_NUMBER: '34600000000',
      PASS_PASSPHRASE: 'cuatro palabras de prueba',
    },
  },
});
