'use strict';
/* DON'T WAKE HER — Escape the Dragon's Vault.
   Four different puzzles, one frame:
   ① tap runes MOON→STAR→FLAME (order on the scroll) → chest → BRASS GEAR
   ② fit gear, stop the sweeping needle in the GREEN (timing) → ice unlocked
   ③ pick the FIRE potion to melt the ice (wrong potion stirs the dragon)
      → GOLD KEY
   ④ unlock the vault door → daylight, before she wakes (3:00).
   Mouse + keyboard, WebAudio bleeps, no network, no build step. */
const $ = (id) => document.getElementById(id);
const ORDER = ['moon', 'star', 'flame'];
const WAKE_SECONDS = 180;
const GREEN = 26; // needle degrees from top that count as "in the green"

let S;
function freshState() {
  return { runes: 0, chestOpen: false, gear: false, dialOn: false, angle: -110,
           dialDone: false, melted: false, key: false, won: false, dead: false,
           hints: 0, mistakes: 0, left: WAKE_SECONDS };
}
S = freshState();
const DEMO = new URLSearchParams(location.search).get('shot');

/* ---------- tiny WebAudio synth (no files) ---------- */
let AC = null;
function tone(freq, dur = 0.12, type = 'sine', delay = 0, vol = 0.15) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* sound is a bonus, never a blocker */ }
}
const sfx = {
  rune: (i) => tone([523, 659, 784][i] || 880, .18, 'triangle', 0, .18),
  good: () => { tone(659, .14); tone(988, .22, 'sine', .12); },
  bad: () => tone(150, .28, 'sawtooth', 0, .12),
  stir: () => { tone(98, .5, 'triangle', 0, .3); tone(87, .5, 'triangle', .3, .25); },
  clunk: () => { tone(90, .3, 'triangle', 0, .3); tone(523, .16, 'sine', .18); },
  melt: () => [880, 740, 587, 440].forEach((f, i) => tone(f, .16, 'sine', i * .1, .12)),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .36, 'triangle', i * .15, .2)),
};

/* ---------- rendering ---------- */
function say(text) { $('message').textContent = text; }
function bubble(text) { $('bubbleText').textContent = text; }
function step() {
  if (S.won || S.dead) return 5;
  if (!S.gear) return 1;
  if (!S.dialDone) return 2;
  if (!S.key) return 3;
  return 4;
}
function slot(id, got, pop) {
  const el = $(id); el.classList.toggle('got', got);
  if (pop && got) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
function render(popSlot) {
  ORDER.forEach((name, i) => {
    $('rune-' + name).classList.toggle('lit', i < S.runes || S.chestOpen);
  });
  [...$('runeDots').children].forEach((d, i) =>
    d.classList.toggle('lit', i < S.runes || S.chestOpen));
  $('chestLock').style.display = S.chestOpen ? 'none' : '';
  $('gearInChest').style.display = (S.chestOpen && !S.gear) ? '' : 'none';
  $('chestWord').textContent = S.gear ? 'EMPTY' : S.chestOpen ? '' : 'LOCKED BY RUNES';
  $('dialWord').textContent = S.dialDone ? '✓ OPEN!' : S.dialOn ? 'TAP TO STOP!'
    : S.gear ? 'TAP: FIT GEAR ⚙️' : 'NEEDS ⚙️ GEAR';
  $('needle').style.transform = `rotate(${S.angle}deg)`;
  document.querySelectorAll('.potion').forEach((p) =>
    p.classList.toggle('locked', !S.dialDone || S.melted));
  $('iceBlock').style.opacity = S.melted ? '0' : '';
  $('iceBlock').style.transform = S.melted ? 'scaleY(.25)' : '';
  $('keyFree').style.display = (S.melted && !S.key) ? '' : 'none';
  $('doorShut').style.display = S.won ? 'none' : '';
  $('doorOpen').style.display = S.won ? '' : 'none';
  slot('slot-gear', S.gear, popSlot === 'gear');
  slot('slot-key', S.key, popSlot === 'key');
  const now = step();
  for (let i = 1; i <= 4; i++) {
    $('step' + i).classList.toggle('now', i === now);
    $('step' + i).classList.toggle('done', i < now);
  }
  const m = Math.floor(Math.max(0, S.left) / 60), s = Math.floor(Math.max(0, S.left) % 60);
  $('clock').textContent = `${m}:${String(s).padStart(2, '0')}`;
  $('wake').classList.toggle('danger', S.left < 45 && !S.won);
  // her eyelid creeps up as the clock runs down; mistakes jolt it open
  const open = S.dead ? 1 : Math.min(1, Math.max(0, 1 - S.left / WAKE_SECONDS) * 0.75);
  $('eyelid').style.transform = `translateY(${-open * 34}px)`;
  $('zzz').style.opacity = S.dead || S.won ? '0' : String(1 - open * 0.8);
  // pulse whatever the player should touch next
  const next = S.won || S.dead ? null
    : !S.chestOpen ? null /* all three runes pulse, handled below */
    : !S.gear ? 'chest' : !S.dialDone ? 'dial'
    : !S.melted ? 'potion-fire' : !S.key ? 'keyFree' : 'vault';
  document.querySelectorAll('.hot').forEach((el) => {
    const runeNext = !S.chestOpen && el.classList.contains('rune');
    el.classList.toggle('next', el.id === next || runeNext);
  });
}
function shake(id) {
  const el = $(id); el.classList.remove('shake'); void el.getBBox?.();
  el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 450);
}
function stirDragon(seconds, why) {
  S.mistakes++; S.left = Math.max(1, S.left - seconds); sfx.stir();
  bubble('😬 She stirred…!');
  setTimeout(() => { if (!S.won && !S.dead) bubble(step() >= 4 ? 'Almost out…! 🗝️' : "Shh… she's asleep 🤫"); }, 1600);
  say(why);
}

