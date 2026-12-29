# EFT コンパニオン — 開発ガイド

## ファイル構成

| ファイル / フォルダ | 役割 |
|---|---|
| `src/js/*.js` | **ソースコード（編集対象）** — 番号順に結合される JSX/JS |
| `src/head.html` | HTML骨格の先頭（`<script type="text/babel">` 開始タグまで） |
| `src/tail.html` | HTML骨格の末尾（`</script></body></html>`） |
| `build.sh` | ビルドスクリプト（Mac / WSL / Git Bash）。`--dist` で公開用 `dist/`（`index.html` 化・マップ画像なし）も作成。環境変数 `DISCORD_BOT_URL`（無ければ `.env` の同名の行）があれば `__DISCORD_BOT_URL__` を置き換える（`pages.yml` はシークレットから渡す） |
| `.env` / `.env.example` | ローカルビルド用の設定（`DISCORD_BOT_URL=…`）。`.env` は gitignore 済み・`.env.example` をコピーして作る |
| `build.ps1` | ビルドスクリプト（Windows PowerShell）。`DISCORD_BOT_URL` の扱いは `build.sh` と同じ。**ASCII のみで書く**（PowerShell 5.1 は BOM なし UTF-8 を ANSI で読むため日本語が壊れる） |
| `eft-tool.html` | **ビルド出力（直接編集しない）** — `build.sh` or `build.ps1` で生成 |
| `style.css` | スタイルシート（`<link>` で読み込み） |
| `docs/` | 機能仕様書・設計ドキュメント |
| `backups/` | バックアップファイル |
| `README.md` | 公開用の説明（GitHub リポジトリ `aiuhehe/eft-companion`） |
| `.github/workflows/ci.yml` | `main` 向け PR ごとに `./build.sh --dist` を実行してビルドが通るか確認（公開はしない） |
| `.github/workflows/pages.yml` | `main` への push で `./build.sh --dist` → `dist/` を GitHub Pages（https://aiuhehe.github.io/eft-companion/）に公開 |
| `.github/workflows/discord-notify.yml` + `.github/scripts/discord_notify.py` | PR の動き（作成・レビュー・コメント・CI失敗・Pages公開・マージ）を Discord フォーラムへ通知（1 PR = 1 投稿）＋毎朝のまとめ。仕様は `docs/Discord通知仕様書.md` |
| `.gitignore` | `eft-tool.html`・`dist/`・`backups/`・`.claude/`・`.env`・`maps/`・開発用作業ファイルを除外 |

### ソースファイル一覧（`src/js/`）

| ファイル | 内容 | 行数目安 |
|---|---|---|
| `00-constants.js` | React destructuring, GUIDE_MAP, TRADER定数, マップ一覧 `RAID_MAPS`・マップ名正規化 `normalizeRaidMapName`・目標チェックキー `raidObjKey`・目標分類 `classifyRaidObj`・途中進捗の対象 `isProgressTargetObj`/`isProgressStepObj`・マップ画像定数, GraphQLクエリ | ~290 |
| `01-api.js` | fetchGraphQL + json.tarkov.dev フォールバック変換 | ~410 |
| `02-translations.js` | translateObjective, getObjTypeLabel | ~75 |
| `03-storage.js` | loadState, saveState, 全データバックアップ（exportAllData/restoreAllData）, IndexedDB（差し替えマップ画像）, モードシステム（シーズン id `season_current` の移行 `migrateSeasonIds`・シーズンの定義 `SEASON_DEFS`・自動切り替え `syncCurrentSeason`） | ~375 |
| `04-helpers.js` | 数値フォーマット, Wiki取得, levenshtein | ~145 |
| `05-icons.js` | IP(SVGパス) + Icon コンポーネント (JSX) | ~75 |
| `06-themes.js` | THEMES + applyTheme | ~16 |
| `07-charts.js` | FleaHistoryChart, MultiLineFleaChart (JSX) | ~295 |
| `08-pre-app.js` | イベント定数, プラン定数, getAmmoAcquisitions, タブ定義 `TAB_DEFS`＋URLハッシュでのタブ保持（`getTabFromHash`/`writeTabHash`・`#board=<id>` は `getBoardIdFromHash` で出撃準備タブ） | ~145 |
| `08-xmas-decoration.js` | ヘッダーのクリスマスの飾り `XmasDecoration`（文字だけのツリー3本・文言・雪。`15-render-open.js` で表示・Issue #68）(JSX) | ~65 |
| `09-friend-board.js` | Discord 出撃共有の仲間の目標（出撃準備タブの参加者のボタンで出す人を選ぶ `FriendMemberBar`）: `GET /api/boards`・`GET /api/boards/:id`・30秒ごとの読み直しフック `useFriendBoard`・出撃準備タブの `FriendMemberBar` / `FriendBoardView`・参加者フック `useFriendBoardPeople`（自分の分は手元の共有データに差し替え・自分を探す `findSelfMember`・目標ごとに残っている人 `holdersOf`＝地図の右の一覧の色の四角にも使う）（行は出撃準備タブの `renderObjRow` で描く）(JSX) | ~500 |
| `09-manual-unlocks.js` | 手動登録したタスク↔アイテム紐づけの読み書き | ~35 |
| `09-discord-link.js` | Discord 出撃共有の連携: Bot の URL 定数 `DISCORD_BOT_URL`（ビルド時に環境変数で置換）・`POST/DELETE /api/link`・`PUT /api/share`・自動同期フック `useDiscordSync`（30秒まとめ送信・同じ内容なら送らない）・ヘッダーの即時同期ボタン `DiscordSyncButton`・設定タブの `DiscordLinkSection` (JSX) | ~460 |
| `09-friend-pins.js` | Discord 出撃共有のマップピンの持ち寄り: 送る本文 `buildPinsShareData`（比率座標・Bot の上限で切る）・`PUT /api/pins` の自動送信フック `useDiscordPinSync`（10秒まとめ・同じ内容なら送らない）・`GET /api/boards/:id/pins` を `pinsUpdatedAt` が変わったときだけ読む `useFriendPins`・近いピンをまとめる `mergeMapPins`・隠したピン `useHiddenFriendPins` | ~260 |
| `09-raid-share.js` | Discord 出撃共有の共有データ v1 作成 `buildRaidShareData` | ~100 |
| `09-raid-aggregate.js` | Discord 出撃共有の合算（仲間の目標）`aggregateRaidMap` / `aggregateRaidOverview`（Bot の `aggregate.ts` と同じルール。行はまとめる前の目標 `entries` も持つ） | ~185 |
| `10-app-state.js` | `function App() {` + 全useState/useRef + 初期effect | ~740 |
| `11-app-effects.js` | ジャーナル/タスクタブ state + 永続化effect | ~175 |
| `12-app-callbacks.js` | ammo memo + plan/journal/wipe callbacks + API読込 | ~500 |
| `13-app-memos.js` | traderAnalytics, hideoutCalc, filteredTasks 等の全useMemo | ~1200 |
| `14-app-components.js` | StashControl, Tooltip, BarterCard, CraftCard, MapPinVisual 等 (JSX)・末尾で共有データ `raidShareData` と `useDiscordSync`・仲間の目標 `useFriendBoard` / `useFriendBoardPeople`・ピンの持ち寄り `useDiscordPinSync` / `useFriendPins`（`mergePinsForMap`・`saveFriendPinAsMine`・`hideFriendPin`）を呼ぶ | ~1240 |
| `15-render-open.js` | return文の開始 + ヘッダー + タブバー | ~80 |
| `20-tab-status.js` | 設定タブ | ~230 |
| `21-tab-advisor.js` | トレーダー解放タブ | ~140 |
| `22-tab-hideout.js` | ハイドアウトタブ | ~490 |
| `23-tab-barter.js` | 欲しいものリストタブ | ~370 |
| `24-tab-tasks.js` | タスク検索タブ | ~960 |
| `25-tab-items.js` | アイテム一覧タブ | ~510 |
| `26-tab-ocr.js` | OCR（在庫）タブ | ~295 |
| `27-tab-journal.js` | 活動ジャーナルタブ | ~390 |
| `28-tab-promo.js` | （削除済みのプロモコードタブ・コメント1行のみ） | 1 |
| `29-tab-event.js` | イベントタブ | ~240 |
| `30-tab-ammo.js` | 弾薬タブ | ~60 |
| `31-tab-keys.js` | 鍵一覧タブ | ~75 |
| `32-tab-wipeflow.js` | プランタブ（id は `wipeflow` のまま） | ~360 |
| `33-tab-armor.js` | アーマープレート一覧タブ | ~135 |
| `33-tab-presets.js` | 武器プリセット比較タブ | ~900 |
| `33-tab-raid.js` | 出撃準備タブ（目標の行 `renderObjRow` は仲間の目標の合算した行にも使う） | ~1500 |
| `34-tab-maps.js` | マップタブ（ピン登録・画像差し替え） | ~1060 |
| `90-render-close.js` | return文のクロージング | ~12 |
| `99-mount.js` | 起動時の移行（モード・シーズン id・マップ名）+ ReactDOM.createRoot + render | ~5 |

