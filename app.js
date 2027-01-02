// =============================================================
// Not Such A Tough Quiz Also
// Family-friendly India quiz with voice host + listen-and-judge
// =============================================================

const THEME_OPTIONS = [
  { id: 'cricket',     label: 'Cricket' },
  { id: 'cinema',      label: 'Cinema & Bollywood' },
  { id: 'history',     label: 'History & Freedom' },
  { id: 'geography',   label: 'Geography' },
  { id: 'business',    label: 'Business & Brands' },
  { id: 'polity',      label: 'Polity & Constitution' },
  { id: 'south_india', label: 'South India' },
  { id: 'languages',   label: 'Languages & Literature' },
  { id: 'current_affairs', label: 'Current Affairs (this decade)' },
  { id: 'personalities',   label: 'Personalities' },
  { id: 'lost_in_translation', label: 'Lost in Translation' },
  { id: 'passbooks_floppies',  label: 'Passbooks and Floppy Disks' },
  { id: 'picture_this',        label: 'Picture This' },
  { id: 'picture_this_hard',   label: 'Picture This: Harder' },
  { id: 'kashmir',             label: 'Kashmir' },
  { id: 'science_tech',        label: 'Science & Technology' },
];

// Questions in these themes only make sense inside their own Theme round (a song line
// translated word for word; working life 1983-2010), so no other round draws them.
// Current Affairs joined on 2026-11-03 so a fresh batch is kept for its own round (and a
// new current-affairs batch never becomes the "All new" set for Long and Bid rounds).
// Kashmir and Science & Technology joined on 2026-11-09 as sets made for their own round.
// Picture This: Harder joined on 2026-11-18 (famous names, unfamiliar pictures).
const THEME_ONLY_TAGS = ['lost_in_translation', 'passbooks_floppies', 'picture_this', 'current_affairs',
                         'kashmir', 'science_tech', 'picture_this_hard',
                         // Young Mode themes (2026-12-03)
                         'young_binge', 'young_bolly', 'young_playlist', 'young_sport',
                         'young_startups', 'young_plates',
                         // Hyderabad Nostalgia Mode themes (2027-01-02)
                         'nost_hyd', 'nost_city', 'nost_tv', 'nost_film', 'nost_sport', 'nost_grow'];

// Picture questions carry `image` (a file under images/pt/) and `credit` (the free-licence
// attribution, shown after the reveal).
const PICTURE_DIR = 'images/pt/';

function pictureEl(q, small = false) {
  if (!q || !q.image) return null;
  return el('div', { class: 'picture-frame' + (small ? ' small' : '') }, [
    el('img', { src: PICTURE_DIR + q.image, alt: 'Picture for this question' }),
  ]);
}

function isThemeOnly(q) {
  return Array.isArray(q.themes) && q.themes.some(t => THEME_ONLY_TAGS.includes(t));
}

// Hot Seat: one player takes four questions in a row, locks in all four wagers before
// the first, and the clock (started once the question has been read) shrinks as the
// questions get easier. Each entry lists the difficulty tiers to try, in order.
const HOTSEAT_SECONDS = [30, 20, 10, 10];
const HOTSEAT_TIERS = [
  ['hard', 'medium', 'easy'],
  ['medium', 'easy', 'hard'],
  ['easy', 'medium', 'hard'],
  ['easy', 'medium', 'hard'],
];
// Options lifeline (KBC style): a stuck player can see four choices, the answer plus the
// question's three `distractors`, for reduced points: 5 instead of 10, or 50% of the
// wager in Bid and Hot Seat. Wrong picks are crossed out and the question bounces with
// the rest; once only one option is left the answer is revealed and nobody scores.
const OPTION_POINTS = 5;
const OPTION_WAGER_SHARE = 0.5;
const OPTION_WAGER_PCT = `${Math.round(OPTION_WAGER_SHARE * 100)}%`;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const OPTION_ROUND_TYPES = ['long', 'theme', 'bid', 'hotseat'];

// Double points: each Long or Theme question independently has a 1-in-10 chance of being
// announced as a double just before it is asked: worth twice the points (20, or 10 with
// options), one shot only (no bounce, no pounce).
const DOUBLE_CHANCE = 0.1;

// Long rounds mix in current affairs (Sharan, 2026-11-04): each Long question has this
// chance of being drawn from the Current Affairs pool, if an unseen one is left.
const CA_IN_LONG_SHARE = 0.2;
const DOUBLE_ROUND_TYPES = ['long', 'theme'];

// Untagged questions predate the 1/2/3 tiers and were written as standard (not hard).
const DIFFICULTY_TIER = {
  hard:   q => q.difficulty === 3,
  medium: q => q.difficulty === 2 || q.difficulty == null,
  easy:   q => q.difficulty === 1,
};

// Theme options shown when Iranian Mode is on. Picker filters out everything India-specific.
const IRANIAN_THEME_OPTIONS = [
  { id: 'world',              label: 'World / International' },
  { id: 'usa',                label: 'USA' },
  { id: 'etymology',          label: 'Word Origins' },
  { id: 'india_iran_bridge',  label: 'India ↔ Iran' },
];

// In Iranian Mode, only questions tagged with these themes are eligible.
// `iran_only` is further restricted to players in IRANIAN_PLAYERS below.
const IRANIAN_MODE_THEMES = ['iran_only', 'india_iran_bridge', 'world', 'usa', 'etymology'];
const IRANIAN_MODE_NON_IRANIAN_THEMES = ['india_iran_bridge', 'world', 'usa', 'etymology'];

// Iranian player names (case-insensitive). Only these players can be served `iran_only`
// questions. Other players in the game get bridge/world/usa/etymology only.
const IRANIAN_PLAYERS = ['telli', 'taymaz'];

function isIranianPlayer(player) {
  if (!player) return false;
  return IRANIAN_PLAYERS.includes((player.name || '').trim().toLowerCase());
}

// St. Louis Mode (2026-10-05): a set pitched at 80s/90s Bangalore childhoods and US life
// since 2003. Every question comes from the batch tagged `stl_mode`.
const STL_MODE_TAG = 'stl_mode';
const STL_THEME_OPTIONS = [
  { id: 'stl_chitrahaar', label: 'Chitrahaar: films and Doordarshan' },
  { id: 'stl_pop',        label: 'Friends and MTV' },
  { id: 'stl_bangalore',  label: 'Bangalore Days' },
  { id: 'stl_doctor',     label: 'Doctor, Doctor' },
  { id: 'stl_sport',      label: 'Sport' },
  { id: 'stl_america',    label: 'Stateside' },   // "St." trips up some TTS voices
];
// Lineup loaded when St. Louis Mode is switched on (still editable on the setup screen).
const STL_LINEUP = [
  { type: 'long',    count: 2 },
  { type: 'theme',   count: 6, theme: 'stl_chitrahaar' },
  { type: 'connect', count: 4 },
  { type: 'theme',   count: 6, theme: 'stl_pop' },
  { type: 'bid',     count: 2 },
];

function isStlQuestion(q) {
  return Array.isArray(q.themes) && q.themes.includes(STL_MODE_TAG);
}

// Young Mode (2026-12-03): a set for urban 22-to-34-year-olds. Every question comes from the
// batch tagged `young_mode`; family games never see it. Theme rounds left on "Freshest
// theme" get, at the start of each game, the themes with the most questions nobody at the
// table has seen, so three games cover each of the six themes twice.
const YOUNG_MODE_TAG = 'young_mode';
const YOUNG_AUTO_THEME = 'young_auto';
const YOUNG_THEME_OPTIONS = [
  { id: YOUNG_AUTO_THEME,  label: 'Freshest theme (picked at the start)' },
  { id: 'young_binge',     label: 'Binge Watch' },
  { id: 'young_bolly',     label: 'Bollywood, 2000 onwards' },
  { id: 'young_playlist',  label: 'Playlist' },
  { id: 'young_sport',     label: 'Beyond Cricket' },
  { id: 'young_startups',  label: 'Apps and Startups' },
  { id: 'young_plates',    label: 'Plates and Places' },
];
// Lineup loaded when Young Mode is switched on (still editable on the setup screen).
const YOUNG_LINEUP = [
  { type: 'theme',   count: 6, theme: YOUNG_AUTO_THEME },
  { type: 'theme',   count: 6, theme: YOUNG_AUTO_THEME },
  { type: 'long',    count: 2 },
  { type: 'theme',   count: 6, theme: YOUNG_AUTO_THEME },
  { type: 'connect', count: 6 },
  { type: 'theme',   count: 6, theme: YOUNG_AUTO_THEME },
  { type: 'hotseat', count: HOTSEAT_SECONDS.length },
];

function isYoungQuestion(q) {
  return Array.isArray(q.themes) && q.themes.includes(YOUNG_MODE_TAG);
}

// Hyderabad Nostalgia Mode (2027-01-02): India, and a little Hyderabad, in the 80s and 90s.
// Every question comes from the batch tagged `nostalgia_mode`; no other game sees it. Works
// like Young Mode ("Freshest theme" rounds), and its Theme and Connect rounds are sized by
// the table: `perPlayer` questions each, until the count is changed by hand.
const NOST_MODE_TAG = 'nostalgia_mode';
const NOST_AUTO_THEME = 'nost_auto';
const NOST_THEME_OPTIONS = [
  { id: NOST_AUTO_THEME, label: 'Freshest theme (picked at the start)' },
  { id: 'nost_hyd',      label: 'Hyderabad, Famously' },
  { id: 'nost_tv',       label: 'Only Doordarshan' },
  { id: 'nost_city',     label: 'Big City Days' },
  { id: 'nost_film',     label: 'First Day First Show' },
  { id: 'nost_grow',     label: 'Growing Up Then' },
  { id: 'nost_sport',    label: 'Before T20' },
];
const NOST_LINEUP = [
  { type: 'theme',   count: 6, perPlayer: 2, theme: NOST_AUTO_THEME },
  { type: 'theme',   count: 6, perPlayer: 2, theme: NOST_AUTO_THEME },
  { type: 'long',    count: 2 },
  { type: 'theme',   count: 6, perPlayer: 2, theme: NOST_AUTO_THEME },
  { type: 'connect', count: 3, perPlayer: 1 },
  { type: 'theme',   count: 6, perPlayer: 2, theme: NOST_AUTO_THEME },
  { type: 'hotseat', count: HOTSEAT_SECONDS.length },
];

function isNostQuestion(q) {
  return Array.isArray(q.themes) && q.themes.includes(NOST_MODE_TAG);
}
function applyPerPlayerCounts() {
  const n = Math.max(1, state.players.length);
  state.rounds.forEach(r => { if (r.perPlayer) r.count = r.perPlayer * n; });
}

// Which special set a question belongs to, and which one this game plays.
function questionMode(q) {
  return isStlQuestion(q) ? 'stl' : isYoungQuestion(q) ? 'young' : isNostQuestion(q) ? 'nostalgia' : 'normal';
}
function gameMode() {
  return state.stlMode ? 'stl' : state.youngMode ? 'young' : state.nostalgiaMode ? 'nostalgia' : 'normal';
}

// Resolve "Freshest theme" rounds for this game (after buildPool, with partySeen loaded).
// Used by Young Mode and Hyderabad Nostalgia Mode.
function resolveYoungThemes() {
  const [auto, options] = state.nostalgiaMode
    ? [NOST_AUTO_THEME, NOST_THEME_OPTIONS] : [YOUNG_AUTO_THEME, YOUNG_THEME_OPTIONS];
  const real = options.map(o => o.id).filter(id => id !== auto);
  const isAuto = r => r.type === 'theme' && (r._auto || r.theme === auto);
  const taken = new Set(state.rounds.filter(r => r.type === 'theme' && !isAuto(r)).map(r => r.theme));
  // Nostalgia themes differ by a question or two, so rank them by fewest played: Hyderabad opens night one.
  const fresh = id => {
    const pool = state.pool.byTheme[id] || [];
    const played = pool.filter(q => state.partySeen.has(q.id)).length;
    return state.nostalgiaMode ? -played : pool.length - played;
  };
  const ranked = real.filter(id => !taken.has(id))
    .sort((a, b) => fresh(b) - fresh(a) || real.indexOf(a) - real.indexOf(b));
  let k = 0;
  state.rounds.forEach(r => {
    if (!isAuto(r) || !ranked.length) return;
    r._auto = auto;
    r.theme = ranked[k % ranked.length];
    k += 1;
  });
}
// Put resolved rounds back to "Freshest theme" (setup screen, end of game).
function unresolveYoungThemes() {
  state.rounds.forEach(r => { if (r._auto) { r.theme = r._auto; delete r._auto; } });
}

function currentThemeOptions() {
  if (state.stlMode) return STL_THEME_OPTIONS;
  if (state.youngMode) return YOUNG_THEME_OPTIONS;
  if (state.nostalgiaMode) return NOST_THEME_OPTIONS;
  return state.iranianMode ? IRANIAN_THEME_OPTIONS : THEME_OPTIONS;
}


const TIMER_SECONDS = 120;

// Joy's Postcard — rotating openers the host says before each Long/Theme question
const JOY_OPENERS = [
  "Picture this.",
  "Now then.",
  "On a balmy afternoon, somewhere in our subcontinent.",
  "Cast your mind back.",
  "Here's one for you.",
  "Settle in for a moment.",
  "Across the years.",
  "From the dusty by-lanes of memory.",
  "Listen carefully.",
  "And now.",
  "A small puzzle, this one.",
  "Try this on for size.",
];

