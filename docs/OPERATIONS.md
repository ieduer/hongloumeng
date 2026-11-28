## 2026-11-28 2026 年北京卷第 15 題小題分值（task hlm-q15-scores-20261127）

- `data/study/exams.json` is a hand-written copy and does not read the shared gk bank, so bank corrections reach hlm only through their own release. This one adds 「（6分）」 after sub-question (1) and 「（4分）」 after (2) of `bj2026-15`, matching the original scan and gk content version 2f1b25eb. No `?v=` bump: `exams.json` is served with `cache-control: public, max-age=0, must-revalidate` and no service worker, so the changed data is revalidated on the next load.
- Accepted: source `071ebbe`, Pages `388c02b0-d990-4a84-8747-856f06524809` (1 served file changed), effective 2026-11-28T01:43:36Z; driver `/Users/ylsuen/CF/_meta/reports/operations/hlm-q15-scores-20261127/release/hlm-q15-release.mjs`; rollback Pages `fd6e97bf`.

## 2026-11-21 學習記錄條不再對未登入訪客顯示「待處理」（task hlm-lrbar-20261120）

- Cause: on every page load (and every window focus) the page calls the shared recorder's `prepare()`. For a signed-out visitor it fails with `LEARNING_LOGIN_REQUIRED` and reports `status: needs_attention`; the bottom bar added on 2026-11-02 showed for any `needs_attention`, so every signed-out visitor saw 「學習記錄待處理，請保留此頁並重試」 although nothing was waiting to be saved.
- Fix (hlm only, `assets/js/app.js`): the page keeps the state's `code`; `needs_attention` with `LEARNING_LOGIN_REQUIRED` no longer opens the bar, and the status text reads 「尚未登入：學習記錄只保存在本機」. Real recording failures, storage errors, captures still waiting to be stored locally and failed saves still open it. The shared `learning-records.js`, the capture chain and signed-out local storage are unchanged.
- Test: `scripts/test_app.mjs` "record bar: signed-out is quiet…" (fails on the previous code).
- Local previews still show the bar, because localhost cannot reach the User Center (a real `LEARNING_RECORDING_UNAVAILABLE`).
- Accepted: source `315cf4f`, Pages `fd6e97bf-39fd-4d12-b3ae-1a57287841a4` (2 served files changed), effective 2026-11-21T04:16:05Z; driver `/Users/ylsuen/CF/_meta/reports/operations/hlm-lrbar-20261120/release/hlm-lrbar-release.mjs`; rollback Pages `13cb6a5f`.

## 2026-11-20 與 ly.bdfz.net 一致的外殼＋圖譜（task hlm-viz-20261120）

This section supersedes earlier statements in this file about the top bar, the appearance dialog, the 「問」 floating button and the navigation widget position.

- **Shell (same as ly.bdfz.net):** icon tabs 今日／通讀／真題／人物／詩詞／圖譜／修業／石頭收服; a pill sub-row inside 圖譜 (脈絡、命運、關係、世系、地圖、時序、研究前沿) and 修業 (進度、讀法、論文導讀); top-right 搜尋, 問 (opens the existing AI drawer) and 我的 (right-hand sheet: account state from `BdfzIdentity.getSession`, reading progress, one-button palette cycle, one-button light/dark/system cycle, font size and line spacing). The floating 問 button and the appearance dialog are gone; the shared navigation widget now sits bottom-right (`data-position="right"` plus `window.__BDFZ_WIDGET_CONFIG__`), as on ly.
- **Appearance:** `assets/js/appearance.js` adds ly's 墨黑／紙白 neutral base (20 palettes in all). A reader with no saved choice now gets 墨黑 in dark, ly's default; saved `hlm_appearance` and legacy `hlm_theme` choices are kept. The page also receives ly's `--ui-*` token names derived from the same colours; `assets/css/shell.css` restyles existing components with them (flat, hairline borders, no shadows). Fonts list Traditional faces first.
- **圖譜 (`#/atlas/...`):** `assets/js/atlas.js` draws plain SVG from `data/study/atlas.json`; no library. Sections: 脈絡 (家勢 curve with 47 nodes, festivals, sequel hatching, exam ticks), 命運 (34 swimlanes with mention heat, end markers, 判詞 vs 續書 table), 關係 (56 typed edges + paragraph co-occurrence, focus, zoom, pan), 世系 (第二回 genealogy, 四大家族), 地圖 (大觀園 schematic with the 第十七回 route, 兩府, Grand-Canal geography with a 江南 inset and journeys), 時序 (周紹良〈紅樓夢系年〉 years against chapters, dated anchors, age contradictions), 研究前沿 (13 cited items). Small views also appear on 今日, each chapter page and each person page.
- **Data layers:** hand-authored `data/authored/atlas/{plot,fates,places,relations,chrono,frontier}.json` (display text in Traditional; every event carries `ev`, a verbatim string from the source text); derived `data/study/atlas.json` from `python3 scripts/build_atlas.py` (run after `build_study.py`). The build fails unless every `ev` occurs in its stated chapter (389 strings at release), computes same-paragraph co-occurrence for the 44 people plus seven extras, and lays out the network with a fixed random seed. Do not hand-edit `data/study/atlas.json`.
- **Tests:** `tests/atlas.test.mjs` re-checks every quote against `data/text/`, rejects simplified-only characters in display text, requires a Traditional display name for every charted person, checks category colours at 3:1 on page and card in all 20 palettes × 2 modes, and checks that `index.html` and `app.js` carry the same `?v=`. `scripts/test_app.mjs` covers the 20-palette contrast and the one-button cycles.
- **Contracts unchanged:** `hlm_read_progress` / `chapter-第N章`, AI route and capture chain, `/play`, functions, bindings and routing. No data migration.
- **Release:** guarded automatic (push `main`). Driver: `/Users/ylsuen/CF/_meta/reports/operations/hlm-viz-20261120/release/hlm-viz-release.mjs`; acceptance uses headless Chrome over DevTools on production (desktop and 375 px): `/Users/ylsuen/CF/_meta/reports/operations/hlm-viz-20261120/tools/accept.mjs`.
- **Accepted:** source `a0b7986`, Pages `13cb6a5f-b8f6-461b-96c4-adeeb1c46d79`, effective 2026-11-21T04:02:49Z; 14 served files changed, no function input or configuration change; 121/121 production browser checks; Status `20261120-hlm-atlas`. Rollback: Pages rollback to `7bd6297a` (source `17eeb38`).