### 機能仕様書（タブごと）

各タブの機能・内部ロジックは以下の仕様書にまとめてある（コードを追わなくても把握できる粒度）。

> **【必須・例外なし】機能変更・仕様変更を行ったら、同じ作業内で必ず該当する仕様書を更新すること。**
> UIラベル・ボタン・操作フロー・状態・関数の挙動が変わった場合も対象。ユーザーから都度指示されなくても自動的に更新する（毎回の指示を待たない）。コード変更と仕様書更新は1セット。該当仕様書が下表のどれか不明なら、変更したタブから判断して更新する。

| タブ | 仕様書 |
|---|---|
| プラン | `docs/プラン機能仕様書.md` |
| タスク検索 | `docs/タスク検索機能仕様書.md` |
| 出撃準備 | `docs/出撃準備機能仕様書.md` |
| トレーダー解放 | `docs/トレーダー解放機能仕様書.md` |
| ハイドアウト | `docs/ハイドアウト機能仕様書.md` |
| 欲しいものリスト | `docs/欲しいものリスト機能仕様書.md` |
| 日誌（活動ジャーナル） | `docs/日誌機能仕様書.md` |
| ステータス・設定 | `docs/ステータス・設定機能仕様書.md` |
| イベント | `docs/イベント機能仕様書.md` |
| アイテム一覧 | `docs/アイテム一覧機能仕様書.md` |
| 弾薬 | `docs/弾薬一覧機能仕様書.md` |
| アーマープレート | `docs/アーマープレート機能仕様書.md` |
| 武器プリセット | `docs/プリセット機能仕様書.md` |
| 鍵一覧 | `docs/鍵一覧機能仕様書.md` |
| 在庫（スクリーンショット登録・OCR） | `docs/在庫機能仕様書.md` |
| マップ | `docs/マップ機能仕様書.md` |
| Discord 出撃共有（**アプリ側の動きだけ**：連携 UI・自動送信・Bot の URL の持ち方・保存キー・仲間の目標の画面・ピンの同期。全体設計・共有データ形式・API・ボード表示・合算・Bot の内部設計の正本は aiuhehe/tarkov-raid-bot の `docs/設計書.md`。Bot だけの変更ではこちらを直さない） | `docs/Discord出撃共有Bot設計書.md` |
| （GitHub Actions）Discord 通知 | `docs/Discord通知仕様書.md` |