// ----- State -----
const state = {
  players: [],
  rounds: [],
  currentRoundIdx: 0,
  questionInRound: 0,
  currentPlayerIdx: 0,
  anchorIdx: -1,              // infinite bounce: seat of the last correct answerer; next Q starts at anchorIdx+1
  originalPlayerIdx: null,    // seat the current question was first asked to
  connectClueIdx: 0,          // which Connect clue is currently revealed
  pouncerIdx: null,           // seat that pounced (Pounce & Bounce)
  questions: [],
  activeQuestions: [],        // the questions in play this game after the source filter (all/new/mainly)
  questionSource: 'full',     // 'full' | 'new' | 'mainly'
  pool: { byTopic: {}, byTheme: {}, connect: [], all: [], fullRegular: [] },
  used: new Set(),
  phase: 'setup',
  currentQuestion: null,
  currentBid: 0,
  voiceHost: true,
  autoJudge: true,
  timerEnabled: false,
  avoidRepeats: true,
  iranianMode: false,
  stlMode: false,
  roundsBeforeStl: null,      // lineup to restore when St. Louis Mode is switched off
  youngMode: false,
  roundsBeforeYoung: null,    // lineup to restore when Young Mode is switched off
  nostalgiaMode: false,
  roundsBeforeNost: null,     // lineup to restore when Hyderabad Nostalgia Mode is switched off
  hotseatWagers: [],          // the four wagers locked in by the player in the Hot Seat
  hotseatTally: 0,            // that player's net points so far in their Hot Seat run
  jodiActive: false,          // this round is being played in Jodi teams
  teams: [],                  // Jodi teams: lists of player indices, captain first
  jodiCaptains: [],           // captains picked by the host for this Jodi round
  options: null,              // once shown for this question: { order: [4 choices], correct, eliminated: [indices] }
  doubleQ: false,             // the live question is a double-points question
  voiceRate: 1.15,
  listening: false,
  recognition: null,
  heard: '',
  matchAnnounced: false,
  partySeen: new Set(),
};

let timerInterval = null;
let timerSecondsLeft = 0;

// ----- DOM helpers -----
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const el = (tag, props = {}, children = []) => {
  const e = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  });
  (Array.isArray(children) ? children : [children]).forEach(c => {
    if (c == null || c === false) return;
    e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  });
  return e;
};

function showScreen(name) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  $('#' + name + '-screen').classList.add('active');
}

// ----- Setup rendering -----
function renderPlayers() {
  const list = $('#player-list');
  list.innerHTML = '';
  state.players.forEach((p, i) => {
    // "2× time" doubles this player's Hot Seat clock; remembered by name on this device.
    const extra = el('input', {
      type: 'checkbox', checked: hasExtraTime(p.name),
      onchange: (e) => setExtraTime(p.name, e.target.checked),
    });
    const row = el('div', { class: 'player-row' }, [
      el('input', {
        type: 'text', value: p.name, placeholder: 'Player ' + (i + 1),
        oninput: (e) => { p.name = e.target.value; extra.checked = hasExtraTime(p.name); updatePartyHint(); },
      }),
      el('label', { class: 'extra-time', title: 'Double time on the Hot Seat clock' }, [extra, '2× time']),
      el('button', {
        class: 'remove',
        title: 'Remove',
        onclick: () => { state.players.splice(i, 1); renderPlayers(); updatePartyHint(); resizePerPlayerRounds(); }
      }, '×'),
    ]);
    list.appendChild(row);
  });
  updatePartyHint();
}

function addPlayer() {
  state.players.push({ id: Date.now() + Math.random(), name: '', score: 0, log: [] });
  renderPlayers();
  resizePerPlayerRounds();
  const inputs = $$('#player-list input[type=text]');
  if (inputs.length) inputs[inputs.length - 1].focus();
}

// A player added or removed: rounds sized by the table follow.
function resizePerPlayerRounds() {
  if (!state.rounds.some(r => r.perPlayer)) return;
  applyPerPlayerCounts();
  renderRounds();
}

function renderRounds() {
  const list = $('#round-list');
  list.innerHTML = '';
  unresolveYoungThemes();
  state.rounds.forEach((r, i) => {
    const cells = [el('div', { class: 'label' }, roundLabel(r))];

    if (r.type === 'theme') {
      const themeOpts = currentThemeOptions();
      // If the round's theme isn't in the current option set (e.g. mode just toggled),
      // snap to the first available theme to keep the round playable.
      if (!themeOpts.some(o => o.id === r.theme)) r.theme = themeOpts[0].id;
      const sel = el('select', {
        onchange: (e) => { r.theme = e.target.value; delete r._auto; },
      });
      themeOpts.forEach(opt => {
        const o = el('option', { value: opt.id }, opt.label);
        if (opt.id === r.theme) o.selected = true;
        sel.appendChild(o);
      });
      cells.push(sel);
    } else {
      cells.push(el('span'));
    }

    const countLabel = (r.type === 'theme' || r.type === 'connect') ? 'questions' : 'per player';
    if (r.type === 'hotseat') {
      cells.push(el('span', { class: 'muted small' }, `${HOTSEAT_SECONDS.length} per player`));
    } else {
      cells.push(el('input', {
        type: 'number', min: 1, max: 20, value: r.count,
        title: countLabel,
        oninput: (e) => { r.count = Math.max(1, parseInt(e.target.value) || 1); delete r.perPlayer; },
      }));
    }

    cells.push(el('button', {
      class: 'remove',
      title: 'Remove round',
      onclick: () => { state.rounds.splice(i, 1); renderRounds(); }
    }, '×'));

    // Pounce & Bounce toggle — full-width sub-row. Not offered for Connect (it is
    // already a buzzer format) or the Hot Seat (no steals).
    if (r.type !== 'connect' && r.type !== 'hotseat') {
      const pounceLabel = el('label', { class: 'pounce-toggle', style: 'grid-column: 1 / -1;' });
      const cb = el('input', {
        type: 'checkbox',
        onchange: (e) => { r.pounce = e.target.checked; },
      });
      if (r.pounce) cb.checked = true;
      pounceLabel.appendChild(cb);
      pounceLabel.appendChild(document.createTextNode(' Pounce & Bounce (+1× if right, −2× if wrong)'));
      cells.push(pounceLabel);
    }
    // Options lifeline toggle — on by default (undefined counts as on); any round type
    // that can show options.
    if (OPTION_ROUND_TYPES.includes(r.type)) {
      const optLabel = el('label', { class: 'pounce-toggle', style: 'grid-column: 1 / -1;' });
      const ob = el('input', { type: 'checkbox', onchange: (e) => { r.options = e.target.checked; } });
      if (r.options !== false) ob.checked = true;
      optLabel.appendChild(ob);
      optLabel.appendChild(document.createTextNode(
        ` Options lifeline (four choices: ${OPTION_POINTS} points, or ${OPTION_WAGER_PCT} of a wager)`));
      cells.push(optLabel);
    }
    // Double-points toggle — Long and Theme rounds; on by default (undefined counts as on).
    if (DOUBLE_ROUND_TYPES.includes(r.type)) {
      const dLabel = el('label', { class: 'pounce-toggle', style: 'grid-column: 1 / -1;' });
      const db = el('input', { type: 'checkbox', onchange: (e) => { r.doubles = e.target.checked; } });
      if (r.doubles !== false) db.checked = true;
      dLabel.appendChild(db);
      dLabel.appendChild(document.createTextNode(' Double-points questions (1 in 10 by chance; no bounce, no pounce)'));
      cells.push(dLabel);
    }
    // Jodi toggle — Long and Theme rounds only; can be combined with Pounce & Bounce.
    if (r.type === 'long' || r.type === 'theme') {
      const jodiLabel = el('label', { class: 'pounce-toggle', style: 'grid-column: 1 / -1;' });
      const jb = el('input', { type: 'checkbox', onchange: (e) => { r.jodi = e.target.checked; } });
      if (r.jodi) jb.checked = true;
      jodiLabel.appendChild(jb);
      jodiLabel.appendChild(document.createTextNode(' Jodi (random partners; a right answer scores for each member)'));
      cells.push(jodiLabel);
    }

    list.appendChild(el('div', { class: 'round-row' }, cells));
  });
}

function roundLabel(r) {
  if (r.type === 'long')    return 'Long Question';
  if (r.type === 'theme')   return 'Theme Round';
  if (r.type === 'bid')     return 'Bid Round';
  if (r.type === 'connect') return 'Connect';
  if (r.type === 'hotseat') return 'Hot Seat';
  return r.type;
}

function addRound(type) {
  const defaults = {
    long:    { type: 'long',    count: 2 },
    theme:   { type: 'theme',   count: 6, theme: 'cricket' },
    bid:     { type: 'bid',     count: 1 },
    connect: { type: 'connect', count: 3 },
    hotseat: { type: 'hotseat', count: HOTSEAT_SECONDS.length },
  };
  state.rounds.push({ ...defaults[type] });
  renderRounds();
}

// ----- Question pool -----
function buildPool() {
  buildActiveQuestions();
  state.pool.byTopic = {};
  state.pool.byTheme = {};
  state.pool.connect = [];
  // Theme rounds and Connect draw from the FULL bank (source-agnostic), so a themed or
  // connect round can use older / yesterday's questions even when "All new" is selected.
  state.questions.forEach(q => {
    if (q.callback) return;                 // callbacks feed the end-game Long Tail only
    if (q.connect) {                        // connects feed Connect rounds only
      if (questionMode(q) === gameMode()) state.pool.connect.push(q);
      return;
    }
    // Theme-only questions go into their own theme's pool and nowhere else, so their
    // topic (e.g. business) can't pull them into another Theme round.
    const themeOnly = isThemeOnly(q);
    if (!themeOnly) {
      const t = q.topic;
      if (!state.pool.byTopic[t]) state.pool.byTopic[t] = [];
      state.pool.byTopic[t].push(q);
    }
    if (Array.isArray(q.themes)) {
      for (const th of q.themes) {
        if (themeOnly && !THEME_ONLY_TAGS.includes(th)) continue;
        if (!state.pool.byTheme[th]) state.pool.byTheme[th] = [];
        state.pool.byTheme[th].push(q);
      }
    }
  });
  Object.values(state.pool.byTopic).forEach(arr => shuffle(arr));
  Object.values(state.pool.byTheme).forEach(arr => shuffle(arr));
  shuffle(state.pool.connect);
  // Long Question / Bid / Hot Seat rounds respect the "Question set" selector (All new /
  // Mainly / Full); theme-only questions stay in their Theme round.
  state.pool.all = shuffle(state.activeQuestions.filter(q => !q.callback && !q.connect && !isThemeOnly(q)));
  // Hot Seat falls back to the whole bank tier by tier, so "All new" can't flatten its ramp.
  state.pool.fullRegular = shuffle(state.questions.filter(q => !q.callback && !q.connect && !isThemeOnly(q)));
}

