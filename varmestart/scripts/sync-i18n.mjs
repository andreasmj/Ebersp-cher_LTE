// Kopierer språkfilene fra docs/i18n (én kilde) inn i appen. Kjør: npm run i18n
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, '..', '..', 'docs', 'i18n');
const dst = path.join(here, '..', 'src', 'i18n', 'locales');
const LANGS = ['nb', 'en', 'de', 'sv', 'da', 'fi', 'es', 'fr'];
// Grupper appen bruker. «platform» og «recipe» hører til mockupen.
const KEEP = ['meta', 'app', 'nav', 'home', 'sheet', 'plan', 'sched', 'days', 'settings', 'onboarding', 'log', 'notif', 'common', 'live', 'send', 'help'];

fs.mkdirSync(dst, { recursive: true });
for (const l of LANGS) {
  const all = JSON.parse(fs.readFileSync(path.join(src, `${l}.json`), 'utf8'));
  const out = {};
  for (const k of KEEP) if (all[k] !== undefined) out[k] = all[k];
  fs.writeFileSync(path.join(dst, `${l}.json`), JSON.stringify(out, null, 1) + '\n');
}
console.log('i18n synkronisert:', LANGS.join(', '));
