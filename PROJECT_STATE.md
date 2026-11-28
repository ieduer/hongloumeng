## 2026-11-28 accepted: 2026 Beijing question 15 sub-question scores (hlm-q15-scores-20261127)

- Source `071ebbe` on `main`, Pages `388c02b0-d990-4a84-8747-856f06524809`, effective 2026-11-28T01:43:36Z, accepted 01:45:04Z; rollback Pages `fd6e97bf` (source `315cf4f`), no code, function, configuration or data-binding change.
- `data/study/exams.json` `bj2026-15`: sub-question (1) now ends 「（6分）」 and (2) 「（4分）」, as on the original paper and in the shared gk bank since content version 2f1b25eb (owner approval 2026-11-27, report `/Users/ylsuen/CF/_meta/reports/operations/gks-gk-2026-score-headings-20261127/REPORT.md`). Heading （共10分）, answer, analysis, `meta` and all other items unchanged; derived study data unchanged.
- Production: 4/4 headless-Chrome checks (desktop and 375 px, single-question route and expanded list card, no page errors); Status `20261128-hlm-2026-q15-scores`. Report: `/Users/ylsuen/CF/_meta/reports/operations/hlm-q15-scores-20261127/REPORT.md`.

## 2026-11-21 accepted: no 「待處理」 bar for signed-out visitors (hlm-lrbar-20261120)

- Source `315cf4f` on `main`, Pages `fd6e97bf-39fd-4d12-b3ae-1a57287841a4`, effective 2026-11-21T04:16:05Z, accepted 04:19:32Z; rollback Pages `13cb6a5f` (source `a0b7986`).
- `assets/js/app.js` treats the recorder's `LEARNING_LOGIN_REQUIRED` as quiet; details in `docs/OPERATIONS.md` (2026-11-21 section). Production: 10/10 signed-out bar checks, 121/121 regression checks; Status `20261121-hlm-record-bar`. Report: `/Users/ylsuen/CF/_meta/reports/operations/hlm-lrbar-20261120/REPORT.md`.

## 2026-11-21 accepted: ly-consistent shell and 圖譜 (hlm-viz-20261120)

- Source `a0b7986` on `main`, Pages deployment `13cb6a5f-b8f6-461b-96c4-adeeb1c46d79`, effective 2026-11-21T04:02:49Z, accepted 04:05:27Z; rollback Pages `7bd6297a` (source `17eeb38`), no data or binding change. Published after ly.bdfz.net's interface release (`c82c0310` / `84508d4f`).
- Shell, appearance and navigation follow ly.bdfz.net; new 圖譜 section (plot arc, fate timelines, relation network, genealogy, three maps, chronology, research notes) built from `data/authored/atlas/` by `scripts/build_atlas.py`, with 389 quoted source strings checked at build time. Details: `docs/OPERATIONS.md`, section "2026-11-20 與 ly.bdfz.net 一致的外殼＋圖譜".
- Acceptance: 121 headless-Chrome checks on production (desktop and 375 px, no page errors); Status `20261120-hlm-atlas`. Report: `/Users/ylsuen/CF/_meta/reports/operations/hlm-viz-20261120/REPORT.md`.
- Observed then: a fresh anonymous visitor saw the 「學習記錄待處理」 bar (since 2026-11-02); fixed by hlm-lrbar-20261120.

## 2026-11-18 accepted: AI through the gateway's credit lanes

- Source `17eeb38` on `main`, Pages deployment `7bd6297a-9790-4e7e-bba2-1fe1e1547fb5`, effective 2026-11-18T10:34:58Z; rollback 50735dbf (source a5df0e9).
- hlm.bdfz.net AI answers come from Claude first, then OpenAI, then Gemini, through `functions/api/ai.js` (verified caller `hlm.bdfz.net`, server-built request, per-client rate guard, 65 s gateway wait, 70 s page wait). Details and operating notes: `docs/OPERATIONS.md`, section "2026-11-18 AI answers through the gateway's credit lanes".
- Open: none for this change.

