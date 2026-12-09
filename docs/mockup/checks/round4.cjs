process.env.TZ='Europe/Oslo'; // fake-clock dates are built in the same zone as the page
// Round 4: features added in v1.5 after the user's manual and device measurements.
const { chromium } = require('playwright');
const file = 'file://' + require('node:path').resolve(__dirname, '..', 'index.html');
const out = process.argv[2] || require('os').tmpdir();
const T0 = new Date('2026-11-08T10:19:00+01:00'); // Sunday
(async () => {
const browser = await chromium.launch(); const errors=[]; const results=[];
const ok=(name,cond,extra='')=>results.push(`${cond?'PASS':'FAIL'} ${name} ${extra}`);
async function ctx(vp,lang,platform,time){const c=await browser.newContext({viewport:vp,deviceScaleFactor:1,timezoneId:'Europe/Oslo'});const p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text());});
  await p.clock.install({time:time||T0});await p.goto(file);await p.waitForTimeout(300);if(lang)await p.selectOption('#lang',lang);if(platform)await p.selectOption('#platform',platform);await p.waitForTimeout(150);return [c,p];}
const live=p=>p.$eval('#liveBody',e=>e.textContent);
const startViaMessages=async p=>{await p.click('.bigbtn');await p.waitForTimeout(200);await p.click('.os .composer button');await p.waitForTimeout(300);};
const blocks=[
// 1 runtime command: default 60, three digits, 0 = continuous with warning, clamp to 999
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','ios');
 await p.click('#tabbar button:nth-child(4)');await p.waitForTimeout(150);
 ok('runtime default is 60',(await p.$eval('#runtime',e=>e.value))==='60');
 await p.click('text=Send til modulen');await p.waitForTimeout(200);let cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('TIMER1 default command',cmd==='1234TIMER1:060',cmd);await p.click('.sheet .link');
 await p.fill('#runtime','30');await p.press('#runtime','Tab');await p.waitForTimeout(150);await p.click('text=Send til modulen');await p.waitForTimeout(200);
 cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('TIMER1 30 min is padded to 030',cmd==='1234TIMER1:030',cmd);await p.click('.sheet .link');
 await p.fill('#runtime','0');await p.press('#runtime','Tab');await p.waitForTimeout(150);
 ok('continuous warning shown for 0',/Kontinuerlig drift: varmeren går til du sender STOP/.test(await p.$eval('#screen',e=>e.textContent)));
 await p.click('text=Send til modulen');await p.waitForTimeout(200);cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('TIMER1 000 for continuous',cmd==='1234TIMER1:000',cmd);await p.click('.sheet .link');
 await p.fill('#runtime','5000');await p.press('#runtime','Tab');await p.waitForTimeout(150);ok('runtime clamps to 999',(await p.$eval('#runtime',e=>e.value))==='999');
 await c.close();},
// 2 live counter lifecycle: start -> counting, STOP -> gone, dismiss, runtime end, continuous, scheduled
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','ios');
 ok('idle text before any start',/Ingen aktiv telling/.test(await live(p)));
 await startViaMessages(p);let t=await live(p);ok('counter shows after START (assumed)',/Varmeren er på/.test(t)&&/På i/.test(t)&&/antatt/.test(t)&&/60|59/.test(t),t.slice(0,120));
 ok('watch face is shown',(await p.$$('#liveBody .watch')).length===1);
 await p.click('.stopbtn');await p.waitForTimeout(200);await p.click('.os .composer button');await p.waitForTimeout(300);
 ok('counter removed after STOP',/Ingen aktiv telling/.test(await live(p)),await live(p));
 await startViaMessages(p);await p.click('#liveBody .lockcard button');await p.waitForTimeout(150);
 ok('counter can be swiped away (dismissed)',/Ingen aktiv telling/.test(await live(p)));
 ok('dismiss does not stop the heater (status still on)',/Varmer på/.test(await p.$eval('.phone-head .badge',e=>e.textContent)));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','ios');
 await startViaMessages(p);
 await p.clock.setFixedTime(new Date(T0.getTime()+61*60000));await p.click('#tabbar button:nth-child(2)');await p.click('#tabbar button:nth-child(1)');await p.waitForTimeout(200);
 ok('counter removed when runtime (60 min) is over',/Ingen aktiv telling/.test(await live(p)),await live(p));
 ok('status expires to Varmer av after runtime',/Varmer av/.test(await p.$eval('.phone-head .badge',e=>e.textContent)));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','ios');
 await p.click('#tabbar button:nth-child(4)');await p.fill('#runtime','0');await p.press('#runtime','Tab');await p.click('#tabbar button:nth-child(1)');await p.waitForTimeout(100);
 await startViaMessages(p);let t=await live(p);ok('continuous run shows Kontinuerlig drift and no countdown',/Kontinuerlig drift/.test(t)&&!/igjen/.test(t),t.slice(0,140));
 await p.clock.setFixedTime(new Date(T0.getTime()+5*3600000));await p.click('#tabbar button:nth-child(2)');await p.click('#tabbar button:nth-child(1)');await p.waitForTimeout(150);
 ok('continuous run is still on after 5 h',/Varmer på/.test(await p.$eval('.phone-head .badge',e=>e.textContent)));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','android');
 await p.click('.quick button:nth-child(1)');await p.waitForTimeout(200);await p.click('.os .composer button');await p.waitForTimeout(300);
 const t=await live(p);ok('scheduled start shows Starter om',/Starter om/.test(t),t.slice(0,100));
 await p.clock.setFixedTime(new Date(T0.getTime()+31*60000));await p.click('#tabbar button:nth-child(2)');await p.click('#tabbar button:nth-child(1)');await p.waitForTimeout(200);
 const t2=await live(p);ok('after the start time the counter turns into På i',/På i/.test(t2),t2.slice(0,120));
 await c.close();},