/* ---------- ① runes ---------- */
function tapRune(name) {
  if (S.won || S.dead) return;
  if (S.chestOpen) { say('The runes did their job — the chest is open.'); return; }
  if (name === ORDER[S.runes]) {
    sfx.rune(S.runes); S.runes++;
    if (S.runes === ORDER.length) {
      S.chestOpen = true; sfx.good(); render();
      bubble('The chest clicked! ✨');
      say('✅ ① RUNES SOLVED! The chest springs open — a BRASS GEAR glints inside. Take it!');
    } else {
      render();
      say(`♪ ${name.toUpperCase()} chimes… ${S.runes} of 3. Next on the scroll: ${ORDER[S.runes].toUpperCase()}.`);
    }
  } else {
    S.runes = 0; shake('runes'); render();
    stirDragon(5, `❌ Wrong rune — the stones go dark and she grumbles (−5s). Scroll says: 🌙 MOON → ⭐ STAR → 🔥 FLAME.`);
  }
}
function takeGear() {
  if (S.won || S.dead) return;
  if (!S.chestOpen) { say('🔒 The chest is sealed by rune-magic. Tap the runes in the scroll order first.'); sfx.bad(); return; }
  if (S.gear) { say('Chest is empty. That gear belongs in the ② GEAR DIAL, bottom right.'); return; }
  S.gear = true; sfx.clunk(); render('gear'); bubble('Got the gear! ⚙️');
  say('⚙️ You got the BRASS GEAR! Now ② — tap the GEAR DIAL to fit it and start the needle.');
}

/* ---------- ② timing dial ---------- */
function tapDial() {
  if (S.won || S.dead || S.dialDone) {
    if (S.dialDone) say('② is open — the ice panel is unlocked. Melt it!');
    return;
  }
  if (!S.gear) { say('🔒 The dial has no gear. Solve the ① runes and loot the chest first.'); sfx.bad(); shake('dial'); return; }
  if (!S.dialOn) {
    S.dialOn = true; sfx.clunk(); render();
    say('⚙️ Gear fitted — the needle is sweeping! Tap the dial again to STOP it in the GREEN.');
    return;
  }
  if (Math.abs(S.angle) <= GREEN) {
    S.dialOn = false; S.dialDone = true; S.angle = 0; sfx.good(); render();
    bubble('Ice panel unlocked! 🧊');
    say('✅ ② NEEDLE IN THE GREEN! A panel pops — the gold key sits frozen in ice. ③ Melt it!');
  } else {
    shake('dial');
    stirDragon(5, `❌ Missed the green (${S.angle > 0 ? 'too late' : 'too early'}) — she snorts smoke (−5s). It keeps sweeping: tap when the needle crosses the top!`);
    render();
  }
}