## Current accepted 石頭收服 bank corrections — 2026-11-04T02:40Z

Exact source `a5df0e9258fc8babc69758c38af5f9aca5e24998`; Pages deployment `50735dbf-ec83-4a9d-9306-4b26868eaa1f` via the existing guarded native channel (effective 2026-11-04T02:28Z). After the two-model bank review (`bank-qa-openai-20261104`, 47 findings for this site) 27 questions were corrected and 1 explanation note added; 19 findings were not changed (14 exam multi-answer/passage/figure items misread by the review extractor, 5 contradicted by the base text). Bank `ce65b0e94fe0`, still 657 questions, 42 stages, exams 74/74; answer keys unchanged. Details in `docs/play/QUALITY.md`. Rollback: Pages `d2d96337-ea68-4d86-9283-67e23dca99d7` (`f618017`); D1 `hongloumeng-play` keeps learning data.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/bank-fix-hlm-ly-20261104/`.

## Previous accepted 石頭收服 round 3 — 2026-11-03T01:11Z

Exact source `f6180170ae7fc8696122fb77bbd64f313f748149`; Pages deployment `d2d96337-ea68-4d86-9283-67e23dca99d7` via the existing guarded native channel (effective 2026-11-02T15:17Z). Bank `b5e0179a21d6` re-audited by exam-point value: 95 trivial questions removed, 102 added (residences and garden names, name meanings with text or 脂評 support, cultural knowledge, key poems and chapter-3 portraits, endings of major characters with continuation marked, character turning points; 判詞 14/14, 十二支曲 14/14), plus the 8 single-source provincial 高考 items (`verify: "single_source"`). 657 questions, 42 stages, exams 74/74. Criteria and lists: [docs/play/QUALITY.md](docs/play/QUALITY.md); authoring rule section 六 in `scripts/play/content/AUTHORING.md`. Stage files `p2-4` and `p4-6` were removed by re-chunking (engine and app ignore progress on removed ids). Configuration unchanged; only function input changed is the bank index. Probes, an anonymous gk-1 run (D1 write, replay, cross-site 403; test rows deleted) and a live browser check passed. Status `20261102-hlm-shitou-quality` r1 verified. Rollback: Pages `3d3bf1aa-4468-4c07-84f4-e0fcc929709e` (`c34f24e`); D1 learning data is kept.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/hlm-play-r3-20261102/`.

## Previous accepted 石頭收服 round 2 — 2026-11-02T14:46Z