// 3 replies in the measured format, battery voltage, auto STATUS on Pro
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','androidPro');
 const home=await p.$eval('#screen',e=>e.textContent);ok('Home shows temperature 0.0 and battery 12.71 V',/0\.0 °C/.test(home)&&/Batteri 12\.71 V/.test(home),home.slice(0,300));
 await p.click('.quick button:nth-child(3)');await p.waitForTimeout(200);await p.click('.sheet .primary').catch(()=>{});await p.waitForTimeout(2800);
 const log=await p.$$eval('.event code',e=>e.map(x=>x.textContent).join('|'));ok('STATUS reply is the measured 4-line format',/Heater: Stopped · Aux output: OFF · Temperature: 0\.0C · Battery voltage: 12\.71V/.test(log),log.slice(0,200));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','androidPro');
 await p.click('.bigbtn');await p.waitForTimeout(200);await p.click('.sheet .primary');await p.waitForTimeout(4200);
 const ev=await p.$$eval('.event code',e=>e.map(x=>x.textContent));
 ok('ack ON: START is confirmed by «Message Executed: START» (no extra STATUS)',ev.some(x=>/Message Executed: START \(\d+m\)/.test(x))&&ev.filter(x=>x==='STATUS').length===0,ev.join('|').slice(0,200));
 ok('status becomes bekreftet from the confirmation',/bekreftet/.test(await p.$eval('.phone-head .badge',e=>e.textContent)));
 ok('no invented reply texts',!ev.some(x=>/Heater started|Start \d\d:\d\d set/.test(x)));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','androidPro');
 await p.click('.quick button:nth-child(1)');await p.waitForTimeout(200);await p.click('.sheet .primary');await p.waitForTimeout(4200);
 const ev=await p.$$eval('.event code',e=>e.map(x=>x.textContent));
 ok('STARThhmm confirmation has the measured format with module time',ev.some(x=>/Message Executed: START1049 \(Time is now 10:19\. Starting at 10:49\.\) · Temperature: 0\.0C/.test(x)),ev.join('|').slice(0,260));
 ok('Home shows the module clock from the confirmation',/Modulens klokke 10:19/.test(await p.$eval('#screen',e=>e.textContent)));
 await p.click('#simDrift');await p.waitForTimeout(150);
 ok('clock drift warning at 7 minutes',/Avviker 7 min fra telefonen/.test(await p.$eval('#screen',e=>e.textContent)));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','androidPro');
 await p.click('#tabbar button:nth-child(4)');await p.click('button.switch[aria-label="Bekreftelses-SMS fra modulen"]');await p.waitForTimeout(150);await p.click('.sheet .primary');await p.waitForTimeout(2400);
 ok('ack switched off via ASPONSE:OFF',/ASPONSE:OFF/.test(await p.$eval('#screen',e=>e.textContent)));
 await p.click('#tabbar button:nth-child(1)');await p.click('.bigbtn');await p.waitForTimeout(200);await p.click('.sheet .primary');await p.waitForTimeout(5200);
 const ev=await p.$$eval('.event code',e=>e.map(x=>x.textContent));
 ok('ack OFF: app sends STATUS itself and gets Heater: Running',ev.filter(x=>x==='STATUS').length===1&&ev.some(x=>/Heater: Running/.test(x))&&!ev.some(x=>/Message Executed: START \(\d+m\)/.test(x)),ev.join('|').slice(0,240));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','androidPro');
 await p.click('#tabbar button:nth-child(4)');await p.click('button.switch[aria-label="Bekreftelses-SMS fra modulen"]');await p.waitForTimeout(150);await p.click('.sheet .primary');await p.waitForTimeout(2400);
 await p.click('button.switch[aria-label="Bekreft automatisk med STATUS"]');await p.waitForTimeout(100);
 await p.click('#tabbar button:nth-child(1)');await p.click('.bigbtn');await p.waitForTimeout(200);await p.click('.sheet .primary');await p.waitForTimeout(5200);
 const ev=await p.$$eval('.event code',e=>e.map(x=>x.textContent));
 ok('ack OFF and auto STATUS OFF: nothing confirms START',ev.filter(x=>x==='STATUS').length===0&&!ev.some(x=>/Message Executed|Heater: Running/.test(x)),ev.join('|').slice(0,240));
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','ios');
 await p.click('#simReset');await p.waitForTimeout(150);await p.click('text=Neste');await p.waitForTimeout(100);await p.click('text=Neste');await p.waitForTimeout(100);
 ok('onboarding step 3 offers to turn on confirmations',await p.$('#onbAck')!==null);
 await p.click('#onbAck');await p.waitForTimeout(200);const cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('onboarding ack sends 1234ASPONSE:ON',cmd==='1234ASPONSE:ON',cmd);
 await c.close();},