## 2026-11-18 AI answers through the gateway's credit lanes (sites-three-tier-20261118)

This section supersedes earlier statements in this file about how the page reaches the AI gateway and how long it waits.

- Accepted: source `17eeb38` on `main`, Pages deployment `7bd6297a-9790-4e7e-bba2-1fe1e1547fb5`, effective 2026-11-18T10:34:58Z. Rollback: Pages rollback to 50735dbf (source a5df0e9).
- Before: the site called `https://ai.bdfz.net/` from the browser and waited 25 s; only the free Gemini pool could answer (no caller credential).
- Now: `functions/api/ai.js` is the verified gateway caller `hlm.bdfz.net`. It accepts a same-origin POST, builds the gateway request on the server (`chat`; no model, tools or generation settings from the browser), runs the per-client rate guard `functions/_shared/ai-rate-guard.js` before every model request (ten requests per clock minute per hashed client address; refuses with 503 when its KV binding is missing or failing), calls the gateway through the service binding and waits 65 s. The page waits 70 s.
- Bindings: `wrangler.toml` (service `APIS`, KV `AI_RATE_KV`); `_routes.json` now includes `/api/ai`. KV namespace: shared `ai-rate-guard` (`88ca57c8cb534d539b959e29617e6fa6`), keys `ai-rate:<site>:<hash>:<minute>`, two-minute expiry. Secret `APIS_CALLER_TOKEN` on the Pages project (production only; never in this repository; private store name `HLM_APIS_CALLER_TOKEN`).
- Gateway side (APIS `1182b59`, version `4c5995f6`, 2026-11-18): `hlm.bdfz.net` is in the credit lanes for chat, so an answer comes from Claude first, then OpenAI, then the paid Gemini tier, then the free pool; 300 paid attempts per UTC day. The caller is registered by a credential digest in the gateway secret `APIS_CALLER_TOKEN_HASH_ADDITIONS`; rotating the credential needs a gateway release (new digest) before the Pages secret and a redeploy.
- Operating notes: the guard counts per clock minute, so a burst across a minute boundary can reach twice the limit. A preview deployment has no caller secret and answers 503 `AI_GATEWAY_UNAVAILABLE`.
- Tests: `tests/ai-route.test.mjs` (`node --test tests/*.test.mjs`). Acceptance: one real answer by claude-sonnet-5-5 and the eleventh request of a minute refused with 429. Evidence: `/Users/ylsuen/CF/_meta/reports/operations/sites-three-tier-20261118/sites/hlm/`. Public update: `20261118-kz-gk-hlm-claude-first`.

## Current accepted 石頭收服 bank corrections — 2026-11-04T02:40Z