Exact source `c34f24e5fd3de5d2e53ec046cde2c72af113e5b8`; Pages deployment `3d3bf1aa-4468-4c07-84f4-e0fcc929709e` via the existing guarded native channel. Adds the provincial 高考 stages `gk-1` and `gk-2` to `/play/`: 32 《紅樓夢》 items from papers other than 北京卷 (2004–2023, each checked on at least two domains; 4 multiple-choice originals, the rest adapted), bank `9e1e20727f1d` with 647 questions, 41 stages and 142 石靈. Home page fix: the learning-record status and the 「重試保存學習記錄」 button now sit in a bar that stays hidden unless saving needs attention, and the footer clears the floating nav logo and 問 button. Configuration digest is unchanged; the only function input changed is `functions/_shared/play/bank-index.js`. Production probes, an anonymous gk-1 run (D1 write, idempotent replay, cross-site 403; test rows deleted) and a browser check of the live home page at desktop and phone width passed. Status `20261102-hlm-shitou-gaokao` r1 verified (record, page, global and site RSS). Rollback: Pages deployment `f7aed9ac-4a7f-4a80-a642-5925a1fc0ba7` (source `2995450`); D1 learning data is kept, and runs on gk stages stay stored.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/hlm-play-r2-20261102/` (release/, acceptance/, STATUS-NOTE.json, REPORT.md). Next release base: `main` after this record.

## Previous accepted 石頭收服 /play — 2026-11-02T14:22Z

Exact source `2995450557c7f7777aaeae621c8fa29b22773738`; Pages deployment `f7aed9ac-4a7f-4a80-a642-5925a1fc0ba7` via the existing guarded native channel. Adds 石頭收服 at `/play/` (611 questions, bank `cffa7b8c44d3`, 142 石靈, 39 stages), Pages Functions `/api/play/*`, and D1 `hongloumeng-play` (`PLAY_DB`, `312b6340-d35c-40ee-84a8-e0216e9ae3ee`, migration 0001). Configuration changed only by the PLAY_DB binding (wrangler.toml); the 150 existing assets and the learning functions are byte-identical. Production probes, an anonymous run (write, idempotent replay, cross-site 403) and a signed-in run with the authorized test identity (D1 readback, cloud save) passed; all test rows deleted. Status `20261102-hlm-shitou-play` r1 verified (record, global and site RSS). Rollback: Pages deployment `e8b6c1d8-eebf-4b1b-98f6-5483821f0432` (source `6e2554f`); D1 learning data is kept.

Evidence and driver: `/Users/ylsuen/CF/_meta/reports/operations/hlm-play-20261102/` (release/, acceptance/, STATUS-NOTE.json). Game docs: [docs/play/README.md](docs/play/README.md). Provincial 高考 questions were added in round 2 (section above).

## 2026-10-26 — Captures at page load or after a window focus own their student, accepted

Accepted source `6e2554facf96b28ff4d7d6b0e9e7ab8a0e07179b`, Pages deployment `e8b6c1d8-eebf-4b1b-98f6-5483821f0432`, via the guarded native channel; rollback `9d71348` / `4a201e3b-00f4-4276-97f3-4d8eb12b1c97`, code only. A reading marker, draft, answer or AI question made at page load or right after a window focus used to be stored in the browser without an owner and never reached User Center, and such an answer or question could stay on its waiting bubble without a request; they now wait (bounded) for the student scope, with content, version, time and id fixed at the action, and the ask continues. Signed-in acceptance, Status `20261026-hlm-capture-attribution` r1 and the shared-hub receipt `20261026-uc-kz-hlm-capture-ownership` passed. Rows already ownerless in browsers are not adopted. Nothing is pending for this release. Details: [operations](docs/OPERATIONS.md); current accepted record: `release-authority.json` → `hlm-bdfz-net`.

## 2026-10-16 — APIS terminal codes in AI questions, accepted

Accepted source `30eba617d20bc27557dc88a16113e793ec900df9`, Pages deployment `cc91490c-a77d-4b74-938a-20bb378da479`, via the guarded native channel; rollback `cba827b` / `96c4763d-bcf2-42e1-9a34-039ce5c0a490`, code only. An AI question that APIS answers with `PAYLOAD_TOO_LARGE`, `UPSTREAM_OUTPUT_TOO_LARGE` or `retryable:false` now ends after one call; transient failures keep the single automatic second attempt. Public provenance, all 149 files, a logged-out one-question real path and Status `20261016-hlm-ai-terminal-retry` r1 passed. Nothing is pending for this release.

`83b6924` (reader-history display, a separate task) was accepted later the same day on top of it, with this release as its rollback; the current accepted record is `release-authority.json` → `hlm-bdfz-net`. Details: [operations](docs/OPERATIONS.md); report `/Users/ylsuen/CF/_meta/reports/operations/apis-upgrade-design-20261014/RELEASE-BATCH1-20261016/REPORT.md`.

## 2026-09-25 — Detailed learning capture candidate, not deployed

The task-owned candidate preserves complete source operations and account ownership. Its shared capture wrapper now resumes both durable queues after persisted page return, online reconnect and focus without resetting the bounded automatic retry budget; the script cache version changed with it. Unknown and other-account originals are never reassigned. Existing scoring/content/completion contracts remain unchanged.

Leaf publication and real leaf acceptance follow UC core acceptance and this week's observed activity order. Current source, core readiness, ownership and remaining full-site/report work: `/Users/ylsuen/CF/reports/operations/learning-records-validity-20260925/REPORT.md`. This candidate is not a production or full-coverage claim.

## Reader completion production accepted — 2026-09-19

Source `fc64a5eaeb9e00907bec6a2989125a18602b1a21` is deployed at `https://hlm.bdfz.net/`: Pages deployment `52e0411b-2edb-4a4f-a483-c7c15381deab`, deployment `52e0411b-2edb-4a4f-a483-c7c15381deab`. Source page, central progress/evaluation and an ordinary reload without a version override all passed for the authorized account and exactly one preverified shortest chapter (`12`). The central receipt is unique, sealed and eligible; no historical completion or grades were backfilled.

Evidence: `/Users/ylsuen/CF/reports/operations/reader-family-activation-serial2-20260919/acceptance-hlm.json`. Family report: `/Users/ylsuen/CF/reports/operations/reader-family-activation-serial3-20260919/REPORT.md`; shared receipt: `20260919-uc-reader-family-activation`. Existing content, paragraph/chapter IDs, identity, academic-year scoring policy and reaction/comment data are preserved.

Rollback anchor: `e9a223f8-7a94-483e-bc10-76bcbb929e7a`. Roll back the leaf before removing its additive central contract, retain valid forward learning evidence, and use the project's existing release/rollback checks.

This section supersedes earlier candidate/pending statements for this completion release only; unrelated historical incidents and follow-ups retain their own authority.

# Hongloumeng current state

Last reviewed: 2026-09-17 America/Los_Angeles.
Operations authority: [docs/OPERATIONS.md](docs/OPERATIONS.md).

## 2026-09-17 色系背景同步（2026091704）

18 套色系的頁面、卡片、頂欄、閱讀目錄與本回側欄同步變化；淺色沿用權威
配色的紙色，深色提取紙色色相後降低亮度，避免互補配色混成相近灰底。
正文 ≥7:1、UI／連結及按鈕 ≥4.5:1，36 組明暗配色與背景差異測試均通過。
本機實際視窗 1463×914、390×844 無水平溢出；雨潭青／丹椹淺明暗、重載記憶、
鍵盤選擇、Escape 關閉及焦點返回經瀏覽器驗證。無內容資料或共享契約變更。
發佈與生產回讀以既有單一收據 `reports/operations/hongloumeng-20260917/REPORT.md`
（工作區根目錄）為準；本次回滾錨點為來源 `7351a68`／Pages `9e8fbf36`。

## 2026-09-17 最終內容校訂（2026091703）

全頁驗收後再次對照原著：司棋頁刪去「唯一的硬骨頭」、未證實的繡春囊歸屬及
「替迎春討雞蛋」；補後四十回引用限度。賈政雪中受拜連到第120回；
賈赦奪扇交代為雨村誣陷獻媚，不誤寫成原文明言由賈赦指令構陷。
僅重驗這些相關人物／回目與新版本資產，既有完整逐頁結果見收據。

## 2026-09-17 逐頁核查與色系追加

版本 `2026091702`：依 RDFZ Blog 配色權威增加 17 套色系，連同原色共 18 套，
均可搭配淺色、深色或跟隨系統。只寫本機 `hlm_appearance`，兼容舊 `hlm_theme`；
正文對比 ≥7:1、UI／連結 ≥4.5:1，36 組配色明暗組合均經檢查。

人物頁移除院落與泛稱的錯誤計數來源，補紫鵑「鸚哥」別名；分布標明為
名稱字面匹配而非實際出場次數。訂正金釧兒、妙玉、李紈的導讀回目，以及
寶玉雪中拜別父親在第120回。9 項行為／配色測試通過；最終逐頁結果見工作區收據。

## 2026-09-17 判詞補全與論文考點

版本 `2026091701`：第五回判詞補齊為 14 首、對應 15 人；秦可卿為正冊之十一，
修正妙玉、迎春、鳳姐、巧姐、李紈、秦可卿的歸屬。詩詞總數 131。

兩篇漆永祥論文整理成 17 張考點卡（劉姥姥七則＋十項讀法），附原刊頁碼、
原著連結、練習與使用限度，接入讀法、人物、回目、真題和搜尋。
劉姥姥補入「刘老老」別名，修正出場統計與巧姐得救的第 119 回連結。
保留原始全文、詩詞源和 17 道真題；不公開上傳論文 PDF。

修復切頁競態、日期／夏令時計算、主題記憶、真題展開標籤與 AI 超時／錯誤處理。
AI 真題助讀攜帶答案來源與權威性說明。全文／說明／鑑賞分列，編碼缺字顯示提示。

本機檢查：8 項回歸測試、內容交叉引用、產出穩定性與來源未變通過；
瀏覽器驗證路由、判詞、考點連結、真題、計畫、主題與窄螢幕；公開 AI 探測成功。
生產部署與驗收狀態以工作區單一收據為準：
`/Users/ylsuen/CF/reports/operations/hongloumeng-20260917/REPORT.md`。
設計、程式與內容復盤見 [docs/REVIEW_20260917.md](docs/REVIEW_20260917.md)。

以下為歷史發佈記錄，部署 ID 與舊數量不代表現行版本。

## 2026-09-09 全站改版（內容 ＋ 前端）

站點由「聊天優先的 AI 紅樓夢」改為「整本書閱讀 ＋ 北京卷真題」學習站。

新增內容：

- **北京卷《紅樓夢》真題全編 17 道**（`data/study/exams.json`），涵蓋 2005—2026 年，
  逐題含原題、材料、選項、答案（標明來源）、詳解、考點、備考提示、關聯回目與人物。
  分三層：名著閱讀核心題 8（2014、2017、2020、2021、2022、2024、2025、2026）、
  微寫作 5（2017—2021）、外圍 4（2005、2009、2015、2023）。
  2008、2010—2013、2016 已逐年核查，無《紅樓夢》內容。
- **人物分析 44 位**（`data/authored/people.json`）：判詞／曲歸屬、形象要點、
  可直接引用的關鍵情節（帶回目）、易錯與常考角度、關聯真題；出場分布由全文別名統計。
- **詩詞索引 130 篇**（派生自 `data/shici.json`）：依回目、人物、類別
  （判詞／十二支曲／詩詞／對聯／燈謎／誄賦）交叉檢索，附原註與鑑賞。
- **每日進度計畫三種**（100／60／30 天）：每天自動排定讀哪幾回、想什麼、誦哪幾首、
  練哪一道真題，加固定的「寫三行」；每七天一次回顧，九個里程碑附停頓建議。
- **日常閱讀方法建議**（`data/authored/method.json`）：七節，含四張必備的表、
  答題模板與常見失分點自查。

前端全部重寫：

- `index.html` ＋ `assets/css/study.css` ＋ `assets/js/app.js`（hash 路由 SPA，無建置步驟）。
  舊的 `assets/css/style.css` 已刪除。
- 七個分頁：今日／通讀／真題／人物／詩詞／進度／讀法，另有全站搜尋（可選搜正文）。
- 閱讀器：120 回分片載入（`data/text/`，平均 21KB），左側目錄可搜尋、標示已讀與有真題的回，
  右側「本回」邊欄串起真題／詩詞／人物；字級、行距可調，可劃記段落，鍵盤左右鍵翻回。
- 深淺色主題、行動端版面、列印樣式。
- AI 助讀改為右側抽屜，隨頁面提供情境化提問；上游失敗自動重試一次並給重試按鈕。

保留不變的契約：

- 進度 localStorage key `hlm_read_progress`、itemKey `chapter-第N章`、
  `BdfzIdentity.syncProgress` 上報——既有使用者的已讀進度不會歸零。
- AI 端點 `https://ai.bdfz.net/`，`{prompt}` → `{answer}`。
- 來源資料 `data/hongloumeng.json`、`data/shici.json` 一字未改。

## 狀態

- 本機驗證：七個分頁、閱讀器、真題展開、搜尋、深色、行動端、AI 抽屜（實測一次成功回答）
  皆通過；`node --check` 通過；`scripts/build_study.py` 產出穩定（120／130／44／3）。

### 部署記錄 2026-09-09

| 項目 | 動作 | 結果 |
|---|---|---|
| Pages `hongloumeng` | push `main` → `4c2b563` 觸發 Git 整合建置 | production `c6983950-76ce-441e-b473-3c074474d010`，deploy success |
| 線上驗證 | `/`、`data/study/{exams,chapters,people,poems,plans}.json`、`data/authored/method.json`、`data/text/ch001.json`、css/js | 全 200，型別正確；exams 17／people 44／poems 130／plans 100·60·30 |
| 瀏覽器驗證 | 首頁、`#/read/74`（正文 23 段實際渲染）、`#/exam/bj2026-15`（材料＋題幹＋答案解析） | 通過；主控台僅有 my.bdfz.net 未登入的 401 |
| Pages `allinone`（i.rdfzer.com） | 加入門戶 drill 組末位，push `ad96d69` → `npm run deploy` | 已上線，`npm run verify:live` result=pass |
| Pages `bdfz-nav`（nav.bdfz.net） | sites.json 操練·答題 加 `紅樓夢`，catalog 14 → 15，push `2c0372e` → wrangler pages deploy | 線上 `sites.json` version=15，drill 21 項含 hlm |

回滾錨點：Pages `hongloumeng` 前一個 production 部署
`c7237604-c369-4524-b5c0-fe6632c47e2d`（commit `afac37e86d`）。
`allinone` 與 `bdfz-nav` 的回滾為各自 repo 的前一提交（`3b3acc5` / `2f1da77`）。

### 導航登記狀態（四個面）

| 面 | 狀態 |
|---|---|
| `services/bdfz-nav/sites.json`（導航 js 的站點清單） | ✅ 已加、已發佈、已驗證 |
| `sites/tools/allinone-pages/public/index.html#portalGroups`（i.rdfzer.com） | ✅ 已加、已發佈、已驗證 |
| `bdfz-user-center/src/index.js` `SITE_REGISTRY` | ✅ key `hlm` 本來就在，未改動（該倉庫有指紋互鎖與獨立發佈閘；僅標題字樣仍是舊的「AI 红楼梦」） |
| `apps/bdfz-companion/constants/sites.ts` `SERVICES` | ⏸ **未加**：該倉庫目前 checkout 在他人進行中的分支 `codex/my-fleet-companion-verification-20260902`，且改動須配 APK 重新建置才生效。已把工作區還原為原狀，留待 Companion 自己的發佈交易處理 |

`coread.bdfz.net` 共讀書架的 `hlm` 條目本來就在，本次未動（其書卡文案仍寫「AI精讀專題」，
可在書架自己的發佈中順手更新為「北京卷真題全編」）。

## 未決 / 風險

- **APIS caller 名冊**：hlm 是否在 27 個註冊 caller 之列未經證實。目前 caller-auth 為
  `log-only`，AI 正常；若日後切到 `enforce` 而 hlm 未登記，AI 抽屜會 401。
  處置權在 APIS 共享樞紐交易，不在本專案。
- **2026 年真題答案**：官方答案未公布，站上標示為「依原著與評分慣例整理的要點」。
  官方答案公布後應回填並更新 `answerSource`。
- **`parse_hongloumeng.py`**：根目錄輸入 `紅樓夢詩詞.txt` 仍缺；來源出處與可測試的還原
  程序仍為 `review_required`，該腳本維持封存不執行。
- **後四十回**：站上多處註明為通行本續書，答題引證以前八十回為主；此判斷已寫入讀法頁。

## Reader completion candidate — 2026-09-19

The source-bound completion integration is prepared on `codex/reader-family-activation-20260919`. See [the contract and verification](docs/READER_COMPLETION.md). Production release and real authenticated acceptance remain pending; earlier accepted deployments are unchanged.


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