// 4 alarms (two digits, OFF), SERVICE, NBANK, garage hint, help screen
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','ios');
 await p.click('#tabbar button:nth-child(4)');await p.waitForTimeout(150);
 await p.click('text=Send LOTEMP');await p.waitForTimeout(200);let cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('LOTEMP is two digits',cmd==='1234LOTEMP:05',cmd);await p.click('.sheet .link');
 await p.click('text=Send HITEMP');await p.waitForTimeout(200);cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('HITEMP is two digits',cmd==='1234HITEMP:25',cmd);await p.click('.sheet .link');
 await p.locator('.alarmgrid button:has-text("Av")').first().click();await p.waitForTimeout(200);cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('LOTEMP can be switched off',cmd==='1234LOTEMP:OFF',cmd);await p.click('.sheet .link');
 await p.click('text=Vis feilkoder');await p.waitForTimeout(200);cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('SERVICE command for fault codes',cmd==='SERVICE',cmd);await p.click('.sheet .link');
 await p.click('text=Alarmnumre');await p.waitForTimeout(150);await p.click('#addrow');await p.fill('#row0','+47 912 34 567');await p.waitForTimeout(100);await p.click('#sendnum');await p.waitForTimeout(200);
 cmd=await p.$eval('.sheet .cmdbig',e=>e.textContent);ok('NBANK uses last 7 digits',cmd==='1234NBANK:1234567',cmd);
 await c.close();},
async()=>{const [c,p]=await ctx({width:1280,height:900},'nb','ios');
 ok('garage warning visible on Home',/Ikke bruk varmeren i garasje/.test(await p.$eval('#screen',e=>e.textContent)));
 await p.click('#tabbar button:nth-child(4)');await p.click('text=Feilsøking: knappen blinker');await p.waitForTimeout(150);
 const cards=await p.$$eval('#screen .card',e=>e.length);const txt=await p.$eval('#screen',e=>e.textContent);
 ok('help screen has 8 blink-code cards from the manual',cards===8&&/Ett blink hvert 2\. sekund/.test(txt)&&/Modulen er 2G/.test(txt),String(cards));
 await p.screenshot({path:`${out}/help-nb.png`});await c.close();},
// 5 layout: new screens in all languages at phone width
async()=>{let scanned=0,bad=0;
 for(const lang of ['nb','en','de','sv','da','fi','es','fr']){for(const w of [360,390]){const [c,p]=await ctx({width:w,height:800},lang,'androidPro');
   await p.click('#tabbar button:nth-child(4)');await p.waitForTimeout(80);
   const shots=[];
   shots.push(await p.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]));scanned++;
   await p.locator('#screen .item button, #screen .item').filter({hasText:/2G|SMS-|Feil|Fehler|Fel|Vika|Solución|Dépann|Troubleshoot|Vianet/}).first().click({timeout:1500}).catch(()=>{});
   await p.waitForTimeout(80);shots.push(await p.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]));scanned++;
   for(const [sw,iw] of shots)if(sw>iw){bad++;ok(`${lang} ${w} overflow`,false,`${sw}/${iw}`);}
   await c.close();}}
 ok('layout scan of settings and help in 8 languages at 360/390',scanned>=32&&bad===0,`${scanned} screens, ${bad} overflow`);},
];
for(const [i,b] of blocks.entries()){try{await b();}catch(e){results.push(`CRASH block ${i+1}: ${e.message.split('\n')[0]}`);}}
console.log(results.join('\n'));console.log('errors:',errors.length?errors:'none');await browser.close();})();