// Combine questions matching a theme key by either `topic` or `themes`
function poolForTheme(key) {
  const a = state.pool.byTopic[key] || [];
  const b = state.pool.byTheme[key] || [];
  if (!b.length) return a;
  if (!a.length) return b;
  const seen = new Set();
  const out = [];
  for (const q of a) { if (!seen.has(q.id)) { seen.add(q.id); out.push(q); } }
  for (const q of b) { if (!seen.has(q.id)) { seen.add(q.id); out.push(q); } }
  return out;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// When Iranian Mode is on, restricts the question pool to the Iranian-mode themes,
// and further restricts `iran_only` to Telli/Taymaz turns.
function iranianModeFilter() {
  if (!state.iranianMode) return null;
  const allowed = seatMembers(state.currentPlayerIdx).some(i => isIranianPlayer(state.players[i]))
    ? IRANIAN_MODE_THEMES
    : IRANIAN_MODE_NON_IRANIAN_THEMES;
  return (q) => Array.isArray(q.themes) && q.themes.some(t => allowed.includes(t));
}

// The active mode's eligibility filter. St. Louis Mode plays only its own batch; every
// other game (normal or Iranian) never sees that batch.
function modeFilterFn() {
  if (state.stlMode) return isStlQuestion;
  if (state.youngMode) return isYoungQuestion;
  if (state.nostalgiaMode) return isNostQuestion;
  const iran = iranianModeFilter();
  const normal = q => questionMode(q) === 'normal';
  return iran ? (q => normal(q) && iran(q)) : normal;
}

// ----- Question freshness / source selector -----
// "New" = the most recent generation batch (the latest `created` date among regular
// questions), and only if that batch is today or yesterday. Defining it as the *latest*
// batch — rather than a rolling 2-day window — means yesterday's set stops counting as
// "new" the moment you generate a fresh one today.
const NEW_MIN_ALL = 40;      // need at least this many new questions to allow "All new"
const NEW_MIN_MAINLY = 25;   // ...and this many to allow "Mainly new"
const CONNECT_POINTS = [15, 10, 5];  // points if the connection is got on clue 1 / 2 / 3

function localYMD(d) {
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}
function recentDateSet() {
  const today = new Date();
  const yest = new Date(); yest.setDate(yest.getDate() - 1);
  return new Set([localYMD(today), localYMD(yest)]);
}

// The date of the latest regular-question batch, or null if that batch is older than
// yesterday (i.e., no fresh set — fall back to Full database).
function newBatchDate() {
  let latest = '';
  for (const q of state.questions) {
    if (q.callback || q.connect || isThemeOnly(q) || questionMode(q) !== 'normal') continue;
    if (q.created && q.created > latest) latest = q.created;
  }
  return recentDateSet().has(latest) ? latest : null;
}
function isNewQuestion(q, batchDate) {
  return !!batchDate && q.created === batchDate && !q.callback && !q.connect && !isThemeOnly(q)
    && questionMode(q) === 'normal';
}

// Count of new *playable* regular questions (callbacks and connects feed their own rounds).
function countNewRegular() {
  const d = newBatchDate();
  if (!d) return 0;
  return state.questions.filter(q => isNewQuestion(q, d)).length;
}

// Build the in-play set for this game based on the chosen source. Connects and callbacks
// are ALWAYS included (they feed their own rounds — Connect / end-game Long Tail — and are
// source-agnostic), so a Connect round works even in "All new".
function buildActiveQuestions() {
  const all = state.questions;
  const callbacks = all.filter(q => q.callback);
  const connects = all.filter(q => q.connect);
  // St. Louis Mode ignores the selector: its own batch is the whole pool.
  if (state.stlMode) {
    state.activeQuestions = all.filter(isStlQuestion);
    return;
  }
  // Young Mode likewise plays only its own batch.
  if (state.youngMode) {
    state.activeQuestions = all.filter(isYoungQuestion);
    return;
  }
  // So does Hyderabad Nostalgia Mode.
  if (state.nostalgiaMode) {
    state.activeQuestions = all.filter(isNostQuestion);
    return;
  }
  if (state.questionSource === 'full' || state.iranianMode) {
    state.activeQuestions = all.slice();
    return;
  }
  const d = newBatchDate();
  const regs = all.filter(q => !q.callback && !q.connect);
  if (state.questionSource === 'new') {
    state.activeQuestions = regs.filter(q => isNewQuestion(q, d)).concat(connects, callbacks);
    return;
  }
  // 'mainly' — all new, plus ~1 old for every 3 new (≈ 3:1 blend), then connects + callbacks.
  const newQs = regs.filter(q => isNewQuestion(q, d));
  const oldQs = regs.filter(q => !isNewQuestion(q, d));
  shuffle(oldQs);
  const k = Math.round(newQs.length / 3);
  state.activeQuestions = newQs.concat(oldQs.slice(0, k), connects, callbacks);
}

function nextQuestion(opts = {}) {
  const { topic, bidEligible } = opts;
  const pool = topic ? poolForTheme(topic) : state.pool.all;
  const modeFilter = modeFilterFn();

  // Pass 1: unused this game AND unseen by this party
  if (state.avoidRepeats) {
    for (const q of pool) {
      if (state.used.has(q.id)) continue;
      if (state.partySeen.has(q.id)) continue;
      if (bidEligible && !q.bid_eligible) continue;
      if (modeFilter && !modeFilter(q)) continue;
      state.used.add(q.id);
      return q;
    }
    // Pass 1b (Bid): out of unseen bid-eligible questions, an unseen ordinary question
    // beats repeating a seen bid-eligible one.
    if (bidEligible) {
      for (const q of pool) {
        if (state.used.has(q.id) || state.partySeen.has(q.id)) continue;
        if (modeFilter && !modeFilter(q)) continue;
        state.used.add(q.id);
        return q;
      }
    }
  }
  // Pass 2: unused this game (allow repeats from history if needed)
  for (const q of pool) {
    if (state.used.has(q.id)) continue;
    if (bidEligible && !q.bid_eligible) continue;
    if (modeFilter && !modeFilter(q)) continue;
    state.used.add(q.id);
    return q;
  }
  // Pass 3: relax bid filter
  if (bidEligible) {
    for (const q of pool) {
      if (state.used.has(q.id)) continue;
      if (modeFilter && !modeFilter(q)) continue;
      state.used.add(q.id);
      return q;
    }
  }
  // Pass 4: any unused, any topic — still honour the mode filter so we never
  // serve an India-specific question in Iranian Mode.
  for (const q of state.activeQuestions) {
    if (q.callback || q.connect || isThemeOnly(q)) continue;
    if (state.used.has(q.id)) continue;
    if (modeFilter && !modeFilter(q)) continue;
    state.used.add(q.id);
    return q;
  }
  return null;
}

// ----- Per-player history (localStorage) -----
// Each player has their own seen-set keyed by lowercase name.
// The session's "exclude" set is the union of all current players' individual sets.
// After each game, the session's questions are added to EACH current player's set,
// so a returning player carries their history into any future group they join.

const PLAYER_KEY_PREFIX = 'quiz_player_seen_';

function getPlayerKey(name) {
  const norm = (name || '').trim().toLowerCase();
  return norm ? PLAYER_KEY_PREFIX + norm : null;
}

function loadPlayerSeen(name) {
  const key = getPlayerKey(name);
  if (!key) return new Set();
  try {
    const raw = localStorage.getItem(key);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch (e) { return new Set(); }
}

function savePlayerSeenSet(name, set) {
  const key = getPlayerKey(name);
  if (!key) return;
  try { localStorage.setItem(key, JSON.stringify([...set])); } catch (e) {}
}

function loadAllPlayersSeen() {
  // Union of every currently-listed player's individual seen-set
  const union = new Set();
  state.players.forEach(p => {
    const name = (p.name || '').trim();
    if (!name) return;
    loadPlayerSeen(name).forEach(qid => union.add(qid));
  });
  return union;
}

function persistSessionToPlayers() {
  // Add every question used this session to each named player's history
  const newQs = [...state.used];
  state.players.forEach(p => {
    const name = (p.name || '').trim();
    if (!name) return;
    const set = loadPlayerSeen(name);
    newQs.forEach(qid => set.add(qid));
    savePlayerSeenSet(name, set);
  });
}

// Players who get double time on the Hot Seat clock, stored as a list of lowercase names.
const EXTRA_TIME_KEY = 'quiz_extra_time';

function loadExtraTime() {
  try { return new Set(JSON.parse(localStorage.getItem(EXTRA_TIME_KEY) || '[]')); }
  catch (e) { return new Set(); }
}

function hasExtraTime(name) {
  const norm = (name || '').trim().toLowerCase();
  return !!norm && loadExtraTime().has(norm);
}

function setExtraTime(name, on) {
  const norm = (name || '').trim().toLowerCase();
  if (!norm) return;
  const set = loadExtraTime();
  if (on) set.add(norm); else set.delete(norm);
  try { localStorage.setItem(EXTRA_TIME_KEY, JSON.stringify([...set])); } catch (e) {}
}

// Seconds on the clock for Hot Seat question k for this player.
function hotSeatSeconds(k, player) {
  return HOTSEAT_SECONDS[k] * (player && hasExtraTime(player.name) ? 2 : 1);
}

function resetPlayerSeen(name) {
  const key = getPlayerKey(name);
  if (!key) return;
  try { localStorage.removeItem(key); } catch (e) {}
  state.partySeen = loadAllPlayersSeen();  // recompute union without this player's data
  updatePartyHint();
}

// ----- Moving play history between devices (copy on one, paste on the other) -----
// Message: "Family Quiz play history (N players)" + newline + HISTORY_TAG + JSON
// {name: "prefix:abcdef...;prefix2:ghi..."}. IDs are grouped by everything but their last
// three characters, so each ID costs three characters; IDs are letters and digits only.
const HISTORY_TAG = 'FQHISTORY1 ';

function allStoredPlayerNames() {
  const names = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PLAYER_KEY_PREFIX)) names.push(k.slice(PLAYER_KEY_PREFIX.length));
  }
  return names.sort();
}

function packIds(ids) {
  const groups = {};
  for (const id of ids) {
    if (!/^[A-Za-z0-9]{4,}$/.test(id)) continue;
    const p = id.slice(0, -3);
    (groups[p] = groups[p] || []).push(id.slice(-3));
  }
  return Object.keys(groups).sort().map(p => p + ':' + groups[p].sort().join('')).join(';');
}

function unpackIds(s) {
  const out = [];
  for (const part of String(s || '').split(';')) {
    const i = part.indexOf(':');
    if (i < 1) continue;
    const p = part.slice(0, i), body = part.slice(i + 1);
    if (!/^[A-Za-z0-9]+$/.test(p) || body.length % 3 || !/^[A-Za-z0-9]*$/.test(body)) continue;
    for (let j = 0; j < body.length; j += 3) out.push(p + body.slice(j, j + 3));
  }
  return out;
}

function buildHistoryMessage() {
  const data = {};
  for (const name of allStoredPlayerNames()) {
    const packed = packIds([...loadPlayerSeen(name)]);
    if (packed) data[name] = packed;
  }
  const n = Object.keys(data).length;
  return { n, text: `Family Quiz play history (${n} players)\n${HISTORY_TAG}${JSON.stringify(data)}` };
}

// Returns {players, added: [[name, count], ...], newPlayers: [...]} or throws.
function importHistoryMessage(text) {
  const at = String(text || '').indexOf(HISTORY_TAG.trim());
  if (at < 0) throw new Error('That does not look like a play history message.');
  const json = String(text).slice(at + HISTORY_TAG.trim().length).trim();
  let data;
  try { data = JSON.parse(json); } catch (e) { throw new Error('The message seems cut off. Copy the whole thing and try again.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('That does not look like a play history message.');
  const before = new Set(allStoredPlayerNames());
  const added = [], newPlayers = [];
  for (const [rawName, packed] of Object.entries(data)) {
    const name = String(rawName).trim().toLowerCase();
    if (!name) continue;
    const ids = unpackIds(packed);
    if (!ids.length) continue;
    const set = loadPlayerSeen(name);
    const n0 = set.size;
    ids.forEach(id => set.add(id));
    if (set.size > n0 || !before.has(name)) savePlayerSeenSet(name, set);
    if (!before.has(name)) newPlayers.push(name);
    added.push([name, set.size - n0]);
  }
  state.partySeen = loadAllPlayersSeen();
  updatePartyHint();
  return { players: added.length, added, newPlayers };
}

function wireHistoryTransfer() {
  const shareBtn = $('#history-share-btn'), importBtn = $('#history-import-btn');
  if (!shareBtn || !importBtn) return;
  shareBtn.addEventListener('click', async () => {
    const msg = $('#history-share-msg');
    const { n, text } = buildHistoryMessage();
    if (!n) { msg.textContent = 'No play history on this device yet.'; return; }
    try {
      if (navigator.share) { await navigator.share({ text }); msg.textContent = `Shared the history of ${n} players.`; return; }
    } catch (e) {
      if (e && e.name === 'AbortError') { msg.textContent = 'Sharing cancelled.'; return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      msg.textContent = `Copied the history of ${n} players. Paste it into a message to yourself.`;
    } catch (e) {
      $('#history-paste').value = text;
      msg.textContent = 'Could not copy automatically: the history is in the box below. Select it all and copy it.';
    }
  });
  importBtn.addEventListener('click', () => {
    const msg = $('#history-import-msg');
    try {
      const r = importHistoryMessage($('#history-paste').value);
      const gained = r.added.filter(([, c]) => c > 0).map(([n, c]) => `${n} +${c}`);
      msg.textContent = (gained.length ? 'Added: ' + gained.join(', ') + '.' : 'Nothing new: this device already had all of it.')
        + (r.newPlayers.length ? ' New on this device: ' + r.newPlayers.join(', ') + '.' : '');
      $('#history-paste').value = '';
    } catch (e) {
      msg.textContent = e.message;
    }
  });
}

// One-time migration from the old whole-party storage scheme to per-player.
// Old keys: `quiz_seen_alice|bob|carol`  →  individual `quiz_player_seen_alice`, etc.
function migrateLegacyHistoryKeys() {
  const migrated = [];
  const oldKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('quiz_seen_') && !k.startsWith(PLAYER_KEY_PREFIX)) {
      oldKeys.push(k);
    }
  }
  oldKeys.forEach(k => {
    let ids;
    try { ids = JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return; }
    if (!Array.isArray(ids) || !ids.length) {
      localStorage.removeItem(k);
      return;
    }
    const names = k.replace('quiz_seen_', '').split('|').map(s => s.trim()).filter(Boolean);
    names.forEach(name => {
      const set = loadPlayerSeen(name);
      ids.forEach(qid => set.add(qid));
      savePlayerSeenSet(name, set);
    });
    localStorage.removeItem(k);
    migrated.push({ key: k, names, count: ids.length });
  });
  if (migrated.length) {
    console.log(`Migrated ${migrated.length} legacy party-history key(s) to per-player.`);
  }
}

function updatePartyHint() {
  const hint = $('#party-hint');
  if (!hint) return;
  const names = state.players.map(p => (p.name || '').trim()).filter(n => n);
  if (!names.length) { hint.innerHTML = ''; return; }

  // Build per-player chips
  const parts = names.map(name => {
    const safe = name.replace(/</g, '&lt;');
    const seen = loadPlayerSeen(name);
    if (seen.size === 0) {
      return `<span class="player-history-chip new"><strong>${safe}</strong>: <em>new</em></span>`;
    }
    return `<span class="player-history-chip">
      <strong>${safe}</strong>: ${seen.size} seen
      <a href="#" class="reset-link" data-name="${safe}">reset</a>
    </span>`;
  });

  hint.innerHTML = parts.join(' · ');

  hint.querySelectorAll('.reset-link').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const name = a.dataset.name;
      if (confirm(`Forget all questions "${name}" has seen? They will be eligible again.`)) {
        resetPlayerSeen(name);
      }
    });
  });
}

// ----- Timer -----
function startTimer() {
  if (!state.timerEnabled) return;
  clearTimer();
  timerSecondsLeft = TIMER_SECONDS;
  renderTimer();
  timerInterval = setInterval(() => {
    timerSecondsLeft--;
    renderTimer();
    if (timerSecondsLeft <= 0) {
      clearTimer();
      onTimerExpire();
    }
  }, 1000);
}

function clearTimer() {
  clearHotSeatClock();
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  const t = $('#timer');
  if (t) { t.classList.remove('warn', 'danger', 'expired'); }
}

function renderTimer() {
  const t = $('#timer');
  if (!t) return;
  const m = Math.floor(timerSecondsLeft / 60);
  const s = Math.max(0, timerSecondsLeft % 60);
  t.textContent = `⏱ ${m}:${String(s).padStart(2, '0')}`;
  t.classList.toggle('warn',   timerSecondsLeft <= 30 && timerSecondsLeft > 10);
  t.classList.toggle('danger', timerSecondsLeft <= 10 && timerSecondsLeft > 0);
}

function onTimerExpire() {
  const t = $('#timer');
  if (t) {
    t.textContent = '⏱ Time!';
    t.classList.add('expired');
  }
  speak("Time's up.");
  stopListening();
}

// ----- Voice (TTS) -----
let preferredVoice = null;

function getAllVoices() {
  return window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
}

// Normalise lang code: handle 'en-IN', 'en_IN', 'en-IN-x-foo' etc.
function isIndianEnglish(v) {
  if (!v) return false;
  const lang = (v.lang || '').replace('_', '-').toLowerCase();
  if (lang === 'en-in' || lang.startsWith('en-in-')) return true;
  // Some Android/iOS voices encode the locale only in the name
  if (/\b(india|indian|hindi)\b/i.test(v.name || '')) return true;
  // Common Indian-English voice names across OSes
  if (/\b(veena|rishi|heera|ravi|isha|prabhat|priya|aditi|kalpana|shruti)\b/i.test(v.name || '')) return true;
  return false;
}

