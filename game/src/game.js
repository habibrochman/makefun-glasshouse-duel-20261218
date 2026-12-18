// Glasshouse Duel — a lane card battler against the Gardener.
// Plant blooms in three beds, spend sap, and shatter the Gardener's glass heart
// before your own roots are cut. Mouse: click a card, then a glowing bed;
// click a ready bloom, then its target. Keys: 1-5 pick a card, Space ends the turn.

export const POOL = [
  { name: 'Sprout Sprite', suit: 'sun', glyph: '✿', cost: 1, atk: 2, hp: 1, ability: 'Swift', text: 'Swift — strikes at once.' },
  { name: 'Dew Collector', suit: 'tide', glyph: '≈', cost: 1, atk: 1, hp: 3, ability: 'Bloom 2', text: 'Bloom — mend heart +2.' },
  { name: 'Thorn Pup', suit: 'thorn', glyph: '♣', cost: 2, atk: 2, hp: 3, ability: 'Thorn 1', text: 'Thorn 1 — attackers hurt.' },
  { name: 'Moon Moth', suit: 'moon', glyph: '☾', cost: 2, atk: 3, hp: 2, ability: 'Swift', text: 'Swift — strikes at once.' },
  { name: 'Glass Fern', suit: 'thorn', glyph: '♧', cost: 2, atk: 1, hp: 5, ability: 'Guard', text: 'Guard — strike it first.' },
  { name: 'Sun Herald', suit: 'sun', glyph: '☀', cost: 3, atk: 3, hp: 4, ability: 'Bloom 3', text: 'Bloom — mend heart +3.' },
  { name: 'Rain Dancer', suit: 'tide', glyph: '☂', cost: 3, atk: 4, hp: 3, ability: '', text: 'It dances where the roof leaks.' },
  { name: 'Night Orchid', suit: 'moon', glyph: '✦', cost: 3, atk: 5, hp: 2, ability: '', text: 'Beautiful. Briefly.' },
  { name: 'Crystal Stag', suit: 'moon', glyph: '♞', cost: 4, atk: 4, hp: 6, ability: 'Guard', text: 'Guard — strike it first.' },
  { name: 'Storm Vine', suit: 'thorn', glyph: '⚡', cost: 4, atk: 5, hp: 4, ability: 'Thorn 2', text: 'Thorn 2 — attackers hurt.' },
  { name: 'Dawn Roc', suit: 'sun', glyph: '✺', cost: 5, atk: 6, hp: 5, ability: 'Swift', text: 'Swift — strikes at once.' },
  { name: 'Elder Glasswood', suit: 'thorn', glyph: '♜', cost: 6, atk: 7, hp: 8, ability: 'Guard', text: 'Guard — strike it first.' },
];
const SUIT_NAME = { sun: 'SUN', tide: 'TIDE', moon: 'MOON', thorn: 'THORN' };
let uid = 0;
export function makeCard(def) { return { ...def, id: ++uid, maxHp: def.hp, ready: false }; }
export function buildDeck(rand = Math.random) {
  const deck = POOL.flatMap((d) => [makeCard(d), makeCard(d)]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export function newSide() {
  return { life: 20, sap: 0, maxSap: 0, deck: buildDeck(), hand: [], beds: [null, null, null] };
}
export function draw(side, n = 1) {
  for (let i = 0; i < n && side.deck.length && side.hand.length < 7; i++) side.hand.push(side.deck.pop());
}
export function startTurn(side) {
  side.maxSap = Math.min(6, side.maxSap + 1);
  side.sap = side.maxSap;
  for (const c of side.beds) if (c) c.ready = true;
  draw(side, 1);
}
export function playCard(side, handIdx, bedIdx) {
  const card = side.hand[handIdx];
  if (!card || side.beds[bedIdx] || card.cost > side.sap) return null;
  side.hand.splice(handIdx, 1);
  side.sap -= card.cost;
  card.ready = card.ability === 'Swift';
  side.beds[bedIdx] = card;
  const heal = /^Bloom (\d)$/.exec(card.ability);
  if (heal) side.life = Math.min(24, side.life + Number(heal[1]));
  return card;
}
// Attacker strikes a defending bloom (bed index) or the hero when bedIdx is -1.
// Guards must be struck before the hero or other blooms. Returns a log line.
export function attack(att, def, attBed, defBed) {
  const a = att.beds[attBed];
  if (!a || !a.ready) return null;
  const guards = def.beds.map((c, i) => (c && c.ability === 'Guard' ? i : -1)).filter((i) => i >= 0);
  if (guards.length && !guards.includes(defBed)) return null;
  a.ready = false;
  if (defBed === -1) {
    def.life -= a.atk;
    return `${a.name} cracks the glass heart for ${a.atk}!`;
  }
  const d = def.beds[defBed];
  if (!d) return null;
  d.hp -= a.atk; a.hp -= d.atk;
  const thorn = /^Thorn (\d)$/.exec(d.ability);
  if (thorn && a.hp > 0) a.hp -= Number(thorn[1]);
  let line = `${a.name} strikes ${d.name}.`;
  if (d.hp <= 0) { def.beds[defBed] = null; line += ` ${d.name} shatters!`; }
  if (a.hp <= 0) { att.beds[attBed] = null; line += ` ${a.name} shatters too!`; }
  return line;
}
// The Gardener: plant the priciest affordable blooms, then strike — lethal first,
// then a winning trade, then the heart.
export function aiTakeTurn(me, foe, log = () => {}) {
  let planted = true;
  while (planted) {
    planted = false;
    const affordable = me.hand.filter((c) => c.cost <= me.sap).sort((a, b) => b.cost - a.cost)[0];
    const bed = me.beds.indexOf(null);
    if (affordable && bed >= 0) {
      const card = playCard(me, me.hand.indexOf(affordable), bed);
      if (card) { log(`The Gardener plants ${card.name}.`); planted = true; }
    }
  }
  for (let b = 0; b < 3; b++) {
    const a = me.beds[b];
    if (!a || !a.ready) continue;
    const guards = foe.beds.map((c, i) => (c && c.ability === 'Guard' ? i : -1)).filter((i) => i >= 0);
    let target = -1;
    if (guards.length) target = guards[0];
    else if (a.atk < foe.life) {
      const trade = foe.beds.findIndex((c) => c && a.atk >= c.hp && c.atk < a.hp);
      if (trade >= 0) target = trade;
    }
    const line = attack(me, foe, b, target);
    if (line) log(line);
    if (foe.life <= 0) break;
  }
}

/* ---------------- browser shell ---------------- */
const $ = (s) => document.querySelector(s);
let you, foe, selected = -1, attacker = -1, over = false, busy = false, logLine = '';
let audio = null;
function blip(freq, dur = 0.09) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = 'triangle';
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is decoration */ }
}
function cardHtml(c, cls = '') {
  return `<div class="card ${c.suit} ${cls}" data-id="${c.id}">
    <div class="art"><span class="glyph">${c.glyph}</span></div>
    <span class="cost">${c.cost}</span><span class="suit">${SUIT_NAME[c.suit]}</span>
    <h3>${c.name}</h3><p class="ability">${c.text}</p>
    <span class="atk">⚔${c.atk}</span><span class="hp">♥${c.hp}</span></div>`;
}
function sapHtml(side) {
  let s = '<div class="sap" aria-label="sap">';
  for (let i = 0; i < 6; i++) s += `<i class="${i < side.sap ? 'full' : ''}"></i>`;
  return s + `</div>`;
}
function render() {
  const foeTarget = attacker >= 0 && !foe.beds.some((c) => c && c.ability === 'Guard');
  $('#opponent-bar').innerHTML = `
    <div class="portrait ${foeTarget ? 'targetable' : ''}" id="foe-portrait">
      <div class="face gardener">♣</div>
      <div><h2>The Gardener</h2><p>keeper of the crystal beds</p></div>
      <div class="life"><b>${Math.max(0, foe.life)}</b><span>HEART</span></div>
    </div>
    <div class="hand-backs">${foe.hand.map(() => '<div class="card-back">✿</div>').join('')}</div>
    <div class="deck"><b>${foe.deck.length}</b>SEED DECK</div>`;
  const beds = (side, mine) => side.beds.map((c, i) => {
    if (!c) return `<div class="bed ${mine && selected >= 0 ? 'open' : ''}" data-bed="${i}" data-mine="${mine}">
      <span class="soil">✿<br>EMPTY BED</span></div>`;
    const cls = mine
      ? (c.ready && !busy && !over ? 'ready' : 'spent') + (c.hp < c.maxHp ? ' hurt' : '')
      : (attacker >= 0 ? 'targetable' : '') + (c.hp < c.maxHp ? ' hurt' : '');
    return `<div class="bed" data-bed="${i}" data-mine="${mine}">${cardHtml(c, cls)}</div>`;
  }).join('');
  $('#enemy-beds').innerHTML = beds(foe, false);
  $('#player-beds').innerHTML = beds(you, true);
  $('#midbar').innerHTML = `<div id="log">${logLine}</div>
    <button id="end-turn" ${busy || over ? 'disabled' : ''}>END TURN ▸</button>`;
  $('#player-bar').innerHTML = `
    <div class="portrait"><div class="face">☀</div>
      <div><h2>You</h2><p>sap ${you.sap} of ${you.maxSap}</p>${sapHtml(you)}</div>
      <div class="life"><b>${Math.max(0, you.life)}</b><span>HEART</span></div>
    </div>
    <div id="hand">${you.hand.map((c, i) =>
      cardHtml(c, `${i === selected ? 'selected' : ''} ${c.cost > you.sap ? 'unaffordable' : ''}`)).join('')}</div>
    <p class="hint">Click a card, then a glowing bed.<br>Click a green-rimmed bloom, then its target.<br>Keys 1–5 pick · Space ends turn.</p>`;
  bind();
}
function bind() {
  document.querySelectorAll('#hand .card').forEach((el, i) => el.onclick = () => {
    if (busy || over) return;
    selected = selected === i ? -1 : i; attacker = -1; blip(660); render();
  });
  document.querySelectorAll('.bed').forEach((el) => el.onclick = () => {
    if (busy || over) return;
    const i = Number(el.dataset.bed), mine = el.dataset.mine === 'true';
    if (mine && selected >= 0 && !you.beds[i]) {
      const card = playCard(you, selected, i);
      if (card) { logLine = `You plant ${card.name}.`; blip(520); }
      else logLine = 'Not enough sap for that bloom.';
      selected = -1; render(); return;
    }
    if (mine && you.beds[i]?.ready) { attacker = attacker === i ? -1 : i; selected = -1; render(); return; }
    if (!mine && attacker >= 0 && foe.beds[i]) {
      const line = attack(you, foe, attacker, i);
      logLine = line || 'A Guard bloom must be struck first.';
      attacker = -1; blip(220, 0.14); afterMove();
    }
  });
  const fp = $('#foe-portrait');
  if (fp) fp.onclick = () => {
    if (busy || over || attacker < 0) return;
    const line = attack(you, foe, attacker, -1);
    logLine = line || 'A Guard bloom must be struck first.';
    attacker = -1; blip(180, 0.16); afterMove();
  };
  const end = $('#end-turn');
  if (end) end.onclick = endTurn;
}
function afterMove() {
  if (foe.life <= 0) return finish(true);
  if (you.life <= 0) return finish(false);
  render();
}
function endTurn() {
  if (busy || over) return;
  busy = true; selected = -1; attacker = -1;
  logLine = 'The Gardener stirs among the beds…'; render();
  setTimeout(() => {
    startTurn(foe);
    const lines = [];
    aiTakeTurn(foe, you, (l) => lines.push(l));
    logLine = lines[lines.length - 1] || 'The Gardener watches, and waits.';
    if (you.life <= 0) { busy = false; return finish(false); }
    startTurn(you);
    busy = false; blip(440);
    logLine += ' Your move.';
    render();
  }, 650);
}
function finish(won) {
  over = true; render();
  showOverlay(won ? 'win' : 'loss');
}
function showOverlay(kind) {
  const fan = [POOL[3], POOL[10], POOL[8], POOL[0]].map((d) => cardHtml(makeCard(d))).join('');
  const body = {
    title: `<div class="fan">${fan}</div><p class="kicker">A DUEL OF BLOOMS</p>
      <h1>GLASSHOUSE<br>DUEL</h1>
      <p>The Gardener has locked the crystal beds. Plant your blooms, spend your sap,
      and crack the Gardener's glass heart — before yours is cut at the root.</p>
      <div class="rules"><div><b>1 · PLANT</b>Click a card, then an empty bed. Sap refills and grows each turn.</div>
      <div><b>2 · STRIKE</b>Ready blooms attack enemy blooms or the heart. Guards block the way.</div>
      <div><b>3 · SHATTER</b>Reduce the Gardener's heart from 20 to 0. Swift, Thorn and Bloom bend the duel.</div></div>
      <button class="big-button" id="play">ENTER THE GLASSHOUSE ▸</button>`,
    win: `<p class="kicker">THE HEART CRACKS</p><h1>YOU WIN</h1>
      <p>The Gardener bows among the shattered petals. The crystal beds are yours,
      and every bloom in the glasshouse turns toward your light.</p>
      <div class="rules"><div><b>YOUR HEART</b>${Math.max(0, you.life)} remaining</div>
      <div><b>THE GARDENER</b>0 — shattered</div></div>
      <button class="big-button" id="play">PLAY AGAIN ▸</button>`,
    loss: `<p class="kicker">CUT AT THE ROOT</p><h1 class="loss">YOU LOSE</h1>
      <p>The Gardener sweeps your petals into the compost and locks the glasshouse door.
      Somewhere in the dark, a seed is already sprouting for the rematch.</p>
      <div class="rules"><div><b>YOUR HEART</b>0 — shattered</div>
      <div><b>THE GARDENER</b>${Math.max(0, foe.life)} remaining</div></div>
      <button class="big-button" id="play">TRY AGAIN ▸</button>`,
  }[kind];
  const ov = $('#overlay');
  ov.innerHTML = `<div class="panel">${body}</div>`;
  ov.classList.add('show');
  $('#play').onclick = () => { ov.classList.remove('show'); newGame(); };
}
function newGame() {
  you = newSide(); foe = newSide(); over = false; busy = false;
  selected = -1; attacker = -1;
  draw(you, 4); draw(foe, 5); // the Gardener holds one extra seed — you move first
  startTurn(you);
  logLine = 'Your move — plant a bloom in an empty bed.';
  render();
}
// Deterministic staged scenes for screenshots: ?shot=title|table|win|loss
function stage(kind) {
  you = newSide(); foe = newSide(); over = kind === 'win' || kind === 'loss';
  const put = (side, bed, poolIdx, hp) => {
    const c = makeCard(POOL[poolIdx]); if (hp) c.hp = hp; c.ready = true; side.beds[bed] = c;
  };
  put(foe, 0, 4); put(foe, 1, 7, 1); put(foe, 2, 9);
  put(you, 0, 2); put(you, 1, 6); // third bed empty: Dawn Roc is about to bloom
  you.hand = [makeCard(POOL[10]), makeCard(POOL[5]), makeCard(POOL[0]), makeCard(POOL[8])];
  foe.hand = [makeCard(POOL[1]), makeCard(POOL[2]), makeCard(POOL[3]), makeCard(POOL[6])];
  you.life = kind === 'loss' ? 0 : 14; foe.life = kind === 'win' ? 0 : 17;
  you.maxSap = 6; you.sap = 5; you.deck = you.deck.slice(0, 14); foe.deck = foe.deck.slice(0, 16); foe.maxSap = 6; foe.sap = 2;
  selected = kind === 'table' ? 0 : -1; attacker = -1;
  logLine = 'Your move — Dawn Roc is ready to bloom. The Guard must fall first.';
  render();
  if (kind !== 'table') showOverlay(kind);
}
if (typeof document !== 'undefined') {
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) stage(shot); else { newGame(); showOverlay('title'); }
  addEventListener('keydown', (e) => {
    if (busy || over) return;
    if (e.code === 'Space') { e.preventDefault(); endTurn(); }
    const n = Number(e.key);
    if (n >= 1 && n <= you.hand.length) { selected = n - 1; attacker = -1; render(); }
  });
}