/* ---------- ③ potions + key ---------- */
function tapPotion(kind) {
  if (S.won || S.dead) return;
  if (!S.dialDone) { say('🔒 The potions are behind the dial panel. Finish ② first.'); sfx.bad(); return; }
  if (S.melted) { say('The ice is a puddle. Take the gold key!'); return; }
  if (kind === 'fire') {
    S.melted = true; sfx.melt(); render(); bubble('It melted! 🔥🧊');
    say('🔥💧 The fire potion hisses — the ice slumps into a puddle. TAKE THE GOLD KEY!');
  } else if (kind === 'frost') {
    shake('iceBox');
    stirDragon(10, '❄️ Frost on ice? It just gets thicker — and she rolls over (−10s). Ice fears FIRE.');
    render();
  } else {
    shake('iceBox');
    stirDragon(10, '☠️ Poison does nothing to ice (good thing you didn\'t drink it) — she coughs (−10s). Ice fears FIRE.');
    render();
  }
}
function takeKey() {
  if (S.key || !S.melted) return;
  S.key = true; sfx.clunk(); render('key'); bubble('GOLD KEY! 🗝️ Run!');
  say('🗝️ You got the GOLD KEY! ④ — unlock the great vault door before she wakes!');
}

/* ---------- ④ vault ---------- */
function confetti() {
  const g = $('confetti'), colors = ['#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#cdb4ff'];
  for (let i = 0; i < 42; i++) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', 470 + Math.random() * 310); r.setAttribute('y', 90 + Math.random() * 60);
    r.setAttribute('width', 11); r.setAttribute('height', 16); r.setAttribute('rx', 3);
    r.setAttribute('fill', colors[i % colors.length]); r.classList.add('confettiBit');
    r.style.animationDelay = `${Math.random() * 0.5}s`;
    g.appendChild(r);
  }
}
function tryVault() {
  if (S.won || S.dead) return;
  if (!S.key) {
    sfx.bad(); shake('vault');
    say(`🔒 The vault door needs the GOLD KEY. You're on step ${'①②③④'[step() - 1]} — follow the glowing pips up top.`);
    return;
  }
  S.won = true; sfx.win(); confetti();
  $('spokes').style.transform = 'rotate(540deg)';
  bubble('FREEDOM! ☀️');
  const used = WAKE_SECONDS - S.left;
  const mm = Math.floor(used / 60), ss = Math.floor(used % 60);
  const grade = S.mistakes === 0 && S.hints === 0 ? '🏆 S — a ghost! She never even twitched.'
    : S.mistakes <= 2 ? '🥇 A — smooth and quiet.' : '🥈 B — out, but she definitely heard something.';
  render();
  say('🎉 The vault bursts open — daylight, fresh air, and a very confused dragon behind you!');
  setTimeout(() => {
    $('endTitle').textContent = '🎉 YOU ESCAPED!';
    $('endText').innerHTML =
      `Out with <b>${$('clock').textContent}</b> before she woke.<br>` +
      `Escape time <b>${mm}:${String(ss).padStart(2, '0')}</b> · Mistakes <b>${S.mistakes}</b> · Hints <b>${S.hints}</b><br>${grade}`;
    $('endCard').hidden = false;
  }, 950);
}

const HINTS = [
  '💡 ① The scroll over the stones shows the order: 🌙 MOON → ⭐ STAR → 🔥 FLAME. Tap them in that order, then loot the chest.',
  '💡 ② Tap the gear dial once to fit the gear and start the needle, then tap again to stop it in the GREEN at the top.',
  '💡 ③ Ice fears fire: tap the 🔥 FIRE potion, then take the gold key.',
  '💡 ④ You hold the gold key — tap the great vault door!',
];
function hint() {
  if (S.won || S.dead) return;
  S.hints++; say(HINTS[step() - 1]); tone(1175, .12, 'sine', 0, .1);
}
function restart() {
  S = freshState(); $('endCard').hidden = true;
  $('confetti').innerHTML = ''; $('spokes').style.transform = '';
  bubble("Shh… she's asleep 🤫"); render();
  say('🐉 She\'s asleep on her gold — for 3:00. ① Tap the runes in scroll order: 🌙 → ⭐ → 🔥. Don\'t wake her!');
}