function pickDefaultVoice(voices) {
  return voices.find(isIndianEnglish)
      || voices.find(v => v.lang === 'en-GB')
      || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'))
      || voices[0]
      || null;
}

function loadVoices() {
  const voices = getAllVoices();
  if (!voices.length) return;
  const saved = localStorage.getItem('quizVoiceURI');
  preferredVoice = (saved && voices.find(v => v.voiceURI === saved)) || pickDefaultVoice(voices);
  populateVoicePicker(voices);
  renderVoiceInfo(voices);
}

function populateVoicePicker(voices) {
  const select = $('#voice-select');
  if (!select) return;
  const indianVoices  = voices.filter(isIndianEnglish);
  const otherEn       = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en') && !isIndianEnglish(v));
  const otherVoices   = voices.filter(v => !v.lang || !v.lang.toLowerCase().startsWith('en'));
  select.innerHTML = '';
  const addOpt = (v, prefix = '') => {
    const opt = document.createElement('option');
    opt.value = v.voiceURI;
    opt.textContent = prefix + `${v.name} (${v.lang})`;
    if (preferredVoice && v.voiceURI === preferredVoice.voiceURI) opt.selected = true;
    select.appendChild(opt);
  };
  if (indianVoices.length) {
    const sep = document.createElement('option');
    sep.disabled = true; sep.textContent = '— Indian English (recommended) —';
    select.appendChild(sep);
    indianVoices.forEach(v => addOpt(v));
  }
  if (otherEn.length) {
    const sep = document.createElement('option');
    sep.disabled = true; sep.textContent = '— other English —';
    select.appendChild(sep);
    otherEn.forEach(v => addOpt(v));
  }
  if (otherVoices.length) {
    const sep = document.createElement('option');
    sep.disabled = true; sep.textContent = '— other languages —';
    select.appendChild(sep);
    otherVoices.forEach(v => addOpt(v));
  }
}

function renderVoiceInfo(voices) {
  const info = $('#voice-info');
  if (!info) return;
  const indianCount = voices.filter(isIndianEnglish).length;
  const cur = preferredVoice ? `${preferredVoice.name} (${preferredVoice.lang})` : '(none)';
  const isIndian = isIndianEnglish(preferredVoice);
  let msg = `<span class="${isIndian ? 'good' : 'warn'}">Now using: <strong>${cur}</strong></span>`;
  msg += `<br><span class="muted small">${voices.length} voices available; ${indianCount} Indian English. `;
  if (!indianCount) {
    msg += `No Indian English voice on this device. <a href="#" id="install-voice-help">How to install one</a>`;
  }
  msg += `</span>`;
  info.innerHTML = msg;
  const help = $('#install-voice-help');
  if (help) help.addEventListener('click', (e) => {
    e.preventDefault();
    alert(
      'No Indian English voice is installed on this device.\n\n' +
      'Android: Settings → System → Languages & input → Text-to-speech → ' +
      'Google → Install voice data → English (India). Reload this page after install.\n\n' +
      'iOS / iPhone: Settings → Accessibility → Spoken Content → Voices → English → ' +
      'choose English (India) and download "Veena" or "Rishi". Reload this page after.\n\n' +
      'Windows: Settings → Time & Language → Speech → Add voices → search "English (India)".\n\n' +
      'Until then, the host falls back to British / American English.'
    );
  });
}

if (typeof speechSynthesis !== 'undefined') {
  speechSynthesis.addEventListener('voiceschanged', loadVoices);
  loadVoices();
}

function speak(text, opts = {}) {
  return new Promise((resolve) => {
    if (!state.voiceHost || !window.speechSynthesis) { resolve(); return; }
    try {
      window.speechSynthesis.cancel();
      // Chrome's synth state stays "busy" for a tick after cancel(); if we call
      // speak(u) immediately, the new utterance is silently dropped about 80%
      // of the time. An 80ms gap is below the noticeable threshold but enough
      // to let cancel() settle. Without this, "Answer: …" and the end-of-game
      // winner line were both being swallowed.
      setTimeout(() => {
        const u = new SpeechSynthesisUtterance(text);
        if (preferredVoice) u.voice = preferredVoice;
        u.rate = opts.rate || state.voiceRate || 1.15;
        u.pitch = opts.pitch || 1;
        u.onend = resolve;
        u.onerror = resolve;
        window.speechSynthesis.speak(u);
      }, 80);
    } catch (e) { resolve(); }
  });
}

function stopSpeaking() {
  if (window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
}

// ----- Mic (STT) -----
function setupRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.lang = 'en-IN';
  r.continuous = true;
  r.interimResults = true;
  r.onresult = (e) => {
    let text = '';
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript + ' ';
    }
    state.heard = text.trim();
    onHeard(state.heard);
  };
  r.onerror = () => { /* swallow — onend will restart */ };
  r.onend = () => {
    if (state.listening) {
      try { r.start(); } catch (_) {}
    }
  };
  return r;
}

function startListening() {
  if (!state.autoJudge) return;
  if (!state.recognition) state.recognition = setupRecognition();
  if (!state.recognition) return;
  state.heard = '';
  state.listening = true;
  state.matchAnnounced = false;
  try { state.recognition.start(); } catch (_) {}
}

function stopListening() {
  state.listening = false;
  if (state.recognition) {
    try { state.recognition.stop(); } catch (_) {}
  }
}

// ----- Fuzzy match -----
function normalize(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\b(the|a|an|of|and|to|in|by|is|was|are|were|sir|shri|mr|mrs|ms|dr)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fuzzyMatch(heard, accepted) {
  const h = normalize(heard);
  if (!h || !accepted || !accepted.length) return false;
  for (const a of accepted) {
    const n = normalize(a);
    if (!n) continue;
    if (h === n) return true;
    // Exact substring (full accepted phrase appears in heard)
    const padded = ' ' + h + ' ';
    if (padded.includes(' ' + n + ' ')) return true;
    if (n.includes(' ') && h.includes(n)) return true;
    // Single-word answer: tolerate small typos
    if (!n.includes(' ') && n.length >= 4) {
      for (const hw of h.split(' ')) {
        if (hw === n) return true;
        if (hw.length >= 4 && levenshtein(hw, n) <= Math.max(1, Math.floor(n.length * 0.2))) return true;
      }
    }
    // Multi-word answer: match if most key words appear (with small typo tolerance)
    if (n.includes(' ')) {
      const accWords = n.split(' ').filter(w => w.length >= 3);
      if (!accWords.length) continue;
      const heardWords = h.split(' ');
      let matched = 0;
      for (const aw of accWords) {
        for (const hw of heardWords) {
          if (hw === aw) { matched++; break; }
          if (aw.length >= 4 && hw.length >= 3 && levenshtein(hw, aw) <= 1) { matched++; break; }
        }
      }
      if (matched / accWords.length >= 0.65 && matched >= Math.min(2, accWords.length)) return true;
    }
  }
  return false;
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const dp = new Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = a[i-1] === b[j-1] ? prev : 1 + Math.min(prev, dp[j], dp[j-1]);
      prev = tmp;
    }
  }
  return dp[n];
}

function onHeard(text) {
  const ht = $('#heard-text');
  if (ht) {
    const labelEl = ht.querySelector('.heard-label');
    if (labelEl) labelEl.textContent = text || 'Listening...';
  }
  if (!state.matchAnnounced && state.currentQuestion) {
    if (fuzzyMatch(text, state.currentQuestion.accept)) {
      state.matchAnnounced = true;
      if (ht) {
        ht.classList.add('match');
        const labelEl = ht.querySelector('.heard-label');
        if (labelEl) labelEl.textContent = text + '   ✓ sounds right — click Right to confirm';
      }
      playChime();
      // Highlight the Right button so the host knows what to do
      const rightBtn = document.querySelector('.controls button.right');
      if (rightBtn) rightBtn.classList.add('pulse');
    }
  }
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) { /* ignore */ }
}

// Joy's Postcard cue — soft warm three-note arpeggio (C-E-G) that reads as a "stage curtain"
function playPostcardCue() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.18;
    masterGain.connect(ctx.destination);
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.06;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.4, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc.connect(gain).connect(masterGain);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  } catch (e) { /* ignore */ }
}

// ----- Game flow -----
function startGame() {
  state.players = state.players.filter(p => p.name.trim().length);
  if (!state.players.length) { alert('Add at least one player.'); return; }
  if (!state.rounds.length) { alert('Add at least one round.'); return; }

  state.players.forEach(p => { p.score = 0; p.log = []; });
  state.currentRoundIdx = 0;
  state.questionInRound = 0;
  state.currentPlayerIdx = 0;
  state.used.clear();
  state.partySeen = loadAllPlayersSeen();
  buildPool();
  applyPerPlayerCounts();
  if (state.youngMode || state.nostalgiaMode) resolveYoungThemes();

  // Prime TTS — some browsers require a user gesture before speech works
  if (state.voiceHost) speak(' ');

  showScreen('game');
  startRound();
}

async function startRound() {
  const r = state.rounds[state.currentRoundIdx];
  state.questionInRound = 0;
  state.currentPlayerIdx = 0;
  // Infinite bounce: control follows the correct answer. Seed the anchor one seat
  // back so the round's first question goes to player 0.
  state.anchorIdx = state.players.length - 1;
  state.jodiActive = false;
  state.teams = [];
  state.phase = 'round-intro';
  renderHeader();

  const jodiOn = r.jodi && (r.type === 'long' || r.type === 'theme');
  const jodiNote = !jodiOn ? ''
    : state.players.length >= JODI_MIN_PLAYERS
      ? ' Jodi round: captains get a random partner, the pair confers, and a right answer scores for every member of the team.'
      : ` Jodi needs at least ${JODI_MIN_PLAYERS} players, so this round is played solo.`;
  const pounceNote = (r.pounce ? ' Pounce & Bounce is on — anyone can pounce, but a wrong pounce costs double.' : '') + jodiNote;
  let intro, spokenIntro;
  if (r.type === 'long') {
    intro = `Long Question round. ${r.count} question${r.count > 1 ? 's' : ''} per player. Get it right and the next question moves to the next person. Pick up a passed question and you still get your own turn.` + pounceNote;
    spokenIntro = 'Long Question round.' + (r.pounce ? ' Pounce and bounce is on.' : '') + (jodiOn ? ' A jodi round.' : '');
  } else if (r.type === 'theme') {
    const t = [...THEME_OPTIONS, ...IRANIAN_THEME_OPTIONS, ...STL_THEME_OPTIONS, ...YOUNG_THEME_OPTIONS, ...NOST_THEME_OPTIONS].find(t => t.id === r.theme);
    intro = `Theme round: ${t ? t.label : r.theme}. ${r.count} questions, control follows the correct answer. Pick up a passed question and you still get your own turn.` + pounceNote;
    spokenIntro = `Theme round. ${t ? t.label : r.theme}.` + (r.pounce ? ' Pounce and bounce is on.' : '') + (jodiOn ? ' A jodi round.' : '');
  } else if (r.type === 'connect') {
    intro = `Connect round. ${r.count} connection${r.count > 1 ? 's' : ''}. You get clue 1 — guess for 15, or pass to see clue 2 (10), then clue 3 (5). A wrong guess passes it on to the next person.`;
    spokenIntro = 'Connect round. Guess for more, or pass to see another clue. A wrong guess passes it on.';
  } else if (r.type === 'hotseat') {
    intro = `Hot Seat. Each of you takes the seat for ${HOTSEAT_SECONDS.length} questions in a row, with no steals. Lock in all four wagers first: 5, 10 or 20 each. The clock starts once the question has been read: ${HOTSEAT_SECONDS.join(', ')} seconds. The questions get easier as the clock gets shorter. Right wins the wager; wrong or out of time loses it.`;
    spokenIntro = 'Hot Seat. Four questions each, a shrinking clock, and you bet before you see them.';
  } else {
    intro = `Bid round. ${r.count} per player. Wager 5, 10, or 20 — right answer wins your wager, wrong loses it.` + pounceNote;
    spokenIntro = 'Bid round. Wager five, ten, or twenty.';
  }

  if (DOUBLE_ROUND_TYPES.includes(r.type) && r.doubles !== false) {
    intro += ' Watch out for double-points questions: twice the points, one shot, no bounce.';
  }
  if (r.options !== false) {
    if (r.type === 'long' || r.type === 'theme') intro += ` Stuck? Ask for the four options, for ${OPTION_POINTS} points.`;
    else if (isWagerRound(r)) intro += ` Stuck? Ask for the four options; a right answer then wins ${OPTION_WAGER_PCT} of the wager.`;
  }

  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, intro));
  if (jodiOn && state.players.length >= JODI_MIN_PLAYERS) renderJodiCaptainPicker(main);
  else main.appendChild(el('button', { class: 'big', onclick: nextQuestionInRound }, 'Begin Round →'));
  speak(spokenIntro);
}

// ----- Jodi (random teams for a Long or Theme round) -----
// The host picks captains; a random draw gives each captain a partner (any extra player
// joins a random team). Turns then rotate over teams instead of players ("seats"), and a
// right answer scores the full points for every member of the team.
const JODI_MIN_PLAYERS = 4;

function seatCount() { return state.jodiActive ? state.teams.length : state.players.length; }
function seatMembers(seat) { return state.jodiActive ? (state.teams[seat] || []) : [seat]; }
function seatName(seat, joiner = ' & ') {
  return seatMembers(seat).map(i => state.players[i].name).join(joiner);
}

function renderJodiCaptainPicker(main) {
  state.phase = 'jodi-captains';
  state.jodiCaptains = [];
  const need = Math.floor(state.players.length / 2);
  main.appendChild(el('p', { class: 'muted center' }, `Pick ${need} captains, then draw their partners.`));
  const draw = el('button', { class: 'big', disabled: true, onclick: drawJodiTeams }, 'Draw partners →');
  const row = el('div', { class: 'controls' });
  state.players.forEach((p, i) => {
    const b = el('button', {
      class: 'ghost',
      onclick: () => {
        const k = state.jodiCaptains.indexOf(i);
        if (k >= 0) state.jodiCaptains.splice(k, 1);
        else if (state.jodiCaptains.length < need) state.jodiCaptains.push(i);
        const picked = state.jodiCaptains.includes(i);
        b.classList.toggle('gold', picked);
        b.classList.toggle('ghost', !picked);
        draw.disabled = state.jodiCaptains.length !== need;
      },
    }, p.name);
    row.appendChild(b);
  });
  main.appendChild(row);
  main.appendChild(draw);
}