Exact source `a5df0e9258fc8babc69758c38af5f9aca5e24998`; Pages deployment `50735dbf-ec83-4a9d-9306-4b26868eaa1f` via the existing guarded native channel (effective 2026-11-04T02:28Z). After the two-model bank review (`bank-qa-openai-20261104`, 47 findings for this site) 27 questions were corrected and 1 explanation note added; 19 findings were not changed (14 exam multi-answer/passage/figure items misread by the review extractor, 5 contradicted by the base text). Bank `ce65b0e94fe0`, still 657 questions, 42 stages, exams 74/74; answer keys unchanged. Details in `docs/play/QUALITY.md`. Rollback: Pages `d2d96337-ea68-4d86-9283-67e23dca99d7` (`f618017`); D1 `hongloumeng-play` keeps learning data.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/bank-fix-hlm-ly-20261104/`.

## Previous accepted 石頭收服 round 3 — 2026-11-03T01:11Z

Exact source `f6180170ae7fc8696122fb77bbd64f313f748149`; Pages deployment `d2d96337-ea68-4d86-9283-67e23dca99d7` via the existing guarded native channel (effective 2026-11-02T15:17Z). Bank `b5e0179a21d6` re-audited by exam-point value: 95 trivial questions removed, 102 added (residences and garden names, name meanings with text or 脂評 support, cultural knowledge, key poems and chapter-3 portraits, endings of major characters with continuation marked, character turning points; 判詞 14/14, 十二支曲 14/14), plus the 8 single-source provincial 高考 items (`verify: "single_source"`). 657 questions, 42 stages, exams 74/74. Criteria and lists: [docs/play/QUALITY.md](play/QUALITY.md); authoring rule section 六 in `scripts/play/content/AUTHORING.md`. Stage files `p2-4` and `p4-6` were removed by re-chunking (engine and app ignore progress on removed ids). Configuration unchanged; only function input changed is the bank index. Probes, an anonymous gk-1 run (D1 write, replay, cross-site 403; test rows deleted) and a live browser check passed. Status `20261102-hlm-shitou-quality` r1 verified. Rollback: Pages `3d3bf1aa-4468-4c07-84f4-e0fcc929709e` (`c34f24e`); D1 learning data is kept.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/hlm-play-r3-20261102/`.

## Previous accepted 石頭收服 round 2 — 2026-11-02T14:46Z

