import { expect, test, type CDPSession, type Page } from '@playwright/test';

const LEVER = { N: [120, 124], 1: [48, 66], 2: [48, 182], 3: [120, 66], 4: [120, 182], 5: [192, 66], 6: [192, 182] } as const;
type Position = keyof typeof LEVER;

class Finger {
  private constructor(private readonly page: Page, private readonly client: CDPSession) {}

  static async on(page: Page): Promise<Finger> {
    return new Finger(page, await page.context().newCDPSession(page));
  }

  async shift(from: Position, to: Position): Promise<void> {
    const start = LEVER[from];
    const end = LEVER[to];
    const path = [start, [start[0], 124], [end[0], 124], end] as const;
    await this.touch('touchStart', path[0]);
    for (const [index, point] of path.entries()) {
      const previous = path[Math.max(0, index - 1)]!;
      for (let step = 1; step <= 5; step++) {
        const progress = step / 5;
        await this.touch('touchMove', [
          previous[0] + (point[0] - previous[0]) * progress,
          previous[1] + (point[1] - previous[1]) * progress,
        ]);
      }
    }
    await this.client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  private async touch(type: 'touchStart' | 'touchMove', [x, y]: readonly [number, number]): Promise<void> {
    const box = (await this.page.locator('.shifter').boundingBox())!;
    const scale = box.width / 240;
    await this.client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: [{ x: box.x + x * scale, y: box.y + y * scale }],
    });
  }
}

const enter = async (page: Page, passphrase: string) => {
  await page.getByLabel('Escribe la clave para arrancar').fill(passphrase);
  await page.getByRole('button', { name: 'Arrancar' }).click();
};

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await enter(page, 'cuatro palabras de prueba');
  await expect(page.getByRole('button', { name: 'Meter primera' })).toBeVisible();
});

test('asks for the passphrase and rejects a wrong one', async ({ page }) => {
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.screenshot({ path: 'test-results/screens/acceso.png' });
  await expect(page.locator('.shifter')).toHaveCount(0);
  await enter(page, 'otra clave que no vale');
  await expect(page.getByText('Esa clave no arranca')).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/acceso-error.png' });
  await expect(page.locator('.shifter')).toHaveCount(0);
});

test('unlocks every voucher by dragging the lever with a finger', async ({ page }) => {
  const finger = await Finger.on(page);
  const titles = [
    'Noche de Fast & Furious',
    'Regalices y chuches',
    'Paseo romántico',
    'Cita sin móvil',
    'Masaje de reina',
    'Esta noche mandas tú',
  ];
  let from: Position = 'N';
  for (const [index, title] of titles.entries()) {
    const to = (index + 1) as Position;
    await finger.shift(from, to);
    await expect(page.getByRole('dialog', { name: title })).toBeVisible();
    from = to;
  }
  await page.getByRole('button', { name: 'Activar nitro' }).click();
  await expect(page.getByRole('dialog', { name: 'Vale comodín' })).toBeVisible();
});

test('refuses to skip gears', async ({ page }) => {
  const finger = await Finger.on(page);
  await finger.shift('N', 5);
  await expect(page.getByText('Antes tienes que meter primera')).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('redeems through WhatsApp and remembers it', async ({ page, context }) => {
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'ok' }));
  await page.getByRole('button', { name: 'Meter primera' }).click();
  const redeem = page.getByRole('link', { name: 'Canjear por WhatsApp' });
  await expect(redeem).toHaveAttribute('href', /wa\.me\/34600000000\?text=Quiero%20canjear/);
  await redeem.click();
  await expect(page.getByText('Canjeado')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Ver vale: Noche de Fast & Furious' }).click();
  await expect(page.getByText('Canjeado')).toBeVisible();
});

test('keeps driving in neutral', async ({ page }) => {
  const frame = () => page.locator('.scene__landscape').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const before = await frame();
  await page.waitForTimeout(500);
  expect(await frame()).not.toBe(before);
});

test('keeps the chosen car', async ({ page }) => {
  await page.getByRole('button', { name: 'Coche siguiente' }).click();
  await page.reload();
  await expect(page.getByRole('img', { name: 'Charger negro' })).toBeVisible();
});

for (const [width, height] of [[390, 844], [375, 553], [360, 640], [844, 390], [1280, 800]] as const) {
  test(`fits everything on a ${width}x${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const selector of ['.car', '.dashboard', '.shifter', '.nitro', '.garage']) {
      const box = (await page.locator(selector).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
    }
    await page.screenshot({ path: `test-results/screens/${width}x${height}.png` });
    await page.getByRole('button', { name: 'Meter primera' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `test-results/screens/${width}x${height}-vale.png` });
  });
}