function drawJodiTeams() {
  const caps = state.jodiCaptains.slice();
  const rest = shuffle(state.players.map((_, i) => i).filter(i => !caps.includes(i)));
  const teams = caps.map(c => [c]);
  // One partner per captain first, then any extra player joins a random team.
  rest.forEach((p, k) => teams[k < teams.length ? k : Math.floor(Math.random() * teams.length)].push(p));
  state.teams = teams;
  state.jodiActive = true;
  state.anchorIdx = teams.length - 1;   // first question goes to the first team
  state.phase = 'round-intro';
  renderHeader();
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, 'The jodis are…'));
  teams.forEach((_, t) => main.appendChild(el('div', { class: 'answer-reveal' }, seatName(t))));
  main.appendChild(el('button', { class: 'big', onclick: nextQuestionInRound }, 'Begin Round →'));
  speak('The jodis are. ' + teams.map((_, t) => seatName(t, ' and ')).join('. ') + '.');
}

async function nextQuestionInRound() {
  const r = state.rounds[state.currentRoundIdx];
  const playerCount = state.players.length;
  const total = (r.type === 'theme' || r.type === 'connect') ? r.count : r.count * playerCount;

  if (state.questionInRound >= total) return endRound();

  // Bid keeps its fixed rotation; Hot Seat gives each seat a block of four in a row;
  // Long / Theme / Connect use infinite bounce — control starts one seat past whoever
  // last answered correctly (state.anchorIdx).
  state.currentPlayerIdx = (r.type === 'bid')
    ? state.questionInRound % playerCount
    : (r.type === 'hotseat')
      ? Math.floor(state.questionInRound / HOTSEAT_SECONDS.length)
      : (state.anchorIdx + 1) % seatCount();
  state.originalPlayerIdx = state.currentPlayerIdx;
  state.doubleQ = false;

  if (r.type === 'connect') return askConnect();
  if (r.type === 'bid') return askForBid();
  if (r.type === 'hotseat') {
    const k = state.questionInRound % HOTSEAT_SECONDS.length;
    return k === 0 ? askHotSeatWagers() : askHotSeatQuestion(k);
  }

  const q = (r.type === 'theme')
    ? (nextQuestion({ topic: r.theme }) || nextQuestion({}))
    : ((Math.random() < CA_IN_LONG_SHARE && pickUnseenFromTheme('current_affairs')) || nextQuestion({}));
  if (!q) { alert('Out of questions! Add more to questions.json.'); return endRound(); }

  state.currentQuestion = q;
  state.options = null;
  state.doubleQ = rollDouble(r);
  if (state.doubleQ) return announceDouble(q, r);
  askLiveQuestion(q, r);
}

// An unused question from a theme pool that nobody at the table has seen, or null (so a
// Long round never repeats a seen current-affairs question just to fill its share).
function pickUnseenFromTheme(key) {
  const mf = modeFilterFn();
  for (const q of poolForTheme(key)) {
    if (state.used.has(q.id) || state.partySeen.has(q.id)) continue;
    if (mf && !mf(q)) continue;
    state.used.add(q.id);
    return q;
  }
  return null;
}

// Each Long/Theme question independently has a DOUBLE_CHANCE of being a double.
function rollDouble(r) {
  return DOUBLE_ROUND_TYPES.includes(r.type) && r.doubles !== false && Math.random() < DOUBLE_CHANCE;
}

// The "double points" card, shown just before the question is asked.
function announceDouble(q, r) {
  state.phase = 'double-intro';
  renderHeader();
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'double-card' }, [
    el('div', { class: 'double-title' }, '⚡ Double points ⚡'),
    el('div', { class: 'double-sub' },
      `${seatName(state.currentPlayerIdx)}, this one's worth 20 (10 with options). One shot: no bounce, no pounce.`),
  ]));
  main.appendChild(el('button', { class: 'big', onclick: () => askLiveQuestion(q, r) }, 'Ask the question →'));
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => playTone(f, 0.25, 'triangle', 0.15), i * 120));
  speak("Double points! This one's worth twenty. No bounce.");
}

async function askLiveQuestion(q, r) {
  stopSpeaking();
  state.phase = 'question';
  renderQuestion(q);

  await speak(seatName(state.currentPlayerIdx, ' and ') + '.');
  // Joy's Postcard — only for Long & Theme rounds (Bid has its own theatre via wager)
  if (r.type === 'long' || r.type === 'theme') {
    const opener = JOY_OPENERS[Math.floor(Math.random() * JOY_OPENERS.length)];
    playPostcardCue();
    await speak(opener);
  }
  await speak(q.question);
  startTimer();
  startListening();
}

function askForBid() {
  state.phase = 'bid-wager';
  state.currentBid = 0;
  const player = state.players[state.currentPlayerIdx];
  renderHeader();
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, `${player.name} — your wager?`));
  const row = el('div', { class: 'bid-buttons' });
  [5, 10, 20].forEach(v => {
    row.appendChild(el('button', {
      class: 'gold',
      onclick: async () => {
        state.currentBid = v;
        const q = nextQuestion({ bidEligible: true }) || nextQuestion({});
        if (!q) { alert('Out of questions!'); return endRound(); }
        state.currentQuestion = q;
        state.options = null;
        state.phase = 'question';
        renderQuestion(q, { bid: v });
        // Skip the redundant "you've wagered ten" — wager and question
        // already on screen. Go straight to the question.
        await speak(q.question);
        startListening();
      }
    }, '+' + v));
  });
  main.appendChild(row);
  speak(`${player.name} — your wager?`);
}

// ----- Hot Seat -----
function askHotSeatWagers() {
  state.phase = 'hotseat-wager';
  state.hotseatWagers = HOTSEAT_SECONDS.map(() => 0);
  state.hotseatTally = 0;
  const player = state.players[state.currentPlayerIdx];
  renderHeader();
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, `${player.name} — you're in the Hot Seat`));
  main.appendChild(el('p', { class: 'muted center' },
    'Lock in all four wagers before the first question. The questions get easier as the clock gets shorter.'));

  const lock = el('button', { class: 'big', disabled: true, onclick: () => askHotSeatQuestion(0) }, 'Lock in →');
  HOTSEAT_SECONDS.forEach((secs, k) => {
    const btns = el('div', { class: 'bid-buttons' });
    [5, 10, 20].forEach(v => {
      const b = el('button', {
        class: 'ghost',
        onclick: () => {
          state.hotseatWagers[k] = v;
          btns.querySelectorAll('button').forEach(x => {
            x.classList.toggle('gold', x === b);
            x.classList.toggle('ghost', x !== b);
          });
          lock.disabled = state.hotseatWagers.some(w => !w);
        },
      }, '+' + v);
      btns.appendChild(b);
    });
    main.appendChild(el('div', { class: 'hotseat-row' }, [
      el('span', { class: 'hotseat-label' }, `Q${k + 1} · ${hotSeatSeconds(k, player)}s`),
      btns,
    ]));
  });
  main.appendChild(lock);
  speak(`${player.name}, you're in the hot seat. Lock in your four wagers.`);
}

// Pick the k-th Hot Seat question: walk its difficulty tiers in order, preferring
// questions this party hasn't seen. Within a tier, try the chosen question set first,
// then the whole bank, so the hard-to-easy ramp survives "All new". Honours the modes.
function pickHotSeatQuestion(k) {
  const mf = modeFilterFn();
  for (const allowSeen of [false, true]) {
    for (const tier of HOTSEAT_TIERS[k]) {
      for (const pool of [state.pool.all, state.pool.fullRegular]) {
        for (const q of pool) {
          if (state.used.has(q.id)) continue;
          if (!allowSeen && state.avoidRepeats && state.partySeen.has(q.id)) continue;
          if (mf && !mf(q)) continue;
          if (!DIFFICULTY_TIER[tier](q)) continue;
          state.used.add(q.id);
          return q;
        }
      }
    }
  }
  return null;
}

async function askHotSeatQuestion(k) {
  const q = pickHotSeatQuestion(k);
  if (!q) { alert('Out of questions!'); return endRound(); }
  state.currentQuestion = q;
  state.options = null;
  state.currentBid = state.hotseatWagers[k];
  state.phase = 'question';
  state.matchAnnounced = false;
  renderQuestion(q, { bid: state.currentBid, hotseat: k });
  await speak(q.question);
  // The host may have marked it while it was still being read.
  if (state.phase !== 'question' || state.currentQuestion !== q) return;
  startHotSeatClock(hotSeatSeconds(k, state.players[state.currentPlayerIdx]));
  startListening();
}

let hotseatInterval = null;
let hotseatLeft = 0;        // seconds left on the running clock (survives a re-render)

function startHotSeatClock(secs) {
  clearHotSeatClock();
  hotseatLeft = secs;
  renderHotSeatClock(hotseatLeft);
  hotseatInterval = setInterval(() => {
    hotseatLeft--;
    const left = hotseatLeft;
    renderHotSeatClock(left);
    if (left > 0 && left <= 5) playTone(1000, 0.08, 'square', 0.08);
    if (left <= 0) {
      clearHotSeatClock();
      playTone(140, 0.7, 'sawtooth', 0.2);
      stopListening();
      // The host still judges: an answer that beat the buzzer can be marked Right.
    }
  }, 1000);
}

function clearHotSeatClock() {
  if (hotseatInterval) { clearInterval(hotseatInterval); hotseatInterval = null; }
}

function renderHotSeatClock(left) {
  const c = $('#hotseat-clock');
  if (!c) return;
  c.textContent = left > 0 ? `⏱ ${left}s` : '⏱ Time!';
  c.classList.toggle('warn', left <= 10 && left > 5);
  c.classList.toggle('danger', left <= 5 && left > 0);
  c.classList.toggle('expired', left <= 0);
}

// One shared AudioContext for the clock's ticks and buzzer (a new context per beep
// would pile up across a game).
let sharedAudioCtx = null;

function playTone(freq, secs, type, vol) {
  try {
    if (!sharedAudioCtx) sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = sharedAudioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + secs);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + secs + 0.05);
  } catch (e) { /* ignore */ }
}

function renderHeader() {
  const r = state.rounds[state.currentRoundIdx];
  const ri = $('#round-info');
  if (r) {
    let label = `Round ${state.currentRoundIdx + 1} of ${state.rounds.length} • ${roundLabel(r)}`;
    if (r.type === 'theme') {
      const t = [...THEME_OPTIONS, ...IRANIAN_THEME_OPTIONS, ...STL_THEME_OPTIONS, ...YOUNG_THEME_OPTIONS, ...NOST_THEME_OPTIONS].find(t => t.id === r.theme);
      label += ` • ${t ? t.label : r.theme}`;
    }
    if (state.jodiActive) label += ` • Jodi: ${state.teams.map((_, t) => seatName(t)).join(' vs ')}`;
    ri.textContent = label;
  } else {
    ri.textContent = '';
  }
  const sb = $('#scoreboard');
  sb.innerHTML = '';
  const showActive = state.phase !== 'round-intro' && state.phase !== 'round-end';
  state.players.forEach((p, i) => {
    sb.appendChild(el('div', {
      class: 'score-chip' + (showActive && seatMembers(state.currentPlayerIdx).includes(i) ? ' active' : ''),
    }, `${p.name}: ${p.score}`));
  });
}

function renderQuestion(q, opts = {}) {
  renderHeader();
  const main = $('#game-main');
  main.innerHTML = '';
  const _r = state.rounds[state.currentRoundIdx];
  const opt = state.options;   // set once the options have been shown for this question

  const headerEl = el('div', { class: 'player-up' });
  const headerBits = [seatName(state.currentPlayerIdx)];
  if (opts.hotseat != null) headerBits.push(`Q${opts.hotseat + 1} of ${HOTSEAT_SECONDS.length}`);
  if (opts.bid) headerBits.push(`Wager: ${opts.bid}`);
  const optPts = OPTION_POINTS * (state.doubleQ ? 2 : 1);   // a double doubles the options value too
  if (opt) headerBits.push(isWagerRound(_r) ? `Options: ${OPTION_WAGER_PCT} of the wager` : `Options: ${optPts} points`);
  if (state.doubleQ) headerBits.push('⚡ Double points, no bounce');
  if (opts.passing) headerBits.push(opt ? 'Bounce' : 'Bounce — full points');
  headerEl.appendChild(document.createTextNode(headerBits.join(' • ') + ' '));
  if (opts.hotseat != null) {
    // Hot Seat runs its own clock, which starts once the question has been read.
    headerEl.appendChild(el('span', { id: 'hotseat-clock', class: 'timer-chip' },
      `⏱ ${hotSeatSeconds(opts.hotseat, state.players[state.currentPlayerIdx])}s`));
  } else if (state.timerEnabled) {
    headerEl.appendChild(el('span', { id: 'timer', class: 'timer-chip' }, '⏱ 2:00'));
  }
  main.appendChild(headerEl);
  if (opts.hotseat != null && hotseatInterval) renderHotSeatClock(hotseatLeft);

  const pic = pictureEl(q);
  if (pic) main.appendChild(pic);
  main.appendChild(el('div', { class: 'question-text' }, q.question));

  if (opt) {
    // Tap to judge: the tapped option is the player's answer.
    const grid = el('div', { class: 'options-grid' });
    opt.order.forEach((text, i) => {
      const gone = opt.eliminated.includes(i);
      grid.appendChild(el('button', {
        class: 'option-btn' + (gone ? ' eliminated' : ''),
        disabled: gone,
        onclick: () => pickOption(i),
      }, `${OPTION_LETTERS[i]}. ${text}`));
    });
    main.appendChild(grid);
  } else {
    // Typed answer — always available; the reliable input
    main.appendChild(el('input', {
      type: 'text',
      class: 'typed-answer',
      id: 'typed-answer',
      placeholder: 'Or type your answer here…',
      autocomplete: 'off',
      spellcheck: 'false',
      oninput: (e) => onTyped(e.target.value, e.target),
    }));
    if (state.autoJudge) {
      main.appendChild(el('div', { id: 'heard-text', class: 'heard-text' }, [
        el('span', { class: 'mic-indicator live' }),
        el('span', { class: 'heard-label' }, 'Listening…'),
      ]));
    }
  }

  // With options showing, the host judges by tapping the chosen option instead.
  const ctrls = opt ? [] : [
    el('button', { class: 'right', onclick: markRight }, '✓ Right'),
    el('button', { class: 'wrong', onclick: markWrong }, '✗ Wrong'),
  ];
  const _canPass = (_r.type === 'long' || _r.type === 'theme') && seatCount() > 1;
  if (_canPass) {
    ctrls.push(el('button', { class: 'ghost', onclick: markPass }, 'Pass'));
  }
  if (!opt && canShowOptions(q, _r)) {
    ctrls.push(el('button', { class: 'ghost options-btn', onclick: showOptions },
      isWagerRound(_r) ? `🔤 Options (${OPTION_WAGER_PCT})` : `🔤 Options (${optPts} pts)`));
  }
  // Pounce & Bounce — any live question in a pounce round; host taps who pounced. Still
  // allowed once options are showing (scored at the options value; see pounceBase).
  if (_r.pounce && seatCount() > 1 && !state.doubleQ) {
    ctrls.push(el('button', { class: 'gold pounce-btn', onclick: startPounce }, '⚡ Pounce'));
  }
  ctrls.push(el('button', { class: 'ghost', onclick: () => speak(q.question) }, '🔁 Repeat'));
  if (opt) ctrls.push(el('button', { class: 'ghost', onclick: () => speak(optionsSpeech()) }, '🔁 Options'));
  main.appendChild(el('div', { class: 'controls' }, ctrls));
}

