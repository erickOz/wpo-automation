import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEACONS, lighthouseArgs, LIGHTHOUSE_VERSION } from '../scripts/psi-lib.mjs';

const toRegex = p => new RegExp('^' + p.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
const blocked = url => BEACONS.some(p => toRegex(p).test(url));

test('corta las balizas de datos', () => {
  for (const u of [
    'https://region1.google-analytics.com/g/collect?v=2&tid=G-X',
    'https://www.googleadservices.com/pagead/conversion/717177898/?label=x',
    'https://www.google.com/pagead/1p-conversion/717177898/',
    'https://googleads.g.doubleclick.net/pagead/viewthroughconversion/717177898/',
    'https://ad.doubleclick.net/activity;src=13337787;type=x',
    'https://www.facebook.com/tr/?id=1&ev=PageView',
    'https://analytics.tiktok.com/api/v2/pixel',
    'https://k.clarity.ms/collect',
    'https://bat.bing.com/action/0?ti=1',
    'https://13337787.fls.doubleclick.net/activityi;src=13337787;type=curacao_;cat=home_cur',
    'https://www.facebook.com/tr/',
    'https://ad.doubleclick.net/ccm/s/collect?auid=1',
    'https://track.hubspot.com/__ptq.gif?k=1',
    'https://mc.yango.com/watch/98373248?wmode=7',
    'https://bam.nr-data.net/rum/2/NRJS-x',
    'https://commerce.adobedc.net/collector/tp2',
  ]) assert.ok(blocked(u), u);
});

test('deja cargar los scripts de las etiquetas', () => {
  for (const u of [
    'https://www.googletagmanager.com/gtm.js?id=GTM-NWJT3NS',
    'https://www.googletagmanager.com/gtag/js?id=G-X',
    'https://connect.facebook.net/en_US/fbevents.js',
    'https://analytics.tiktok.com/i18n/pixel/events.js',
    'https://www.clarity.ms/tag/abc',
    'https://www.lacuracao.pe/',
  ]) assert.ok(!blocked(u), u);
});

test('argumentos de Lighthouse: versión fija, preset y URL sin gtm_debug', () => {
  const m = lighthouseArgs('https://a.com/x', 'mobile', '/tmp/o.json');
  assert.ok(m.includes(`lighthouse@${LIGHTHOUSE_VERSION}`));
  assert.ok(m.includes('https://a.com/x'));
  assert.ok(!m.some(x => x.includes('gtm_debug')));
  assert.ok(!m.includes('--preset=desktop'));
  assert.ok(m.some(x => x.includes('MAP www.facebook.com ~NOTFOUND, MAP *.fls.doubleclick.net ~NOTFOUND')));
  assert.ok(lighthouseArgs('https://a.com/', 'desktop', '/tmp/o.json').includes('--preset=desktop'));
});