> **JSXソース分割について（2026-07-03）**
> JSXコードは `src/js/` 以下に分割されている（約35ファイル）。
> `build.sh`（Mac/WSL/Git Bash）または `build.ps1`（Windows PowerShell）で
> 番号順に結合し、`eft-tool.html` を生成する。
> 出力は1つの `<script type="text/babel">` ブロックとしてインラインに埋め込まれるため、
> `file://` で直接開くワークフローはそのまま維持される。
> **コード編集は `src/js/` 内のファイルを対象にし、`eft-tool.html` は直接編集しない。**
> 編集後の作業フロー: `src/js/` のファイルを編集 → `./build.sh` or `.\build.ps1` → ブラウザリロード。
> スタイル変更は `style.css` を編集 → ブラウザをリロードで即反映（ビルド不要）。

> **インラインstyleのクラス化について（2026-06-11）**
> 各タブの意味のある反復ブロック（カード・チップ・バッジ・ボタン・行など）は
> `style.css` の名前付きクラスに切り出し済み。**スタイル変更はクラス名で指定できる**
> （例: 「`.task-card` の余白を」「`.reward-badge` のフォントを」）。
> 背景色・ボーダー色・opacity など**状態で変わる値はインライン `style={{}}` に残してある**ので、
> クラスは静的プロパティのみを持つ（インラインがクラスを上書きする想定）。
> 全クラスの一覧と対応タブは `docs/スタイルクラス一覧.md` を参照。
> flexラッパー等の一回限りレイアウトは意図的にインライン維持。

## アーキテクチャ

- **ソース分割 + ビルド結合** — `src/js/` の JSX ファイルを `build.sh`/`build.ps1` で結合し `eft-tool.html` を生成。ブラウザで直接開く（`file://` 可）
- スタイルは `style.css`（ビルド不要で直接編集可）、ロジック(JSX)は `src/js/` 以下に分割
- React 18 + Babel (CDN) + Tailwind (CDN)
- **Babel は JSX 変換のみ**（`src/head.html` の `<script type="text/babel" data-presets="react">`・2026-11-11・Issue #24）。既定 preset（env 込み）だと約 825KB のソース変換に約 26 秒かかり、その間メインスレッドが止まって「ページが応答していません」の主因になっていた（`react` のみなら約 0.7 秒）。ES2015+ 構文はブラウザがそのまま実行する
  - **`const` / `let` がネイティブになったため、宣言より前の参照は `ReferenceError`（TDZ）で即クラッシュする。** App 内で `useCallback` / `useEffect` の依存配列や `useMemo` / `useState` 初期化で使う値は、必ずその宣言より後（ファイル番号順で後）に書くこと。以前は env 変換で `var` 化され、依存配列が常に `undefined`（＝依存が効かない潜在バグ）になっていた
- **データ保存**: localStorage（モードシステムあり・後述）＋ IndexedDB `eft_media`（利用者が差し替えたマップ画像のみ・ストア `mapOverrides`）。全データバックアップ（設定タブ）は両方を含む

### API 接続状況（2026-08-09 確認）

> **GraphQL API は現在停止中。** これは tarkov.dev 側の都合であり、このアプリの意図・設定によるものではない。

| エンドポイント | 状態 | 用途 |
|---|---|---|
| `api.tarkov.dev/graphql` | **停止中**（HTTP 422 "GraphQL server unavailable"） | 第1優先・全データ取得 |
| `json.tarkov.dev` | 稼働中 | GraphQL 失敗時の自動フォールバック（`01-api.js`） |

GraphQL が復旧すれば `fetchGraphQL()` が自動的にそちらを使い始める（フォールバック切替はコード変更不要）。実装を追加する際はフォールバック時の挙動も考慮すること。

**フォールバック中も全タブが通常表示で動作する**（2026-11-11・Issue #7）。弾薬・プレート・プリセットを含め、タブバーの半透明表示（旧 `restricted`）は廃止。ヘッダーにはフォールバック中のみ情報表示として「JSON API 接続中」（`globe` アイコン・`isFallback`）を出す（警告ではない）。**手元で開いたとき（`IS_LOCAL_DEV`＝`file://` か localhost）だけ**で、GitHub Pages 版には出さない（2026-11-12・「最終取得」も同じ）。

**アイテム詳細系クエリのフォールバック（`01-api.js`・2026-10-30）:**
- `ammo` と、クエリ名が `items` の `ammoPacks` / `armorPlates` / `weapons` / `weaponMods` は `_detectItemQueryKind()` で振り分け、`_loadItemDetailContext(jMode, lang)` の共通データ（翻訳済み items・traders・tasks・hideout と生の barters・crafts）から `_itemDetailTransforms[種別]` / `_transformAmmo` で変換する。**`ammo` / `ammoBox` / `weapons` は実装済み**（2026-11-02・弾薬タブはフォールバック中も通常表示）。**`armorPlate` も実装済み**（2026-11-10・プレートタブもフォールバック中に通常表示）。**`weaponMods` も実装済み**（2026-11-11・プリセットタブもフォールバック中に通常表示。`properties` は `ItemPropertiesWeaponMod` のみ値を持ち他は `{}`）。
- フリマ価格履歴（`historicalItemPrices`）は `json.tarkov.dev/{mode}/prices/{itemId}`（全期間の履歴）を取得し、クエリの `days` で切り出して GraphQL と同じ形で返す（2026-11-02・キャッシュなし・404 は空配列）。
- 共通ヘルパー: `_makeBuyFor(item, tradersById, tasksById)`（`buyFromTrader` → GraphQL 形式の `buyFor`。`noFlea` でなければ `lastLowPrice`（無ければ `avg24hPrice`）で `flea-market` を追加）、`_buildAcquisitionIndex(barters, crafts, names)`（報酬アイテムID → `bartersFor` / `craftsFor`）。
- `_applyLocale` は `id`・`factionName` 欄を翻訳しない（目標は `id` と `description` に同じ翻訳キーが入っているため・2026-11-11・Issue #45）。撃破対象 `targetNames` の `Any` は専用訳「任意の目標」（翻訳表の訳はマップ用）。以前に訳文キーで保存されたチェック・ピンは起動時に `migrateTranslatedObjectiveIds` で本来の ID へ移行
- `_fetchTranslated` は翻訳適用済みの結果もキャッシュする（items 約17MB の翻訳を何度も走らせない）。ダウンロードは `_fetchJson`、共通データは `_itemDetailCtxCache` でそれぞれ1回。

