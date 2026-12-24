import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { preview } from 'vite';
import {
  screenshotFile,
  screenshotTargets,
  viewports,
  type ScreenshotTarget,
  type Viewport,
} from '../src/dev/screenshot-plan.ts';
import { mockApi } from './screenshot-api.ts';
import { mockMapHosts } from './screenshot-map.ts';

const webDir = fileURLToPath(new URL('..', import.meta.url));
const outDir = resolve(process.argv[2] ?? 'screenshots');
mkdirSync(outDir, { recursive: true });

async function capture(browser: Browser, baseUrl: string, viewport: Viewport, target: ScreenshotTarget): Promise<void> {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.mobile,
    hasTouch: viewport.mobile,
  });
  try {
    await mockApi(page, target.session);
    await mockMapHosts(page);
    await page.goto(new URL(target.path, baseUrl).href, { waitUntil: 'networkidle' });
    const file = screenshotFile(viewport, target);
    await page.screenshot({ path: join(outDir, file), fullPage: true });
    process.stdout.write(`${file}\n`);
  } finally {
    await page.close();
  }
}

async function captureViewports(browser: Browser, baseUrl: string, pending: Viewport[]): Promise<void> {
  const [viewport, ...rest] = pending;
  if (viewport === undefined) {
    return;
  }
  await Promise.all(screenshotTargets.map((target) => capture(browser, baseUrl, viewport, target)));
  await captureViewports(browser, baseUrl, rest);
}

const server = await preview({ root: webDir, preview: { port: 4173, strictPort: true } });
const baseUrl = server.resolvedUrls?.local[0];
if (baseUrl === undefined) {
  throw new Error('The preview server did not report its address.');
}

const browser = await chromium.launch();
try {
  await captureViewports(browser, baseUrl, viewports);
} finally {
  await browser.close();
  await server.close();
}
