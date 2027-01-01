// Pictures of the real interface for the website and the README: node site/shots.mjs (writes docs/img; needs ffmpeg)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright-core');
const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../docs');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4' };
export const serve = () => new Promise((done) => { const server = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/spotinik/, ''); let f = path.join(DOCS, u.endsWith('/') ? `${u}index.html` : u); if (!fs.existsSync(f)) f += '.html'; if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}/spotinik/`, close: () => { server.closeAllConnections(); server.close(); } })); });
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const site = await serve(); const browser = await chromium.launch({ channel: 'chrome' });
  await Promise.all(['en', 'es'].map(async (lang) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    page.on('pageerror', (error) => console.log(lang, error.message));
    await page.goto(`${site.url}demo/?lang=${lang}`); await page.waitForSelector('.shell'); await page.waitForSelector('.boot', { state: 'detached' });
    const es = lang === 'es'; const say = (en, other) => (es ? other : en);
    const shot = async (name) => { await page.waitForTimeout(900); const png = path.join(DOCS, `img/${name}-${lang}.png`); await page.screenshot({ path: png }); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'scale=1920:-1:flags=lanczos', '-c:v', 'libwebp', '-quality', '86', png.replace('.png', '.webp')]); fs.rmSync(png); };
    await shot('home');
    await page.getByText(say('Rewind', 'Rebobinar'), { exact: true }).first().click(); await shot('rewind');
    await page.locator('.playlists .nav-item').nth(1).click(); await page.waitForTimeout(400);
    await page.getByRole('button', { name: say('Lyrics', 'Letra'), exact: true }).first().click(); await page.waitForTimeout(700); await shot('lyrics');
    await page.locator('[aria-label="Account"], [aria-label="Cuenta"]').first().click(); await page.getByText(say('Preferences', 'Preferencias'), { exact: true }).first().click(); await page.waitForSelector('.tree-head');
    const leaf = async (group, index) => { await page.locator('.tree-group').nth(group).locator('.tree-leaves button').nth(index).click(); };
    await leaf(0, 1); for (const [index, presses] of [[1, 9], [2, 4], [3, 14], [5, 11]]) { const slider = page.locator('.main input[type=range], .main [role=slider]').nth(index); await slider.focus(); for (let i = 0; i < presses; i += 1) await slider.press('ArrowRight'); } await page.evaluate(() => document.activeElement.blur()); await page.mouse.move(640, 760); await shot('effects'); await leaf(1, 0); await shot('look');
  }));
  await browser.close(); site.close();
}
