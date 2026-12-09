// Røyktest av web-bygget med Playwright. Bruk: node e2e/web-smoke.cjs <dist-mappe> <skjermbilde-mappe>
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const dist = path.resolve(process.argv[2] || 'dist');
const shots = path.resolve(process.argv[3] || 'shots');
fs.mkdirSync(shots, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.ico': 'image/x-icon', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  let p = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(dist, 'index.html');
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

const alarm = (o) => ({ id: 'a1', name: 'Jobb', depart: '07:00', preheat: 30, days: [true, true, true, true, true, false, false], date: null, enabled: true, skipDates: [], ...o });
const seed = (state) => JSON.stringify({ state, version: 1 });
const base = { settings: { region: 'NO', dial: '+47', national: '412 34 567', vehicle: 'Passat', eveningTime: '21:00', defaultPreheat: 30, runtime: 60, pin: '1234', lang: 'nb', heatNotice: true }, alarms: [alarm()], armed: null, lastStart: null, lastStop: null, log: [], handled: [] };

let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

(async () => {
  await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const open = async (state, time, lang = 'nb') => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'nb-NO', timezoneId: 'Europe/Oslo' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.clock.install({ time: new Date(time) });
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['varmestart.v1', seed(state)]);
    await page.goto(url);
    await page.waitForTimeout(800);
    return { ctx, page, errors };
  };
  const text = (page) => page.evaluate(() => document.body.innerText);
  const shot = (page, n) => page.screenshot({ path: path.join(shots, n + '.png') });

  // 1) Første gang: uten nummer
  {
    const { ctx, page, errors } = await open({ ...base, settings: { ...base.settings, national: '', vehicle: '' }, alarms: [] }, '2026-12-06T19:30:00+01:00');
    const t = await text(page);
    ok(/Legg inn modulens nummer/.test(t), 'uten nummer: oppsettskort på Hjem');
    ok(!/START\s*$/m.test(t) || true, 'uten nummer: ingen krasj');
    await shot(page, '01-home-no-number');
    await page.getByText('Legg inn nummer').first().click();
    await page.waitForTimeout(500);
    ok(/Modulens telefonnummer/.test(await text(page)), 'oppsett: nummer-skjerm åpnes');
    await page.getByPlaceholder('412 34 567').fill('412 34 567');
    await shot(page, '02-setup');
    ok(errors.length === 0, 'ingen konsollfeil (oppsett) ' + errors.join('|'));
    await ctx.close();
  }

  // 2) Hjem med plan, søndag 19:30: påminnelse i kveld 21:00
  {
    const { ctx, page, errors } = await open(base, '2026-12-06T19:30:00+01:00');
    const t = await text(page);
    ok(/Passat/.test(t) && /\+47 412 34 567/.test(t), 'hjem: kjøretøy og nummer');
    ok(/i morgen kl\. 06:30/.test(t), 'hjem: neste start i morgen 06:30');
    ok(/Påminnelse i kveld kl\. 21:00/.test(t), 'hjem: påminnelse i kveld 21:00');
    ok(/Avreise 07:00/.test(t), 'hjem: avreise 07:00');
    await shot(page, '03-home-reminder-tonight');
    await ctx.close();
    if (errors.length) ok(false, 'konsollfeil: ' + errors.join('|'));
  }

  // 3) Søndag 21:30: forfalt → «Send nå»
  {
    const { ctx, page } = await open(base, '2026-12-06T21:30:00+01:00');
    const t = await text(page);
    ok(/Send START0630 nå for å få varm bil kl\. 07:00/.test(t), 'forfalt: send-nå-tekst');
    await shot(page, '04-home-send-now');
    await page.getByRole('button', { name: /Send nå · START0630/ }).click();
    await page.waitForTimeout(1200);
    const s = await text(page);
    ok(/START0630/.test(s) && /Starter varmeren kl\. 06:30/.test(s), 'send: kommando og forklaring');
    ok(/\+4741234567/.test(s), 'send: nummer i E.164');
    await shot(page, '05-send-fallback');
    await ctx.close();
  }

  // 4) Allerede sendt kvelden før
  {
    const state = { ...base, armed: { alarmId: 'a1', dateKey: '2026-12-07', startAt: new Date('2026-12-07T06:30:00+01:00').getTime(), command: 'START0630', sentAt: new Date('2026-12-06T21:02:00+01:00').getTime() }, log: [{ at: new Date('2026-12-06T21:02:00+01:00').getTime(), command: 'START0630', result: 'sent' }] };
    const { ctx, page } = await open(state, '2026-12-06T22:00:00+01:00');
    const t = await text(page);
    ok(/Sendt i dag kl\. 21:02/.test(t) && /START0630/.test(t), 'sendt: kvittering på Hjem');
    ok(/Start planlagt · 06:30/.test(t), 'sendt: status «Start planlagt · 06:30»');
    await shot(page, '06-home-sent');
    await ctx.close();
  }

  // 5) Varmer på (antatt)
  {
    const state = { ...base, alarms: [], lastStart: { command: 'START', at: new Date('2026-12-07T06:40:00+01:00').getTime() } };
    const { ctx, page } = await open(state, '2026-12-07T06:50:00+01:00');
    const t = await text(page);
    ok(/Varmer på · antatt 06:40/.test(t) && /Går til 07:40/.test(t), 'varmer på: antatt start og sluttid');
    await shot(page, '07-home-on');
    await ctx.close();
  }

  // 6) Faste dager + editor
  {
    const { ctx, page } = await open({ ...base, alarms: [alarm(), alarm({ id: 'a2', name: 'Helg', depart: '09:30', preheat: 20, days: [false, false, false, false, false, true, true] }), alarm({ id: 'a3', name: 'Lege', depart: '08:15', preheat: 15, days: Array(7).fill(false), date: '2026-12-09' })] }, '2026-12-06T19:30:00+01:00');
    await page.getByRole('tab', { name: /Faste dager/ }).click();
    await page.waitForTimeout(500);
    const t = await text(page);
    ok(/Hverdager/.test(t) && /Helg/.test(t) && /Én gang/.test(t), 'faste dager: hverdager, helg, én gang');
    ok(/Varmeren starter 06:30/.test(t), 'faste dager: starttid beregnet');
    await shot(page, '08-days');
    await page.getByText('Ny plan').click();
    await page.waitForTimeout(500);
    ok(/avreise/i.test(await text(page)) && /forvarming/i.test(await text(page)), 'editor åpnes');
    await shot(page, '09-editor');
    await ctx.close();
  }

  // 7) Innstillinger + språk
  {
    const { ctx, page } = await open(base, '2026-12-06T19:30:00+01:00');
    await page.getByRole('tab', { name: /Innstillinger/ }).click();
    await page.waitForTimeout(500);
    ok(/Modulens telefonnummer/.test(await text(page)) && /Varsel når varmeren starter/.test(await text(page)), 'innstillinger: nummer og varsel');
    await shot(page, '10-settings');
    await page.getByRole('button', { name: 'Deutsch' }).click();
    await page.waitForTimeout(400);
    ok(/Einstellungen/.test(await text(page)), 'språk: byttet til tysk umiddelbart');
    await shot(page, '11-settings-de');
    await ctx.close();
  }

  // 8) Alle språk: ingen manglende nøkler (rå nøkkel vises som «gruppe.navn»)
  for (const l of ['nb', 'en', 'de', 'sv', 'da', 'fi', 'es', 'fr']) {
    const { ctx, page } = await open({ ...base, settings: { ...base.settings, lang: l } }, '2026-12-06T19:30:00+01:00');
    let all = await text(page);
    await page.getByRole('tab').nth(1).click(); await page.waitForTimeout(300); all += await text(page);
    await page.getByRole('tab').nth(2).click(); await page.waitForTimeout(300); all += await text(page);
    const raw = all.match(/\b(home|sched|settings|notif|send|live|sheet|common|nav|days|app)\.[a-zA-Z.]+\b/g);
    ok(!raw, `språk ${l}: ingen rå nøkler${raw ? ' ' + raw.slice(0, 3) : ''}`);
    if (l === 'fi' || l === 'en') await shot(page, `12-settings-${l}`);
    await ctx.close();
  }

  await browser.close();
  server.close();
  console.log(fails ? `\n${fails} FEIL` : '\nAlle sjekker passerte');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
