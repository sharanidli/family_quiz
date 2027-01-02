# Project Log: Not Such A Tough Quiz Also

## Current state (2026-11-09)

- **Live** at https://sharanidli.github.io/family_quiz/ (public repo `sharanidli/family_quiz`), commit `8c0aee7`. Static HTML/JS; voice host (browser TTS); host judges answers.
- **Bank: 3,049 questions** in `questions.json` (mirrored in `questions.js`), including 125 Connect sets (110 for normal games, 15 St. Louis) and 57 Long Tail callbacks. **All 2,707 eligible questions have KBC-style options** (`distractors`, plus `option_answer` display labels where needed).
- **Round types:** Long, Theme, Bid, Connect, Hot Seat (4 in a row, wagers locked up front, 30/20/10/10 s clock, doubled for players ticked "2× time" on the setup screen, hard→easy). **Per-round tick boxes:** Pounce & Bounce (Long/Theme/Bid), Jodi random teams (Long/Theme), Options lifeline (Long/Theme/Bid/Hot Seat, on by default; 5 points or 50% of a wager; an MCQ caught on a bounce doesn't take the catcher's turn; Pounce still allowed with options showing, at +5 / −10); Double-points questions (Long/Theme, 10% chance each, 20 points, one shot, no pounce; on by default).
- **Theme options** include three theme-only sets (never drawn by other rounds): Lost in Translation (40 Hindi songs), Passbooks and Floppy Disks (100, Indian working life 1983–2010) and **Picture This** (40 picture questions; images in `images/pt/`, credits in `images/pt/CREDITS.md`). Since 2026-11-09 also **Kashmir** (60) and **Science & Technology** (60). **Current Affairs** is theme-only too since 2026-11-03 (111 questions), but Long rounds also draw about 1 in 5 of their questions from it, unseen ones only (2026-11-04).
- **Modes:** St. Louis Mode (its 156-question batch, served only in that mode) and Iranian Mode.
- **Default lineup (10 rounds):** Long, Cinema, Bid, Business, Lost in Translation, Long, Connect, Current Affairs, Bid, Hot Seat.
- **Per-player seen history** lives in the playing browser's localStorage (`quiz_player_seen_<name>`); the regular group's history is in this laptop's Chrome on the live site. Supply for the regular four after the 2026-11-04 top-ups: easy ~162 (~16 games of Hot Seat), Connect ~65 unseen after the 2026-11-09 batch (~16–20 games), Lost in Translation ~68 (~17 games), Current Affairs 80 (~11 games at ~7 per game).
- **How new content is made** (see the dated sections): parallel writer agents with a brief, then independent fact-checker agents, then a merge script with mechanical checks (schema, banned answers, in-batch duplicates, cross-question spoiler scan), all in a gitignored `new_batch_<date>/` folder. **New questions must include `distractors`.** Questions are never shown to Sharan when he is playing.
- **Next:** a Kashmir theme (decision pending on whether to cover the 1990 exodus; default is to leave it out). See "Open items" at the end.

## Context

Family India-quiz game inspired by playing voice-mode ChatGPT with in-laws.
Goal: a static HTML page (no backend, hostable on GitHub Pages) that:
- Reads questions aloud (voice host)
- Listens for spoken answers and fuzzy-matches them (with manual override)
- Supports three round types: Long Question, Theme Round, Bid
- Plays on a single device (laptop or phone, passed around)

## Decisions (2026-05-09)