**モードと API の gameMode の対応（2026-11-02 更新）:**

| アプリのモード | 取得するデータ |
|---|---|
| `pvp` | `regular`（設定タブのゲームモードが PvE なら `pve`） |
| `pve` | `pve`（同上・設定タブのゲームモードに従う） |
| `season_current`（今のシーズン）・過去のシーズン | **`pvp-season`**（設定タブのゲームモードに関わらず。`loadAPIData` が `isSeasonMode(activeMode)` で判定） |

- `pvp-season` はハイフンを含み GraphQL の enum 名として不正なため、`fetchGraphQL` は GraphQL を経由せず **JSON API（`json.tarkov.dev/pvp-season/...`）に直行**する（`_isJsonApiOnlyQuery`）。このため GraphQL 復旧後もシーズンモードは常にフォールバック扱い（ヘッダーに「JSON API 接続中」）。
- ハイドアウト（`QUERIES.hideout`）はシーズン時のみ `gameMode: pvp-season` を付けて取得先を切り替える。
- `pvp-season` にはアリーナ系タスクが含まれない。フリマ価格履歴（`historicalItemPrices`）もシーズン中は `pvp-season` の履歴を取得する（2026-11-02〜）。

**タスクの受注条件・プライオリティ（2026-11-11 確認）:**
- `traderRequirements`（トレーダー LL / 信頼度）は GraphQL・JSON 共通。`otherRequirements`（`globalVariable` = 解放グループの段階、`dialogue` = 会話で出現）は **JSON API のみ**（GraphQL スキーマに無い）。GraphQL 復旧後は `unlockGroups` が空になる点に注意。
- **priority フィールドは API に無い。** 経験値が 3,000 / 10,000 / 28,000 / 65,000 の4段階に揃っているので P1〜P4 として推定表示（`getTaskPriorityTier`）。詳細は `docs/タスク検索機能仕様書.md`「受注条件・プライオリティ」。

**`stationLevelRequirements`（ステーション間依存条件）の取得可否（2026-08-09 確認）:**
- GraphQL: スキーマ上フィールドあり・現在停止中のため取得不可
- JSON API: フィールドあり・取得可能。ただし `station` はIDの文字列のみ（GraphQLはオブジェクト）で、同レスポンスのステーション一覧で名前解決が必要

### localStorage キー一覧

#### グローバルキー（全モード共通・ネームスペースなし）

| キー | 内容 |
|---|---|
| `eft_active_mode` | 現在アクティブなモード文字列（`'pvp'` / `'pve'` / `'season_current'` / 過去のシーズン id）|
| `eft_seasons` | シーズンの id 配列（アプリが管理。先頭が今のシーズン・以降は新しい順。例: `["season_current","season_past_s1"]`）|
| `eft_season_no` | `season_current` のデータがどのシーズンのものか（`SEASON_DEFS` の `no`）。アプリの定義より古ければ起動時に過去のシーズンへ移す |
| `eft_guides_v1` | ガイドビューアのチェック済みステップ（モード非依存）|
| `eft_custom_tasks_v1` | 出撃準備タブで手動登録したカスタムタスク（全モード共通）|
| `eft_presets_v1` / `eft_presets_standard` | 武器プリセット比較の登録プリセット / 基準プリセットID |
| `eft_blackout_v1` | 旧・イベントタスク完了フラグ（全モード共通だった頃のもの）。PvP モードで `eft_blackout_v1__pvp` が無いときの読み込み元としてのみ参照 |
| `eft_manual_unlocks_v1` | 手動登録したタスク↔アイテム紐づけ（PvP/PvE共通）。Season（今・過去とも）は `eft_manual_unlocks_v1__<シーズンid>` キーが存在すれば専用データ、なければこのキーを継承（コピーオンライト）。|
| `eft_maps_v1` | マップ画像メタデータ（`{ [mapName]: { file, width, height } }`）— 自動取得・グローバル |
| `eft_task_pins_v1` | タスク目標のピン座標配列（`[{ id, mapName, taskId, objectiveId, x, y, memo?, requiredItems?, memoImages? }]`）— グローバル。`memoImages` は詳細位置画像 `[{ id, name(省略名), dataUrl(JPEG) }]` |
| `eft_discord_link_v1` | Discord 出撃共有の連携情報 `{ token, userName, linkedAt, lastSyncAt, lastSentAt, lastShareHash, hiddenMembers?, botUrl? }`（`lastPinsHash`/`lastPinsSentAt` = 前回 `PUT /api/pins` で送ったピン一式のハッシュと時刻。`hiddenMembers` = 出撃準備タブの参加者のボタンで外した人の userId 配列。旧 `hideFriends` は読み込み時に消す）（連携中＝同期する。オン/オフ設定は持たない。`lastShareHash`/`lastSentAt` は前回送った内容のハッシュと送信時刻＝同じ内容なら送らない判定用） — グローバル。**全データバックアップに含めない**（`BACKUP_EXCLUDE_KEYS`・復元でも消さない）。`botUrl` は Bot の URL を埋め込まずにビルドしたときの予備入力のみ |
| `eft_theme_vars_v1` | 最後に当てたテーマの CSS 変数 `{ "--accent": "#f6c90e", … }`（`applyTheme` が保存・`src/head.html` の先頭で読み、起動時の全画面ローディングからテーマの色にする・Issue #24）— グローバル。**全データバックアップに含めない**（`BACKUP_EXCLUDE_KEYS`） |
| `eft_friend_pins_hidden_v1` | Discord 出撃共有で自分の画面でだけ隠した仲間のピン `["<userId>/<pinId>", …]` — グローバル。マップタブの「隠したピン N件を元に戻す」で消える |
| `eft_custom_items_v1` | 登録タスク品（API に無いクエストアイテム等）`[{ id:'citem_…', name, shortName, iconLink(128px PNG dataURL) }]` — グローバル。ピンの `requiredItems` から id 参照 |