/* ---------- wiring ---------- */
for (const name of ['moon', 'star', 'flame'])
  $('rune-' + name).addEventListener('click', () => tapRune(name));
$('chest').addEventListener('click', takeGear);
$('dial').addEventListener('click', tapDial);
for (const kind of ['fire', 'frost', 'poison'])
  $('potion-' + kind).addEventListener('click', () => tapPotion(kind));
$('keyFree').addEventListener('click', takeKey);
$('vault').addEventListener('click', tryVault);
$('hintBtn').addEventListener('click', hint);
$('restartBtn').addEventListener('click', restart);
$('againBtn').addEventListener('click', restart);

const tip = $('tooltip'), stage = $('stage');
document.querySelectorAll('.hot').forEach((el) => {
  el.addEventListener('mouseenter', () => { tip.textContent = el.dataset.label; tip.hidden = false; });
  el.addEventListener('mouseleave', () => { tip.hidden = true; });
  el.addEventListener('mousemove', (e) => {
    const r = stage.getBoundingClientRect();
    tip.style.left = `${e.clientX - r.left}px`; tip.style.top = `${e.clientY - r.top}px`;
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.dispatchEvent(new Event('click')); }
  });
});
document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') tapRune('moon');
  else if (k === 's') tapRune('star');
  else if (k === 'f' && !S.dialDone) tapRune('flame');
  else if (k === 'g') S.gear ? tapDial() : takeGear();
  else if (k === 'p') tapPotion('fire');
  else if (k === 'k') S.melted && !S.key ? takeKey() : tryVault();
  else if (k === 'h') hint();
  else if (k === 'r') restart();
});

/* ---------- clocks: dragon wakes + needle sweep ---------- */
let sweepT = 0;
setInterval(() => {
  if (S.dialOn && !S.won && !S.dead) {
    sweepT += 0.03;
    S.angle = Math.round(Math.sin(sweepT * 2.1) * 115);
    $('needle').style.transform = `rotate(${S.angle}deg)`;
  }
}, 30);
setInterval(() => {
  if (S.won || S.dead || DEMO) return;
  S.left -= 0.25;
  if (S.left <= 0) {
    S.left = 0; S.dead = true; sfx.stir(); render();
    bubble('😱 SHE\'S AWAKE!');
    $('endTitle').textContent = '🐉 SHE WOKE UP…';
    $('endText').innerHTML = 'A very large eye opens. A very large smile follows.<br>' +
      'Remember: 🌙⭐🔥 runes → gear → stop the needle in the green → 🔥 melt → key → door.';
    $('endCard').hidden = false; return;
  }
  render();
}, 250);

/* ---------- screenshot states (?shot=start|runes|mid|win) — real renders ---------- */
if (DEMO) {
  S.left = 154; // 2:34 on the wake clock in every shot
  if (DEMO === 'runes') { S.runes = 2; say('♪ STAR chimes… 2 of 3. Next on the scroll: FLAME.'); }
  if (DEMO === 'mid' || DEMO === 'win') {
    S.runes = 3; S.chestOpen = true; S.gear = true; S.dialDone = true; S.angle = 0;
    S.melted = true; S.key = true; bubble('GOLD KEY! 🗝️ Run!');
    say('🗝️ You got the GOLD KEY! ④ — unlock the great vault door before she wakes!');
  }
  if (DEMO === 'win') {
    S.won = true; S.left = 121; bubble('FREEDOM! ☀️');
    say('🎉 The vault bursts open — daylight, fresh air, and a very confused dragon behind you!');
    $('endTitle').textContent = '🎉 YOU ESCAPED!';
    $('endText').innerHTML = 'Out with <b>2:01</b> before she woke.<br>Escape time <b>0:59</b> · Mistakes <b>0</b> · Hints <b>0</b><br>🏆 S — a ghost! She never even twitched.';
    $('endCard').hidden = false;
  }
} else {
  say('🐉 She\'s asleep on her gold — for 3:00. ① Tap the runes in scroll order: 🌙 → ⭐ → 🔥. Don\'t wake her!');
}
render();
window.__dontWakeHer = { get state() { return S; }, tapRune, takeGear, tapDial, tapPotion, takeKey, tryVault, restart, hint, ORDER };