// ----- Options lifeline -----
function canShowOptions(q, r) {
  return Array.isArray(q.distractors) && q.distractors.length === 3 &&
    OPTION_ROUND_TYPES.includes(r.type) && r.options !== false;
}

function optionsLeft() {
  return state.options ? state.options.order.length - state.options.eliminated.length : 0;
}

function optionsSpeech() {
  const o = state.options;
  return o.order.map((t, i) => o.eliminated.includes(i) ? null : `${OPTION_LETTERS[i]}. ${t}.`)
    .filter(Boolean).join(' ');
}

// Re-create the render options for the live question (used when the options appear).
function liveQuestionOpts() {
  const r = state.rounds[state.currentRoundIdx];
  const o = {};
  if (isWagerRound(r)) o.bid = state.currentBid;
  if (r.type === 'hotseat') o.hotseat = state.questionInRound % HOTSEAT_SECONDS.length;
  if (state.phase === 'pass-attempt') o.passing = true;
  return o;
}

function showOptions() {
  if (state.phase !== 'question' && state.phase !== 'pass-attempt') return;
  const q = state.currentQuestion;
  if (!canShowOptions(q, state.rounds[state.currentRoundIdx]) || state.options) return;
  stopListening(); stopSpeaking();
  // option_answer: a clean display form of the answer when the stored one has a slash,
  // brackets or a qualifier that would make it stand out among the options.
  const label = q.option_answer || q.answer;
  state.options = { order: shuffle([label, ...q.distractors]), correct: label, eliminated: [] };
  renderQuestion(q, liveQuestionOpts());
  speak('Options. ' + optionsSpeech());
}

function pickOption(i) {
  if (state.phase !== 'question' && state.phase !== 'pass-attempt') return;
  const o = state.options;
  if (!o || o.eliminated.includes(i)) return;
  if (o.order[i] === o.correct) return markRight();
  o.eliminated.push(i);
  markWrong();
}

// Typed-answer match — same fuzzy-match logic that the listener uses
function onTyped(text, inputEl) {
  if (state.matchAnnounced || !state.currentQuestion) return;
  if (fuzzyMatch(text, state.currentQuestion.accept)) {
    state.matchAnnounced = true;
    if (inputEl) inputEl.classList.add('match');
    playChime();
    const rightBtn = document.querySelector('.controls button.right');
    if (rightBtn) rightBtn.classList.add('pulse');
  }
}

// Push a single Q-outcome entry to the given player's log
function logEntry(player, outcome, points) {
  if (!state.currentQuestion) return;
  if (!Array.isArray(player.log)) player.log = [];
  const r = state.rounds[state.currentRoundIdx];
  player.log.push({
    qid: state.currentQuestion.id,
    qtext: state.currentQuestion.question || (state.currentQuestion.clues ? ('Connect → ' + state.currentQuestion.answer) : ''),
    answer: state.currentQuestion.answer,
    outcome,
    points,
    roundType: r ? r.type : 'long-tail',
  });
}

function markRight() {
  if (state.phase !== 'question' && state.phase !== 'pass-attempt') return;
  stopListening(); stopSpeaking(); clearTimer();
  const r = state.rounds[state.currentRoundIdx];
  // Full points to whoever answers correctly — direct OR on a bounce. (A halved
  // bounce score unfairly penalised the seat after a weak player, who only ever
  // received that player's failed questions as bounces.) In a Jodi round every
  // member of the team gets them.
  let pts = 10;
  if (isWagerRound(r)) pts = state.currentBid;
  if (state.options) pts = isWagerRound(r) ? Math.round(state.currentBid * OPTION_WAGER_SHARE) : OPTION_POINTS;
  if (state.doubleQ) pts *= 2;
  for (const i of seatMembers(state.currentPlayerIdx)) {
    state.players[i].score += pts;
    logEntry(state.players[i], 'right', pts);
  }
  if (r.type === 'hotseat') state.hotseatTally += pts;
  // Infinite bounce: a right answer to your own question moves control to you, so the next
  // question starts to your left. Catching a question passed on to you (with or without the
  // options showing) is a bonus and doesn't use up your turn: the order carries on from the
  // player it was first asked to, so the next question goes to the seat after them.
  if (!isWagerRound(r)) {
    state.anchorIdx = state.phase === 'pass-attempt' ? state.originalPlayerIdx : state.currentPlayerIdx;
  }
  reveal('right');
}

// Bid and Hot Seat: right wins the wager, wrong loses it, and nothing bounces.
function isWagerRound(r) {
  return r.type === 'bid' || r.type === 'hotseat';
}

function markWrong() {
  if (state.phase !== 'question' && state.phase !== 'pass-attempt') return;
  stopListening(); stopSpeaking(); clearTimer();
  const r = state.rounds[state.currentRoundIdx];
  const pts = isWagerRound(r) ? -state.currentBid : 0;
  for (const i of seatMembers(state.currentPlayerIdx)) {
    state.players[i].score += pts;
    logEntry(state.players[i], 'wrong', pts);
  }
  if (r.type === 'hotseat') state.hotseatTally += pts;
  // Bid / Hot Seat: wager already covers risk, no cascade.
  // Long / Theme: cascade to the next player like a Pass — they get a full-points chance.
  if (isWagerRound(r)) return reveal('wrong');
  cascadeToNext('wrong');
}

function markPass() {
  if (state.phase !== 'question' && state.phase !== 'pass-attempt') return;
  stopListening(); stopSpeaking(); clearTimer();
  // Log the current player's pass (whether or not the cascade continues)
  for (const i of seatMembers(state.currentPlayerIdx)) logEntry(state.players[i], 'passed', 0);
  cascadeToNext('pass');
}

// Cascade the question to the next player in the ring (Long & Theme rounds, >1 player).
// Used by both Pass and Wrong. The player who finally answers correctly gets full points.
function cascadeToNext(reason) {
  const r = state.rounds[state.currentRoundIdx];
  const canCascade = (r.type === 'long' || r.type === 'theme') && seatCount() > 1;
  if (!canCascade) { reveal(reason); return; }
  // Double points: one shot only. A wrong answer or a pass ends the question, and the
  // next question starts one seat past the asker (as if nobody got it).
  if (state.doubleQ) {
    if (state.originalPlayerIdx != null) state.anchorIdx = state.originalPlayerIdx;
    reveal(reason);
    return;
  }
  // Options carry over: once only one option is left, the answer is as good as given,
  // so the question ends and nobody scores (control as if nobody got it).
  if (state.options && optionsLeft() <= 1) {
    if (state.originalPlayerIdx != null) state.anchorIdx = state.originalPlayerIdx;
    reveal(reason);
    return;
  }

  // First handoff: remember who the question was originally asked to
  if (state.phase === 'question') {
    state.originalPlayerIdx = state.currentPlayerIdx;
  }
  // Move to next player in rotation
  state.currentPlayerIdx = (state.currentPlayerIdx + 1) % seatCount();
  // If we've cycled back to the original, every other player has had a go — reveal.
  // Nobody got it: control stays with the original asker, so the next question
  // starts one seat past them (tie-break rule a).
  if (state.currentPlayerIdx === state.originalPlayerIdx) {
    state.anchorIdx = state.originalPlayerIdx;
    reveal(reason);
    return;
  }
  state.phase = 'pass-attempt';
  state.matchAnnounced = false;
  renderQuestion(state.currentQuestion, { passing: true });
  speak(`${seatName(state.currentPlayerIdx, ' and ')}, over to you.` +
    (state.options ? ' Options left. ' + optionsSpeech() : ''));
  startTimer();
  startListening();
}

async function reveal(outcome) {
  state.phase = 'reveal';
  renderHeader();
  const q = state.currentQuestion;
  const main = $('#game-main');
  main.innerHTML = '';

  const head = outcome === 'right' ? '✓ Correct!'
             : outcome === 'wrong' ? '✗ Sorry — not quite.'
             : '— Passed.';
  main.appendChild(el('div', { class: 'player-up' }, head));
  const revealPic = pictureEl(q, true);
  if (revealPic) main.appendChild(revealPic);
  main.appendChild(el('div', { class: 'answer-reveal' }, q.answer));
  if (q.explanation) main.appendChild(el('div', { class: 'explanation' }, q.explanation));
  if (q.credit) main.appendChild(el('div', { class: 'picture-credit' }, q.credit));

  // End of a Hot Seat run: show that player's net result for their four questions.
  const r = state.rounds[state.currentRoundIdx];
  const hotseatDone = r.type === 'hotseat' &&
    state.questionInRound % HOTSEAT_SECONDS.length === HOTSEAT_SECONDS.length - 1;
  if (hotseatDone) {
    const t = state.hotseatTally;
    main.appendChild(el('div', { class: 'player-up' },
      `${state.players[state.currentPlayerIdx].name}'s Hot Seat: ${t >= 0 ? '+' : ''}${t}`));
  }

  main.appendChild(el('button', {
    class: 'big',
    onclick: () => { state.questionInRound++; nextQuestionInRound(); },
  }, hotseatDone && state.currentPlayerIdx < state.players.length - 1 ? 'Next player →' : 'Next →'));

  if (outcome !== 'right') await speak(`Answer: ${q.answer}.`);
}

function endRound() {
  stopListening(); stopSpeaking(); clearTimer();
  state.jodiActive = false;
  state.doubleQ = false;
  state.phase = 'round-end';
  state.currentRoundIdx++;
  if (state.currentRoundIdx >= state.rounds.length) return startLongTailOrEnd();

  renderHeader();
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, 'End of round'));

  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  const list = el('ol', { style: 'font-size: 1.2rem; max-width: 360px; margin: 1rem auto;' });
  sorted.forEach(p => list.appendChild(el('li', { style: 'margin: 0.4rem 0;' }, `${p.name} — ${p.score}`)));
  main.appendChild(list);

  main.appendChild(el('button', { class: 'big', onclick: startRound }, 'Next Round →'));
  speak('End of round.');
}

// ----- Pounce & Bounce -----
// Voice-free: the room is the buzzer, the host taps who pounced. A pounce ends the
// question. Right = +2×base; wrong = −base. base is 10 (long/theme) or the wager (bid).
function pounceBase() {
  const r = state.rounds[state.currentRoundIdx];
  const full = r.type === 'bid' ? (state.currentBid || 10) : 10;
  // With the options showing, a pounce is worth the options value (5, or half the wager).
  if (state.options) return r.type === 'bid' ? Math.round(full * OPTION_WAGER_SHARE) : OPTION_POINTS;
  return full;
}

function startPounce() {
  if (state.phase !== 'question' && state.phase !== 'pass-attempt') return;
  if (state.doubleQ) return;   // a double is the player's own moment: no pounce
  stopListening(); stopSpeaking(); clearTimer();
  state._prePounce = state.phase;
  state.phase = 'pounce-select';
  renderHeader();
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, '⚡ Who pounced?'));
  const pp = pictureEl(state.currentQuestion, true);
  if (pp) main.appendChild(pp);
  main.appendChild(el('div', { class: 'question-text' }, state.currentQuestion.question));
  const ctrls = el('div', { class: 'controls' });
  for (let i = 0; i < seatCount(); i++) {
    ctrls.appendChild(el('button', { class: 'gold', onclick: () => pounceAnswer(i) }, seatName(i)));
  }
  ctrls.appendChild(el('button', { class: 'ghost', onclick: cancelPounce }, '← Back'));
  main.appendChild(ctrls);
  speak('Who pounced?');
}

function cancelPounce() {
  state.phase = state._prePounce || 'question';
  const r = state.rounds[state.currentRoundIdx];
  const opts = {};
  if (r.type === 'bid') opts.bid = state.currentBid;
  if (state.phase === 'pass-attempt') opts.passing = true;
  renderQuestion(state.currentQuestion, opts);
}