#### モードごとに独立するキー（`__${mode}` サフィックス付き）

実際のキー名は `ベースキー + '__' + activeMode`（例: `eft_tool_v2__pvp`）。
**コード内では必ず `modeKey(ベースキー)` を使うこと。直接文字列で書かない。**

| ベースキー | 内容 |
|---|---|
| `eft_tool_v2` | メイン設定・進捗（レベル・トレーダー・ハイドアウト・スタッシュ等）|
| `eft_journal_v1` | 活動ジャーナル |
| `eft_plan_v1` | プランアイテム `[{ id, type, ... }]` |
| `eft_task_tabs_v1` | プロジェクトタブ `[{ id, name, color, goalTaskId }]` |
| `eft_raid_obj_checked_v1` | 出撃準備タブの目標ごとのチェック状態 |
| `eft_raid_obj_progress_v1` | 目標ごとの途中進捗 `{ [taskId]: { [raidObjKey]: 進んだ数 } }`（撃破・持ち込み・収集・Issue #28）。出撃準備タブ・タスク詳細・納品アイテム集計で共通。チェックとは別（必要数に達してもチェックは付かない）。旧 `eft_tool_v2.deliveryChecks` は起動後にここへ割り振って移す |
| `eft_blackout_v1` | イベントタスクの独自完了フラグ（キー名は歴史的経緯・全イベント共通の入れ物）。旧グローバルキーは PvP へ引き継ぎ |
| `eft_task_tags_v1` | 旧タグ機能（**廃止**・`eft_task_tabs_v1` への移行元としてのみ参照）|

### モードシステム設計（2026-07-04）

**モードの種類**: `pvp`（通常PvP）・`pve`（PvEサーバ）・`season_current`（今のシーズン）・過去のシーズン（`season_past_sN`／以前の手動ボタンで残した `season_past_YYYYMMDD`／移行前の番号付き `season_N`）

**シーズンの id（2026-11-13・Issue #57）**: 今のシーズンは全員同じ固定 id **`season_current`**（Discord 出撃共有の `mode` をそろえるため。以前はブラウザごとに `season_1`, `season_2`… と番号を振っていた）。
- 起動時に毎回 `migrateSeasonIds()`（`99-mount.js`）が、シーズン一覧に `season_current` が無ければ**いちばん大きい番号の `season_N`** の `eft_*__season_N` キーを `__season_current` へ移し、一覧とアクティブモードも置き換える（古いバックアップを復元したときも次の起動で移る）。他の `season_N` は過去のシーズンとして残る。
- **シーズンはアプリで管理し、利用者は追加できない**（2026-12-28）。人によって始める時期が違うと、同じ `season_current` でも中身のシーズンがずれて Discord 出撃共有で突き合わせられないため。Issue #57 のときに仮で置いた「+ シーズン追加」/「+ 新シーズン開始」ボタンは廃止。
- **新しいシーズンが始まったら `SEASON_DEFS`（`03-storage.js`）に1行足して公開する**（`no`・`title`・`start`）。開始前に足しておけば、`start` を過ぎた後の起動で切り替わる。
- 起動時に毎回 `syncCurrentSeason()`（`migrateSeasonIds()` の後）が、`eft_season_no` が定義より古ければ `season_current` のキーを `season_past_sN`（N = 前のシーズン番号・重なったら `_2`…）へ移し、空の `season_current` にする。データが無ければ過去のシーズンは作らない。`eft_season_no` が無いデータはシーズン1とみなすが、開始日以降に手動ボタンで始めていた形跡（`season_past_YYYYMMDD` の日付・日誌の日付）があれば今のシーズンのまま残す。
- Discord に送る `mode` は `season_current` のまま（形式・Bot の変更なし）。
- **過去のシーズンは Discord に送らない**（`isPastSeasonMode()`。共有データを作らず、自動送信なし・即時同期ボタンは押せない）。
- `isSeasonMode(mode)` は `season_` で始まるもの全て（取得データは `pvp-season`）。表示は `getModeLabel()`: `Season 2`（今のシーズンの番号）/ `Season 1`（`season_past_s1`）/ `過去 Season（〜YYYY/MM/DD）` / `過去 Season（旧データ N）`。

**UIの位置**: タイトル下・タブバー上の「モードバー」（`.mode-bar`）  
→ `[PvP] [PvE] [Season 2] [Season 1]`（過去のシーズンはデータがある人だけ）。アクティブモードはアクセントカラーで強調。過去のシーズンは薄い文字（`.mode-btn-past`）。

**切り替え動作**: `switchMode(mode)` が `eft_active_mode` を書き換えて `window.location.reload()`。
セッション中にモードは変わらないので、`activeMode` と `seasons` は App 内でローカル変数（useState 不要）。

**初回マイグレーション**: `eft_active_mode` が未設定の場合、`initModeSystem()`（`99-mount.js` で呼出）が
既存データを `__pvp` キーに複製してモードを `pvp` に設定する。

**外部HTMLファイルでの対応**:
- `task-reward-lookup.html` — `getActivePlanKey()` で `eft_plan_v1__${mode}` に追加
- `task-tree-viewer.html` — `getTaskTabsKey()` で `eft_task_tabs_v1__${mode}` に保存
- `guide-viewer.html` — テーマ読み込みに `eft_tool_v2__${mode}` を参照（ガイドデータ自体はグローバル）
- 上記3ファイルは `window.addEventListener('storage', e => { if (e.key === 'eft_active_mode') location.reload(); })` で
  eft-tool.html のモード切替に追従して自動リロードする（guide-viewer.html は対象外・全モード共通のため）

