// Uses the interactive demos of the revision shelf the way a reader does and compares what they say with what Java or logic gives.
//   node demos.mjs [WIDTHxHEIGHT[:dark] ...]     without sizes: laptop, phone (dark) and tablet
import { playwright, serve } from './lib.mjs';
const sizes = process.argv.slice(2), srv = await serve(), b = await playwright().chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }); let bad = 0;
const check = (name, good, got) => { if (!good) { bad++; console.log('FAIL', name, JSON.stringify(got)); } };
const said = g => g.locator('.log div').first().innerText();

async function collections(g, at) {
  const play = k => g.locator(`[data-play=${k}]`), press = async (k, name, value) => { const box = play(k); if (value !== undefined) await box.locator('input').first().fill(String(value)); await box.locator(`[data-op=${name}]`).click(); await g.waitForTimeout(60); return said(box); };
  const run = async (k, moves) => { await play(k).scrollIntoViewIfNeeded(); for (const [name, value, want] of moves) { const t = await press(k, name, value); check(`${at} ${k}.${name}`, t.includes(want), t); } await g.waitForTimeout(500); check(`${at} ${k} picture`, await play(k).locator('canvas,.vp-still').count() === 1); };
  await run('al', [['alAdd', 42, 'index 3'], ['alAddAt', 7, 'inserted'], ['alGet', undefined, '→ 7'], ['alRemove', undefined, 'removed 7'], ['alClear', undefined, 'empty'], ['alGet', undefined, 'out of bounds']]);
  await run('ll', [['llAddFirst', 'X', 'new HEAD'], ['llAddLast', 'Y', 'new TAIL'], ['llRemoveFirst', undefined, '"X"'], ['llRemoveLast', undefined, '"Y"'], ['llClear', undefined, 'clear'], ['llRemoveLast', undefined, 'empty']]);
  await run('st', [['stPush', 5, 'TOP'], ['stPop', undefined, '"5"'], ['stPeek', undefined, '"30"'], ['stClear', undefined, 'clear'], ['stPop', undefined, 'EmptyStackException']]);
  await run('q', [['qOffer', 'P9', 'TAIL'], ['qPoll', undefined, '"P1"'], ['qPeek', undefined, '"P2"'], ['qClear', undefined, 'clear'], ['qPoll', undefined, 'null']]);
  await run('pq', [['pqOffer', 0, 'min=0'], ...[0, 1, 3, 5, 7, 8].map(v => ['pqPoll', undefined, `MIN=${v},`]), ['pqPoll', undefined, 'empty'], ['pqOffer', 4, 'min=4'], ['pqPeek', undefined, 'is 4'], ['pqClear', undefined, 'clear']]);
  await run('hm', [['hmPut', 'k1', 'new entry'], ['hmPut', 'k1', 'updated'], ['hmGet', undefined, '→ "'], ['hmContains', undefined, 'true'], ['hmRemove', undefined, 'deleted'], ['hmGet', undefined, 'null'], ['hmClear', undefined, 'clear']]);
  await run('hs', [['hsAdd', 'fig', 'size=4'], ['hsAdd', undefined, 'DUPLICATE'], ['hsContains', undefined, 'true'], ['hsRemove', undefined, 'deleted'], ['hsContains', undefined, 'false'], ['hsClear', undefined, 'clear']]);
}
async function ownKeys(g, at) {
  const hash = s => [...s].reduce((h, c) => (Math.imul(31, h) + c.charCodeAt(0)) | 0, 0), table = [[], [], [], []];
  for (const [k, v] of [['Apple', '1'], ['Banana', '7'], ['Cherry', '5'], ['Fig', '1'], ['Apple', '250']]) {
    await g.fill('#inputKey', k); await g.fill('#inputVal', v); await g.click('#btnAdd'); const at0 = Math.abs(hash(k) % 4), t = [];
    check(`${at} hash of ${k}`, await g.innerText('#var-hash') === String(hash(k)));
    for (let i = 0; i < 20 && !(await g.isDisabled('#btnNext')); i++) { await g.click('#btnNext'); t.push(await g.innerText('#statusText')); }
    const old = table[at0].includes(k); if (!old) table[at0].push(k); check(`${at} put ${k}`, t[0].includes(`Bucket ${at0}`) && t.some(x => old ? /Overwriting/.test(x) : /drop the new Node|Attaching/.test(x)) && /complete/.test(t.at(-1)), t);
  }
}
async function putVal(g, at) {
  const n = +await g.getAttribute('.vp-scrub', 'max'); for (let i = 0; i < n; i++) { await g.click('.vp-next'); if (await g.locator('.vp-src .on').count() !== 1) check(`${at} line of step ${i + 2}`, false); }
  check(`${at} last step`, n === 47 && /Return oldValue="one"/.test(await g.innerText('.vp-say')), await g.innerText('.vp-say'));
  await g.locator('#opBtns button').nth(4).click(); check(`${at} jump`, /^Step 2\d of 48/.test(await g.innerText('.vp-say')) && await g.locator('#opBtns .done').count() === 4, await g.innerText('.vp-say'));
}
async function gates(g, at) {
  const rule = { AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b) };
  for (const n in rule) {
    await g.getByRole('tab', { name: n, exact: true }).click(); const ins = g.locator('#controls button'), k = await ins.count();
    for (let t = 0; t < 1 << k; t++) { const v = []; for (let i = 0; i < k; i++) { v.push(t >> i & 1); if (+(await ins.nth(i).innerText()).slice(-1) !== v[i]) await ins.nth(i).click(); } const y = (await g.innerText('#outDisplay')).slice(-1), row = (await g.innerText('#truthTable .live')).replace(/\s/g, ''); check(`${at} ${n} ${v}`, +y === rule[n](...v) && row === v.join('') + y, [y, row]); }
  }
}
async function cricket(g, at) { await g.click('#startBtn'); for (let i = 0; i < 12; i++) { await g.waitForTimeout(300); await g.keyboard.press('Space'); } check(`${at} a ball was played`, +await g.innerText('#balls') > 0); check(`${at} space does not scroll`, await g.evaluate(() => scrollY) === 0); }
async function journey(g, at) { for (let i = 0; i < 15; i++) { await g.click('#bNext'); await g.waitForTimeout(90); } check(`${at} last stage`, /16 \/ 16/.test(await g.innerText('#stagectr')), await g.innerText('#stagectr')); await g.click('#bPrev'); await g.click('#bCam'); check(`${at} free camera`, /Free/.test(await g.innerText('#bCam'))); }