Exact source `c34f24e5fd3de5d2e53ec046cde2c72af113e5b8`; Pages deployment `3d3bf1aa-4468-4c07-84f4-e0fcc929709e` via the existing guarded native channel. Adds the provincial 高考 stages `gk-1` and `gk-2` to `/play/`: 32 《紅樓夢》 items from papers other than 北京卷 (2004–2023, each checked on at least two domains; 4 multiple-choice originals, the rest adapted), bank `9e1e20727f1d` with 647 questions, 41 stages and 142 石靈. Home page fix: the learning-record status and the 「重試保存學習記錄」 button now sit in a bar that stays hidden unless saving needs attention, and the footer clears the floating nav logo and 問 button. Configuration digest is unchanged; the only function input changed is `functions/_shared/play/bank-index.js`. Production probes, an anonymous gk-1 run (D1 write, idempotent replay, cross-site 403; test rows deleted) and a browser check of the live home page at desktop and phone width passed. Status `20261102-hlm-shitou-gaokao` r1 verified (record, page, global and site RSS). Rollback: Pages deployment `f7aed9ac-4a7f-4a80-a642-5925a1fc0ba7` (source `2995450`); D1 learning data is kept, and runs on gk stages stay stored.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/hlm-play-r2-20261102/` (release/, acceptance/, STATUS-NOTE.json, REPORT.md). Next release base: `main` after this record.

## Previous accepted 石頭收服 /play — 2026-11-02T14:22Z

Exact source `2995450557c7f7777aaeae621c8fa29b22773738`; Pages deployment `f7aed9ac-4a7f-4a80-a642-5925a1fc0ba7` via the existing guarded native channel. Adds 石頭收服 at `/play/` (611 questions, bank `cffa7b8c44d3`, 142 石靈, 39 stages), Pages Functions `/api/play/*`, and D1 `hongloumeng-play` (`PLAY_DB`, `312b6340-d35c-40ee-84a8-e0216e9ae3ee`, migration 0001). Configuration changed only by the PLAY_DB binding (wrangler.toml); the 150 existing assets and the learning functions are byte-identical. Production probes, an anonymous run (write, idempotent replay, cross-site 403) and a signed-in run with the authorized test identity (D1 readback, cloud save) passed; all test rows deleted. Status `20261102-hlm-shitou-play` r1 verified (record, global and site RSS). Rollback: Pages deployment `e8b6c1d8-eebf-4b1b-98f6-5483821f0432` (source `6e2554f`); D1 learning data is kept.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/hlm-play-20261102/` (release/, acceptance/, STATUS-NOTE.json). Game docs: [docs/play/README.md](docs/play/README.md). Provincial 高考 questions were added in round 2 (section above).

## Captures at page load or after a window focus wait for their owner — 2026-10-26 (task `learning-scope-kz-hlm-20261026`)

The shared `assets/js/learning-records.js` has no recorder scope at page load and right after a window `focus` (its handler calls `invalidate()` then `resume()`). `detailedContext()` read `BdfzLearningRecords.scope` synchronously, so a reading marker, draft, answer or question made in those moments was stored in IndexedDB `bdfz-learning-capture-v1` with `scope: null` and never reached User Center. Live repro on 9d71348 (owner signed in): `focus` + a draft in the same tick stored `draft.edit` with `scope: null`. In that race an exam answer or AI question also failed the `detailedCurrent()` check once the recorder came back, so no request was sent and the drawer stayed on its waiting bubble.

`detailedCapture()` now fixes content, `resourceVersion`, `occurredAt` and `operationId` at the action. Without an owner it waits with the bounded `readyCaptureScope()` (4 s, one shared wait, call order kept) and writes the owner and its parent pointer into the context, so an answer, its `ai.request` (still saved before the provider call) and the reply share one owner and the ask continues. A draft revises the owner's last draft on that resource. A scope other than the one the page last recorded under (account switch, or a `bdfz:session-invalidated` generation change) is not adopted; a signed-out reader stays unattributed after one session check. A capture is pending/retryable only in its final form. Rows already ownerless stay as they are. Tests: `tests/capture-scope.test.mjs`. `app.js?v=2026102601` (data `V` unchanged: no data change).

Accepted 2026-10-26: source `6e2554facf96b28ff4d7d6b0e9e7ab8a0e07179b`, Pages deployment `e8b6c1d8-eebf-4b1b-98f6-5483821f0432` (effective 13:48Z) through the guarded native Git build; only `assets/js/app.js` and `index.html` changed, Functions inputs and project config unchanged. Rollback: promote `4a201e3b-00f4-4276-97f3-4d8eb12b1c97` (source `9d71348`), code only; delivered rows stay. Signed-in owner acceptance (no AI request): the focus repro and a real first click into the AI input followed by typing were owned and delivered; 0 new ownerless rows; the draft revision chain stayed intact. Old-tab delayed replay, offline→reload, concurrent double flush and injected bfcache each delivered exactly once. Journal hlm 4→10 rows, 0 duplicates, resourceVersion unchanged; progress unchanged. The ask-in-race fix is covered by `tests/capture-scope.test.mjs` only. Status `20261026-hlm-capture-attribution` r1. Evidence `/Users/ylsuen/CF/_meta/reports/operations/learning-scope-kz-hlm-20261026/release/hlm/`; receipt `reports/operations/shared_hub_changes/20261026-uc-kz-hlm-capture-ownership.json`.

## Shared font slices — 2026-10-26 (task `portal-design-pass-20261026`, batch 2)

The page no longer downloads the whole 8.2 MB `HuWenMingChaoTi` file (and no longer preloads it). `index.html` links the shared set hosted on mx.bdfz.net, `https://mx.bdfz.net/fonts/huwen/v1/HuWenMingChao.4eeeeaf657.css` (family `HuWenMingChao`, 90 immutable unicode-range slices, CORS-open), with a preconnect; the `@font-face` block left the site stylesheet, whose cache-buster is now `v=20261026-shared-font`. Browsers fetch only slices for characters on screen and share them with the other sites that use the set. Local before/after: phone home font 8,052 KB -> 549 KB; identical rendering except the random poem card. The local font files stay in `assets/fonts/` unreferenced. A new shared set will live in a new directory (`v2`); update the link then.

## 2026-10-16 — APIS terminal codes end an AI question after one call (accepted)

Source `30eba617d20bc27557dc88a16113e793ec900df9` (`main`, fast-forward from `cba827b`) was published by the guarded native Pages build as deployment `cc91490c-a77d-4b74-938a-20bb378da479` (deploy stage ended 2026-10-16T04:08:04Z). Only `assets/js/app.js` (cache key `?v=2026101501`) and `index.html` changed; Functions inputs and the Pages configuration are unchanged.

Behaviour: when `ai.bdfz.net` answers with `error_code` `PAYLOAD_TOO_LARGE` or `UPSTREAM_OUTPUT_TOO_LARGE` (including the older 503 shape) or with `retryable:false`, the question ends after one call, with no automatic second attempt. A payload refusal (that code or HTTP 413) asks the reader to shorten the question and offers no identical retry; an over-size answer keeps the manual 重試 button. Network errors, timeouts, HTTP 429 and other 5xx keep the single automatic second attempt. Regression test: `tests/ai-terminal.test.mjs`.

Acceptance: `/__release.json` source, tree, policy and artifact digest exact; all 149 public files equal source (after removing the one edge-injected hidden link from `index.html`). A logged-out real browser asked one question: one `ai.bdfz.net` call, HTTP 200, no second automatic call. Status record `20261016-hlm-ai-terminal-retry` r1 verified (record, global and hlm RSS). Rollback: source `cba827b` / deployment `96c4763d-bcf2-42e1-9a34-039ce5c0a490`, code only, preserving forward data.

Later on 2026-10-16 a separate task published `83b6924` (reader-history display) on top of this source; this release (`30eba61` / `cc91490c`) is that version's rollback target. The current accepted source, deployment and rollback are in `/Users/ylsuen/CF/platform/release-authority.json` → `hlm-bdfz-net`.

Release report: `/Users/ylsuen/CF/_meta/reports/operations/apis-upgrade-design-20261014/RELEASE-BATCH1-20261016/REPORT.md`.

## 2026-09-25 — Detailed learning capture candidate, not deployed

The task-owned candidate preserves complete source operations and account ownership. Its shared capture wrapper now resumes both durable queues after persisted page return, online reconnect and focus without resetting the bounded automatic retry budget; the script cache version changed with it. Unknown and other-account originals are never reassigned. Existing scoring/content/completion contracts remain unchanged.

Leaf publication and real leaf acceptance follow UC core acceptance and this week's observed activity order. Current source, core readiness, ownership and remaining full-site/report work: `/Users/ylsuen/CF/reports/operations/learning-records-validity-20260925/REPORT.md`. This candidate is not a production or full-coverage claim.

## Reader completion production accepted — 2026-09-19

Source `fc64a5eaeb9e00907bec6a2989125a18602b1a21` is deployed at `https://hlm.bdfz.net/`: Pages deployment `52e0411b-2edb-4a4f-a483-c7c15381deab`, deployment `52e0411b-2edb-4a4f-a483-c7c15381deab`. Source page, central progress/evaluation and an ordinary reload without a version override all passed for the authorized account and exactly one preverified shortest chapter (`12`). The central receipt is unique, sealed and eligible; no historical completion or grades were backfilled.

Evidence: `/Users/ylsuen/CF/reports/operations/reader-family-activation-serial2-20260919/acceptance-hlm.json`. Family report: `/Users/ylsuen/CF/reports/operations/reader-family-activation-serial3-20260919/REPORT.md`; shared receipt: `20260919-uc-reader-family-activation`. Existing content, paragraph/chapter IDs, identity, academic-year scoring policy and reaction/comment data are preserved.

Rollback anchor: `e9a223f8-7a94-483e-bc10-76bcbb929e7a`. Roll back the leaf before removing its additive central contract, retain valid forward learning evidence, and use the project's existing release/rollback checks.

This section supersedes earlier candidate/pending statements for this completion release only; unrelated historical incidents and follow-ups retain their own authority.

## 石頭收服 /play 發布程序（2026-11-02 起）

/play 與主站同一個 Pages 專案、同一條受控自動發布（push `main` → `.release/guard.mjs` 原生建置）。改題目或前端時：

1. 改 `scripts/play/content/`（撰寫題要過 `node scripts/play/check_facts.mjs`，規範見 `scripts/play/content/AUTHORING.md`）。
2. `node scripts/play/build_bank.mjs`（不可用 `--loose`）→ `play/bank/`、`functions/_shared/play/bank-index.js`、`docs/play/AUDIT.md`。
3. `cd scripts/play/app && npm ci && npm run build` → `play/index.html`、`play/assets/`；`node scripts/play/app/tools/contrast.mjs` 四套色系 0 失敗。
4. `node --test tests/*.test.mjs`（含 `play-engine`、`play-bank`），`TZ=America/Los_Angeles node --test scripts/test_app.mjs`，`/Users/ylsuen/.venv/bin/python scripts/verify_study.py`。
5. 本機 `hlm-play`（`.claude/launch.json`，`wrangler pages dev . --d1 PLAY_DB=<id>`；目錄參數會忽略 `wrangler.toml` 綁定，所以 D1 要顯式傳）逐頁走：出戰、旅程、真題（含多選與附圖）、圖鑑、我、排行；手機 375 寬無橫向捲動。
6. 依 release authority 走受控發布：基線、prepare、D1 遷移（只增不改）、push、驗證部署設定只多出 `PLAY_DB`、產物與函式只動 /play 範圍、探針、真實匿名一局（零分、重送冪等、跨站 403）、登入身分讀回、Status。
   驅動範本：`/Users/ylsuen/CF/_meta/reports/operations/hlm-play-20261102/release/hlm-play-release.mjs`。
7. D1 `hongloumeng-play` 的學習資料不隨 Pages 回滾；回滾只回滾程式與題庫。題庫換版後，伺服器以新索引重算：舊題號的作答照樣保留、仍計入所屬石靈與對局入帳，只是不在新索引的題不算「答對過的題」。

# Hongloumeng operations

Reviewed 2026-09-17; owner suen. This is the local operations entrypoint.
Read [instructions](../AGENTS.md) and [state](../PROJECT_STATE.md).

## Source, data, and recovery

Canonical checkout: `/Users/ylsuen/CF/sites/reading/hongloumeng`; configured
remote `https://github.com/ieduer/hongloumeng.git`, local branch `main`.
Pages project `hongloumeng`, host `hlm.bdfz.net`, deployed through the GitHub
integration on `main` (a push to `main` publishes production). There is no
build step: `index.html`, `assets/`, and `data/` are served as-is.

Data layering is defined in [AGENTS.md](../AGENTS.md). In short:

- Read-only sources: `data/hongloumeng.json` (120 回全文), `data/shici.json`
  (141 條詩詞條目), `data/紅樓夢詩詞.json`, `data/gaokao.json` (2025 年前的舊真題摘要，
  已被 `data/study/exams.json` 取代，保留作歷史對照).
- Hand-authored: `data/study/exams.json`, `data/authored/people.json`,
  `data/authored/method.json`, `data/authored/verdicts.json` (判詞校訂層),
  `data/authored/research.json` (兩篇論文的教學轉述、來源與練習).
- Derived (regenerate with `python3 scripts/build_study.py`):
  `data/study/chapters.json`, `data/study/people.json`, `data/study/poems.json`,
  `data/study/plans.json`, `data/text/ch001.json … ch120.json`.

The build script is pure and idempotent: it reads the two source JSONs plus the
authored files and rewrites only the derived paths. It never touches sources.
`parse_hongloumeng.py` remains blocked — its root input `紅樓夢詩詞.txt` is absent
and its output contract is unverified; do not run it as a repair.

## Release procedure

1. Edit sources / authored files.
2. `python3 scripts/build_study.py` — expect: 120 chapters split, 131 poems (14 判詞、15 人物),
   44 people, 3 plans (100/60/30 days). Any deviation means a source changed.
3. Bump the `?v=` query on `assets/css/study.css` and `assets/js/app.js` in
   `index.html`, and the matching `V` constant at the top of `assets/js/app.js`.
   Skipping this ships new HTML against stale cached CSS/JS.
4. `node --check assets/js/app.js`, `TZ=America/Los_Angeles node --test scripts/test_app.mjs`,
   and `/Users/ylsuen/.venv/bin/python scripts/verify_study.py`. Verify generated output
   is idempotent and original source/exam datasets are unchanged unless separately edited.
5. Local check: `python3 -m http.server` from this directory (the workspace
   preview config is `hlm-preview` in `/Users/ylsuen/CF/.claude/launch.json`).
   Walk 今日 / 通讀 / 真題 / 人物 / 詩詞 / 進度 / 讀法 and the AI drawer.
6. Review and stage only the task-owned files, then commit and push `origin main`.
   This publishes production; preserve unrelated dirty work.
7. Verify live per below before calling it done.

## Verification

1. Source: `git status --short --branch`, `git log -1 --format=%H`; compare the
   approved commit with the Pages build metadata.
2. Health: `GET https://hlm.bdfz.net/` plus `data/study/exams.json`,
   `data/study/chapters.json`, `data/study/people.json`, `data/study/poems.json`,
   `data/study/plans.json`, `data/authored/method.json`, `data/authored/research.json`, and one
   `data/text/ch001.json`. Require JSON content types and valid shapes.
   HTTP 200 is not acceptance — the rendered pages must be inspected.
3. Browser: the reader must render chapter text and the 本回真題／詩詞／人物 side
   panel; the exam page must expand a question and show answer + analysis; the
   plan page must show today's tasks once a pace is chosen.
4. AI: each attempt has a 25-second timeout, with one retry for network/timeouts,
   HTTP 429 or 5xx; APIS terminal codes (`PAYLOAD_TOO_LARGE`,
   `UPSTREAM_OUTPUT_TOO_LARGE`, any `retryable:false`) are not retried (since
   `30eba61`, 2026-10-16); response bodies are never copied to error logs. `POST https://ai.bdfz.net/` with an `Origin: https://hlm.bdfz.net` header
   returns `{answer}`. The gateway's key pool is intermittently flaky (503 /
   upstream 401); the client retries once and then shows a retry button. A single
   503 is not proof of a site regression; use a bounded test and record failure honestly.
   **Open risk**: hlm's enrollment in the APIS caller registry is unverified. The
   2026-09-09 notes recorded `log-only`; this leaf release does not re-certify hub
   configuration. If enforcement changes without hlm enrolled, calls may fail.
   Owner of that switch is the APIS shared-hub transaction, not this project.
5. Progress: `hlm_read_progress` / `chapter-第N章` itemKeys and
   `BdfzIdentity.syncProgress` are the pre-existing contract. Verify real
   authenticated progress after reload before claiming central integration.
6. Dependencies: User Center (`my.bdfz.net/site-auth.js`), the AI gateway, and
   `nav.bdfz.net` site list. Do not alter hubs from this project.
7. Rollback: capture the current and prior production Pages deployment IDs before
   release; code rollback does not restore learner/browser/central data.

## Navigation registration

`hlm.bdfz.net` is listed in four navigation surfaces and must stay consistent in
category and order across all of them:

1. `services/bdfz-nav/sites.json` — 操練 · 答題
2. `sites/tools/allinone-pages/public/index.html` `#portalGroups` — `drill`
3. `apps/bdfz-companion/constants/sites.ts` `SERVICES` — **not yet added**; that
   checkout sits on someone else's in-flight branch and the entry only takes
   effect with an APK rebuild. Handle it inside the Companion's own release.
4. `bdfz-user-center/src/index.js` `SITE_REGISTRY` (key `hlm`) — already present
   and untouched; its display title still reads `AI 红楼梦`. That repo has
   fingerprint interlocks and its own release gate, so do not edit it casually.

It also appears on the shared bookshelf `coread.bdfz.net`
(`sites/reading/bookshelf/public/books.js`, key `hlm`).

## Content authority

- Exam question text is transcribed from the Beijing paper / authoritative
  解析卷. Every item carries `answerSource`; 2026 carries `authorityNote` stating
  the official answer is not published.
- Years 2008, 2010–2013 and 2016 were checked and contain no 《紅樓夢》 content.
- The novel text and the poem annotations are public-domain / publicly available
  reference material; the character analyses, reading method and exam commentary
  are written for this site.

## 2026-09-17 content/reliability release

Asset version `2026091701`; 131 poems, including all 14 fifth-chapter verdicts
(11 正冊, 1 副冊, 2 又副冊; 釵黛合判); 17 research cards from 2 papers.
Qin Keqing is 正冊之十一. Corrected the character ownership of six earlier entries.
Keep the immutable source datasets intact; supplements belong in authored/verdicts.
Research cards are teaching paraphrases, not official exam answers; original PDFs
are not published. Every card preserves source pages, reading task, checks and limits.
The 2026 exam authority note remains intact and is included in AI requests.

[Design/code review](REVIEW_20260917.md) records findings and residual gaps.
Current deployment, source hash, live acceptance and rollback receipt:
`/Users/ylsuen/CF/reports/operations/hongloumeng-20260917/REPORT.md`.
Pre-release anchor: source `71ae682af487ac54c1f0653a7bb89d9da2c7cef8`, production
`6ab4c1aa-28d6-49c8-98f4-b0adaa0050a1`. Revert the release commit and push main
for a source-backed rollback, then verify deployed source and rendered pages.
No learner records, routes, bindings, domains or shared-hub contracts change.

## Appearance and page acceptance (2026091702)

`assets/js/appearance.js` snapshots the 17 presets from RDFZ Blog's
`packages/themes/src/palettes.ts` (source SHA in file), plus the original palette.
Reference: `/Users/ylsuen/CF/sites/tools/cy/docs/OPERATIONS.md` 色系 section and
`/Users/ylsuen/CF/platforms/rdfz-blog/docs/HANDOFF.md` palette constraints.
No runtime dependency or reverse change to those projects. Text/link colors are
adjusted to reach 7:1 body and 4.5:1 UI/link contrast across all four surfaces,
including dark mode and selected/action text. Decorative accents are not text colors.

Top-right 閱讀外觀 offers 18 presets and system/light/dark modes. New local key
`hlm_appearance` stores only palette/mode; legacy `hlm_theme` is read as fallback.
System mode follows subsequent OS changes. The dialog supports Escape, keyboard
focus containment and return; browser theme-color follows the selected background.
Bump index's appearance.js query with CSS/app/data V on releases.

Run the 9 Node tests including 36 palette/mode contrast checks; verify persistence,
all seven sections, all 44 people, 120 chapters, 17 exam details, 17 research cards,
poem filters, three plans and search. UI checks do not constitute a new claim that
every historical source character has been philologically corrected.

Asset/data version `2026091703` adds only the documented Siqi/Jia Zheng/Jia She
content corrections after the full page sweep. The release receipt records both
full-coverage acceptance and the subsequent focused readback.

## Coordinated palette surfaces (2026091704)

All 18 presets now tint page, cards, top bar, table of contents, reader context and
AI panel. Light surfaces retain the canonical wash; dark surfaces expand its hue
before dimming, then incorporate the accent. This preserves visible background
differences even when two presets share one accent. Top/sidebar surfaces are opaque
and selected table-of-contents rows use the tested wash, keeping contrast measurable.
The palette snapshot and local appearance/progress contracts remain unchanged.

10 Node tests pass, including all 36 palette/mode combinations, contrast across four
surfaces and a regression for shared-accent/different-wash backgrounds. Focused real
browser acceptance covers two distinct palettes in both modes, background readback,
theme-color, reload persistence, keyboard/Escape, and measured 1463×914 and 390×844
viewports. At the end of native dialog Tab order, activeElement briefly reports BODY before
returning to the close button; no background page control receives focus while modal.
The earlier complete content/page sweep remains applicable; no data regeneration
or AI provider probe is needed for this appearance-only follow-up.

GitHub main publishes through the existing Pages integration. The workspace's
single release receipt above holds the final source/deployment and live asset/browser
evidence. Immediate rollback anchor: `7351a68ff927c9c34042c0ee4f91c18c1bd34574`, Pages
`9e8fbf36-1a3e-4633-a09a-8b735931283e`; revert only the background release commit and
push main, then verify deployment/source and live appearance. Preserve learner data.

## Reader completion candidate — 2026-09-19

See [READER_COMPLETION.md](READER_COMPLETION.md) for the additive named RPC contract, visibility rules, ordered readback, focused tests and rollback. This is candidate source documentation; final release and real acceptance remain pending under workspace receipt `20260919-uc-reader-family-activation`.


## Governed automatic release — 2026-09-20

Publication stays automatic on the registered production branch after the provider build gate is activated. Its exact source, live ancestry, capability paths, artifact and bootstrap evidence are bound in `.release/policies.json`; the provider pins `.release/guard.mjs` and this policy by SHA-256. Runtime identity is read from `/__release.json` after activation. The first build must preserve existing live asset fingerprints; no application data or identity flow changes are part of this control installation. Do not publish from an older or dirty checkout or run a second direct lane. Manual publication must preserve the provenance watermark and source lineage. Historical deployment IDs below remain dated evidence; latest live metadata is not accepted merely by copying it. Operational rollback of the gate restores only the recorded previous build/source settings after source validation, never a blanket old-source deploy. Workspace evidence: `/Users/ylsuen/CF/reports/operations/release-governance-auto-20260920/`.


## Publishing authority verified 2026-09-20

- Pages `hongloumeng`: verified production `3d610977-34ef-4b79-8151-ff06d0cba621`, source `fde98c2c2b2808e80282fa4a8b24a3dc36a05fb1`, 149 artifact entries; policy `.release/policies.json`. Automatic production remains enabled through the provider-pinned guard.

These are dated release receipts, not permission to replay an old source. Current publication must use the registered exact repository/branch/target, preserve accepted production ancestry and capabilities, verify the built artifact and live baseline, then read back the actual result. A clean checkout, newer timestamp or default branch alone is insufficient. Existing project-specific acceptance gates remain binding. No second production publisher is allowed. Current source/control operations and rollback evidence: `/Users/ylsuen/CF/reports/operations/release-governance-auto-20260920/REPORT.md`; fleet routing: `/Users/ylsuen/CF/platform/release-authority.json`. Retired workflow definitions are recovery evidence only.

## 2026-09-25 detailed learning records — candidate

Candidate only; existing accepted production remains unchanged. Explicit learning drafts, submissions, AI requests, full replies and failures use a durable local inbox with capture-time owner scope and immutable operation identifiers. Unknown identity is never adopted after login; late replies retain the original owner. Source/resource version is retained. Legacy archive refuses unknown or mixed-owner snapshots. A visible storage state and manual retry distinguish local persistence from central acknowledgment.

Depends on the accepted User Center learning journal/recorder before this leaf may publish. Record-only operations do not alter grading or reading credit. Source corpus and score rules are unchanged. Release through the existing registered publisher, then verify actual authenticated source-to-central reload and failure recovery; local tests/build alone do not establish deployment. Rollback code only while preserving central records and local pending originals. Evidence is tracked under the workspace learning-records-validity-20260925 task.

## 2026-09-26 recorder candidate correction

Original submissions now persist before model dispatch and are the parent of the complete request/failure/retry/reply chain. Full response bodies and declared model/version are retained; missing model identity remains unknown. A storage failure retains the exact original operation for storage-only retry. Capture-time account and resource remain fixed; account changes prevent new dispatch and late private rendering. Draft ancestry survives reload, including storage recovery. Source corpus, reading credit and grading are unchanged.

Candidate checks: 19 focused Node tests, source/reference verification, and complete browser UI with accepted central recorder and native IndexedDB passed. The same synthetic fixture proves full text, lost acknowledgment, stable IDs, account isolation/recovery and 390px mobile width. A final storage-retry ancestry correction is covered by the focused test; browser paths did not change. Models, grade writes and notifications were zero. Production remains pending until native Pages provenance, authenticated record-only readback and scoped Functions health pass. Evidence: workspace learning-records-validity-20260925/hlm-browser-candidate.json and hlm-seventh-tests-final.log.
