import { OUT, launchBrowser } from '../lib.mjs';
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, locale: 'ka-GE', serviceWorkers: 'block', hasTouch: true, isMobile: true, colorScheme: 'light' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const ok = (l, c) => console.log((c ? 'OK   ' : 'FAIL ') + l);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const attr = (n) => page.evaluate((k) => document.documentElement.getAttribute(k), n);
const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

await page.goto('http://127.0.0.1:4190/'); await page.waitForSelector('nav');
ok('the bottom bar has a "თემა" button', (await page.locator('nav button:has-text("თემა")').count()) === 1);
ok('by default: day look, first palette (the original colours)', (await attr('data-theme')) === 'light' && (await attr('data-palette')) === 'mist');

await page.tap('nav button:has-text("თემა")');
const dlg = page.locator('dialog[open]'); await dlg.waitFor();
ok('the sheet shows Auto / Day / Night and 3 + 3 palettes', (await dlg.locator('[role=radiogroup] button[data-palette-option]').count()) === 6 && (await dlg.innerText()).includes('ავტო'));
await page.screenshot({ path: `${OUT}/theme-1-sheet.png` });

await dlg.locator('[data-palette-option=sage]').tap(); await sleep(150);
ok('a day palette applies at once', (await attr('data-palette')) === 'sage');
await dlg.locator('[data-palette-option=graphite]').tap(); await sleep(150);
ok('picking a night palette does not change the day look', (await attr('data-theme')) === 'light' && (await attr('data-palette')) === 'sage');
await dlg.locator('button[role=radio]:has-text("ღამე")').tap(); await sleep(150);
ok('Night uses the night palette', (await attr('data-theme')) === 'dark' && (await attr('data-palette')) === 'graphite');
ok('and the page colour is graphite', (await bg()) === 'rgb(18, 20, 23)');
await page.screenshot({ path: `${OUT}/theme-2-night.png` });

await page.reload(); await page.waitForSelector('nav'); await sleep(200);
ok('the choice survives a reload', (await attr('data-theme')) === 'dark' && (await attr('data-palette')) === 'graphite');

await page.tap('nav button:has-text("თემა")'); await dlg.waitFor();
await dlg.locator('button[role=radio]:has-text("ავტო")').tap(); await sleep(150);
ok('Auto follows the phone (light here), with the chosen day palette', (await attr('data-theme')) === 'light' && (await attr('data-palette')) === 'sage');
await page.emulateMedia({ colorScheme: 'dark' }); await sleep(200);
ok('and switches live when the phone goes dark', (await attr('data-theme')) === 'dark' && (await attr('data-palette')) === 'graphite');

console.log('errors:', errors.length ? errors : 'none');
await browser.close();
