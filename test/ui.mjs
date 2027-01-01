// Opens every screen in both languages: fails on page errors, leftover French or text that overflows.
// node test/ui.mjs [folder for screenshots]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { cover, SDK } from './account.mjs';
import { start } from './mock.mjs';

const require = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url);
const { chromium } = require('playwright-core');
const SHOTS = process.argv[2];
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const FRENCH = /(?<!\p{L})(les|des|dans|avec|pour|aucune?|lecture|réglages?|titres?|morceaux|écoute|sortie|fichier|fermer|chargement|paroles|ajouter|supprimer|ç\p{L}+)(?!\p{L})/iu;
const problems = [];

const browser = await chromium.launch({ channel: 'chrome' });
async function open(language, loggedIn) {
  const mock = await start({ loggedIn });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.route(/scdn\.co|spotifycdn/, (route) => {
    const url = route.request().url();
    return url.includes('/image/') ? route.fulfill({ contentType: 'image/svg+xml', body: cover(url.split('/').pop()), headers: { 'access-control-allow-origin': '*' } }) : route.fulfill({ contentType: 'text/javascript', body: SDK });
  });
  await context.addInitScript((code) => { window.__platform = 'windows'; localStorage.setItem('spotirust.language', code); }, language);
  const page = await context.newPage();
  const where = { now: 'start' };
  page.on('pageerror', (error) => problems.push(`${language} ${where.now}: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error' && !/favicon/.test(message.text())) problems.push(`${language} ${where.now}: ${message.text()}`); });
  await page.goto(mock.url);
  return { page, where, close: async () => { await context.close(); mock.close(); } };
}
async function look(session, language, name) {
  session.where.now = name;
  await session.page.waitForTimeout(500);
  const { texts, wide } = await session.page.evaluate(() => {
    const texts = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) if (walker.currentNode.data.trim() && !walker.currentNode.parentElement.closest('script,style')) texts.push(walker.currentNode.data.trim());
    for (const node of document.querySelectorAll('[aria-label],[title],[placeholder]')) for (const attr of ['aria-label', 'title', 'placeholder']) if (node.getAttribute(attr)) texts.push(node.getAttribute(attr));
    const wide = [...document.querySelectorAll('button')].filter((node) => node.scrollWidth > node.clientWidth + 2 && getComputedStyle(node).overflow === 'visible' && node.textContent.trim() && node.offsetParent).map((node) => node.className + ': ' + node.textContent.trim().slice(0, 50));
    return { texts: [...new Set(texts)], wide };
  });
  // «les» is Spanish too.
  for (const text of texts) if (FRENCH.test(language === 'es' ? text.replace(/\bles\b/gi, '') : text)) problems.push(`${language} ${name}: French? ${text.slice(0, 90)}`);
  for (const text of wide) problems.push(`${language} ${name}: overflow ${text}`);
  if (SHOTS) await session.page.screenshot({ path: `${SHOTS}/${language}-${name}.png` });
  return texts.length;
}

async function tour(language) {
  const login = await open(language, false);
  await login.page.waitForSelector('.login-card');
  await login.page.waitForTimeout(1200);
  await look(login, language, 'login');
  await login.close();

  const session = await open(language, true);
  const { page } = session;
  await page.waitForSelector('.shell');
  await page.waitForSelector('.boot', { state: 'detached', timeout: 15000 });
  let seen = await look(session, language, 'home');
  const nav = await page.locator('.nav .nav-item').count();
  for (let i = 0; i < nav; i += 1) {
    session.where.now = `nav${i}`;
    await page.locator('.nav .nav-item').nth(i).click();
    seen += await look(session, language, `nav${i}`);
  }
  await page.locator('.playlists .nav-item').nth(4).click();
  seen += await look(session, language, 'playlist');
  const title = await page.locator('.now-name').first().textContent();
  await page.getByRole('button', { name: language === 'es' ? 'Canción siguiente' : 'Next track' }).first().click();
  await page.waitForTimeout(500);
  if (await page.locator('.now-name').first().textContent() === title) problems.push(`${language}: next track does nothing`);
  if (!(await page.locator('.brand .is-pinging').count())) problems.push(`${language}: the sign does not beep on a new song`);
  await page.locator('.account-button, [aria-label="Account"], [aria-label="Cuenta"]').first().click();
  await page.getByText(language === 'es' ? 'Preferencias' : 'Preferences', { exact: true }).first().click();
  await page.waitForSelector('.tree-head');
  for (let group = 0; group < await page.locator('.tree-head').count(); group += 1) {
    await page.locator('.tree-head').nth(group).click();
    const leaves = page.locator('.tree-group').nth(group).locator('.tree-leaves button');
    for (let leaf = 0; leaf < await leaves.count(); leaf += 1) {
      await leaves.nth(leaf).click();
      seen += await look(session, language, `settings-${group}-${leaf}`);
    }
  }
  await session.close();
  console.log(language, 'texts read:', seen);
}
await Promise.all(['en', 'es'].map(tour));
await browser.close();
console.log(problems.length ? [...new Set(problems)].join('\n') : 'ok');
process.exit(problems.length ? 1 : 0);