function pounceAnswer(idx) {
  state.pouncerIdx = idx;
  state.phase = 'pounce-answer';
  state.matchAnnounced = false;
  renderHeader();
  const base = pounceBase();
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' },
    `⚡ ${seatName(idx)} pounced — +${base} if right, −${base * 2} if wrong`));
  const pa = pictureEl(state.currentQuestion, true);
  if (pa) main.appendChild(pa);
  main.appendChild(el('div', { class: 'question-text' }, state.currentQuestion.question));
  const ctrls = el('div', { class: 'controls' });
  const o = state.options;
  if (o) {
    // Options showing: the pouncer taps their choice (tap to judge); a pounce still ends
    // the question either way.
    const grid = el('div', { class: 'options-grid' });
    o.order.forEach((text, i) => {
      const gone = o.eliminated.includes(i);
      grid.appendChild(el('button', {
        class: 'option-btn' + (gone ? ' eliminated' : ''),
        disabled: gone,
        onclick: () => settlePounce(o.order[i] === o.correct),
      }, `${OPTION_LETTERS[i]}. ${text}`));
    });
    main.appendChild(grid);
  } else {
    main.appendChild(el('input', {
      type: 'text', class: 'typed-answer', id: 'typed-answer',
      placeholder: 'Type the answer…', autocomplete: 'off', spellcheck: 'false',
      oninput: (e) => onTyped(e.target.value, e.target),
    }));
    ctrls.appendChild(el('button', { class: 'right', onclick: () => settlePounce(true) }, '✓ Right'));
    ctrls.appendChild(el('button', { class: 'wrong', onclick: () => settlePounce(false) }, '✗ Wrong'));
  }
  ctrls.appendChild(el('button', { class: 'ghost', onclick: startPounce }, '← Different pouncer'));
  main.appendChild(ctrls);
}

function settlePounce(correct) {
  const idx = state.pouncerIdx;
  const r = state.rounds[state.currentRoundIdx];
  const base = pounceBase();
  // pounce right: +1× (modest reward); wrong: −2× (steep, discourages loose pounces).
  // In a Jodi round the pouncing team's members each get it.
  const pts = correct ? base : -base * 2;
  for (const i of seatMembers(idx)) {
    state.players[i].score += pts;
    logEntry(state.players[i], correct ? 'right' : 'wrong', pts);
  }
  if (correct) {
    if (r.type !== 'bid') state.anchorIdx = idx;               // control follows the pouncer
  } else {
    if (r.type !== 'bid' && state.originalPlayerIdx != null) state.anchorIdx = state.originalPlayerIdx;
  }
  reveal(correct ? 'right' : 'wrong');
}

// ----- Connect round (3 clues, buzz early for more) -----
function nextConnect() {
  for (const q of state.pool.connect) {
    if (state.used.has(q.id)) continue;
    if (state.avoidRepeats && state.partySeen.has(q.id)) continue;
    state.used.add(q.id); return q;
  }
  for (const q of state.pool.connect) {
    if (state.used.has(q.id)) continue;
    state.used.add(q.id); return q;
  }
  return null;
}

// Per-player, infinite-bounce Connect. The player in control (state.currentPlayerIdx)
// sees every clue revealed so far and either guesses (Got it / Wrong) or passes.
// Pass with clues left → reveal the next clue, same player stays. Pass on the last
// clue, or a wrong guess → bounce to the next player (they keep the revealed clues).
// A correct guess wins CONNECT_POINTS[revealed] (15/10/5) and control follows them.
async function askConnect() {
  const q = nextConnect();
  if (!q) {
    alert('No Connect questions in this set — pick a different question source, or add Connects.');
    return endRound();
  }
  // currentPlayerIdx & originalPlayerIdx were set by nextQuestionInRound (infinite bounce).
  state.currentQuestion = q;
  state.connectClueIdx = 0;
  state.matchAnnounced = false;
  state.phase = 'connect';
  renderConnect();
  await speak('Connect.');
  playPostcardCue();
  await speak(`${state.players[state.currentPlayerIdx].name}. ${q.clues[0]}`);
  startListening();
}

function renderConnect() {
  renderHeader();
  const q = state.currentQuestion;
  const main = $('#game-main');
  main.innerHTML = '';
  const pts = CONNECT_POINTS[Math.min(state.connectClueIdx, CONNECT_POINTS.length - 1)];
  const player = state.players[state.currentPlayerIdx];
  const moreClues = state.connectClueIdx < q.clues.length - 1;
  main.appendChild(el('div', { class: 'player-up' }, `${player.name}  •  ⊰ Connect ⊱  •  worth ${pts}`));

  const clueBox = el('div', { class: 'connect-clues' });
  for (let i = 0; i <= state.connectClueIdx; i++) {
    clueBox.appendChild(el('div', { class: 'connect-clue' }, `${i + 1}. ${q.clues[i]}`));
  }
  main.appendChild(clueBox);

  main.appendChild(el('input', {
    type: 'text', class: 'typed-answer', id: 'typed-answer',
    placeholder: 'Or type the connection…', autocomplete: 'off', spellcheck: 'false',
    oninput: (e) => onTyped(e.target.value, e.target),
  }));

  const ctrls = el('div', { class: 'controls' });
  ctrls.appendChild(el('button', { class: 'right', onclick: () => connectGuess(true) }, '✓ Got it'));
  ctrls.appendChild(el('button', { class: 'wrong', onclick: () => connectGuess(false) }, '✗ Wrong'));
  ctrls.appendChild(el('button', { class: 'ghost', onclick: connectPass },
    moreClues ? 'Pass → next clue' : 'Pass → next player'));
  ctrls.appendChild(el('button', { class: 'ghost', onclick: () => speak(q.clues[state.connectClueIdx]) }, '🔁 Repeat clue'));
  main.appendChild(ctrls);
}

function connectGuess(correct) {
  if (state.phase !== 'connect') return;
  stopListening(); stopSpeaking(); clearTimer();
  if (correct) {
    const pts = CONNECT_POINTS[Math.min(state.connectClueIdx, CONNECT_POINTS.length - 1)];
    const p = state.players[state.currentPlayerIdx];
    p.score += pts;
    logEntry(p, 'right', pts);
    // Catching a connect passed on to you is a bonus and doesn't use up your turn: the order
    // carries on from the player it was first asked to, so the next connect goes to the seat
    // after them (as with a bounced MCQ in Long and Theme rounds).
    state.anchorIdx = state.originalPlayerIdx != null ? state.originalPlayerIdx : state.currentPlayerIdx;
    connectReveal(state.currentPlayerIdx, pts);
  } else {
    logEntry(state.players[state.currentPlayerIdx], 'wrong', 0);  // wrong guess: 0, forfeit
    connectBounce();
  }
}

async function connectPass() {
  if (state.phase !== 'connect') return;
  stopListening(); stopSpeaking(); clearTimer();
  const q = state.currentQuestion;
  logEntry(state.players[state.currentPlayerIdx], 'passed', 0);
  if (state.connectClueIdx < q.clues.length - 1) {
    // Reveal the next clue; same player keeps control.
    state.connectClueIdx++;
    state.matchAnnounced = false;
    renderConnect();
    await speak(q.clues[state.connectClueIdx]);
    startListening();
  } else {
    // No clues left — hand off to the next player.
    connectBounce();
  }
}

// Bounce the (still-unsolved) connect to the next player, keeping the clues revealed.
// If it comes back round to the player it started with, nobody got it.
function connectBounce() {
  const n = state.players.length;
  if (n <= 1) { state.anchorIdx = state.originalPlayerIdx; return connectReveal(-1, 0); }
  state.currentPlayerIdx = (state.currentPlayerIdx + 1) % n;
  if (state.currentPlayerIdx === state.originalPlayerIdx) {
    state.anchorIdx = state.originalPlayerIdx;   // full loop, nobody got it (tie-break a)
    return connectReveal(-1, 0);
  }
  state.matchAnnounced = false;
  renderConnect();
  speak(`${state.players[state.currentPlayerIdx].name}, over to you.`);
  startListening();
}

async function connectReveal(playerIdx, pts) {
  stopListening(); stopSpeaking(); clearTimer();
  state.phase = 'reveal';
  renderHeader();
  const q = state.currentQuestion;
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' },
    playerIdx >= 0 ? `✓ ${state.players[playerIdx].name} — +${pts}!` : '— Nobody got it.'));
  main.appendChild(el('div', { class: 'answer-reveal' }, q.answer));
  if (q.explanation) main.appendChild(el('div', { class: 'explanation' }, q.explanation));
  main.appendChild(el('button', {
    class: 'big',
    onclick: () => { state.questionInRound++; nextQuestionInRound(); },
  }, 'Next →'));
  await speak(`The connection: ${q.answer}.`);
}

// ----- Long Tail (end-of-game callback round) -----
async function startLongTailOrEnd() {
  // Iranian and St. Louis Modes skip Long Tail — callbacks are India-anchored connections.
  if (state.iranianMode || state.stlMode || state.youngMode || state.nostalgiaMode) return endGame();
  const callbacks = state.questions.filter(q => q.callback && !state.used.has(q.id));
  if (!callbacks.length) return endGame();
  // Prefer a callback nobody at the table has seen; repeat one only when all are seen.
  const fresh = state.avoidRepeats ? callbacks.filter(q => !state.partySeen.has(q.id)) : [];
  const from = fresh.length ? fresh : callbacks;

  const q = from[Math.floor(Math.random() * from.length)];
  state.used.add(q.id);
  state.currentQuestion = q;
  state.phase = 'long-tail-intro';

  // Header reflects "the long tail"
  const ri = $('#round-info');
  if (ri) ri.textContent = '⊰ THE LONG TAIL · ONE LAST QUESTION ⊱';

  const sb = $('#scoreboard');
  if (sb) {
    sb.innerHTML = '';
    state.players.forEach(p => sb.appendChild(el('div', { class: 'score-chip' }, `${p.name}: ${p.score}`)));
  }

  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, '⊰ The Long Tail ⊱'));
  main.appendChild(el('div', { class: 'question-text' },
    'A bonus connection question to close the night. First player to answer wins +5. Wrong answers cost nothing.'));
  main.appendChild(el('button', { class: 'big', onclick: askLongTail }, 'Ask the question →'));

  playPostcardCue();
  await speak('One last thing — a bonus connection. First in wins five.');
}

async function askLongTail() {
  state.phase = 'long-tail-question';
  state.matchAnnounced = false;
  const q = state.currentQuestion;
  const main = $('#game-main');
  main.innerHTML = '';
  main.appendChild(el('div', { class: 'player-up' }, '⊰ The Long Tail ⊱'));
  main.appendChild(el('div', { class: 'question-text' }, q.question));

  // Typed-answer input — same as in regular questions
  main.appendChild(el('input', {
    type: 'text',
    class: 'typed-answer',
    id: 'typed-answer',
    placeholder: 'Or type your answer here…',
    autocomplete: 'off',
    spellcheck: 'false',
    oninput: (e) => onTyped(e.target.value, e.target),
  }));

  if (state.autoJudge) {
    main.appendChild(el('div', { id: 'heard-text', class: 'heard-text' }, [
      el('span', { class: 'mic-indicator live' }),
      el('span', { class: 'heard-label' }, 'Listening…'),
    ]));
  }

  const ctrls = el('div', { class: 'controls' });
  state.players.forEach((p, i) => {
    ctrls.appendChild(el('button', {
      class: 'gold',
      style: 'font-size: 1rem;',
      onclick: () => settleLongTail(i, true),
    }, `${p.name} got it`));
  });
  ctrls.appendChild(el('button', {
    class: 'ghost',
    onclick: () => settleLongTail(-1, false),
  }, 'Nobody got it'));
  main.appendChild(ctrls);

  playPostcardCue();
  await speak(q.question);
  startListening();
}

async function settleLongTail(playerIdx, correct) {
  stopListening(); stopSpeaking();
  if (correct && playerIdx >= 0) {
    state.players[playerIdx].score += 5;
    logEntry(state.players[playerIdx], 'right', 5);
  }

  state.phase = 'reveal';
  const q = state.currentQuestion;
  const main = $('#game-main');
  main.innerHTML = '';

  const head = correct
    ? `✓ ${state.players[playerIdx].name} — +5!`
    : '— Nobody got it.';
  main.appendChild(el('div', { class: 'player-up' }, head));
  main.appendChild(el('div', { class: 'answer-reveal' }, q.answer));
  if (q.explanation) main.appendChild(el('div', { class: 'explanation' }, q.explanation));
  main.appendChild(el('button', { class: 'big', onclick: endGame }, 'See Final Scores →'));

  await speak(`The connection: ${q.answer}.`);
}

function endGame() {
  // Persist this session's questions into each named player's individual seen-set
  persistSessionToPlayers();
  unresolveYoungThemes();

  showScreen('end');
  renderWinnerView();

  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  // Small additional delay on top of speak()'s built-in 80ms — the winner line
  // is the last impression of the game and must land. settleLongTail's
  // "connection" speech may still be in-flight when the user clicked through.
  if (sorted.length) {
    setTimeout(() => {
      speak(`That's a wrap. Winner: ${sorted[0].name}, with ${sorted[0].score} points. Well played, everyone.`);
    }, 250);
  }
}

