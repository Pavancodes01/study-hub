// The playgrounds of JavaCollections.html: ArrayList, LinkedList, stack, queue, priority queue, HashMap and HashSet.
// The operations work on plain arrays and objects; viz/panel-demo.js draws every state in 3D.
(function () {
const $ = id => document.getElementById(id), field = id => $(id).value || (/idx/.test(id) ? '' : '?');
function log(id, msg, type = 'info') {
  const area = $(id), d = document.createElement('div'); d.className = type; d.textContent = '» ' + msg;
  area.prepend(d); if (area.children.length > 8) area.lastChild.remove();
}
// one live 3D picture per playground: draw.al(panels) shows a new state
const draw = {}; ['al', 'll', 'st', 'q', 'pq', 'hm', 'hs'].forEach(k => { draw[k] = Viz.live($(k + '-display')); });
const paint = (i, c) => i >= 0 ? { [i]: c } : {};

// ══════════════════════ ARRAYLIST ══════════════════════
let alData = [10, 20, 30];

function alRender(hit = -1, removed = -1, added = -1) {
  draw.al([{ type: 'array', name: `size=${alData.length}`, vals: alData, cls: { ...paint(hit, 'on-hit'), ...paint(added, 'on-hit new') } }]);
}

function alAdd() {
  const v = field('al-val');
  alData.push(isNaN(v) ? v : Number(v));
  const idx = alData.length - 1;
  alRender(-1, -1, idx);
  log('al-log', `add(${v}) → appended at index ${idx}`, 'ok');
}
function alAddAt() {
  const v = field('al-val');
  let i = parseInt($('al-idx').value);
  if (i < 0 || i > alData.length) { log('al-log', `Index ${i} out of bounds!`, 'err'); return; }
  alData.splice(i, 0, isNaN(v) ? v : Number(v));
  alRender(-1, -1, i);
  log('al-log', `add(${i}, ${v}) → inserted, elements shifted right`, 'ok');
}
function alRemove() {
  let i = parseInt($('al-idx').value);
  if (i < 0 || i >= alData.length) { log('al-log', `Index ${i} out of bounds!`, 'err'); return; }
  const val = alData[i];
  alData.splice(i, 1);
  alRender();
  log('al-log', `remove(${i}) → removed ${val}, elements shifted left`, 'warn');
}
function alGet() {
  let i = parseInt($('al-idx').value);
  if (i < 0 || i >= alData.length) { log('al-log', `Index ${i} out of bounds!`, 'err'); return; }
  alRender(i);
  log('al-log', `get(${i}) → ${alData[i]}  [O(1) direct access!]`, 'info');
}
function alClear() { alData = []; alRender(); log('al-log', 'clear() → list is now empty', 'warn'); }

// ══════════════════════ LINKEDLIST ══════════════════════
let llData = ['A', 'B', 'C'];

function llRender(first = false, last = false) {
  const n = llData.length - 1, marks = n < 0 ? [] : n ? [{ i: 0, label: 'HEAD', c: 'l' }, { i: n, label: 'TAIL', c: 'r' }] : [{ i: 0, label: 'HEAD', c: 'l' }];
  draw.ll([{ type: 'dlist', name: n < 0 ? 'empty list' : 'nodes', vals: llData, nulls: true, marks, cls: paint(first ? 0 : last ? n : -1, 'on-hit') }]);
}

function llAddFirst() {
  const v = field('ll-val');
  llData.unshift(v);
  llRender(true, false);
  log('ll-log', `addFirst(${v}) → new HEAD, O(1)`, 'ok');
}
function llAddLast() {
  const v = field('ll-val');
  llData.push(v);
  llRender(false, true);
  log('ll-log', `addLast(${v}) → new TAIL, O(1)`, 'ok');
}
function llRemoveFirst() {
  if (!llData.length) { log('ll-log', 'List is empty!', 'err'); return; }
  const v = llData.shift();
  llRender();
  log('ll-log', `removeFirst() → removed "${v}", O(1)`, 'warn');
}
function llRemoveLast() {
  if (!llData.length) { log('ll-log', 'List is empty!', 'err'); return; }
  const v = llData.pop();
  llRender();
  log('ll-log', `removeLast() → removed "${v}", O(1)`, 'warn');
}
function llClear() { llData = []; llRender(); log('ll-log', 'clear()', 'warn'); }

// ══════════════════════ STACK ══════════════════════
let stData = [];

function stRender() { draw.st([{ type: 'stack', name: 'stack', vals: stData }]); }

function stPush() {
  const v = field('st-val');
  stData.push(isNaN(v) ? v : Number(v));
  stRender(true);
  log('st-log', `push(${v}) → added to TOP, O(1)`, 'ok');
}
function stPop() {
  if (!stData.length) { log('st-log', 'Stack is empty! EmptyStackException', 'err'); return; }
  const v = stData.pop();
  stRender();
  log('st-log', `pop() → removed "${v}" from TOP, O(1)`, 'warn');
}
function stPeek() {
  if (!stData.length) { log('st-log', 'Stack is empty!', 'err'); return; }
  log('st-log', `peek() → "${stData[stData.length-1]}" (not removed), O(1)`, 'info');
}
function stClear() { stData = []; stRender(); log('st-log', 'clear()', 'warn'); }

// ══════════════════════ QUEUE ══════════════════════
let qData = [];

function qRender(head = false, tail = false) {
  const n = qData.length - 1, marks = n < 0 ? [] : n ? [{ i: 0, label: 'HEAD', c: 'l' }, { i: n, label: 'TAIL', c: 'r' }] : [{ i: 0, label: 'HEAD', c: 'l' }];
  draw.q([{ type: 'array', ix: false, name: 'queue', vals: qData, marks, cls: paint(head ? 0 : tail ? n : -1, 'on-hit') }]);
}

function qOffer() {
  const v = field('q-val');
  qData.push(v);
  qRender(false, true);
  log('q-log', `offer(${v}) → enqueued at TAIL, O(1)`, 'ok');
}
function qPoll() {
  if (!qData.length) { log('q-log', 'Queue is empty! poll() returns null', 'err'); return; }
  const v = qData.shift();
  qRender(false, false);
  log('q-log', `poll() → dequeued "${v}" from HEAD, O(1)`, 'warn');
}
function qPeek() {
  if (!qData.length) { log('q-log', 'Queue is empty! peek() returns null', 'err'); return; }
  qRender(true, false);
  log('q-log', `peek() → "${qData[0]}" (front element, not removed)`, 'info');
}
function qClear() { qData = []; qRender(); log('q-log', 'clear()', 'warn'); }

// ══════════════════════ PRIORITY QUEUE ══════════════════════
let pqData = [];

function pqHeapify(arr, n, i) {
  let smallest = i, l = 2*i+1, r = 2*i+2;
  if (l < n && arr[l] < arr[smallest]) smallest = l;
  if (r < n && arr[r] < arr[smallest]) smallest = r;
  if (smallest !== i) { [arr[i], arr[smallest]] = [arr[smallest], arr[i]]; pqHeapify(arr, n, smallest); }
}
function pqInsert(val) {
  pqData.push(val);
  let i = pqData.length - 1;
  while (i > 0) {
    const parent = Math.floor((i-1)/2);
    if (pqData[parent] > pqData[i]) { [pqData[parent], pqData[i]] = [pqData[i], pqData[parent]]; i = parent; }
    else break;
  }
}
function pqPollMin() {
  if (!pqData.length) return null;
  const min = pqData[0];
  const last = pqData.pop();
  if (pqData.length) { pqData[0] = last; pqHeapify(pqData, pqData.length, 0); }
  return min;
}

function pqRender(hit = -1) {
  const cls = { ...paint(pqData.length ? 0 : -1, 'on-r'), ...paint(hit, 'on-hit') };
  draw.pq([{ type: 'tree', name: 'tree', vals: pqData, cls }, { type: 'array', name: 'heap array', vals: pqData, cls }]);
}

function pqOffer() {
  const v = parseInt($('pq-val').value);
  if (isNaN(v)) { log('pq-log', 'Please enter a number!', 'err'); return; }
  pqInsert(v);
  pqRender(0);
  log('pq-log', `offer(${v}) → inserted, min=${pqData[0]}, O(log n)`, 'ok');
}
function pqPoll() {
  if (!pqData.length) { log('pq-log', 'PQ is empty!', 'err'); return; }
  const min = pqPollMin();
  pqRender();
  log('pq-log', `poll() → removed MIN=${min}, new min=${pqData[0] ?? 'none'}, O(log n)`, 'warn');
}
function pqPeek() {
  if (!pqData.length) { log('pq-log', 'PQ is empty!', 'err'); return; }
  log('pq-log', `peek() → MIN is ${pqData[0]} (not removed), O(1)`, 'info');
}
function pqClear() { pqData = []; pqRender(); log('pq-log', 'clear()', 'warn'); }

// ══════════════════════ HASHMAP ══════════════════════
let hmData = {};

function hmRender(key = null) {
  const e = Object.entries(hmData); draw.hm([{ type: 'map', name: e.length ? 'map' : '(empty map)', entries: e.map(([k, v]) => [k, v, k === key ? 'on-hit' : '']) }]);
}

function hmPut() {
  const k = $('hm-key').value || 'key';
  const v = $('hm-val').value || 'val';
  const isUpdate = k in hmData;
  hmData[k] = v;
  hmRender(k);
  log('hm-log', isUpdate ? `put("${k}","${v}") → updated existing key` : `put("${k}","${v}") → new entry, O(1)`, 'ok');
}
function hmGet() {
  const k = $('hm-key').value || 'key';
  if (k in hmData) { hmRender(k); log('hm-log', `get("${k}") → "${hmData[k]}", O(1)`, 'info'); }
  else log('hm-log', `get("${k}") → null (key not found)`, 'err');
}
function hmRemove() {
  const k = $('hm-key').value || 'key';
  if (k in hmData) { delete hmData[k]; hmRender(); log('hm-log', `remove("${k}") → deleted, O(1)`, 'warn'); }
  else log('hm-log', `remove("${k}") → key not found!`, 'err');
}
function hmContains() {
  const k = $('hm-key').value || 'key';
  const has = k in hmData;
  if (has) hmRender(k);
  log('hm-log', `containsKey("${k}") → ${has}, O(1)`, has ? 'ok' : 'err');
}
function hmClear() { hmData = {}; hmRender(); log('hm-log', 'clear()', 'warn'); }
hmData = { name: 'Pavan', role: 'Dev', company: 'BNP' };

// ══════════════════════ HASHSET ══════════════════════
let hsData = new Set();

function hsRender(val = null, dup = false) {
  const v = [...hsData]; draw.hs([{ type: 'array', ix: false, name: v.length ? 'set' : '(empty set)', vals: v, cls: paint(v.indexOf(val), dup ? 'on-r' : 'on-hit') }]);
}

function hsAdd() {
  const v = field('hs-val');
  if (hsData.has(v)) {
    hsRender(v, true);
    log('hs-log', `add("${v}") → ⚠️ DUPLICATE! Ignored. Set unchanged.`, 'err');
  } else {
    hsData.add(v);
    hsRender(v, false);
    log('hs-log', `add("${v}") → added, size=${hsData.size}, O(1)`, 'ok');
  }
}
function hsRemove() {
  const v = field('hs-val');
  if (hsData.has(v)) { hsData.delete(v); hsRender(); log('hs-log', `remove("${v}") → deleted, O(1)`, 'warn'); }
  else log('hs-log', `remove("${v}") → not found!`, 'err');
}
function hsContains() {
  const v = field('hs-val');
  const has = hsData.has(v);
  if (has) hsRender(v);
  log('hs-log', `contains("${v}") → ${has}, O(1)`, has ? 'ok' : 'err');
}
function hsClear() { hsData.clear(); hsRender(); log('hs-log', 'clear()', 'warn'); }
['apple', 'banana', 'cherry'].forEach(v => hsData.add(v));

// the first values, and one listener for all buttons
stData = [10, 20, 30]; qData = ['P1', 'P2', 'P3']; [5, 3, 8, 1, 7].forEach(v => pqInsert(v));
alRender(); llRender(); stRender(); qRender(); pqRender(); hmRender(); hsRender();
const OPS = { alAdd, alAddAt, alRemove, alGet, alClear, llAddFirst, llAddLast, llRemoveFirst, llRemoveLast, llClear, stPush, stPop, stPeek, stClear, qOffer, qPoll, qPeek, qClear, pqOffer, pqPoll, pqPeek, pqClear, hmPut, hmGet, hmRemove, hmContains, hmClear, hsAdd, hsRemove, hsContains, hsClear };
document.addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (b) OPS[b.dataset.op](); });
})();