**プランのエクスポート/インポート**: プランタブ上部のボタンから  
エクスポート → `eft_plan_${mode}_YYYY-MM-DD.json` としてダウンロード  
インポート → JSON を現在モードの `eft_plan_v1__${mode}` に上書きしてリロード

## タブ一覧

| id | ラベル | 役割 |
|---|---|---|
| `status` | （設定アイコン）| 基本設定・テーマ・トレーダー/ハイドアウトレベル入力 |
| `wipeflow` | プラン | タスク・ハイドアウト・トレーダー解放・バーターのゴールを1枚にまとめ、「今すぐやること」「必要アイテム合算」を表示（`eft_plan_v1` 保存・旧「序盤フロー」は廃止）|
| `advisor` | トレーダー解放 | LL解放条件アドバイザー |
| `hideout` | ハイドアウト | 施設アップグレード収集ナビ |
| `barter` | 欲しいものリスト | 物々交換・クラフト候補リスト |
| `tasks` | タスク検索 | タスク検索・完了管理・**プロジェクトタブ**（下記）|
| `raid` | 出撃準備 | 進行中タスクをマップで絞り込み、持ち込み/収集/設置/撃破の目標を一覧表示。スクショOCRまたは手動検索でタスク追加。`pinnedTaskIds`共有 |
| `maps` | マップ | タスク目標のマップ画像上へのピン登録・管理。出撃準備タブの地図可視化のデータ元 |
| `items` | アイテム一覧 | アイテム価格・利益計算 |
| `armor` | プレート | アーマープレート一覧（GraphQL停止中は JSON API フォールバックで表示）|
| `presets` | プリセット | 武器プリセット比較（GraphQL停止中は JSON API フォールバックで理論値・おすすめモッドも表示）|
| `ammo` | 弾薬 | 口径別・貫通力順の弾薬一覧＋入手手段。タスク解禁弾/クラフト弾はチップクリックでタスク検索/ハイドアウトへ遷移 |
| `keys` | 鍵一覧 | 鍵のフリマ価格推移・マップ別/平均価格ソート・重ねグラフ |
| `ocr` | スクリーンショット登録 | OCRによるスタッシュ自動入力 |
| `journal` | 活動ジャーナル | 日次活動グラフ・記録 |
| `event` | イベント | 開催中の期間限定イベントのタスク進行管理（イベントごとに内容を差し替え）|

### プロジェクトタブ（タスク検索内のサブタブ・2026-06-17）

旧「タグ付け」を置き換えた機能。各タスクカードのヘッダー行**完了ボタンの左にある**スキルツリーアイコン（`sitemap`・`.task-tree-btn-cell` 内）から
「このタスクをゴールにしたタブ」を作成すると、タスク検索の上部にサブタブ（`[全タスク] [タブ…]`）が並ぶ。

- **1タブ = 1ゴールタスク**。データは `eft_task_tabs_v1` = `[{ id:'tab_'+goalTaskId, name, color, goalTaskId }]`。
- タブ選択時：**検索結果リストも進行タスクボード（旧「進行中タスク」）も** `getAncestorTaskIds(goalTaskId)`（ゴール＋全前提タスクを再帰）に**絞り込み**（`tabAncestorIds`／`filteredTasks`・`pinnedTasks`・`mapTasks`）。検索/トレーダー/マップ/種別フィルタはその部分集合に対して従来通り機能。
- タブ**最上部にスキルツリー**（`ProjectTree` 再帰コンポーネント）を表示。**チップクリックで `searchForTaskByName(taskName, taskId)`** ＝そのタスク名で検索欄を埋めて検索（カード詳細内のタスクツリーのチップも同じ挙動）。プロジェクトタブは維持し、対象が現タブの絞り込み外のときだけ `'all'` に戻す。**タブ削除**はツリー右上の「タブ削除」ボタン（ポップオーバーには無い）。
- **進行タスクボード**: `pinnedTaskIds` がボード登録（＝進行中）、`mapTaskIds` がボード内ピン止め（上部固定）。ヘッダー右の「ピン止めをすべて外す」ボタン（**全タスク表示時＆ピン止め1件以上のときのみ**）は `setMapTaskIds([])` で**上部固定だけ解除**（`pinnedTaskIds` は不変＝タスクはボードに進行中として残る。完了状態も不変）。ボードからの除外は各行の list-check ボタンで個別に行う。
- **ゴールタスクが完了済み & 「完了タスクも表示」OFF のときは、ツリーもリストも何も表示しない**（ツリーブロックで早期 `return null`）。
- カードのボーダー色 = 所属タブ色（`taskTabColorMap`、先頭タブ優先）。
- 完了ボタンはツリーアイコンとの誤クリック防止に左右余白を広げてある（`.taskrow-complete`）。ヘッダーのグリッド列は `COL`（9列）＋ `ColHeader` で揃える。
- 旧 `eft_task_tags_v1` は新形式が無いときだけ一度きり移行（タグ群の末端タスクをゴールと推定）。

---

## アイテムID定数

### `LARGE_INPUT_ITEM_IDS`（`StashControl` の入力切替）

`StashControl` コンポーネントはデフォルトで `+`/`−` ボタンだが、このセットに含まれる `itemId` の場合は **数値入力欄（`<input type="number">`）** に切り替わる。

| アイテム | ID |
|---|---|
| ルーブル紙幣 (RUB) | `5449016a4bdc2d6f028b456f` |
| ドル紙幣 (USD) | `5696686a4bdc2da3298b456a` |
| ユーロ紙幣 (EUR) | `569668774bdc2da2298b4568` |

大量枚数になる通貨類は `+`/`−` での入力が現実的でないため。新たに同様の大量個数アイテムが出てきた場合はこのセットに追加する。

---

## ★ アイコン使用ルール（必ず守ること）