- **Title**: "Not Such A Tough Quiz Also" (Sharan's choice)
- **Question source**: Original questions in Joy Bhattacharjya's voice — *not* reused ToI questions (copyright + Googleable mid-game)
- **Bank size**: 150 seed questions (Sharan agreed)
- **Hosting**: GitHub Pages on Sharan's own GitHub
- **Self-score vs auto-judge**: Hybrid — listen + fuzzy-match, with always-available Right/Wrong/Pass override. Chrome/Edge `webkitSpeechRecognition` with `lang='en-IN'` for Indian English
- **Round mechanics**:
  - Long Question: +10 right, +5 if next player picks up a pass, 0 wrong
  - Theme Round: +10 right, in turn order, fixed count
  - Bid Round: wager 5/10/20 before seeing the question; +/- wager
- **No drag-to-reorder for rounds in v1** — remove and re-add to reorder

## Files

| File | Purpose |
|---|---|
| `index.html` | Setup, game and end screens |
| `style.css` | Dark theme, large fonts, mobile-friendly; option buttons, Hot Seat rows |
| `app.js` | Game state and rounds, picker and pools, modes, Hot Seat, Jodi, options lifeline, TTS/STT, fuzzy matcher, per-player history |
| `questions.json` / `questions.js` | The bank (`questions.js` is the same data as a `<script>` so `file://` works; regenerate it from the JSON) |
| `README.md` | How to play and publish (dates from v1) |
| `new_batch_<date>/` (gitignored) | Briefs, drafts, reviews and merge scripts for each content batch; may contain spoilers |
| `*.bak_before_*` (gitignored) | Bank backups taken by each merge |
| `iran_mode_batches/` | Iranian Mode generation workspace (tracked) |

## Status (2026-05-09)

- v1 played at home. Voice host works; listening is mediocre on Indian English (no fix without paid backend).
- **Question bank: 488** (181 hard, 69 bid-eligible, **12 callback** for Long Tail).
- **Joy's Postcard** (2026-05-10): rotating openers (12) plus a soft 3-note arpeggio cue (`playPostcardCue` — Web Audio, no asset) play before each Long & Theme question, after the player's name. Bid skipped to keep its own wager-theatre.
- **Long Tail** (2026-05-10): after the last round ends, `startLongTailOrEnd()` picks an unused `callback: true` question and runs it as a bonus connection round. First-to-answer scoring (host clicks `[Player] got it` / `Nobody got it`); +25 right, 0 wrong. Then end screen.
- **Design pass 1** (2026-05-10): repalette — `--accent` rose-red → deep teal `#0d8c8c`; `--wrong` → maroon `#9b2226`; `button.big` is now gold-on-dark with letter-spaced uppercase. **Yatra One** (Google Fonts) display face for `h1`, `.player-up`, `.answer-reveal` only; Georgia retained for body copy. `--muted` lifted from `#a0a0a0` to `#b8b8b8` for elder readability.
- **Dropdown fix** (2026-05-10): added explicit `select option { background: var(--card); }` — native dropdown panels now visible in dark mode (were white-on-white at rest).
- **Timer + typed answer + party history + 2 new themes** (2026-05-10):
  - Optional 2-minute timer (Settings checkbox, off by default). Timer chip in player-up area; warns at 30s, danger at 10s, "Time!" indicator at 0; host still has the final say.
  - **Typed-answer input** is now visible during every question — alongside the listening box. Same fuzzy match runs on the typed text; matched typing turns the input green and pulses the Right button. Added because browser STT is unreliable for Indian English.
  - **Party history**: localStorage tracks question IDs seen by a "party" (sorted player names joined). Setup screen shows hint ("This party has seen X questions across previous games") with a Reset link. Setting "Avoid questions this party has already seen" defaults ON. **Caveat:** localStorage is per-device-per-browser; cross-device sync needs Firebase (not built).
  - **Two new themes** added: `south_india` (59 questions tagged) and `languages` (27 questions tagged). Question schema now supports `themes: []` array; `nextQuestion()` resolves a theme key by checking both `topic` AND `themes` membership. Existing 6 themes (Cricket, Cinema, History, Geography, Business, Polity) work unchanged.
- Voice picker added in Settings; choice persists in localStorage. Mic permission re-prompts on `file://` (will be remembered on HTTPS once on Pages).
- Auto-reveal-on-match removed — green highlight + chime + pulsing Right button now, but the host always confirms.
- **Not yet pushed to GitHub Pages** — Sharan to do this when ready.

## Status (2026-05-10, evening)

Live at https://sharanidli.github.io/family_quiz/ at commit `ff8519c`. All four "v3" features shipped: 2-min timer, typed-answer input alongside listening, party history (localStorage), and South India + Languages themes.

**Question bank now at 1,234** (was 979 after first fact-check; 400 attempted today, ~145 dropped after second fact-check, ~65 patched, net 255 actually-new). 480 hard (~39%), 102 bid-eligible, 12 callbacks. Coverage: Cricket 147, Cinema 139, History 184, Geography 143, Business 117, Polity 93, Mythology 92, Music 89, Books 111, General 119. Theme tags: South India ~155, Languages ~75. Schema now includes `created` (date) on every question.

### End-game recap + per-player question history (2026-05-13)

**Live at commit `8ef9e48`. Bank unchanged at 1,632 questions.**

Two new features shipped:

1. **End-of-game recap screen.** Replaced the old `<ol>` of final scores with a richer two-view layout.
   - Default view: gold "🏆 Congrats <name>!" winner card with final score; "Your top moments" (correct answers sorted by points descending); collapsible "You got these wrong (N)" and "You passed on (N)" sections; "See how everyone else did →" link; Play Again.
   - All-players view (toggle): one card per player ranked by score, winner highlighted with gold tint, quick stats line (`✓ N  ✗ N  ↳ N`), and per-player collapsible right/wrong/passed lists. "← Back to winner" returns.
   - To support the recap, each player now carries a `log: []` of per-question entries `{qid, qtext, answer, outcome, points, roundType}`. Logging happens in `markRight` / `markWrong` / `markPass` / `settleLongTail`. Pass cascade through the player ring correctly logs each pass per player.
   - Files: `index.html` (new end-screen markup), `style.css` (recap styles — winner card, answer lists with badges, all-players cards), `app.js` (log tracking + `renderWinnerView` + `renderAllPlayersView`).

2. **Per-player question history (replaces party-keyed history).** Previously, "seen" questions were stored under a single key derived from the whole party's joined names (`quiz_seen_alice|bob|carol|dave`). This meant that if any one player joined a different group, their previously-seen questions could recycle. Fix:
   - One localStorage key per player: `quiz_player_seen_<name>`.
   - On game start, `loadAllPlayersSeen()` unions the seen-sets of all current players — that's the exclusion set used when picking questions.
   - On game end, `persistSessionToPlayers()` adds the session's used questions to *each* named player's seen-set.
   - Setup screen now shows one chip per named player with a per-person "[reset]" link, plus a chip-style "new" badge for unrecognised names.
   - Migration: on `init()`, `migrateLegacyHistoryKeys()` scans for any old `quiz_seen_<joined-names>` keys, distributes their question IDs into each named player's new individual key, then removes the old key. Idempotent.
   - **Known limitation**: two different people with the same name on the same device collide (e.g., two different Sharans share one history bucket). For a family playing on a shared laptop the practical collision risk is low; the per-player reset link is the escape hatch. True cross-device per-person history needs a backend (Firebase) — not built.

### Failed third-round generation attempt (2026-05-13)

Attempted to add another 300 questions (10 specialist writers × 30 each, Wave 1) followed by peer review (Wave 2: 10 reviewers cross-checking each others' output, circular mapping). All 10 writers completed and wrote 300 questions to `/tmp/new_questions_<topic>.json`. First reviewer wave hit rate limit immediately (was right after Wave 1 — no headroom). Re-launched reviewers later, but by then **WSL had rebooted overnight and wiped `/tmp`**, taking the 300 questions with it. Confirmed irrecoverable — agent transcripts contained only summaries, not question text. Bank remained at 1,632.

**Lesson for next time:** writer agents should output directly to the project folder (a persistent Dropbox-synced path), not `/tmp`, so /tmp wipes / VM reboots don't kill the work. The reviewer-result files can stay in /tmp (cheap to regenerate), but the question content is the work product and must persist.

### Pass cascade (2026-05-11)
- Pass mechanic now cascades through ALL players instead of just the next one. Long Question AND Theme Round rounds support Pass; Bid Round does not (by design — wager already covers risk).
- If player 1 passes, the question goes to 2, then 3, then 4; first player to answer correctly gets +5; if none catch it, question ends.
- Implementation: tracks `state.originalPlayerIdx` so that when rotation returns to the original, the question is revealed.

### Specialist-agent batch (2026-05-11)
- Launched 10 topic-specialist agents in parallel — one per topic — each tasked with writing 40 fresh questions (20 hard + 20 standard), reading the existing bank first to avoid duplicates and WebFetch-verifying any uncertain fact.
- First wave (7 of 10) added 280 questions cleanly (Geography, History, Cinema, Cricket, Mythology, Polity, Business); 2 subsequently dropped (1 leftover from earlier batch with drafting commentary, 1 cross-category Yesudas duplicate). Sanity sweep on first wave: 3 flagged for drafting commentary.
- Three agents hit a Claude account rate-limit at ~2pm; relaunched after reset; Books / Music / General added 120 more questions. Zero drafting-commentary flags on the second wave.
- **Net specialist-batch additions: +398** (out of 400 attempted; 2 dropped). All 10 topics now well-stocked.
- Bank now at **1,632 questions** total; 679 hard (~42%); today's adds total 653 (255 from morning all-in-one batch + 398 from specialist batch).
- The specialist-agent approach proved markedly better than the morning's all-in-one Python script: cleaner output, no hallucinated people, no song-attribution errors, no leaked drafting commentary in the second wave.

### 400-question batch and fact-check 2 (2026-05-11)
- 400 new questions written and added (200 hard + 200 standard, distributed across categories).
- 5 verification agents (Cricket+Cinema, History+Polity, Geo+Business, Myth+Music, Books+General) checked both **novelty** (vs the pre-existing bank) and **accuracy** (with Wikipedia/ESPNcricinfo WebFetch).
- Reports surfaced ~90 accuracy issues + ~60 duplicates. Quality drop versus earlier batches: roughly 35% of the 400 were either factually wrong or already covered.
- Notable patterns: drafting commentary leaked into question text (~10 instances); fabricated people (Meg Whitman as Indian-American, "Maurice Sami" Chanel CEO, SP Charan as deceased); wrong birth-death years across 20+ music biographies; ~20 famous-person duplicates with earlier batches (Pichai, Nadella, Sen, Roy, Tagore, etc.).
- Aggressive cleanup applied: 145 dropped (clear duplicates + fabricated questions), 68 patched (simple factual fixes). Net useful additions: 255.

### Fact-check pass (2026-05-10)

Five parallel research agents (one per category-pair) reviewed all 985 questions against training knowledge + Wikipedia/ESPNcricinfo. Found ~95 factual errors. Applied 91 corrections across ~85 questions; dropped 6:
- `c023`, `c075` — Virat Kohli questions with broken/contradictory descriptors (wrong birthplace and role).
- `h032`, `h093` — unfinished thinking-out-loud text accidentally left in question fields ("wait, mixed it up. Let me try again.")
- `u041` — duplicate of `u039`.
- `n060` — self-contradictory Param Vir Chakra question.

Notable factual fixes:
- **Cricket**: c015 (Harbhajan hat-trick Eden Gardens, not Wankhede), c067 (Hanuma Vihari 23* off 161 balls — I'd confused balls-faced with runs), c065 (Chahal 6/42 vs Aus, not 6/25 vs SA), c066 (Manish Pandey debut vs Zim not SL), hc03 (Sehwag 195 first innings not second), hc19 (Sandhu didn't dismiss Greenidge first-ball).
- **Cinema**: f024 (Don 1978 not 1979), f039/f044 (Salman Khan Indore-born 1965, not Mumbai/Punjab 1947), hf24 (Ben Kingsley's father Gujarati, not mother), hf25 (Pran Delhi 1920-2013, not Karachi 1934-2020), hf26 (Amjad Khan Peshawar not Banaras), hf28 (Vyjayanthimala Madras 1933 not Mumbai 1929), hf40 (Joy Mukherjee Jhansi 1939-2012).
- **History**: h094 (Second Battle of Panipat 5 Nov 1556 not 25 Dec), hh02 (Sarfaroshi by Bismil Azimabadi, popularised by Ram Prasad Bismil), hh36 (Tarabai descriptors rewritten), hp01 (Savarkar wrote Hindutva at Ratnagiri not Andamans), hp14 (Emergency signed 25 June not 26), hp19 (Meira Kumar from Bihar not AP — south_india tag removed).
- **Polity**: p005 (Chief Election Commissioner not Chief Commissioner), p009 (Morarji didn't lose no-confidence; resigned).
- **Geography**: g043 (Pangong Tso ~40/50 not 1/3-2/3), hg15 (Sambhar produces far less than 9% of salt).
- **Business**: b005 (Keshub Mahindra is uncle not cousin of Anand; chairman 1963-2012), b022 (Vijay Mallya Kolkata-born not Mangalore), b037 (Cipla founded by KA Hamied not Yusuf), b041 (Bajaj 1945 not 1944), b042 (Hero Honda at Delhi/Dharuhera not Ludhiana), hb16 (JC Mahindra co-founded M&M itself), hb27 (Sumant Moolgaokar was TELCO not Tata Group chair), hb30 (Ajay Banga joined Mastercard 2009, CEO 2010-20), hb32 (Arvind Krishna AP 1962 not Chennai 1965).
- **Mythology**: m010 (Balarama as 8th not 7th avatar), m026 (Kamsa killed 6 not 7), m028 (Indrajit wounded Lakshmana, didn't kill him).
- **Music**: heavy fixes — u008 (RD Burman films corrected; "Don" was Kalyanji-Anandji), u014 (Manna Dey song fixed; "Lagi Tumse Mann Ki Lagan" is Rahat Fateh Ali Khan), u027 (Anuradha Paudwal year + songs), u028 ("Tujhe Dekha Toh" is Kumar Sanu, not Udit Narayan), u031/u032/u033/u034/u035/u036/u037/u042 (many birth-death years and credits corrected), hu01 (Allauddin Khan c. 1881 not 1862), hu03 (Begum Akhtar Padma Shri 1968 + Padma Bhushan 1975 posthumous), hu07 (Haveli Sangeet is a tradition, not a raga), hu19 (Kishori Amonkar Jaipur-Atrauli not Kirana; 1932-2017 not 1931-2009), hu20 (Mallikarjun Mansur 1910-1992), hu21 (Kumar Gandharva died 1992 not 2009), hu24 (Jaidev 1918-1987, not brother of Madan Mohan).
- **Books**: k015 (Anita Desai Mussoorie-born, Bengali father German mother), k017 (Vikram Chandra's sister is Tanuja, not Anuradha), k036 (Karanth died 1997), k037 (Tarashankar 1898-1971; Ganadevta 1943), k041 (Nirala 1899-1961), k045 (Dharmavir Bharati 1926-1997, chief editor not founder), k046 (Buddhadeva Bose 1908-1974; Kavita Bhavan at Rasbehari Avenue), hk30 (Bibhutibhushan 1894-1950).
- **General**: hn30 (JN Chaudhuri East Bengal not Karnataka; reached General not Major General), n040 (Devendra Jhajharia gold Athens 2004 + gold Rio 2016 + silver Tokyo 2020), n041 (Mariyappan silver Tokyo 2020 not gold).

All 12 Long Tail callback questions verified factually correct.

### Iranian Mode (2026-05-23)

**Bank now at 1,944 questions** (was 1,632). Net add: **+312** new internationally-friendly questions across five new theme tags.

Designed for playing with two Iranian friends (Telli + Taymaz) plus mixed Indian + Iranian + international company. A manual "Iranian Mode" toggle in Settings (default OFF) flips the picker into an internationally-friendly pool.

**New themes added:**
- `iran_only` — 60 questions (Persian history, literature, cinema, sport, science, geography, food)
- `india_iran_bridge` — 69 questions (Parsis, Mughal-era Persian, Indo-Persian poetry, Persian loanwords, Nadir Shah/Kohinoor, Indo-Persian cuisine, Chabahar)
- `etymology` — 30 questions (English-word origins from Persian / Arabic / Hindi / Tamil / Sanskrit — verified via etymonline)
- `world` — 112 questions (world geography, world history, world cinema, world music, world sport, world business, world science, world books)
- `usa` — 50 questions (presidents, NBA / NFL / MLB, Hollywood, US history & geography, Silicon Valley)

**Mode mechanics** (in `app.js`):
- `state.iranianMode` boolean, default false. Toggle in Settings: `#iranian-mode` checkbox.
- When ON, `nextQuestion()` filters every pass through `iranianModeFilter()`:
  - If current player's name (case-insensitive) is in `IRANIAN_PLAYERS = ['telli', 'taymaz']`, allowed themes = `{iran_only, india_iran_bridge, world, usa, etymology}`.
  - Other players: allowed = `{india_iran_bridge, world, usa, etymology}` — no pure Iran.
  - India-specific topics (cricket, cinema, history etc.) are excluded entirely.
- Theme-round dropdown swaps to `IRANIAN_THEME_OPTIONS` (World / USA / Word Origins / India ↔ Iran). If a previously-picked India theme is no longer valid, it snaps to the first available.
- Long Tail / callback round is **skipped** at end of game in Iranian Mode (existing callbacks are India-anchored connections).
- Existing 1,632 questions stay in the off-mode pool unchanged. Toggle is non-destructive.

**Production process:** 6 batches (`iran_only`, `bridge`, `etymology`, `world_a`, `world_b`, `usa`) generated in two waves of 3, each batch through a paired **writer-then-fact-checker** agent (Wikipedia / etymonline WebFetch verification). All draft and review JSON files preserved in `iran_mode_batches/`. Cross-batch dedupe caught 9 answer collisions (mostly American figures appearing in both `world_b` and `usa`); resolved by dropping the world-batch versions (kept "Amazon" in both — river vs company).

**Wave totals:**
- Writer outputs: 320 (60 + 60 + 30 + 60 + 60 + 50)
- After fact-check patches: still 320 (no drops by reviewers)
- After cross-batch dedupe: **312** appended to `questions.json` (and regenerated `questions.js`)
- One forced override: `ir008` (Darius wrongly framed as Cyrus's son — checker marked borderline accept; I patched to factual phrasing)

**Files changed:**
- `questions.json` (+312 questions; backup at `questions.json.bak_before_iran_mode`)
- `questions.js` (regenerated from updated JSON; backup at `questions.js.bak_before_iran_mode`)
- `app.js` (added Iranian-mode state, picker filter, theme-option swap, Long Tail skip, change listener)
- `index.html` (Iranian-mode checkbox + hint in Settings card)
- `iran_mode_batches/` (workspace with all 6 draft + review + staged JSON files + `apply_fixes.py`)

**Smoke-tested (headless, in Python):** filter excludes 0 India-topic questions for non-Iranian players, 60-question delta between Telli/Taymaz and non-Iranian pools (= iran_only count), 252 questions available to non-Iranian player in Iranian Mode, 312 to Telli/Taymaz. Not yet click-tested in a browser — Sharan to verify on next play-test.

**Live at commit `11d7438`** (pushed 2026-05-23): https://sharanidli.github.io/family_quiz/

### Long Tail callback expansion (2026-05-23)

Audit of the 12 existing `callback: true` questions (`lt01`–`lt12`) showed reasonable category spread but a small-N problem: with only 12 callbacks, the same handful (Bharat Ratna, Nobel) recur across sessions.

Added **15 new callbacks** (`lt13`–`lt27`) via the same writer + fact-checker pair pattern. Coverage filled the genuine gaps:

| Category | New IDs |
|---|---|
| Cinema | lt13 Dadasaheb Phalke, lt14 Hindi cinema trinity, lt15 Salim-Javed |
| Cricket | lt16 spin quartet, lt17 Indian captains with ICC titles |
| Business | lt18 Tata acquisitions, lt19 Indian-origin global CEOs |
| Geography | lt20 Cities on the Ganga, lt21 Seven Sisters |
| ISRO / modern science | lt22 ISRO missions |
| Mythology / literature | lt23 Pandavas, lt24 Jnanpith winners |
| Religion | lt25 Sikh Gurus, lt26 Bhakti poet-saints |
| Cuisine | lt27 GI tags |

Fact-checker caught one slip: lt20 originally listed Kolkata as a Ganga city, but Kolkata sits on the Hooghly distributary; dropped Kolkata, retained the four UP/Bihar cities. Otherwise clean (14 of 15 accepted as written).

**Callback pool now 27** (was 12). Target ~50–60 over time; this is the first slow batch.

Bank size after callback add: **1,959 questions**.

### Long Tail callback expansion v2 (2026-06-04)

Added **30 more callbacks** (`lt28`–`lt57`) via the same writer + fact-checker pair pattern. **Callback pool now 57** — inside the 50–60 target.

| Category | New IDs |
|---|---|
| Cricket | lt28 2011 WC squad, lt29 Fab Five Test batting, lt30 women's cricket |
| Sport beyond cricket | lt31 hockey golds, lt32 chess champs (Anand → Gukesh), lt33 badminton lineage, lt34 wrestlers |
| Polity | lt35 Indian Presidents, lt36 Constitution Drafting Committee |
| Princely states | lt37 integration post-1947 |
| Geography | lt38 major dams, lt39 IVC sites in India |
| Mythology / literature | lt40 Dashavatara, lt41 Tagore works, lt42 Premchand works |
| Music | lt43 Hindustani gharanas, lt44 AR Rahman scores, lt55 tabla maestros, lt56 female playback singers, lt57 qawwali greats |
| Cinema | lt45 Hindi film music directors, lt46 iconic villains, lt47 Tamil mega-stars, lt48 Bengali masters (beyond Ray) |
| Business / tech | lt49 Reliance milestones, lt50 IT Big Four, lt51 Indian unicorns |
| Science / Modern India | lt52 atomic+space architects, lt53 Pokhran tests, lt54 Green Revolution |

Fact-checker caught 6 patches: lt32 (Anand is Chennai-born, not Coimbatore; GM was 1988 not 1987), lt36 (Madhava Rao vs B.N. Rau confusion, plus replacement context), lt37 (Junagadh plebiscite was 1948 not 1947), lt45 (RD Burman did Sholay solo, not as a duo — writer self-flagged), lt54 (C. Subramaniam was Union Minister, not TN state), lt38 (Nehru's Bhakra phrasing tightened). 24 of 30 accepted as written.

Bank size after v2 add: **1,989 questions**.

### Infinite bounce + Pounce & Bounce + Connect round + freshness selector + 143 new Qs (2026-07-09)

Big feature + content session. **Bank now at 2,132 questions** (was 1,989; +143 net).

**Four new game features (in `app.js`, `index.html`, `style.css`):**

1. **Infinite bounce is now the default for Long & Theme rounds.** Turn control follows the correct answer. New `state.anchorIdx` tracks the last correct answerer; each question's starting player = `(anchorIdx + 1) % n`. Set in `markRight` (direct or pass-attempt correct → anchor = that seat), in `cascadeToNext` (nobody got it → anchor = original asker, so next starts one seat past them = **tie-break rule (a)**), and in `settlePounce`. `startRound` seeds `anchorIdx = n-1` so Q1 goes to player 0. Round length still governed by `count`; only *who* changes. Bid rounds keep fixed rotation.

2. **Pounce & Bounce — per-round toggle, voice-free.** Each round row (except Connect) has a "Pounce & Bounce" checkbox, default OFF; sets `r.pounce`. When on, a `⚡ Pounce` button shows on every live question. Host taps it → taps who pounced → pouncer answers → **Right (+1×base) / Wrong (−2×base)** (deliberately asymmetric so people only pounce when confident; changed from the initial 2×/−1× at Sharan's request same day). base = 10 (long/theme) or the wager (bid). A pounce ends the question; correct → control follows the pouncer, wrong → control stays with original asker. Deliberately uses the same host-adjudicated pattern as Connect so browser STT is never in the loop (STT unreliability was the blocker Sharan flagged).

3. **Connect round type — per-player infinite bounce (redesigned same day at Sharan's request).** New "+ Connect" round button. Each connect starts with one player (infinite-bounce start seat) who sees clue 1 and chooses: **✓ Got it** (host confirms → wins `CONNECT_POINTS[revealed]` = **15 / 10 / 5** for 1/2/3 clues, connect ends, control follows them), **✗ Wrong** (0 pts, forfeits, bounces to next player who inherits the revealed clues), or **Pass** (reveal the next clue and *keep control*; on the last clue, Pass hands off to the next player). Bounces around the ring; if it returns to the starter with no correct answer → nobody got it, next connect starts one seat past the starter (tie-break a). Shared monotonic clue counter (`state.connectClueIdx`); whoever is in control sees all clues revealed so far. New schema: `{connect:true, topic:"connect", clues:[3], answer, accept, explanation}`. Connects live in their own `state.pool.connect`. Functions: `askConnect`, `renderConnect`, `connectGuess`, `connectPass`, `connectBounce`, `connectReveal`, `nextConnect`. Difficulty band: clue 1 leaves a real reasoning path without naming the giveaway (approved via Kalam / Sholay samples). *(Superseded the initial open-buzzer 15/10/5 version.)*

4. **Landing-page "Question set" selector** — the recurring workflow Sharan wants (generate fresh Qs before each session, then play mostly-new). Radio: **(a) All new** (only `created` = today/yesterday), **(b) Mainly new** (~¾ new : ¼ old), **(c) Full database**. "New" computed from each question's `created` date vs the device clock. `countNewRegular()` drives greying: (a) needs ≥40 new, (b) needs ≥25, else both grey out and it defaults to (c). `buildActiveQuestions()` builds the in-play set; `buildPool()` now builds from it. Callbacks always included (Long Tail is source-agnostic).

**Content: +143 fresh questions (stamped `created: 2026-07-09`).** Generated by 7 parallel background writer agents (6 topic pairs + 1 connect writer), each reading the existing bank to dedupe and web-verifying uncertain facts, **writing directly to the project folder** (`new_batch_2026-07-09/`) per the /tmp-wipe lesson. Produced 150 (130 regular + 20 connect); dropped 7 that reused an existing answer (Gukesh, West Bengal, Manu Bhaker, Kolkata, Bhanu Athaiya, Sivaji Ganesan, Tamil) → **143 kept (123 regular + 20 connect)**. ~43% hard, 16 bid-eligible, 30 south_india + 12 languages theme tags. New IDs namespaced `q0709NNN` (collision-checked). Integration script backed up `questions.json`/`questions.js` (`.bak_before_2026-07-09`), reassigned IDs, normalized `accept`, regenerated `questions.js`.

**Verification:** questions.json ↔ questions.js in sync (2,132 each), 0 duplicate IDs, 0 empty answer/accept, all 20 connects have exactly 3 clues, 57 callbacks preserved, `app.js` passes `node --check`, all new functions defined once. **Not yet browser click-tested or pushed to GitHub Pages** — Sharan to play-test today.

### Difficulty tiers, easier batch, current-affairs + personalities themes, default lineup (2026-07-10)

Feedback from the 2026-07-09 play: **questions were too hard**; the Connect round was the hit (they saw 4 of 20). This session made play easier and more contemporary. **Bank now 2,219** (+87 net).

**Scoring / mechanics fixes:**
- **Infinite bounce now awards full points on a bounce** (was +5). A halved bounce score unfairly penalised the seat after a weak player — that seat only ever received the weak player's failed questions as bounces, so it could never earn a direct +10. Now whoever answers correctly (direct or bounce) gets full points. On-screen label: "Bounce — full points".
- **"New" redefined as the latest batch only** (the most recent `created` date among regular questions, if today/yesterday) instead of a rolling 2-day window. So the moment a fresh batch is generated, yesterday's stops counting as "new" — fixes yesterday's too-hard set lingering in "All new".
- **Connects and Theme rounds are now source-agnostic** — they draw from the FULL bank regardless of the "Question set" selector, so a Connect / Films / Business / Current Affairs round works even in "All new" (which otherwise restricts to today's batch). Long Question and Bid rounds still respect the selector.

**Two new themes:** `current_affairs` and `personalities` added to the Theme dropdown.

**Content: +87 net (100 generated, 13 dropped as answer-dupes), stamped `created: 2026-07-10`.** Difficulty-tiered via 5 background writer agents: target 40 easy / 40 medium / 20 hard (`difficulty: 1/2/3`); after dedupe the net was 32 easy / 37 medium / 18 hard. **31 tagged `current_affairs`** (settled 2020-onward events — RCB 2025, Champions Trophy 2025, Payal Kapadia at Cannes, Sengol, Statio Shiv Shakti, Nari Shakti Vandan Adhiniyam, Shubhanshu Shukla, etc.). Writers self-verified facts via web lookup; IDs `q0710NNN`.

**Personalities retro-tag:** a classifier (6 parallel chunks) scanned the whole bank and flagged 1,243 existing questions whose answer is a real person; those were tagged `personalities`. **Personalities theme now ~1,278 questions.**

**Audit (at Sharan's request):** reviewed the finite/high-risk pools that feed today's quiz — 31 current-affairs (30 correct; **fixed 1 date error**: Modi Stadium "2020" → reopened 2021), 20 connects (all sound), 18 new hard (all correct and fair). Easy tier = household names (low risk); Films/Business themes draw from the previously fact-checked bank.

**Default round lineup locked** (in `init()` — `state.rounds`): Long, Theme Films, Bid, Theme Business, Long, Connect, Theme Current Affairs, Bid (3 themes × 4 Qs, 2 long, 2 bid, 1 connect). This exact structure loads every game; specific questions still rotate randomly from the vetted pools (picker untouched).

**Note:** today's 87 new have no `bid_eligible` flags, so Bid rounds in "All new" fall through to serving today's regular questions (all clean self-contained "name this" — fine for Bid). Backups: `*.bak_before_2026-07-10`.

### St. Louis Mode (2026-10-05)

For tonight's in-person game with two of Sharan's cousins (both ~50, both doctors, grew up in 1980s/90s Bangalore, in the US since 2003, St. Louis since). Sharan is playing too, so questions are not shown to him; independent fact-checker agents are the quality gate.

**Mode mechanics** (`app.js`, `index.html`): a Settings checkbox `#stl-mode` (`state.stlMode`), modelled on Iranian Mode and mutually exclusive with it.
- Every round draws only from questions tagged `stl_mode` (`isStlQuestion`, `modeFilterFn()`); the Question-set selector is ignored; Connect pool is restricted to STL connects; Long Tail is skipped.
- Theme dropdown swaps to `STL_THEME_OPTIONS`: Chitrahaar (films + Doordarshan) `stl_chitrahaar`, Friends and MTV `stl_pop`, Bangalore Days `stl_bangalore`, Doctor Doctor `stl_doctor`, Sport `stl_sport`, Stateside `stl_america` (label avoids "St." because some TTS voices read it as "Street").
- Ticking it loads `STL_LINEUP` (Long 2/player, Chitrahaar theme 6, Connect 4, Friends and MTV theme 6, Bid 2/player); unticking restores the previous lineup.
- **Headless Chromium click-through** (Playwright + cached chromium-1208; needed a locally extracted `libasound.so.2` via `LD_LIBRARY_PATH`): toggle, lineup swap, theme options and Iranian/STL mutual exclusion all work; two full games played back to back by clicking Right/Wrong/Pass — each served all 5 rounds (28 questions + 4 connects), 0 non-STL questions, 0 callbacks, 0 theme mismatches, **0 repeats in game 2** (per-player history works), 0 dialogs, 0 page errors.

**Content plan (~170 drafted):** Bangalore & Karnataka 1980–2003 (28), Hindi films & songs 1975–2003 (28), Doordarshan & 80s/90s childhood (16), sport (16), English pop culture 1990–2010 (28), Doctor Doctor (17), St. Louis (11, deliberately light), American life since 2003 (17), Connect sets (16). Target difficulty ~45% easy / 40% medium / 15% hard (July feedback: too hard). Writers follow `new_batch_2026-10-05/BRIEF.md`; checkers follow `CHECK_BRIEF.md` and write `reviewed_<lane>.json` + `review_<lane>.md`. `merge_2026-10-05.py` validates, drops within-batch answer dupes and listed spoilers, scans for cross-question spoilers, assigns `q1005NNN`, backs up (`*.bak_before_2026-10-05`) and appends.

**Result: bank 2,219 → 2,375 (+156 = 141 regular + 15 connects, IDs `q1005001`–`q1005156`).**
- 171 drafted → 7 fact-checkers (one per draft file) kept 170, patched ~72, dropped 1 (St. Louis dup of a connect). Checker web-search quota ran out near the end for 2 checkers; they finished on Wikipedia page fetches.
- Merge dropped 19 more: 8 same-answer duplicates across lanes (connect kept), 11 cross-question spoilers (one question's answer named in another's text; dropped the spoiled one; one connect dropped because three films questions named its answer). Spoiler scan after drops: 0.
- Final: difficulty 67 easy / 58 medium / 16 hard (48/41/11%); 30 bid-eligible. Theme pools: Chitrahaar 38, Stateside 25, Bangalore 23, Friends and MTV 23, Sport 18, Doctor 17.
- **Bank fix:** `c003` dated Kumble's 10/74 to 10 February 1999; corrected to 7 February 1999 (flagged by the sport checker).
- Sharan did not see any question text (he is playing).
- **Live at commit `ebe4dc8`** (pushed 2026-10-05; Pages build confirmed serving the new questions and toggle).
- **Played 2026-10-05: "the quiz went great"** (Sharan). Afterwards they asked for extra Friends trivia in chat, so Friends is a hit topic for this group.

### Hot Seat round + Lost in Translation theme (2026-10-22)

For the next game with Sharan's in-laws. Designed with Sharan in chat (he proposed Hot Seat; picked Lost in Translation from a shortlist that also had Antakshari, Closest Wins, Family Round).

**Hot Seat** (new round type `hotseat`, "+ Hot Seat" button): each player in seat order takes 4 questions in a row. All four wagers (5/10/20) are locked in on one sheet before Q1. The clock starts once the voice finishes reading: 30 / 20 / 10 / 10 s, with ticks in the last 5 s and a buzzer at 0. Questions get easier as the clock shrinks (`HOTSEAT_TIERS`: Q1 hard = difficulty 3, Q2 medium = 2 or untagged, Q3–Q4 easy = 1, each with fallbacks). Right = +wager, wrong = −wager; out of time shows "Time!" and the host marks it (Sharan: wrong gets negative; no steals, so no Pass/Pounce). Reveal after Q4 shows the player's Hot Seat net. Shares wager scoring with Bid via `isWagerRound`. Also: back-to-setup now clears timers; tick/buzzer use one shared AudioContext.
- Headless test (3 players): wager sheet gating, tiers 3/std/1/1 in every seat, real 10 s timeout, scores match hand-computed ±wager totals, 0 errors.
- **Thin spot:** the easy tier (difficulty 1) has only ~99 questions (32 from 2026-07-10, 67 from the St. Louis batch); a fresh easy India batch would help the Hot Seat's Q3–Q4.

**Lost in Translation** (Theme option `lost_in_translation`): the voice reads a classic Hindi film song's opening line translated word for word into English; name the song. Not timed. 40 songs, 1950s–2000s, two writers split by era (`new_batch_2026-10-22/LIT_BRIEF.md`), then fact-checkers. Tagged theme-only (`THEME_ONLY_TAGS`, `isThemeOnly`): never drawn by Long/Bid/Hot Seat and ignored when working out the "new batch".
- **Result: 40 songs merged** (`q1022001`–`q1022040`; 20 from films of 1950–72, 20 from 1973–2009; difficulty 20 easy / 16 medium / 4 hard). 44 drafted, 0 dropped by checkers (lane A 0 patched; lane B 6 patched, incl. four songs switched from an intro line to the famous hook). Surplus A21, A22, B21, B22 kept in `reviewed_lit_*.json` for later. Songs that are merely mentioned in old bank questions were kept (≈1% chance of meeting in one game).
- **Bank cleanup:** an audit agent reviewed 51 flagged old questions (drafting notes read aloud; answer named in its own question) plus 14 more of the same pattern: 63 patched (9 also had factual errors), 2 false positives, 0 dropped (`bank_fixes_2026-10-22.json/.md`, applied by `merge_2026-10-22.py`). **29 more** surname-level give-away candidates are listed at the end of `bank_fixes_2026-10-22.md` for a follow-up pass.
- **Bank: 2,375 → 2,415.** Backups `*.bak_before_2026-10-22`.
- **Full-game headless test** (Long, Lost in Translation theme, Bid, Hot Seat, Long Tail): LiT round served only song questions, 0 leaks into other rounds, Hot Seat tiers 3/std/1/1 in every seat, source selector defaults to Full (songs don't count as a new batch), end screen reached, 0 errors.

### Easy India batch + St. Louis batch kept out of normal play (2026-10-22, later)

Sharan agreed the St. Louis batch (Friends, St. Louis, doctor questions) is odd for his in-laws and asked for a fresh easy set to feed Hot Seat Q3–Q4.
- **St. Louis batch is now St. Louis Mode only**: `modeFilterFn()` excludes `stl_mode` questions in normal and Iranian play; STL connects only in STL Mode; the STL batch never counts as the "new batch".
- **Hot Seat tier fallback**: within each difficulty tier it tries the chosen question set, then the whole bank (`state.pool.fullRegular`), so "All new" (which will be all-easy once this batch lands) can't flatten the hard-to-easy ramp.
- Headless tests: normal game served 0 of 27 STL questions (0 of 3 connects); STL Mode served 40 of 40 STL; Hot Seat ramp intact in both; 0 errors.
- **Easy batch**: 5 writers (`EASY_BRIEF.md`; lanes e_sport 22, e_film 22, e_hist 20, e_geo 20, e_mix 22), all `difficulty: 1`, India-focused for a mixed-age family, then fact-checkers; `merge_easy_2026-10-22.py` assigns `q1022101`+.
- **Result: +100 easy questions** (`q1022101`–`q1022200`; sport 18, film 22, history 19, geography and culture 20, mythology/books/brands/science 21; 21 bid-eligible). 106 drafted → checkers kept 104 (dropped a namesake give-away and a repeat of bank n027; patched ~30) → merge dropped 4 more as in-batch spoilers. 21 reuse an existing bank answer on a checker-cleared different angle.
- **Bank fix:** `u031` (Mahendra Kapoor) credited "Yeh Dosti" (Kishore Kumar and Manna Dey) and an unverifiable song and claim to him; replaced with verified songs (`bank_fixes_easy_2026-10-22.json`).
- **Bank: 2,415 → 2,515.** Easy pool for Hot Seat outside the St. Louis batch: 132 (100 new + 32 from July), plus 20 easy songs that only the Lost in Translation theme uses. Backups `*.bak_before_easy_2026-10-22`.
- Note: this batch is now the "new batch", so on 2026-10-22/23 the Question set defaults to **All new**, which makes Long and Bid all easy; Hot Seat keeps its ramp via the full-bank fallback.
- **Live at commit `104dfcb`** (pushed 2026-10-22; Pages build sat ~12 min in GitHub's queue during an Actions incident, then served the new questions and lineup at 10:46).
- **Default lineup now 10 rounds** (Sharan's request): Long, Cinema, Bid, Business, **Lost in Translation (4)**, Long, Connect, Current Affairs, Bid, **Hot Seat** (finale).
- **Tests after merge** (headless): normal game with All new: Long/Bid served only the new easy batch, Hot Seat 3/std/1/1 in every seat, 0 St. Louis questions, LiT round only songs; St. Louis Mode 40 of 40 STL; Hot Seat scores match; 0 errors.

### "Passbooks and Floppy Disks" theme (2026-10-26)

Sharan asked for rounds that favour the older players (timed rounds favour the young). Shortlist discussed: closest-wins "What did it cost?" / "Which year?", Muhavare (finish the proverb), Masala Dabba (kitchen), Jodi (cross-generation pairs), plus Mythology and Golden Era music theme options. Sharan chose instead a theme built around the elders' own working lives: **Indian working life 1983–2010** (banking and money, computing and IT, office life, the Japan connection, the cities they were posted to), broader than their two employers. Next after this: a Kashmir theme. (Personal details stay in the gitignored `new_batch_2026-10-26/PF_BRIEF.md`; this repo is public.)
- 100 questions, theme-only (`passbooks_floppies`), four writer lanes: pf_bank 33, pf_tech 33, pf_office 22, pf_japan 22, then fact-checkers; `merge_pf_2026-10-26.py` keeps 30/30/20/20, IDs `q1026NNN`. Six sample questions shown to Sharan are banned as answers.
- Code: new Theme option; `THEME_ONLY_TAGS` gains `passbooks_floppies`; `buildPool` now puts theme-only questions only into their own theme's pool (previously a theme-only question's `topic` could have pulled it into e.g. the Business theme).
- **Result: 100 merged** (`q1026001`–`q1026100`; banking 29, tech 30, office 20, Japan and cities 21; difficulty 45 / 44 / 11). 110 drafted, 0 dropped by checkers (~57 patched), then 10 dropped at merge: 2 retold samples Sharan had seen (the SBI-logo story; the first-Maruti handover), 1 third governor's-signature question for variety, 1 Honda overlap, 6 cross-question spoilers (4 in question text, 2 in explanations). `sample_scan.py` flags retold sample stories by keyword (IDs only). Spares kept: none.
- **Bank: 2,515 → 2,615.** Backups `*.bak_before_2026-10-26`.
- **Headless test**: theme round served only its own 10 questions; 0 theme-only questions elsewhere (Business round 0 of 10); 0 St. Louis questions; Hot Seat 3/std/1/1 per seat; end screen reached; 0 errors.

### Jodi rounds + Hot Seat unseen check (2026-10-26)

- **Live:** "Passbooks and Floppy Disks" at commit `a40dbcd` (Pages served it at 11:20).
- **Hot Seat unseen-easy check** (agent read the four regular players' `quiz_player_seen_*` keys from this laptop's Chrome, live-site origin, copies only): 132 easy-eligible, **104 unseen by all four**; medium 926 unseen, hard 650. Simulation of default 4-player games: ~10.8 unseen easy used per game (8 Hot Seat + ~2.8 elsewhere) → **about 10 more games** before Hot Seat Q3–Q4 repeat. Report: `new_batch_2026-10-26/hotseat_unseen_check.md`.
- **Jodi** (Sharan's design): per-round tick box on **Long and Theme** rounds, combinable with Pounce & Bounce. At the round start the host picks `floor(n/2)` captains; a random draw gives each a partner, and any extra player joins a random team. Turns, bounces and pounces then run over **teams** ("seats": `seatCount`, `seatMembers`, `seatName`); a right answer gives **each member the full points** (10 each, also in a team of three); a team pounce gives each member +10 / −20. Needs 4+ players, otherwise the round is played solo. Teams last one round; each Jodi round redraws.
- Headless test: toggles only on Long/Theme rows; captain picker gating; random draw (both pairings seen over 20 draws); per-member scoring, bounce between teams, team pounce right/wrong, solo round afterwards, 5 players (2+3, trio +10 each), 3 players falls back to solo; 0 errors.

### Options lifeline, KBC style (2026-10-27)

Sharan's design, settled in chat: every question except Connect and Long Tail can show **four options** (the answer plus three `distractors`, shuffled) on request.
- **Points:** right with options = **4** (Long/Theme; each member in Jodi), or **40% of the wager** in Bid/Hot Seat (5→2, 10→4, 20→8); wrong in Bid/Hot Seat still loses the full wager.
- **Rule B (chosen over "options end the bounce"):** a wrong pick is crossed out and the question bounces with the remaining options at 4 points; a Pass bounces it with options still showing; when only **one option is left**, the answer is revealed and nobody scores (control as if nobody got it).
- **Tap to judge:** once options show, Right/Wrong are hidden and the host taps the chosen option (Rule B needs to know which option to cross out). Pounce is hidden once options show. Hot Seat clock keeps running (`hotseatLeft` survives the re-render). Voice reads the options ("A. … B. …"); a "Repeat options" button.
- Questions without `distractors` simply show no Options button; **future batches must include `distractors`.**
- Content: full bank, 2,523 eligible questions in 8 chunks (`new_batch_2026-10-27/options/chunk_k.json`); 8 writer agents (`OPTIONS_BRIEF.md`) then 8 independent checkers on every question (`CHECK_OPTIONS.md`); `merge_options.py` runs the mechanical checks and writes the `distractors` field.
- Headless test with placeholder options (before the real ones exist): right +4; three wrong picks cross out and bounce, last-one-left reveals with no score, next question one seat past the asker; pass with options → next player +4; Jodi +4 each; Bid 20 right +8, Bid 10 wrong −10; Hot Seat clock continuous through the options re-render, wager 20 right +8; no Options button without distractors; 0 errors.
- **Result:** 2,523 eligible → **2,445 with options** (`distractors`), **73 with a display label** (`option_answer`: a clean form of an answer stored with a slash, brackets or initials), **78 withheld** (no Options button) until their questions are fixed: 33 doubtful/ambiguous answers, 21 where the question text gives the answer away, 24 more that state the answer's initials (fixable with labels). Checkers changed ~100 option sets (≈5 because a "wrong" option was arguably right; most because the answer stood out by form). `merge_options.py` mechanical checks: 0 errors; every set has 4 distinct displays.
- **Bank-quality finding:** `new_batch_2026-10-27/options/consolidated_review.json` (gitignored; contains spoilers) lists **232 questions to fix**: 139 wrong supporting clue, 33 answer wrong/ambiguous, 31 duplicate-pair ids (15 pairs), 21 give the answer away, 8 other; plus the 25 initials cases. Proposed as a cleanup pass; after fixing, re-run options for the withheld ids.
- Headless tests with the real options: Rule B flows, Jodi +4 each, Bid/Hot Seat 40%, withheld question shows no button; full-game and Jodi regressions clean; 0 errors.

### Options tick box + bank cleanup pass (2026-10-27, later)

- **Options is now a per-round tick box** (Sharan), like Pounce and Jodi, on Long, Theme, Bid and Hot Seat rows; **ticked by default** (`r.options !== false`, so older lineups count as on). Unticked: no Options button and no mention in the round intro. Headless test: toggles on the right rows, untick removes the button, 0 errors.
- **Cleanup pass** (Sharan: go): 251 items = the 232 flagged questions plus 19 more initials cases, in four batches (`new_batch_2026-10-27/cleanup/batch_A..D.json`; A = duplicate pairs + other + initials labels). Fix agents follow `CLEANUP_BRIEF.md` (fix with web verification, drop if unsound, keep the better of each duplicate pair, labels for initials; every kept id gets three distractors so options come back), then independent checkers (`CLEANUP_CHECK.md`) produce `cleanup_X_checked.json`; `merge_cleanup.py` validates and applies (drops + patches; patched questions regain options).
- **Result:** fixers patched 224 and dropped 27 (duplicates kept their better partner); checkers confirmed ~222 as is, corrected 28, moved 1 more duplicate to drop (A 41 patched / 17 dropped, B 59 / 5, C 58 / 6, D 65 / 0). Checker D caught that display labels for withheld questions hadn't been saved; `merge_cleanup.py` now carries them over. Merge safety: `DEPENDS` check so a cross-batch duplicate pair can never lose both questions.
- **Loose ends (batch E, 16 ids):** overlaps noted by checker A plus cross-batch near-duplicates: 9 kept, 3 near-duplicates dropped, 4 patched (give-aways and a shared clue). Two minor give-away overlaps with questions outside the batch remain (≈1% chance of meeting in one game), listed in `cleanup/cleanup_E_checked.md`.
- **Bank: 2,615 → 2,584** (31 dropped, 227 patched). **All 2,492 eligible questions now have options** (the 78 withheld were all fixed or dropped). Backups `*.bak_before_cleanup_2026-10-27_ABCD` / `_E`.
- Regression (headless): options rules with the real bank, full game with themes and Hot Seat, Jodi, Options tick box; 0 errors.
- **Live at commit `1163261`** (options lifeline, tick box and cleaned bank; Pages confirmed serving it).

### Fresh Connect sets (2026-10-27, evening)

- **Why:** a fresh read of the regular group's seen history (this laptop's Chrome, live site; read-only copy, deleted after) showed **all 20 normal-game Connect sets seen by at least one of the four** (18 by all four); the 15 St. Louis connects are St. Louis Mode only. Their histories grew since 2026-10-26 (they have played since).
- **Plan (Sharan: 30):** three writer lanes of 11 (cinema and music; sport, history and places; mythology, books, brands, science, food, TV), no Kashmir (saved for its theme), a notch easier, then independent checkers (`new_batch_2026-10-27/connects/CONNECT_BRIEF.md`, `CONNECT_CHECK.md`); `merge_connects.py` keeps 10 per lane, rejects answers already used by any Connect set, scans for in-batch spoilers, IDs `q1027NNN`.
- **Result: 30 merged** (`q1027001`–`q1027030`; 10 per lane). 33 drafted, 0 dropped by checkers (12 patched: give-away words, softened facts, accept variants). One set (`TEMP_hist_04`) swapped for a spare because its answer is named in 15 existing questions; the other merged sets' answers appear in at most 3. Spares kept on file: `TEMP_cine_11`, `TEMP_cult_11`, `TEMP_hist_04`.
- **Bank: 2,584 → 2,614; normal-game Connect sets 20 → 50.** Live at `e5f3fcb` (2026-10-30).
- **Test with the group's real history** (their four seen-lists loaded into a throwaway headless browser): four Connect rounds in a row each served 3 new sets unseen by all four, no repeats; about 10 games before the new sets run out. 0 errors.

### Options at 5 points + bounced-MCQ turn fix (2026-10-30)

Sharan: options pay **5** (was 4), and **50% of the wager** in Bid/Hot Seat (5→3, 10→5, 20→10; was 40%). He spotted that catching a bounced MCQ cost the catcher their own turn (control followed the right answer, so the next question skipped them) for only 5 points. **Fix: an MCQ answered right on a bounce is a bonus** — `markRight` leaves control with the original asker (`anchorIdx = originalPlayerIdx`), so the next question goes to the seat after the asker as if their question had been an ordinary turn. Bounces without options and direct answers keep "control follows the right answer". Live at `e5f3fcb`. Headless test: A misses with options → B +5 and the next question goes to B; asker B and C miss → D +5 and the next question goes to C (the seat after the asker); no-options bounce unchanged; Bid 5/10/20 → +3/+5/+10; 0 errors.

### Pounce allowed with options showing (2026-10-30)

Sharan: allow Pounce even after someone takes the options. The Pounce button now stays when options are showing; the pouncer taps their choice from the remaining options (tap to judge); a pounce still ends the question. Scored at the options value: **+5 / −10** in Long/Theme, half the wager (×2 if wrong) in Bid; without options unchanged (+10 / −20). **Live at `8c87588`** (a watcher waiting for the site was stopped mid-run; the push itself had succeeded). Headless test: options pounce right +5, wrong −10; no-options pounce +10; Bid 20 options pounce +10 / −20; 0 errors.

### Double-points questions (2026-10-30)

Sharan's design: in **Long and Theme** rounds each question independently has a **10% chance** (`DOUBLE_CHANCE`, `rollDouble`) of being a double, announced just before it is asked by a gold "⚡ Double points ⚡" card with a fanfare and the voice ("Double points! This one's worth twenty. No bounce."), then "Ask the question →". A double is worth **20** (10 with options; 20 to each Jodi member), **one shot**: a wrong answer, wrong option or pass ends it (answer revealed) and the next question goes to the seat after the asker; **no pounce** on a double. Per-round tick box "Double-points questions", on by default (`r.doubles !== false`). Headless test: splash, no Pounce button, +20 / 0 with no bounce / pass ends it / options +10 / wrong option ends it / Jodi +20 each / never in Bid or unticked rounds / measured rate 9.7% over 20,000 rolls; 0 errors. Options button shows the doubled value on a double. **Live at `9f8a882`** (2026-10-30).

**Process note:** when waiting for the live site after a push, check that the marker string sits on one line of the file first; a marker split across a comment line made a watcher loop uselessly.

### Picture This round (2026-11-02)

Sharan asked whether a picture round is possible. Constraint: the site and repo are public, so only freely licensed images: **Wikimedia Commons, public domain / CC0 / CC BY / CC BY-SA**, credited after the reveal (no film stills or posters). A "Zoom Out" format (three widening crops) was discussed; Sharan worried crops would land on unhelpful details, so it's parked (would need hand-chosen first crops checked like a Connect clue 1).
- **Built as a theme-only Theme option, "Picture This"** (`picture_this`), so bounce, pass, pounce, options, double points and Jodi all apply. Questions carry `image` (file in `images/pt/`) and `credit`; the picture shows large above the prompt, stays on the pounce screens, and reappears with its credit on the reveal (`pictureEl`, `.picture-frame`).
- **Content:** three agent lanes (`new_batch_2026-11-02/pictures/PICTURE_BRIEF.md`): famous people 18, monuments and places 14, old photos of India before 1960 plus state maps 14. Agents use the Commons API with the User-Agent `FamilyQuizBot/1.0 (https://sharanidli.github.io/family_quiz/)` (no personal details), look at every image to confirm the subject and that no visible text gives the answer away, resize to ≤1000 px JPEG (~250 KB). Independent checkers (`PICTURE_CHECK.md`) re-verify licence and subject. `merge_pictures.py` keeps 16/12/12, copies images to `images/pt/<id>.jpg`, writes `images/pt/CREDITS.md`, IDs `q1102NNN`.
- **Result: 40 picture questions merged** (`q1102001`–`q1102040`; 17 famous people, 12 monuments and places, 11 old photos and state maps; difficulty 20 / 15 / 5; 4.1 MB of images). 46 drafted; checkers kept 45, dropped 1 (no licence-clean photo matching how families picture him), swapped 6 images (a Flickr source now NC-ND; 5 not clearly public domain in the US); a second checker re-verified the 4 swapped old photos (3 had new subjects). Merge dropped 2 cross-lane duplicates and held back `TEMP_po_06` (CC BY from its source but no independent US public-domain basis). **Licence rule in practice: CC0 / CC BY / CC BY-SA, or public domain that also holds in the US; crops credited as "cropped".**
- **Spares kept on file, not merged:** `TEMP_pl_13`, `TEMP_pl_14`. **Never merge `TEMP_pl_13`**: Sharan saw it in the demo screenshot.
- **Bank: 2,614 → 2,654.** Backups `*.bak_before_pictures_2026-11-02`.
- Headless test: 8 of 8 pictures loaded, credit on every reveal, picture shown on pounce screens, options work, no picture questions in a Long round; 0 errors.

### Current Affairs refill (2026-11-03)

Sharan: the regular four have run out of Current Affairs questions (only 31 existed, all from 2026-07-10; 4 per game in the default lineup).
- **Current Affairs is now theme-only** (`THEME_ONLY_TAGS` gains `current_affairs`): its questions appear only in the Current Affairs round, so a fresh batch isn't used up by Long/Bid rounds and never becomes the "All new" set.
- **New batch:** 40 (48 drafted) in three lanes (`new_batch_2026-11-03/current_affairs/CA_BRIEF.md`): India governance, economy, infrastructure and science; sport, films, music and culture; world events, technology and Indians abroad. Events 2020 to now, settled only, nothing partisan or grim; every question with three distractors. Independent checkers (`CA_CHECK.md`, extra care on 2025–26 events); `merge_ca.py` keeps 14/13/13, IDs `q1103NNN`.
- **Result: 40 merged** (`q1103001`–`q1103040`; difficulty 18 / 20 / 2; all with options). 48 drafted, 0 dropped by checkers, 18 patched: an "upcoming launch" question rebuilt on a completed event, a disputed figure removed, invented distractors replaced, and a women's ODI chase record that was broken in April 2026 swapped for one that still stands. Merge dropped a spare that named another answer and a third 2023 G20 question. Spares on file: `TEMP_caa_16`, `TEMP_cab_14`–`16`, `TEMP_cac_15`–`16`.
- **Bank: 2,654 → 2,694; current-affairs questions 31 → 71** (about 10 more games for the regular four). Backups `*.bak_before_ca_2026-11-03`.
- Headless test: Current Affairs round served only current-affairs questions; none in Long/Bid; the question set stays on Full database (the theme-only batch doesn't trigger "All new"); 0 errors.

### Pool audit for the regular four (2026-11-03)

Agent re-read the four players' seen history (Chrome Default profile, live site; read-only copy, deleted after; seen sets Ravi 578, Rita 575, Sharan 529, Apurva 684, union 829) and simulated default-lineup games (200 runs). Report: `new_batch_2026-11-03/pool_audit.md` (gitignored). **Reusable scripts: `new_batch_2026-11-03/pool_audit_scripts/`** (replaces the `hs/ldb_extract.py` scratchpad script referenced earlier, which was wiped).
- **Runs out first (~7 games):** Lost in Translation (28 of 40 unseen), Connect (22 of 50), Hot Seat easy (67 of 130; falls back to medium, no repeats). **~10 games:** Current Affairs (40 of 71, once `2bdfee5` is live), Bid-eligible (99 of 264). Business ~17, Cinema ~18, Long pool and Hot Seat medium/hard ~40.
- **Two app flaws found:** (1) Long Tail picks a random callback without checking seen history (about a 35% chance per game of a seen one); (2) Bid, once its unseen `bid_eligible` questions run out, repeats seen bid-eligible ones rather than using unseen ordinary questions.
- At audit time `2bdfee5` (Current Affairs refill) was not yet pushed, so the live Current Affairs round would repeat; push pending Sharan's go-ahead.

### Fixes, current affairs in Long rounds, three top-ups (2026-11-04)

Sharan: push the Current Affairs refill (done, `6739f29`), make both fixes, top up Lost in Translation, Connect and easy questions, and put some current affairs into the Long rounds.
- **Long Tail fix:** prefers a callback nobody at the table has seen; repeats only when all are seen.
- **Bid fix:** once unseen `bid_eligible` questions run out, takes an unseen ordinary question before repeating a seen bid-eligible one ("Pass 1b" in `nextQuestion`).
- **Current affairs in Long rounds:** each Long question has a `CA_IN_LONG_SHARE` = 20% chance of coming from the Current Affairs pool, only if an unseen one is left (`pickUnseenFromTheme`); otherwise a normal Long question. This raises current-affairs use to about 7 per game (≈3 in Long + 4 in its round), so the 40 unseen last about 6 games.
- Headless test (synthetic history): Long Tail 30 of 30 picks unseen; Bid with all 294 bid-eligible seen → 20 unseen ordinary picks; 100-question Long round → 20% current affairs, none seen; 0 errors.
- **Top-ups merged** (`new_batch_2026-11-04/`, briefs reused and updated; `merge_topups.py`): **Lost in Translation +40** (`q1104l001`–`040`: 37 new + 3 spares from 2026-10-22, all with options; difficulty 14/18/8), **Connect +30** (`q1104c001`–`030`: 28 new + 2 spares from 2026-10-27), **easy +95** (`q1104e001`–`095`, all with options; short of 100 because 10 were dropped as duplicates of, or spoilers for, the new Connect sets). Checkers patched ~45 and dropped 4. Several checker agents stalled ("no progress for 600s") after Sharan went offline; those that had written complete files were verified (ids, clue counts, review lines) and the rest were re-run with incremental saving. The merge now also checks duplicates and spoilers ACROSS the three top-ups (Connect beats songs beats easy); 10 drops resolved them. A lane-prefix bug in the merge (song IDs like `TEMP_lit_A01` have no underscore before the number) was caught in the dry run and fixed.
- **Bank: 2,694 → 2,859.** Backups `*.bak_before_topups_2026-11-04`.
- **Supply for the regular four (audit numbers + new items):** Lost in Translation ~68 unseen (~17 games), Connect ~65 unseen after the 2026-11-09 batch (~16–20 games), easy ~162 (~16 games under Full database), Current Affairs 40 (~6 games now that Long rounds take ~3 per game).
- **Caveat:** the easy batch is dated 2026-11-04, so for two days the setup screen defaults to "All new", which makes Long/Bid draw the new easy questions (~20 per game in the headless test) as well as Hot Seat; choose Full database to save them for Hot Seat.
- Headless default-lineup game: new songs in Lost in Translation, new Connect sets in Connect, new easy in Hot Seat Q3–Q4, current affairs in Long and its own round; end screen reached; 0 errors.

### Current Affairs batch 2 (2026-11-04)

- Top-ups pushed and live (`8c0aee7`, confirmed on the site 06:51).
- Sharan kept Current Affairs at 20% of Long-round questions (two Long rounds × 8 questions with four players = 16, so ~3 per game, plus 4 in the Current Affairs round) and asked for 40 more.
- `new_batch_2026-11-04/current_affairs/`: briefs `CA_BRIEF.md` / `CA_CHECK.md` (copied from 2026-11-03, now told to avoid all 71 existing current-affairs questions and to save every 3–4 questions), same three lanes as batch 1 under new names: `cad` India, `cae` sport/films/culture, `caf` world/tech/business; 16 drafts each. Merge with `merge_ca2.py` (quota 14/13/13, IDs `q1104a001`–`040`, also scans spoilers both ways against the existing 71).
- Bank fix: `q0710067` said its astronaut was the "second Indian in space", which is disputed (an Indian citizen flew a suborbital tourist flight in May 2024); reworded to "first Indian aboard the ISS" and "first Indian government astronaut since 1984". Flagged by the `caf` writer.
- Writers 3 × 16. Checkers: `cad` 16 kept (1 patched), `cae` 15 kept (6 patched, 1 dropped as a retold story), `caf` 16 kept (4 patched). Coordinator: dropped `TEMP_cad_07` (fourth UNESCO-listing question in one lane); fixed two explanation spoilers (`cad_03`, `cad_16`); whitelisted five incidental mentions in `merge_ca2.py` (`SPOILER_OK`, each with its reason); a scan against today's top-ups found one real hint (`cad_15` named the answer of easy `q1104e072`), removed.
- **Merged 40 as `q1104a001`–`040`** (14/13/13; difficulty 17/19/4). Bank **2,899**; **111 current-affairs** questions (80 unseen by the regular four, ~11 games at ~7 per game). Six checked spares stay on file. Backups `*.bak_before_ca2_2026-11-04`.
- Headless default game: the new questions are served in the Current Affairs round; Long rounds draw current affairs; end screen reached; 0 errors.

### Hot Seat 2× time (2026-11-09)

- Sharan: older players need more time on the Hot Seat clock. Each player row on the setup screen now has a **"2× time"** tick box. A ticked player gets 60/40/20/20 s instead of 30/20/10/10 s, shown on their wager screen and their clock. Points, questions and the beeps are unchanged, and the voice says nothing about it (Sharan's choice: no one singled out).
- Remembered by name on the device: localStorage `quiz_extra_time` (a JSON list of lowercase names), separate from the seen-history keys. Code: `loadExtraTime` / `hasExtraTime` / `setExtraTime` / `hotSeatSeconds(k, player)` in `app.js`.
- Headless test: ticked B, reloaded and retyped the names, and B's box came back ticked; B's labels and clocks were 60/40/20/20 and A, C and D stayed 30/20/10/10; end screen reached; 0 errors.

### Pool audit for the regular four, round 2 (2026-11-09)

- Re-read the four players' seen sets from Chrome (same scripts, `new_batch_2026-11-03/pool_audit_scripts/`; copy deleted). Seen: Ravi 747, Rita 744, Sharan 698, Apurva 853; union 998.
- About 4 games played since 2026-11-04 (16 songs and ~34 easy questions used), with ~17 Connect sets used, so more than the default 3 per game.
- Unseen now, and games left at the default lineup: Connect 35 (~8–12; fastest), Current Affairs 71 (~10 at ~7 per game), Lost in Translation 52 (~13), Business 82 (~15), easy Hot Seat 128 (~16), Cinema 102 (~17), bid-eligible 108 (~13, then Bid falls back to unseen ordinary questions), callbacks 33. Not in the default lineup: Picture This 32, Passbooks 88. The rest are large (History 176, Cricket 141, South India 187, Geography 135, Polity 111, Languages 87).
- **Sharan on the Connect sets: "incredible ... really great qs".** Keep `new_batch_2026-11-04/connects/CONNECT_BRIEF.md` as the bar for future Connect batches.
- `audit.py` now uses today's dates for the new-batch check. `sim.py` predates the 2026-11-04 rules (current affairs in Long, the Long Tail and Bid fixes), so the games-left figures above are arithmetic, not simulation.

### Connect batch of 30 (2026-11-09)

- Sharan: "Yes, 30 more Connect sets, then push."
- `new_batch_2026-11-09/connects/`: briefs copied from 2026-11-04, now pointing writers and checkers at `q1104c001`–`030` and `q1027001`–`030` as the standard, plus a new rule: no answer that is named in more than ~5 existing questions (enforced in `merge_connects.py`, `NAMED_MAX = 5`). Three lanes (`cine` films/music/TV, `hist` history/places/science, `cult` food/brands/sport/everyday India), 11 drafts each, 10 merged per lane, IDs `q1109c001`–`030`. Merge also scans spoilers both ways against all Connect sets and the recent `q1103*`/`q1104*` batches.
- No old spares reused: `TEMP_hist_04` (2026-10-27) is named in 15 questions, `TEMP_cult_09` (2026-11-04) shares an easy question's answer, and `TEMP_cult_10` is likely named widely.
- Writers 3 × 11. Checkers: `cine` 11 kept (8 patched: claims trimmed to what sources support, accept lists fixed), `hist` 11 kept (5 patched, one of them reworked because its answer matches a regular question's), `cult` 10 kept (2 patched; `TEMP_cult_11` dropped because an existing Connect clue names its answer).
- Merge scan found 8 cross-bank hits. Six fixed: `cine_04`, `cine_08`, `hist_01`, `hist_04` and `hist_10` reworded so they no longer name the answer of an existing question (easy `q1104e079` / `q1104e072`, Connect `q1104c006` / `q1027028`, `q0709134`); `hist_03` swapped for spare `hist_11` because it overlaps both ways with easy `q1104e040`. Two incidental mentions whitelisted (`SPOILER_OK`). One cine and one cult set are both TV detective shows from different decades; kept, since a game draws only 3 of 60+ unseen sets.
- **Merged 30 as `q1109c001`–`030`** (10 per lane). Bank **2,929**; **110 normal-game Connect sets**; about 65 unseen by the regular four (~16–20 games at 3–4 a game). Spare `TEMP_cine_11` on file. Backups `*.bak_before_connects_2026-11-09`.
- Headless default games ×3: the new sets are served only in the Connect round; end screen reached; 0 errors. The question set still defaults to Full database: Connect sets don't count towards the "new batch".

### Kashmir and Science & Technology themes (2026-11-09)

- Two new theme-only Theme options, 60 questions each, all with options: **Kashmir** (`kashmir`) and **Science & Technology** (`science_tech`). Added to `THEME_OPTIONS` and `THEME_ONLY_TAGS` in `app.js`.
- Kashmir is a warm theme about home: customs, food, festivals, places, crafts, literature, music, films shot there in the 1960s–80s, people outside politics. The gitignored brief `new_batch_2026-11-09/kashmir/KASHMIR_BRIEF.md` holds the audience and a strict off-limits list. No conflict, displacement, politics or politicians, communal framing, or post-1990 developments.
- Science: Indian science and early ISRO, the body and everyday science, inventions and space; no weapons, nuclear tests or disasters; no overlap with Passbooks or Current Affairs.
- Lanes: `ksh_home`, `ksh_place`, `ksh_culture`; `sci_india`, `sci_life`, `sci_tech` (22 drafts each, 20 merged). `new_batch_2026-11-09/merge_themes.py` adds an off-limits keyword scan: every hit stays an error until a person reads it and lists it in `REVIEWED_OK` with a reason. IDs `q1109k001`–`060`, `q1109s001`–`060`.
- Writers 6 × 22. Checkers: `ksh_home` 22 kept (12 patched), `ksh_place` 22 (13 patched), `ksh_culture` 22 (12 patched, 4 of them sensitivity fixes: wording or a distractor that could recall the conflict), `sci_india` 22 (14 patched), `sci_life` 22 (13 patched), `sci_tech` 22 (8 patched). Cross-lane hints were relayed to the running checkers and fixed there. Radio Kashmir left out entirely: no angle avoids its 1947–48 origins.
- Merge: off-limits hits reviewed by hand (three harmless: two film years, "killed the microbes"); two Science questions reworded so they no longer name easy-question answers; one cross-theme duplicate answer dropped from Science; incidental mentions whitelisted with reasons in `merge_themes.py`. A second scan of the merged Kashmir set for religion, ruler and loss words found only neutral heritage (Mughal gardens, the Tulmul spring, a poet-saint revered by both communities).
- **Merged 120** (`q1109k001`–`060` Kashmir: difficulty 32/25/3; `q1109s001`–`060` Science: 27/28/5). Bank **3,049**. 11 checked spares on file. Backups `*.bak_before_themes_2026-11-09`.
- Pushed `2a3538e` (2026-11-09). Open: whether either theme joins the default lineup.
- Headless game with a Kashmir and a Science round: both appear in the theme dropdown; each round served only its own questions, all with options; Long, Bid and Hot Seat drew none of them; end screen reached; 0 errors.

## Multiplayer "next level" idea (not yet built)

Everyone opens the page on their phone; only the active player can buzz / mark the answer; everyone sees the same question and live scores. Requires real-time state sync — static HTML alone can't do this. Cleanest path: **Firebase Realtime Database** (free tier; SDK runs in the browser; ~1-2 hours to wire). Adds: a room-code join flow, a per-device player identity, conditional UI (active player sees buttons, others see "waiting"). Decision deferred — revisit if the family-quiz format becomes a tradition.

## Known limitations

- **Listening accuracy**: ~70% on Indian English in Chrome desktop; lower on mobile/iOS. Manual override always available.
- **Browser support**: Voice + listening best in Chrome/Edge. Firefox doesn't support `SpeechRecognition`. Safari iOS is unreliable.
- **Voice quality**: Browser's built-in TTS — robotic. Premium TTS (ElevenLabs, Google Cloud) would need a backend with API keys, which violates the "static, no key" constraint.
- **Question facts**: written by agents and web-checked by independent checkers since May; the October options review effectively audited the whole bank and the cleanup pass fixed or dropped 258 flagged questions. Errors can still slip through: when a family member disputes an answer, note the id and fix it.

## Open items

1. **Kashmir theme** (next, requested 2026-10-26): Sharan to decide whether the 1990 exodus is covered or left out; default is to leave it out and cover culture, food, places, language, festivals and famous Kashmiris.
2. **Two minor give-away overlaps** left after the cleanup (listed in `new_batch_2026-10-27/cleanup/cleanup_E_checked.md`): a question asked earlier in a game can hint at another's answer; about a 1% chance per game.
3. **Supply for the regular group**: easy Hot Seat questions (about 10 games from 2026-10-26) and Connect sets (about 10 games from 2026-10-27). Re-run the seen-history check with `new_batch_2026-11-03/pool_audit_scripts/` before topping up.
4. **Ideas discussed, not built:** closest-wins "What did it cost?" / "Which year?", Muhavare and Masala Dabba themes, Mythology and Golden Era music theme options, Antakshari, a family round, phone multiplayer (Firebase).
5. `README.md` still describes v1; refresh it if anyone else will host or edit the game.

### Picture This: Harder (2026-11-18, live 4906ecd)

- Sharan: the photos are too easy ("you can't show Sridevi, show someone like Harivansh Rai Bachchan"). He asked for a list, then said he doesn't want to see it because he plays; he had already seen my list of ~67 candidate names, so all of them are banned (`new_batch_2026-11-18/pictures_hard/BANNED_NAMES.md`, gitignored). He chose **add, not replace**. He couldn't remember whether the monuments are easy; the existing picture difficulty tags say places are 6 instant / 6 moderate / 0 hard, so the batch includes harder places too.
- **New theme-only round "Picture This: Harder"** (`picture_this_hard`, added to THEME_OPTIONS and THEME_ONLY_TAGS in app.js, not yet pushed). Bar: famous name, unfamiliar picture; difficulty 2 or 3 only; one fair hint sentence per prompt.
- Licence rule widened to include **GODL-India** (PIB photos); people must be real photographs (no stamps, paintings, statues); old Indian photos need publication before 1936 or a separate US public-domain basis (PD-India alone fails). Wikimedia User-Agent is now generic (`QuizPictureCheck/1.0 ...`), no site URL.
- Three writer lanes, 14 drafts each: `ha` arts people, `hp` public-life people, `hm` places. Then independent checkers (`HARD_CHECK.md`), then `merge_hard.py` (quota 10/10/10, IDs `q1118NNN`, appends to images/pt/CREDITS.md, drops banned names and existing picture answers, flags prompts naming another bank answer).
- Writers 3 x 14. Checkers: `ha` kept 9 (5 patched; 5 dropped: 4 old photos whose only US basis was PD-1996 without proof of pre-1936 publication, 1 a former party candidate whose award became a political dispute; strict rule kept, looser pre-1946 reading not used); `hp` kept 12 (9 patched; 2 dropped: an ISRO-site photo that is not GODL, and one answer not famous enough; 3 images rebuilt from the same files); `hm` kept 13 (8 patched, 1 dropped). Three `hm` explanations name their own place under another accepted form, which is also a text-question answer: whitelisted in `MENTION_OK` after a check.
- **Merged 30** (`q1118001`-`030`: ha 9, hp 11, hm 10; difficulty 2: 18, 3: 12; 3.6 MB of images; licences public domain, CC0, CC BY, CC BY-SA and GODL-India, listed in images/pt/CREDITS.md). Bank **3,079**. Spares on file: `TEMP_hp_12`, `TEMP_hm_04`, `TEMP_hm_08`, `TEMP_hm_12`. Backups `*.bak_before_pictures_hard_2026-11-18`.
- Headless test (`new_batch_2026-11-18/pictures_hard/test/hard_round_test.js`): option in the theme dropdown; pool of 30, none in Long/Bid/Hot Seat/topic pools or the old Picture This pool; all 30 images load; credits and options on all; a Harder round shows a q1118 picture; 0 page errors. Pushed `4906ecd`, live in 45 s. Not in the default lineup: pick it from a Theme round's dropdown.

## Young Mode (started 2026-12-03)
Sharan, playing with five RAs in Patna (urban, sophisticated, 22-34; one is 34 from Himachal): make the quiz relevant to under-35s, pitched at what a Delhi graduate would want, not region-specific (Bihar theme rejected), not all super-young urban either. Separate Young Mode (decided), plain English, RAs do NOT contribute. Format: six players, at most three games, each = four Theme rounds (one question per player, 6 each), one Long round, one Connect round, one Hot Seat.
- Sizing for three games: 72 theme questions (6 themes x 12, each theme in two games), ~108 general (Long 2/player = 12 + Hot Seat 24 per game), 18 Connect sets. Writing with spares: 6 themes x 14, ~125 general, 21 Connect.
- Batch folder new_batch_2026-12-03/young/: YOUNG_BRIEF.md, YOUNG_CHECK.md; six writers launched (screen: binge + bolly + 15 pop culture; sound: playlist + sport + 15; city: startups + plates + 15; now: 40 current/science/tech; classic: 40 GK with a modern hook; connect: 21 sets). Then an independent checker per lane. Sharan must not see any question (he plays).
- App (not pushed yet): Young Mode tick on setup (index.html #young-mode), mirrors St. Louis Mode: YOUNG_MODE_TAG young_mode, six theme-only tags (young_binge, young_bolly, young_playlist, young_sport, young_startups, young_plates), YOUNG_LINEUP = Theme, Theme, Long x2, Theme, Connect x6, Theme, Hot Seat. Theme rounds default to "Freshest theme" (young_auto): at game start resolveYoungThemes() gives them the themes with most questions unseen by the table (ties in list order), so three games cover each theme twice; unresolveYoungThemes() restores at end/setup. Mode filter keeps Young questions out of every family draw; newBatchDate/isNewQuestion ignore them; Long Tail skipped; connects pooled by mode; modes mutually exclusive. Seen history is saved at the end of a game, so games must be finished.
- Test new_batch_2026-12-03/young/test/young_mode_test.js (FAKE=1 injects synthetic Young questions): 16/16, incl. draining every family draw path (no Young question) and the game 1/2/3 theme picks.
- merge_young.py ready (validates schema/tags/options/give-aways/duplicates; ids q1203y###, q1203yc##; prints ids and counts only).
- 3 Dec (pushed 54ff566, live): six writers (screen, sound, city, now, classic, connect) and six independent checkers. Web search hit its shared limit mid-way; writers and checkers fell back to fetched pages (Wikipedia, official sites) and dropped what they could not verify; checkers re-verified everything (now 15 patched, city 31, sound 13, screen 23, classic 13, connect 13; 0 dropped). Hand fixes before merge: removed cross-answer mentions (a brand named in a Playlist question and its explainer, "pizzas" in a general question, the three-name and dog-name and ape-name mentions the screen checker flagged); MENTION_OK for six harmless common-word hits; merge norm keeps decimals whole ("82.4" no longer matches "4 per cent"). Merged: bank 3,309 = 209 Young questions (q1203y001-209: 14 per theme x 6 + 125 general; difficulty 60/94/55) + 21 Young connects (q1203yc01-21).
- Tests: young_mode_test.js 16/16 on real data (no family draw path returns a Young question); three_games_test.js (six players, three games via the app's pickers): each game 24 theme + 12 Long + 6 Connect + 24 Hot Seat, no repeats across games, each theme in exactly two games, Hot Seat mean difficulty 3/2/1/1; hard_round_test (family Picture This: Harder) still passes. Live questions.js carries 230 young_mode items.
- How to play: tick Young Mode on setup (loads Theme, Theme, Long x2, Theme, Connect x6, Theme, Hot Seat; theme rounds on "Freshest theme"); same six names, same browser, each game; finish each game (seen history is saved at the end). Sharan has seen none of the questions.
- 3 Dec (pushed): Sharan: in Connect, getting a passed connect right (5 points) meant he didn't get the next one. Cause: connectGuess set anchorIdx to the answerer, so the next connect went to the seat after them and the pick-up used their turn. Now a passed-connect catch is a bonus, like a bounced MCQ in Long/Theme: anchorIdx = originalPlayerIdx, so the order carries on from the player it was first asked to. Long/Theme plain passes unchanged (control still follows the answerer). Test new_batch_2026-12-03/young/test/connect_turn_test.js 9/9.
- 7 Dec: Sharan asked whether the bank is skewed for a table of Sharan, Apurva and his father Sagar. Read seen lists from this laptop's Chrome (read-only, on a GitHub 404 page of the same origin; IDs only): Sharan 1,061, Apurva 942, Sagar 140 (all inside theirs); union 1,347. Family regular pool (no STL/Young/callbacks/theme-only): 1,354 of 2,275 unseen. Left by topic: cinema 82/215 and business 65/180 (most used, both default theme rounds), history 164/269, cricket 129/223, geography 123/216, general 126/205, books 102/174, polity 101/161, mythology 112/165, music 108/155, world 85/112. Difficulty: easy (1) 81/225 left, hard (3) 511/819, unlabelled 755/1222, so games now run harder (Hot Seat's easy slots draw on a thin pool). Bid-eligible 96/283; Connect 43/110; theme-only: CA 56/111, Lost in Translation 38/80, Passbooks 88/100, Kashmir 52/60, Science 53/60, Picture This 30/40, PT Harder 21/30. Recent batches mostly seen (Oct 26/100, Nov 47/95 left).
- 7 Dec: Sharan asked for an easy top-up. new_batch_2026-12-07/easy/: EASY_BRIEF.md and EASY_CHECK.md (from 2026-11-04, updated: bank ~3,309, ignore stl/young, do not reuse answers of earlier easy batches q1022101-200 and q1104e001-095, any Connect set or theme-only set; WebFetch fallback). Three writers launched, 30 easy (difficulty 1) each: e2_film (cinema), e2_biz (business), e2_mix (cricket 8, everyday India 8, history 5, geography 5, mythology 4). Then a checker per lane; merge_easy2.py ready (ids q1207e###; schema, difficulty 1, options, give-aways, blocked answers, within-batch duplicates and cross-mentions).
- 7 Dec (pushed, live): easy top-up 2 merged. Checkers: biz 30 kept (10 patched, 3 arguable options replaced), film 28 kept (11 patched, 2 dropped as near-repeats of a bank question and a Connect set; the Kannada-star question kept, family has Karnataka roots), mix 29 kept (9 patched incl. a wrong cricket-rule explanation, 1 dropped as a repeat of two 1983 questions). Hand fixes before merge: "Doordarshan" (another answer) out of two film items, "leg before wicket" out of the free-hit explanation, "Tamil Nadu" out of the rangoli explanation. Merged q1207e001-087 (cinema 28, business 30, cricket 7, general 8, history 5, geography 5, mythology 4; 18 bid-eligible). Bank 3,396; backups *.bak_before_easy2_2026-12-07. easy2_test (in the batch folder): all 87 in family pools, Hot Seat easy slot draws them once older easy ones are seen, none in Young Mode; Young Mode, three-games and picture tests still pass. For a day or two the setup defaults to "All new" (this batch), so Long/Bid also draw from it.
- 7 Dec (pushed 3b2a3c9): Sharan: picking up someone else's pass must not skip your own turn. Before: only a pickup with the options showing (5 points) kept your turn; a plain pickup (10 points) set control to you, so the next question went to the seat after you. Now markRight sets anchorIdx = originalPlayerIdx for ANY pass-attempt answer (with or without options), so the order carries on from the player it was first asked to (same rule as the Connect fix). Points unchanged (pickup 10, with options 5); pounce still moves control to the pouncer; nobody-gets-it unchanged. Long and Theme intros now say "Pick up a passed question and you still get your own turn." Test new_batch_2026-12-07/easy/pass_turn_test.js 10/10 (4 players: A wrong -> B picks up -> B next; B own -> C; C, D pass -> A catches -> D next; options pickup 5 -> A next; nobody -> B); connect_turn, young_mode, three_games, hard_round and easy2 tests pass.
- 8 Dec: supply audit for the core four (sharan 1,096, apurva 977, rita 833, ravi 836 seen; union 1,382), live bank incl. easy top-up 2. Unseen: regular 1,423/2,362 (easy 162/312, medium 754/1,231, hard 507/819, bid-eligible 112/301); cinema pool 109/243, business 91/210; Current Affairs 51/111; Lost in Translation 38/80; Connect 40/110; callbacks 26/57; Passbooks 88/100; Kashmir 52/60; Science 49/60; Picture This 30/40; PT Harder 17/30. Default lineup for 4 players uses per game about: CA 7 (4 in its round + ~3 via Long), LiT 4, Connect 3, Bid 8, Hot Seat easy 8 / medium 4 / hard 4, Cinema 4, Business 4, Long ~13 regular. Games left: CA ~7, LiT ~9, Connect ~13, bid-eligible ~14 (then falls back to ordinary), easy ~20, cinema ~25, business ~20.
- 8 Dec: Sharan said go on the three top-ups for the core four. new_batch_2026-12-08/{current_affairs,lit,connects}: briefs copied from 2026-11-04 (CA, LiT) and 2026-11-09 (Connect) with an override block on top (bank ~3,396; ignore stl/young; 111 CA questions, 80 LiT songs, 110 family Connect sets to avoid; Connect and LiT also avoid every answer in Claude Connect/content/new/used_on_site.json since the family plays the daily site; site lessons for Connect clue 1; WebFetch fallback; created 2026-12-08). Eight writers launched: CA cag (India), cah (sport/culture), cai (world), 22 each; LiT lit_C (1950s-70s), lit_D (1980s-2010s), 22 each; Connect cine2, hist2, cult2, 11 each. Targets after checking: CA ~60, LiT ~40, Connect ~30. Then a checker per lane and a merge script (ids q1208a/l/c###).
- 8 Dec (pushed, live): three top-ups merged (merge_topups3.py; backups *.bak_before_topups_2026-12-08). Checkers: CA cag 22 kept (6 patched incl. a broken "heaviest ever" record, a misattributed quote), cah 21 (1 dropped as a bank repeat; a record broken in April 2026 now "a record at the time"), cai 22 (3 patched incl. an answer already used by a CA question); LiT lit_C 22 (2 small fixes), lit_D 22 (1 re-tag); Connect cine2 11 (4 patched: a film wrongly called a remake, a clue echoing a site set), hist2 9 (2 dropped as repeats of ordinary questions the regulars have seen), cult2 11 (4 patched incl. a site answer named in a clue). Hand fixes: names of other new answers taken out of 4 CA explanations, the Arijit Singh question ("Tum Hi Ho" is a LiT answer) and the Kattappa clue ("Deepika Padukone" is a CA answer); one song credit left as MENTION_OK. Bank fix found by two agents: f089 (Janhvi Kapoor) said born 1989 and listed The Archies (that was her sister Khushi); now "(1997-)" and 'Gunjan Saxena' (2020), birth date per Wikipedia 6 March 1997.
- Merged q1208a001-065 (CA; difficulty 26/30/9), q1208l001-044 (LiT; 18/21/5), q1208c001-031 (Connect). Bank 3,536. topups3_test.js 7/7 (own pools only, none in Long/Bid/Hot Seat or Young Mode, players who have seen the older sets get the new ones, f089 fixed); easy2, pass_turn, connect_turn, young_mode, three_games, hard_round tests pass. Supply for the core four now about: CA 116 unseen (~16 games), LiT 82 (~20), Connect 71 (~23).
- 15 Dec (pushed b6df960): removed q1208a016 (CA, answer INS Vikrant) because the daily Connect site plays INS Vikrant on 27 Dec and the family plays both; copy in new_batch_2026-12-08/current_affairs/removed_q1208a016.json. Bank 3,535. RULE from now on: every family-quiz batch (not just Connect and LiT) avoids answers in Claude Connect/content/new/used_on_site.json. (Boroline, q1207e042, also a Connect answer, was played on Connect on 25 Nov, so it stays.)
- 19 Dec (pushed 776f091): Sharan thought Kashmir had run out. This laptop's Chrome (read-only, 404 page of the live origin): Kashmir 60 in bank; sharan, apurva, rita, ravi each saw the same 8 (one round with Rita and Ravi); sagar 0; no ashok/girija keys. The games with Ashok and Girija were on Sharan's phone, whose history is separate. He asked to add the phone's questions to Sharan's and Apurva's tallies, so: new Settings section "Move play history between devices". "Share this device's history" uses navigator.share (phone -> WhatsApp), else clipboard, else puts the text in the box; "Add to this device" pastes and unions per player (adds new players, never removes). Message "Family Quiz play history (N players)\nFQHISTORY1 {name: 'prefix:sfxsfx...;...'}", IDs grouped by all but their last 3 chars (laptop's ~6,200 IDs is roughly 20 KB, inside WhatsApp's limit). Code: HISTORY_TAG, packIds/unpackIds, buildHistoryMessage, importHistoryMessage, wireHistoryTransfer in app.js; markup in index.html; .history-transfer in style.css. Test new_batch_2026-12-19/history_transfer_test.js 16/16 (two contexts as two devices; union, new players, next Kashmir round skips the phone's questions, repeat paste "Nothing new", cut-off and junk errors, clipboard fallback, no page errors). topups3_test updated for 64 CA (q1208a016 removed) and passes.
- 26 Dec: text fixes carried over from the Connect site at Sharan's request, five Connect sets, wording only: q0709131 (the pool is around the shrine, not the reverse), q1027010 (return to films, not acting; clue 3 and explanation), q0709126 (clue 2 grammar), q0709140 (mostly, not entirely, from waste), q0709124 (trees allotted, not auctioned). q1027030 was already right here. Six related questions checked, none repeats a mistake. Bank unchanged at 3,535; json = js; easy2, topups3, pass_turn and history_transfer tests pass. Backups *.bak_before_connect_fixes_2026-12-26. Noticed, not changed: q0709140 clue 3 contains its own answer; hn06 and hn38 are near-duplicates.
- 26 Dec: hp23 said Jayalalithaa was CM "five times"; she was sworn in six times (1991, 2001, 2002, 2011, 2015, 2016), so it now says six. Wording only.

## Hyderabad Nostalgia Mode (started 2027-01-02)
Sharan, playing on 2 and 3 January with family who grew up in the 80s and 90s: a separate mode, warm 80s/90s India with some Hyderabad and Delhi, gettable by someone with no Hyderabad or Telugu link (about one question in five on Hyderabad, at most five on Telugu cinema, no slang). Approved plan: six themes, a general set, Connect sets; "do the usual": writers, checkers, then a logical-flow reader. Who is playing stays in the gitignored brief.

- Folder new_batch_2027-01-02/nostalgia/: NOST_BRIEF.md, NOST_CHECK.md, NOST_FLOW.md; nine writer lanes (hyd, city, tv, grow, film, sport, 17 each; gena, genb, 28 each; connect, 14). draft_ -> reviewed_ (facts, fairness) -> final_ (flow). Sharan plays, so he sees none of them.
- App (add_mode.py): tick box #nostalgia-mode, tag nostalgia_mode, themes nost_hyd "Hyderabad, Famously", nost_tv "Only Doordarshan", nost_city "Big City Days", nost_film "First Day First Show", nost_grow "Growing Up Then", nost_sport "Before T20". Mirrors Young Mode; Theme and Connect rounds are sized by the table (perPlayer 2 and 1) until a count is changed by hand. Lineup: Theme, Theme, Long x2, Theme, Connect, Theme, Hot Seat. Test test/nost_mode_test.js (22 checks; FAKE=1 uses stand-in questions, LIVE=1 tests the live site).
- 2 Jan, merged: 156 questions (17 per theme, 18 for films, 53 general) and 13 Connect sets, ids q0102n### and q0102nc##; bank 3,535 -> 3,704, json = js. Dropped on the way: 2 film questions (too many from one director), 3 general (same ground as city and growing-up questions), 1 Connect set (brand sold only in the north then). Three questions touch Telugu cinema. Difficulty 60 / 69 / 27. Enough for two nights of four players with no repeats. Backups *.bak_before_nostalgia_2027-01-02.
- Freshest theme in this mode ranks by fewest questions played, ties in list order, so Hyderabad opens the first night (by most unplayed, films would have opened, having one more question). Young Mode still ranks by most unplayed.
- All eight quiz tests pass (nost_mode, young_mode, three_games, connect_turn, pass_turn, easy2, topups3, hard_round).
- Pushed 83914c0, live 20:53 IST on 2 Jan; live files equal the local ones and the mode test passes on the live site (22/22).