const DEMOS = [['JavaCollections.html', collections], ['Concepts/hashmap-internals.html', ownKeys], ['Concepts/hashmap-internals-java17.html', putVal], ['Concepts/logic-gates-3d.html', gates], ['stick-cricket.html', cricket], ['Concepts/ChatGPT_Message_3D_Journey.html', journey]];
const jobs = (sizes.length ? sizes : ['1280x860', '390x844:dark', '820x1180']).flatMap(z => DEMOS.map(d => [z, ...d])); let next = 0;
await Promise.all([0, 1, 2, 3].map(async () => {
  while (next < jobs.length) {
    const [z, page, use] = jobs[next++], [box, dark] = z.split(':'), [width, height] = box.split('x').map(Number), c = await b.newContext({ viewport: { width, height }, isMobile: width < 600, hasTouch: width < 1100, colorScheme: dark ? 'dark' : 'light' }), g = await c.newPage(), at = `${z} ${page}`;
    g.on('pageerror', e => check(at + ' error', false, e.message)); g.on('console', m => m.type() === 'error' && check(at + ' console', false, m.text())); g.on('request', r => /^https?:/.test(r.url()) && !r.url().startsWith(srv.url) && check(at + ' uses the internet', false, r.url()));
    try { await g.goto(srv.url + 'revision/' + page); await g.waitForTimeout(700); await use(g, at); check(at + ' too wide', await g.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0); console.log('done', at); } catch (e) { check(at + ' ran', false, String(e).slice(0, 300)); }
    await c.close();
  }
}));
await b.close(); srv.close(); console.log(jobs.length, 'demos,', bad, 'bad'); process.exitCode = bad ? 1 : 0;
