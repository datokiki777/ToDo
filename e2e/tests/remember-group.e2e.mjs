import { launchBrowser } from '../lib.mjs';
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, locale: 'ka-GE', serviceWorkers: 'block', hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const ok = (l, c) => console.log((c ? 'OK   ' : 'FAIL ') + l);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pressed = () => page.locator('[role=group] button[aria-pressed="true"]').first().innerText();

await page.goto('http://127.0.0.1:4190/'); await page.waitForSelector('text=ნოტები ჯერ არ არის');
await page.tap('button[aria-label="ახალი ჯგუფი"]');
await page.fill('input[placeholder="მაგ. სამსახური"]', 'სამსახური');
await page.tap('dialog[open] button:has-text("შენახვა")');
await page.waitForSelector('button[aria-pressed="true"]:has-text("სამსახური")');
await page.reload(); await page.waitForSelector('[role=group] button[aria-pressed]'); await sleep(300);
ok('the chosen group is still chosen after the app is reopened', (await pressed()).includes('სამსახური'));

await page.locator('[role=group] button[aria-pressed]', { hasText: 'ყველა' }).first().tap(); await sleep(150);
await page.reload(); await page.waitForSelector('[role=group] button[aria-pressed]'); await sleep(300);
ok('choosing "all" is remembered too', (await pressed()).includes('ყველა'));

await page.evaluate(() => localStorage.setItem('todo.listFilters', JSON.stringify({ state: { groupId: 'gone' }, version: 1 })));
await page.reload(); await page.waitForSelector('[role=group] button[aria-pressed]'); await sleep(300);
ok('a remembered group that no longer exists opens as "all"', (await pressed()).includes('ყველა'));

console.log('errors:', errors.length ? errors : 'none');
await browser.close();
