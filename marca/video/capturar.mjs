// Graba la interfaz real (docs/demo) en cuadros con su segundo: node capturar.mjs → cap/<clip>/NNN.jpg y cap/clips.js
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { serve } from '../../site/shots.mjs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright-core');
const CAP = path.join(path.dirname(fileURLToPath(import.meta.url)), 'cap'); fs.rmSync(CAP, { recursive: true, force: true }); fs.mkdirSync(CAP);
const site = await serve(); const browser = await chromium.launch({ channel: 'chrome' }); const clips = {};
async function open(lang) { const page = await browser.newPage({ viewport: { width: 2560, height: 1600 } }); await page.goto(`${site.url}demo/?lang=${lang}`); await page.waitForSelector('.shell'); await page.waitForSelector('.boot', { state: 'detached' }); await page.addStyleTag({ content: ':root { zoom: 2 } .shell { height: 800px !important }' }); await page.waitForTimeout(900); return page; }
async function film(page, name, seconds, act) {
  const cdp = await page.context().newCDPSession(page); const frames = []; fs.mkdirSync(`${CAP}/${name}`);
  cdp.on('Page.screencastFrame', (frame) => { frames.push([frame.metadata.timestamp, frame.data]); cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 2560, maxHeight: 1600 });
  const doing = act?.(); await page.waitForTimeout(seconds * 1000); await doing; await cdp.send('Page.stopScreencast');
  const from = frames[0][0]; clips[name] = frames.map(([at, data], i) => { fs.writeFileSync(`${CAP}/${name}/${String(i).padStart(3, '0')}.jpg`, Buffer.from(data, 'base64')); return +(at - from).toFixed(3); });
  console.log(name, frames.length, 'cuadros');
}
const en = await open('en'); await en.screenshot({ path: `${CAP}/en.png` });
await film(en, 'home', 4.2, async () => { await en.waitForTimeout(1500); await en.getByRole('button', { name: 'Next track' }).first().click(); });
await en.locator('.playlists .nav-item').nth(1).click(); await en.getByRole('button', { name: 'Lyrics', exact: true }).first().click(); await en.mouse.move(1280, 1590); await en.waitForTimeout(1500);
await film(en, 'lyrics', 4.2);
await en.locator('[aria-label="Account"]').first().click(); await en.getByText('Preferences', { exact: true }).first().click(); await en.waitForSelector('.tree-head'); await en.locator('.tree-group').nth(0).locator('.tree-leaves button').nth(1).click(); await en.waitForTimeout(900);
await film(en, 'effects', 4.2, async () => { const slide = async (title, to, ms) => { const box = await en.locator('.main [role=slider]:visible, .main input[type=range]:visible').nth(title).boundingBox(); const y = box.y + box.height / 2; const at = await en.locator('.main [role=slider]:visible, .main input[type=range]:visible').nth(title).evaluate((node) => { const now = +(node.value ?? node.getAttribute('aria-valuenow')); const min = +(node.min ?? node.getAttribute('aria-valuemin')); const max = +(node.max ?? node.getAttribute('aria-valuemax')); return (now - min) / (max - min || 1); }); const x0 = box.x + 4 + (box.width - 8) * (at || 0); await en.mouse.move(x0, y); await en.mouse.down(); const steps = Math.round(ms / 16); for (let i = 1; i <= steps; i += 1) { const k = i / steps; await en.mouse.move(x0 + (box.x + box.width * to - x0) * (1 - (1 - k) ** 3), y); await en.waitForTimeout(8); } await en.mouse.up(); }; await en.waitForTimeout(250); await slide(1, .62, 900); await slide(3, .45, 800); await slide(5, .38, 700); });
const es = await open('es'); await es.screenshot({ path: `${CAP}/es.png` });
fs.writeFileSync(`${CAP}/clips.js`, `window.CLIPS=${JSON.stringify(clips)};\n`); await browser.close(); site.close();