**絵文字（emoji）はUI描画に一切使わない。例外なし。** 過去に全タブ・ボタン・バッジ・セクションタイトルの絵文字をSVGアイコンに置換した経緯がある。
2026-06-12に **目的種別アイコン（旧 📦📍💀🚪📋📌⭐）・凡例・OCR/プロモ/Wikiタブの残存絵文字（📸📁🗑🎟📡🐦🟠💬🌐🔗📈🇯🇵✅❌✓✕▼⇄⟳ など）も全て `<Icon>` 化済み**。
`getObjTypeLabel` は絵文字ではなく **Iconコンポーネント名（`iconName`）を返す**ようになった。

全てのアイコンは `<Icon name="..." />` SVGコンポーネントで統一する。

```jsx
// ✅ 正しい
<div className="section-title">
  <Icon name="clipboard-list" size={14} color="var(--accent)" /> タスク検索
</div>
<button style={{ display:'inline-flex', alignItems:'center', gap:4 }}>
  <Icon name="upload" size={12} color="var(--text-primary)" /> エクスポート
</button>

// ❌ 禁止（絵文字をUIに使う）
<span>✅ タスク完了</span>
<button>📤 エクスポート</button>
<div>🔥 ストリーク</div>
```

**唯一の許容（技術的制約のみ）:**
- `alert()` / `confirm()` などブラウザネイティブダイアログの文字列内（SVGを埋め込めないため）

それ以外は **一切例外なし**。開発中マーカーは絵文字（🚧）ではなく「（開発中）」のテキストで表す。
タイポグラフィの方向矢印（`→` `←` U+2190/2192 などをテキスト接続記号として使う箇所、例: `Lv2 → Lv3`）は絵文字ではないので対象外。

**目的種別 type → Icon name 対応（`getObjTypeLabel`）:**

| type | iconName | type | iconName |
|---|---|---|---|
| `findItem`/`findQuestItem` | `search` | `extract` | `arrow-right` |
| `giveItem` | `package` | `taskStatus` | `list-check` |
| `kill`/`shoot` | `skull` | `buildItem` | `tool` |
| `mark` | `download` | `plantItem` | `download` |
| `locate`/`visit` | `search` | `experience` | `star` |
| （default） | `arrow-right` | | |

**利用可能な Icon name 一覧:**

| name | 用途 |
|---|---|
| `target` | クロスヘア（アプリロゴ・狙う） |
| `settings` | 設定歯車 |
| `chart-bar` | 棒グラフ |
| `home` | ハイドアウト・家 |
| `shopping-cart` | カート・買い物 |
| `clipboard-list` | タスク・リスト |
| `search` | 検索 |
| `camera` | カメラ・OCR |
| `circle-check` | 完了済み・チェック |
| `circle-x` | ×・キャンセル |
| `alert-triangle` | 警告 |
| `package` | パッケージ・アイテム |
| `refresh` | 更新・ローディング |
| `pin` | ピン止め |
| `download` | ダウンロード |
| `chevron-up/down/right` | 折りたたみ矢印 |
| `map` | マップ |
| `link` | リンク |
| `star` | お気に入り（黄色） |
| `heart` | ハート（ピンク） |
| `building` | 施設・ビル |
| `backpack` | バックパック |
| `lock` / `lock-open` | ロック |
| `trophy` | トロフィー |
| `trending-up` | 上昇トレンド |
| `clock` | 時計・残り時間 |
| `fire` | 炎・緊急 |
| `globe` | 地球・Web |
| `book` | 本 |
| `x` | 閉じる・削除 |
| `arrow-right` | 右矢印 |
| `arrow-left` | 左矢印（イベントの使い道表「もらえるもの ← 必要なもの」） |
| `anchor` | 固定 |
| `sort` | ソート |
| `palette` | パレット・テーマ |
| `flag` | フラグ・残り1個 |
| `check` / `check-circle` | チェック |
| `map-pin` | マップピン |
| `skull` | スカル |
| `list-check` | チェックリスト |
| `tag` | タグ |
| `eye` / `eye-off` | ウォッチ（価格推移ウォッチボード登録） |

### 活動ジャーナル 入手種別 → Iconコンポーネント対応

| Icon name | type 値 | 意味 |
|---|---|---|
| `circle-check` | —（tasks フィールド） | タスク完了 |
| `shopping-cart` | `barter` | 物々交換で入手 |
| `tool` | `craft` | ハイドアウトで作成 |
| `home` | `hideout` | 施設アップグレード |

### ボタン・操作UI → Iconコンポーネント対応

| Icon name | 用途 |
|---|---|
| `upload` | エクスポート（ファイル書き出し） |
| `download` | インポート（ファイル読み込み）・保存 |
| `circle-check` | 完了・保存済み確認 |
| `x` | 閉じる・削除 |
| `pencil` | メモ・編集ラベル |
| `calendar` | 日付（今日表示など） |

---

## カラーシステム（CSS変数）

| 変数 | 用途 |
|---|---|
| `var(--accent)` | アクセントカラー（テーマで変わる、デフォルト黄色）|
| `var(--accent-on)` | アクセント上のテキスト色 |
| `var(--accent-muted)` | 薄いアクセント（背景など）|
| `var(--bg-primary)` | メイン背景 |
| `var(--bg-secondary)` | セクション背景 |
| `var(--border)` | ボーダー |
| `var(--border-light)` | 薄いボーダー |
| `var(--text-primary)` | メインテキスト |
| `var(--text-secondary)` | サブテキスト |
| `var(--text-dim)` | 薄いテキスト（ヒント・補足）|

意味のある固定色（テーマに依存しない・**2026-06-11に全てCSS変数化済み**）:

**JSX/CSSに生のhexを書かないこと。** 以下の変数を使う（`style.css` の `:root` で一元管理）:

| 変数ファミリ | 用途 | 主な内訳 |
|---|---|---|
| `--state-ok-*` | 成功・OK・完了・充足 | `--state-ok`(#22c55e) `--state-ok-text`(#86efac) `--state-ok-deep` bg各種 |
| `--danger-*` | エラー・危険・削除・ワイプ | `--danger`(#ef4444) `--danger-text`(#fca5a5) `--danger-pale/strong/deep` / 半透明 `--danger-bg`(0.18) `--danger-bg-mid`(0.1) `--danger-bg-weak`(0.08) `--danger-bg-faint`(0.07) `--danger-border-weak`(0.4) `--danger-border-strong`(0.5) |
| `--warn-*` | 警告・注意・狙いリスト★ | `--warn`(#f59e0b) `--warn-text`(#fcd34d) `--warn-deep` / 半透明 `--warn-bg`(0.2) `--warn-bg-mid`(0.18) `--warn-bg-weak`(0.08) |
| `--info-*` | 情報・クラフト系 | `--info`(#7dd3fc) `--info-deep` `--info-border`(#2563eb) / 半透明 `--info-bg`(0.15) `--info-bg-weak`(0.1) |
| `--fav-*` | ハート・お気に入り | `--fav`(#f472b6) `--fav-text`(#f9a8d4) `--fav-deep` `--fav-bg`(0.2) |

> `--state-ok-*` にも完了系の濃背景・半透明がある: `--state-ok-deep`(#14532d) `--state-ok-bg`(0.18) `--state-ok-bg-mid`(0.15) `--state-ok-bg-weak`(0.08) `--state-ok-bg-soft`(0.12) `--state-ok-bg-faint`(0.1) `--state-ok-border-weak`(0.4)。
> 全変数の正確な定義は **`style.css` の `:root` が一次情報**。新しい意味色が必要なときも生hex/rgbaを書かず、ここに変数を足してから使う。

**例外（生hexを維持しているデータ）:** `TAG_COLORS` 配列はプロジェクトタブの色として localStorage（`eft_task_tabs_v1`）に保存されるため var() 不可。生hexのまま変更しないこと。

**操作状態カラー（2026-06-11追加・`style.css` の `:root` で一元管理）:**

ピン止め・進行中・完了/充足・未解放など「ユーザー操作で切り替わる状態」の色は
`--state-*` CSS変数に統一済み。**状態の色を変えたい場合は変数を1箇所変えるだけで全タブに反映される。**

| 変数ファミリ | 状態 | 主な値 |
|---|---|---|
| `--state-pin-*` | ピン止め（マップピン） | `#ef4444` / muted `#c08080` / bg・border各種 |
| `--state-progress-*` | 進行中 | `#f59e0b` / muted `#a08050` / name `#b8a070` |
| `--state-ok-*` | 完了・充足・OK | `#22c55e` / text `#86efac` / muted `#5a9a70` / bg 3段階 |
| `--state-locked-*` | 未解放・LLロック | `#ef4444` / bg |

状態の見た目はモディファイアクラスで切り替える（JSX側は class 切替のみ）:
`.is-ok`（req-chip/obj-chip/ll-badge）、`.is-locked`（ll-badge）、
`.is-pinned` `.is-progress` `.is-done`（taskrow-btn）、`.is-checked` `.is-stocked`（delivery-chip）

**危険ゾーン（破壊的操作・警告エリア）の背景パターン:**

固定の暗色背景（例: `#1a0808`）は使わない。テーマの背景色を維持しつつ色味を乗せるため、半透明オーバーレイの**変数**を使う（生rgbaも直接書かない）。

```jsx
// ✅ 変数で色味を乗せる（テーマのベース背景に赤みが乗る・一元管理）
style={{ background: 'var(--danger-bg-faint)', border: '1px solid var(--danger-border-weak)' }}

// ❌ 固定の暗色背景（ライト系テーマで浮く） / ❌ 生rgbaの直書き（管理から外れる）
style={{ background: '#1a0808', border: '1px solid rgba(239,68,68,0.4)' }}
```

---

## UIコンポーネントパターン

```jsx
// セクション
<div className="section">
  <div className="section-title">
    <Icon name="..." size={14} color="var(--accent)" /> タイトル
  </div>
  {/* コンテンツ */}
</div>

// ボタン
<button className="btn btn-yellow">主要アクション</button>
<button className="btn btn-gray">補助アクション</button>
<button className="btn btn-sm">小さいボタン</button>

// バッジ
<span className="badge-urgent">緊急</span>
<span className="badge-soon">もうすぐ</span>
<span className="badge-ok">OK</span>
```

---

## 活動ジャーナル データ構造

```json
// localStorage: "eft_journal_v1"
{
  "2026-06-02": {
    "tasks": 3,
    "memo": "今日の一言",
    "gets": [
      { "name": "ADAR 2-15", "type": "barter", "time": "14:30" },
      { "name": "GPU",       "type": "craft",  "time": "15:00" },
      { "name": "Medstation Lv2", "type": "hideout", "time": "16:00" }
    ]
  }
}
```

**自動記録のトリガー:**
- `tasks` カウント加算: タスク検索タブで完了ボタンを押したとき（`toggleComplete`）
- `gets` 追記: 欲しいものリストの「✅ GET」「⚙️ GET」ボタン、ステータス画面のハイドアウトレベル「＋」ボタン

---

## 開発上の注意

- **バックアップを作ってから編集する**: 編集前に `eft-tool.html` を `backups/eft-tool.backup_YYYYMMDD.html` としてコピー
- **コード編集は `src/js/` 内のファイルを対象にする**: `eft-tool.html` は `build.sh`/`build.ps1` で生成される出力ファイルなので直接編集しない
- **ビルド → リロードで反映**: `src/js/` のファイルを編集 → `./build.sh`（Mac）or `.\build.ps1`（Windows）→ ブラウザリロード。`style.css` の変更はビルド不要でリロードのみ
- **既存のlocalStorageキーを変えない**: データが消える
- **`Icon` が未定義の name を参照すると `□` と表示される**: 新しいアイコンが必要なら `IP` オブジェクトにSVGパスを追加する