function truncate(s, n) {
  if (!s) return '';
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

function renderAnswerList(container, entries, outcome) {
  if (!container) return;
  container.innerHTML = '';
  if (!entries.length) {
    container.appendChild(el('li', { class: 'empty' }, 'Nothing here.'));
    return;
  }
  entries.forEach(e => {
    const li = el('li', { class: 'entry ' + outcome });
    const badgeText = (e.points > 0 ? '+' : '') + e.points;
    li.appendChild(el('span', { class: 'badge' }, badgeText));
    li.appendChild(el('div', { class: 'qa' }, [
      el('div', { class: 'q' }, truncate(e.qtext, 160)),
      el('div', { class: 'a' }, '→ ' + e.answer),
    ]));
    container.appendChild(li);
  });
}

function renderWinnerView() {
  $('#winner-view').style.display = '';
  $('#all-players-view').style.display = 'none';

  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  if (!sorted.length) return;
  const winner = sorted[0];

  $('#winner-name').textContent = winner.name || 'You';
  $('#winner-score').textContent = `${winner.score} point${winner.score === 1 ? '' : 's'}`;

  const correct = (winner.log || []).filter(e => e.outcome === 'right');
  const wrong   = (winner.log || []).filter(e => e.outcome === 'wrong');
  const passed  = (winner.log || []).filter(e => e.outcome === 'passed');

  // Top moments: correct answers sorted by points descending
  const topMoments = [...correct].sort((a, b) => b.points - a.points);
  renderAnswerList($('#winner-correct'), topMoments, 'right');
  renderAnswerList($('#winner-wrong'), wrong, 'wrong');
  renderAnswerList($('#winner-passed'), passed, 'passed');

  $('#count-correct').textContent = correct.length;
  $('#count-wrong').textContent = wrong.length;
  $('#count-passed').textContent = passed.length;
}

function renderAllPlayersView() {
  $('#winner-view').style.display = 'none';
  $('#all-players-view').style.display = '';

  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  const container = $('#player-recaps');
  container.innerHTML = '';

  sorted.forEach((p, idx) => {
    const correct = (p.log || []).filter(e => e.outcome === 'right');
    const wrong   = (p.log || []).filter(e => e.outcome === 'wrong');
    const passed  = (p.log || []).filter(e => e.outcome === 'passed');

    const card = el('div', { class: 'player-recap-card' + (idx === 0 ? ' winner' : '') });

    card.appendChild(el('div', { class: 'player-recap-header' }, [
      el('div', { class: 'rank' }, '#' + (idx + 1)),
      el('div', { class: 'name-and-score' }, [
        el('div', { class: 'p-name' }, p.name || `Player ${idx + 1}`),
        el('div', { class: 'p-score' }, p.score + ' pts'),
      ]),
    ]));

    card.appendChild(el('div', { class: 'player-stats' }, [
      el('span', {}, `✓ ${correct.length}`),
      el('span', {}, `✗ ${wrong.length}`),
      el('span', {}, `↳ ${passed.length}`),
    ]));

    const compactList = (entries, outcome) => {
      const ul = el('ul', { class: 'answers-list compact' });
      entries.forEach(e => {
        const li = el('li', { class: outcome });
        if (outcome === 'right') {
          li.appendChild(el('span', { class: 'badge' }, '+' + e.points));
        }
        li.appendChild(el('div', { class: 'qa' }, [
          el('div', { class: 'q' }, truncate(e.qtext, 120)),
          el('div', { class: 'a' }, '→ ' + e.answer),
        ]));
        ul.appendChild(li);
      });
      return ul;
    };

    if (correct.length) {
      const det = el('details', {});
      det.appendChild(el('summary', {}, `Got right (${correct.length})`));
      det.appendChild(compactList(correct, 'right'));
      card.appendChild(det);
    }
    if (wrong.length) {
      const det = el('details', {});
      det.appendChild(el('summary', {}, `Got wrong (${wrong.length})`));
      det.appendChild(compactList(wrong, 'wrong'));
      card.appendChild(det);
    }
    if (passed.length) {
      const det = el('details', {});
      det.appendChild(el('summary', {}, `Passed (${passed.length})`));
      det.appendChild(compactList(passed, 'passed'));
      card.appendChild(det);
    }

    container.appendChild(card);
  });
}

// ----- Init -----
async function loadQuestions() {
  // Primary path: questions.js sets window.QUESTIONS_DATA — works for double-click (file://) AND for hosted (https).
  if (window.QUESTIONS_DATA && Array.isArray(window.QUESTIONS_DATA.questions)) {
    state.questions = window.QUESTIONS_DATA.questions;
  } else {
    // Fallback: try fetch (only works when served, not file://)
    try {
      const res = await fetch('questions.json');
      const data = await res.json();
      state.questions = data.questions || [];
    } catch (e) {
      console.error('Failed to load questions', e);
      state.questions = [];
    }
  }
  const cnt = $('#question-count');
  if (cnt) cnt.textContent = `${state.questions.length} questions in the bank.`;
  renderSourceOptions();
}

// Enable/disable the "All new" / "Mainly new" options based on how many new
// (today/yesterday) questions exist, and pick a sensible default.
function renderSourceOptions() {
  const nNew = countNewRegular();
  const label = document.querySelector('.src-count[data-src="new"]');
  if (label) label.textContent = nNew ? `(${nNew} available)` : '(none)';

  const radios = {
    new: document.querySelector('input[name="qsource"][value="new"]'),
    mainly: document.querySelector('input[name="qsource"][value="mainly"]'),
    full: document.querySelector('input[name="qsource"][value="full"]'),
  };
  if (!radios.new) return;

  const allowAll = nNew >= NEW_MIN_ALL;
  const allowMainly = nNew >= NEW_MIN_MAINLY;
  radios.new.disabled = !allowAll;
  radios.mainly.disabled = !allowMainly;
  radios.new.closest('.source-opt').classList.toggle('disabled', !allowAll);
  radios.mainly.closest('.source-opt').classList.toggle('disabled', !allowMainly);

  // Default: All new if there's a fresh set, else Full database.
  const def = allowAll ? 'new' : 'full';
  Object.values(radios).forEach(r => { r.checked = (r.value === def); });
  state.questionSource = def;

  const hint = $('#source-hint');
  if (hint) {
    hint.textContent = allowAll
      ? `${nNew} fresh questions ready — playing All new by default.`
      : allowMainly
        ? `Only ${nNew} new questions — "All new" is off; "Mainly new" and "Full database" are available.`
        : `No fresh set (need ${NEW_MIN_MAINLY}+ made today or yesterday). Ask Claude to make a new batch to unlock All / Mainly new.`;
  }
}

// St. Louis Mode on/off. Switching on loads STL_LINEUP (remembering the current lineup);
// switching off restores it. Mutually exclusive with Iranian Mode.
function setStlMode(on) {
  if (on === state.stlMode) return;
  if (on && state.youngMode) setYoungMode(false);
  if (on && state.nostalgiaMode) setNostalgiaMode(false);
  state.stlMode = on;
  $('#stl-mode').checked = on;
  if (on) {
    if (state.iranianMode) {
      state.iranianMode = false;
      $('#iranian-mode').checked = false;
      const ih = $('#iranian-mode-hint');
      if (ih) ih.style.display = 'none';
    }
    state.roundsBeforeStl = state.rounds;
    state.rounds = STL_LINEUP.map(r => ({ ...r }));
  } else if (state.roundsBeforeStl) {
    state.rounds = state.roundsBeforeStl;
    state.roundsBeforeStl = null;
  }
  renderRounds();
  const hint = $('#stl-mode-hint');
  if (hint) {
    const n = state.questions.filter(q => isStlQuestion(q) && !q.connect).length;
    const c = state.questions.filter(q => isStlQuestion(q) && q.connect).length;
    hint.textContent = `Plays only the St. Louis batch (${n} questions + ${c} connects); the Question set choice above is ignored and Long Tail is skipped. Theme rounds: Chitrahaar, Friends and MTV, Bangalore Days, Doctor Doctor, Sport, Stateside.`;
    hint.style.display = on ? 'block' : 'none';
  }
}

// Young Mode on/off. Switching on loads YOUNG_LINEUP (remembering the current lineup);
// switching off restores it. Mutually exclusive with Iranian and St. Louis Modes.
function setYoungMode(on) {
  if (on === state.youngMode) return;
  if (on && state.stlMode) setStlMode(false);
  if (on && state.nostalgiaMode) setNostalgiaMode(false);
  state.youngMode = on;
  $('#young-mode').checked = on;
  if (on) {
    if (state.iranianMode) {
      state.iranianMode = false;
      $('#iranian-mode').checked = false;
      const ih = $('#iranian-mode-hint');
      if (ih) ih.style.display = 'none';
    }
    state.roundsBeforeYoung = state.rounds;
    state.rounds = YOUNG_LINEUP.map(r => ({ ...r }));
  } else if (state.roundsBeforeYoung) {
    state.rounds = state.roundsBeforeYoung;
    state.roundsBeforeYoung = null;
  }
  renderRounds();
  const hint = $('#young-mode-hint');
  if (hint) {
    const n = state.questions.filter(q => isYoungQuestion(q) && !q.connect).length;
    const c = state.questions.filter(q => isYoungQuestion(q) && q.connect).length;
    hint.textContent = `Plays only the Young Mode set (${n} questions + ${c} connects); the Question set choice above is ignored and Long Tail is skipped. Rounds left on "Freshest theme" pick the themes this table has seen least. Finish each game so the app remembers what was asked.`;
    hint.style.display = on ? 'block' : 'none';
  }
}

// Hyderabad Nostalgia Mode on/off: as Young Mode, with its own lineup and set.
function setNostalgiaMode(on) {
  if (on === state.nostalgiaMode) return;
  if (on && state.stlMode) setStlMode(false);
  if (on && state.youngMode) setYoungMode(false);
  state.nostalgiaMode = on;
  $('#nostalgia-mode').checked = on;
  if (on) {
    if (state.iranianMode) {
      state.iranianMode = false;
      $('#iranian-mode').checked = false;
      const ih = $('#iranian-mode-hint');
      if (ih) ih.style.display = 'none';
    }
    state.roundsBeforeNost = state.rounds;
    state.rounds = NOST_LINEUP.map(r => ({ ...r }));
    applyPerPlayerCounts();
  } else if (state.roundsBeforeNost) {
    state.rounds = state.roundsBeforeNost;
    state.roundsBeforeNost = null;
  }
  renderRounds();
  const hint = $('#nostalgia-mode-hint');
  if (hint) {
    const n = state.questions.filter(q => isNostQuestion(q) && !q.connect).length;
    const c = state.questions.filter(q => isNostQuestion(q) && q.connect).length;
    hint.textContent = `Plays only the Hyderabad Nostalgia set (${n} questions + ${c} connects); the Question set choice above is ignored and Long Tail is skipped. Every player gets two questions in each Theme round, and rounds left on "Freshest theme" pick the themes this table has seen least. For a second night, use the same names and browser, and finish each game so the app remembers what was asked.`;
    hint.style.display = on ? 'block' : 'none';
  }
}

function init() {
  // One-time migration from old whole-party history keys to per-player keys
  try { migrateLegacyHistoryKeys(); } catch (e) { console.warn('history migration failed:', e); }

  state.players = [
    { id: 1, name: '', score: 0, log: [] },
    { id: 2, name: '', score: 0, log: [] },
  ];
  state.rounds = [
    { type: 'long',    count: 2 },
    { type: 'theme',   count: 4, theme: 'cinema' },
    { type: 'bid',     count: 1 },
    { type: 'theme',   count: 4, theme: 'business' },
    { type: 'theme',   count: 4, theme: 'lost_in_translation' },
    { type: 'long',    count: 2 },
    { type: 'connect', count: 3 },
    { type: 'theme',   count: 4, theme: 'current_affairs' },
    { type: 'bid',     count: 1 },
    { type: 'hotseat', count: HOTSEAT_SECONDS.length },   // finale
  ];

  $('#add-player-btn').addEventListener('click', addPlayer);
  $$('.add-round-btn').forEach(btn => {
    btn.addEventListener('click', () => addRound(btn.dataset.type));
  });
  $('#start-game-btn').addEventListener('click', startGame);
  $('#back-to-setup-btn').addEventListener('click', () => {
    stopListening(); stopSpeaking(); clearTimer();
    showScreen('setup');
  });
  const restartToSetup = () => {
    state.players.forEach(p => { p.score = 0; p.log = []; });
    state.used.clear();
    showScreen('setup');
  };
  $('#play-again-btn').addEventListener('click', restartToSetup);
  const playAgain2 = $('#play-again-btn-2');
  if (playAgain2) playAgain2.addEventListener('click', restartToSetup);
  const seeAll = $('#see-all-players');
  if (seeAll) seeAll.addEventListener('click', renderAllPlayersView);
  const backWinner = $('#back-to-winner');
  if (backWinner) backWinner.addEventListener('click', renderWinnerView);
  $('#voice-host').addEventListener('change', e => state.voiceHost = e.target.checked);
  $('#auto-judge').addEventListener('change', e => state.autoJudge = e.target.checked);
  $('#timer-enabled').addEventListener('change', e => state.timerEnabled = e.target.checked);
  $('#avoid-repeats').addEventListener('change', e => state.avoidRepeats = e.target.checked);
  $$('input[name="qsource"]').forEach(r => r.addEventListener('change', e => {
    if (e.target.checked) state.questionSource = e.target.value;
  }));
  $('#iranian-mode').addEventListener('change', e => {
    if (e.target.checked && state.stlMode) setStlMode(false);
    if (e.target.checked && state.youngMode) setYoungMode(false);
    if (e.target.checked && state.nostalgiaMode) setNostalgiaMode(false);
    state.iranianMode = e.target.checked;
    // Re-render rounds so the theme dropdown swaps to the right option set,
    // and snap any India-only theme back to a valid one.
    renderRounds();
    const hint = $('#iranian-mode-hint');
    if (hint) hint.style.display = state.iranianMode ? 'block' : 'none';
  });
  $('#stl-mode').addEventListener('change', e => setStlMode(e.target.checked));
  $('#young-mode').addEventListener('change', e => setYoungMode(e.target.checked));
  $('#nostalgia-mode').addEventListener('change', e => setNostalgiaMode(e.target.checked));
  wireHistoryTransfer();

  $('#voice-select').addEventListener('change', e => {
    const v = getAllVoices().find(x => x.voiceURI === e.target.value);
    if (v) {
      preferredVoice = v;
      localStorage.setItem('quizVoiceURI', v.voiceURI);
      renderVoiceInfo(getAllVoices());
    }
  });
  $('#voice-test-btn').addEventListener('click', () => {
    speak('Namaste. This is a sample of the chosen voice.');
  });

  // Voice speed — restore saved choice, then wire change listener
  const savedRate = parseFloat(localStorage.getItem('quizVoiceRate') || '');
  if (savedRate >= 0.5 && savedRate <= 2) {
    state.voiceRate = savedRate;
    const sel = $('#voice-rate');
    if (sel) sel.value = String(savedRate);
  }
  $('#voice-rate').addEventListener('change', e => {
    const r = parseFloat(e.target.value);
    if (r >= 0.5 && r <= 2) {
      state.voiceRate = r;
      localStorage.setItem('quizVoiceRate', String(r));
    }
  });

  renderPlayers();
  renderRounds();
  loadQuestions();
}

document.addEventListener('DOMContentLoaded', init);
