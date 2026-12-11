# SPEC.md — プログラム学習アプリ「スクリプトクエスト」

> この文書は、Claude Code に渡して実装してもらうための仕様書です。
> アプリ名は「スクリプトクエスト」（2026-12-11 決定）。
> 【確度の表記】(公式) = 公式ドキュメントで確認済み／(提案) = 設計上の提案・一般的な考え方／(要確認) = 実装前に公式で確認すること

---

## 0. 目的と前提

- **目的**：JavaScript の基礎と、ServiceNow のスクリプト（画面側・サーバー側）を、クエスト形式でしっかり学ぶ自分専用アプリ。
- **使う人**：自分ひとり（公開しない）。
- **端末**：スマホ中心（PC でも動けばよい）。
- **作り方**：Claude Code で作成。構成は「そらまめ」と同じく PWA ＋ GitHub Pages。
- **世界観**：RPG 風の地名。キャラクターは出さない。
- **1日の区切り**：朝 4:00（そらまめと同じ）。
- **1クエストの長さ**：約10分（しっかり学ぶ）。

---

## 1. 画面構成

下部タブで4画面を切り替える（スマホ前提）。

| タブ | 内容 |
|---|---|
| 🗺 クエスト | ワールド地図 → クエスト一覧 → クエスト本編 |
| 📅 デイリー | 1日1問のお題、連続日数 |
| 🛠 練習場 | 自由にコードを書いて実行する |
| 📜 記録 | レベル・称号・経験値・進み具合・設定 |

### 1-1. クエスト（地図）画面
- ワールドを縦に並べた「地図」。上から順に W1 → W7 → 最終決戦。
- 各ワールドのカードに表示：地名、学ぶ内容（1行）、進み具合（例：3/5）、状態（🔒未解放／▶進行中／✅クリア）。
- タップでクエスト一覧 → クエスト本編へ。

### 1-2. 記録画面
- レベル、称号、次のレベルまでの経験値バー
- クリア数（例：12/36）、ワールドごとの進み具合
- デイリーの連続日数（現在／最高）、直近4週間のカレンダー（クリアした日に印）
- 設定：文字サイズ（小・中・大）、記号バーの表示 ON/OFF、データの書き出し・読み込み、全データリセット（2回確認）

---

## 2. クエストの構成（全36クエスト）

各ワールド＝通常クエスト4つ＋ボス1つ。W(n) のボスをクリアすると W(n+1) が解放。ワールド内のクエストは順番に解放。

### W1 はじまりの村 — JavaScript の基本
| ID | タイトル | 学ぶこと |
|---|---|---|
| w1-q1 | はじめての呪文 | `console.log`、文字列と数値の出力、`;` |
| w1-q2 | 道具袋 | 変数 `let` / `const` / `var` の違い |
| w1-q3 | アイテムの種類 | データ型（数値・文字列・真偽値・`undefined`・`null`）、`typeof` |
| w1-q4 | 宿屋の計算 | 算術演算子、文字列の連結、テンプレートリテラル |
| w1-boss | 村の門番 | 所持金と買い物の計算をして結果を出力 |

### W2 分かれ道の森 — 条件分岐
| ID | タイトル | 学ぶこと |
|---|---|---|
| w2-q1 | 道しるべ | `if` / `else if` / `else` |
| w2-q2 | くらべる目 | 比較演算子、`===` と `==` の違い |
| w2-q3 | ふたつの鍵 | `&&`（かつ）、`\|\|`（または）、`!`（でない） |
| w2-q4 | 正体を見抜く | `Number()`、`isNaN()`、文字列→数値の変換 |
| w2-boss | 森の番人 | 金額が 1〜1,000,000 の範囲かチェックして結果を返す |

### W3 くり返しの洞窟 — 繰り返しと配列
| ID | タイトル | 学ぶこと |
|---|---|---|
| w3-q1 | こだま | `for` 文 |
| w3-q2 | 終わらない道 | `while`、無限ループの怖さ（アプリが2秒で止める体験） |
| w3-q3 | 宝箱の列 | 配列（作り方、`length`、添字、`push`） |
| w3-q4 | 宝の数え上げ | 配列＋ループ（`for` / `for...of`）、合計・最大値 |
| w3-boss | 洞窟の主 | 申請金額の配列から、合計と上限超えの件数を出す |

### W4 魔法書の塔 — 関数とオブジェクト
| ID | タイトル | 学ぶこと |
|---|---|---|
| w4-q1 | 呪文を作る | `function` の定義と呼び出し |
| w4-q2 | 呪文の材料 | 引数と `return` |
| w4-q3 | ステータス表 | オブジェクト（プロパティ、ドット記法） |
| w4-q4 | 巻物の束 | オブジェクトの配列（申請データのリスト） |
| w4-boss | 塔の賢者 | 申請オブジェクトを受け取り、チェック結果を返す関数を作る |

### W5 フォームの城下町 — ServiceNow 画面側（クライアントスクリプト）
| ID | タイトル | 学ぶこと |
|---|---|---|
| w5-q1 | 城下町の掲示板 | `onLoad`、`g_form.getValue` / `setValue`（getValue は文字列を返す） |
| w5-q2 | お触れを出す | `addInfoMessage` / `addErrorMessage` / `clearMessages` / `showFieldMsg` |
| w5-q3 | 値が変わるとき | `onChange(control, oldValue, newValue, isLoading)`、`isLoading` の確認 |
| w5-q4 | 送信の関所 | `onSubmit`、`return false` で送信を止める |
| w5-boss | 城下町の検問 | 備品購入申請：10万円以上で注意（onChange）＋範囲チェック（onSubmit） |

- コラム（w5-q2 か w5-boss に入れる）：「必須・表示/非表示・読み取り専用だけなら、スクリプトより UI ポリシーを使う」(公式ベストプラクティス)

### W6 データの地下迷宮 — ServiceNow サーバー側
| ID | タイトル | 学ぶこと |
|---|---|---|
| w6-q1 | 地下への扉 | `new GlideRecord` → `query()` → `while (next())` |
| w6-q2 | 条件の鍵 | `addQuery(項目, 値)` / `addQuery(項目, 演算子, 値)` |
| w6-q3 | 宝の記録 | `getValue`、`gs.info`、`getRowCount` |
| w6-q4 | 書き換えの魔法 | `initialize` / `setValue` / `insert` / `update`（練習用データのみ） |
| w6-boss | 迷宮の番人 | Business Rule（before insert）：金額が上限超えなら `gs.addErrorMessage` ＋ `current.setAbortAction(true)` |

- コラム：Business Rule の4つのタイミング（before / after / async / display）、before では `current.update()` を呼ばない (公式)

### W7 つなぎの橋 — Script Include と GlideAjax
| ID | タイトル | 学ぶこと |
|---|---|---|
| w7-q1 | 橋の設計図 | Script Include（`Class.create()`、再利用できるサーバー側の部品） |
| w7-q2 | 対岸への合図 | `GlideAjax`、`addParam('sysparm_name', ...)`、`getXMLAnswer` |
| w7-q3 | 返事を待つ | コールバック関数と非同期（すぐには返ってこない） |
| w7-q4 | 橋の通行証 | Client callable、`AbstractAjaxProcessor`、`getParameter`、`_` で始まる関数は呼べない |
| w7-boss | 橋の守り手 | 申請者の上司の名前をサーバーから取ってきてフォームに表示 |

### 最終決戦 申請の王城 — 総仕上げ（final-boss）
備品購入申請を完成させる。次の5つをすべて満たすとクリア。
1. onChange（金額）：10万円以上で注意を出す（`isLoading` の確認あり）
2. onSubmit：1〜1,000,000 円の範囲外なら止める
3. onLoad ＋ GlideAjax：申請者の上司の名前を表示
4. サーバー側スクリプト：Taro の承認済み申請の件数と合計金額を `gs.info` で出す
5. Business Rule（before insert）：サーバー側でも金額をチェックして中止する
   - 学びのポイント：画面側のチェック（onSubmit）は、プログラムからの保存などで通らない場合がある → サーバー側でも確認する

---

## 3. 1クエストの流れ（約10分）

| 段階 | 目安 | 内容 |
|---|---|---|
| ① 説明 | 約3分 | カード2〜4枚。1枚＝短い説明＋コード例。コード例は「▶ 動かす」で結果を見られる |
| ② ミニ問題 | 約3分 | 3問。形式は「選択式」「並べ替え（コードの行を正しい順に）」「穴埋め（選択肢をタップ）」の3種。スマホでほとんど打たずに済む |
| ③ コード課題 | 約4分 | 1問。最初のコード（ひな形）あり。書いて ▶実行 → 自動判定 |

- ミニ問題：間違えたら解説を表示して、もう一度挑戦できる（減点なし）。
- コード課題：
  - ヒントは2段階。使うと「ノーヒントボーナス」はなし。
  - 3回不正解すると「答えを見る」が解放。答えを見たら獲得経験値は半分。
- クリア条件：ミニ問題3問すべて正解 ＋ コード課題が合格。
- ServiceNow のクエスト（W5〜最終）には「本物との違い」欄と公式ドキュメントへのリンクを必ず付ける。

---

## 4. ゲーム要素

### 4-1. 経験値（XP）(提案)
| 行動 | XP |
|---|---|
| 通常クエスト | 20 |
| ワールドボス | 50 |
| 最終決戦 | 100 |
| ノーヒントでクリア | ＋5 |
| 答えを見てクリア | その回は半分 |
| デイリー | 15 |
| デイリー7日連続ごと | ＋30 |

- 同じクエストを再挑戦しても XP はもらえない（復習としては遊べる）。
- クエストだけで最大 1,190 XP（1,010 ＋ ノーヒント 36×5）。

### 4-2. レベル
- Lv n → n+1 に必要な XP ＝ 40 ＋ 10 ×（n − 1）。最大 Lv20。
- 到達に必要な累計 XP：

| Lv | 累計XP | Lv | 累計XP |
|---|---|---|---|
| 1 | 0 | 11 | 850 |
| 2 | 40 | 12 | 990 |
| 3 | 90 | 13 | 1,140 |
| 4 | 150 | 14 | 1,300 |
| 5 | 220 | 15 | 1,470 |
| 6 | 300 | 16 | 1,650 |
| 7 | 390 | 17 | 1,840 |
| 8 | 490 | 18 | 2,040 |
| 9 | 600 | 19 | 2,250 |
| 10 | 720 | 20 | 2,470 |

（クエストをすべて終えると Lv12〜13。そこから先はデイリーで上げる想定）

### 4-3. 称号（レベルで変わる）
| Lv | 称号 |
|---|---|
| 1 | 見習い冒険者 |
| 3 | 村のスクリプト見習い |
| 5 | 森を抜けし者 |
| 8 | 洞窟の探索者 |
| 10 | 魔法書の読み手 |
| 12 | 城下町の書記官 |
| 14 | 迷宮の踏破者 |
| 16 | 橋をかける者 |
| 18 | 王城の技師 |
| 20 | CAD候補生 |

- 称号はレベルアップ時に演出付きで表示（控えめなアニメーション）。

### 4-4. デイリークエスト
- 1日1問。クリア済みクエストの問題（ミニ問題・短いコード課題）から出題。
- その日の問題は日付から決まる（同じ日に開き直しても同じ問題）。日付の文字列からハッシュを作って選ぶ。
- 1問あたり2〜3分程度の短いものだけを出題対象にする（問題データに `daily: true` を付けたもの）。
- まだ1つもクリアしていない場合は「まず w1-q1 をクリアしよう」と表示。

### 4-5. 日付の区切り（朝4時）
- 「ゲーム上の日付」＝ 端末の現地時刻から4時間引いた日時の日付。
  - 例：12/12 の 3:59 は「12/11」扱い、4:00 から「12/12」。
- 連続日数：前日（ゲーム上の日付）にデイリーをクリアしていれば ＋1、していなければ 1 から数え直す。最高記録も保存。

---

## 5. 練習場（自由にコードを書く画面）

モードを4つ切り替えられる。各モードで最後に書いたコードを自動保存。名前を付けて保存（最大30件）もできる。

| モード | できること |
|---|---|
| JavaScript | 普通の JavaScript を実行。`console.log` の結果とエラーを表示 |
| 画面側（g_form） | 練習用フォーム（備品購入申請）に対して onLoad / onChange / onSubmit を試す |
| サーバー側（GlideRecord） | 練習用データベースに対してスクリプトを実行（ServiceNow の Scripts - Background のイメージ） |
| AJAX | Script Include とクライアントスクリプトの2つの欄を使い、GlideAjax のやり取りを試す |

- 「練習データを初期状態に戻す」ボタンあり。

---

## 6. 技術仕様

### 6-1. 構成 (提案)
- **Vite ＋ 素の JavaScript**（TypeScript でもよい）。そらまめのリポジトリと同じ構成があるなら、それに合わせてよい。
- **PWA**：manifest ＋ Service Worker。全クエストをオフラインで使えるようにキャッシュする（`vite-plugin-pwa` などを使ってよい）。
- **公開**：GitHub Pages（GitHub Actions でビルドして公開）。Vite の `base` をリポジトリ名に合わせる。

### 6-2. コード入力欄
- **CodeMirror 6** を使う（`codemirror` の basicSetup ＋ `@codemirror/lang-javascript`）。
  - 理由：CodeMirror 6 はタッチ操作に対応し、スマホでも OS 標準の選択・編集操作が使える。(公式)
  - Monaco（VS Code のエディタ）は公式にモバイル非対応と書かれているので使わない。(公式)
  - iOS の選択つまみの問題は `@codemirror/view` 6.43.0（2026-05-14）で対応済み。6.43.0 以上を使う。(公式の変更履歴)
- 行番号、かっこの自動補完、自動インデントを有効にする。
- **記号バー**：キーボードの上に横スクロールのボタン列を出す。
  - `(` `)` `{` `}` `[` `]` `;` `.` `,` `'` `"` `` ` `` `=` `<` `>` `!` `&` `|` `+` `-` `*` `/` `_` `Tab`、元に戻す、やり直し
- 文字サイズは設定に従う。

### 6-3. コードの実行（安全な実行）
- 実行のたびに **新しい Web Worker** を作り、その中でユーザーのコードを動かす。
  - Web Worker は画面とは別の場所（バックグラウンドのスレッド）でスクリプトを動かす仕組みで、画面を固まらせない。(公式：MDN)
  - Worker の中からは画面の部品（DOM）を直接触れない。(公式：MDN)
- **2秒たっても終わらなければ `worker.terminate()` で止める**。terminate は処理の途中でもすぐに止める。(公式：MDN)
  - メッセージ：「2秒以内に終わりませんでした。無限ループになっていないか確認しよう」
- Vite での Worker の作り方：`new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' })`
- ユーザーのコードは Worker 内で `new Function(...)` で実行する。
- （任意の安全対策）Worker 内で `fetch` / `XMLHttpRequest` / `importScripts` を使えなくしておく。

### 6-4. 出力の取り込み
- Worker 内で `console.log` を差し替えて、出力を配列に記録する。
- 値の表示ルール (提案)：
  - 文字列 → そのまま
  - 数値・真偽値・`null`・`undefined` → `String(value)`
  - 配列・オブジェクト → `JSON.stringify(value)`
  - ※ 本物のブラウザのコンソールとは表示が少し違う（アプリ内に注記を出す）
- エラー：`name` と `message` を返す。行番号は、`new Function` で包んだぶんのずれを補正して表示する（できる範囲で）。
- よくあるエラーには日本語のヒントを付ける：
  - `ReferenceError` → 「定義されていない名前を使っています。つづりと、変数を作ったかを確認しよう」
  - `SyntaxError` → 「書き方の間違いがあります。かっこやクォートの閉じ忘れを確認しよう」
  - `TypeError` → 「値の種類に合わない使い方をしています。undefined になっていないか確認しよう」

### 6-5. 自動判定（テストの種類）
| 種類 | 内容 | 例 |
|---|---|---|
| `output` | 出力の行が期待どおりか（前後の空白は無視） | `["冒険をはじめる", "2026"]` |
| `function` | ユーザーが作った関数に入力を渡し、戻り値を比べる（深い比較） | `check(5000)` → `true` |
| `form` | 画面側：ハンドラー実行後の戻り値・欄の値・メッセージ | onSubmit が `false` を返し、エラーメッセージが1件 |
| `db` | サーバー側：実行後のデータの状態、`gs.info` の出力 | 新しい申請が1件増えている |
| `mustUse` | コードに特定の書き方が含まれるか（正規表現）※任意 | `for` を使っているか |

- 判定結果は「✅ 合格」「❌ どこが違ったか（期待値と実際の値）」を表示。

---

## 7. ServiceNow 練習用の仕組み（簡易版）

> 本物の ServiceNow ではない。公式ドキュメントにある主な動きだけを真似した練習用。
> アプリ内にも「本物とは細かい動きが違うことがあります。仕上げは PDI で確認しよう」と表示する。
> メソッド名・引数は公式リファレンスに合わせる（第10章のリンク）。(要確認：実装前に一度照合する)

### 7-1. 画面側（g_form）
**練習用フォーム：備品購入申請**
| 項目名（name） | 表示名 | 種類 | 初期値 |
|---|---|---|---|
| `requested_for` | 申請者 | 参照（sys_user の sys_id） | `u001`（Taro Shinsei） |
| `item_name` | 品名 | 1行テキスト | 空 |
| `amount` | 金額 | 1行テキスト | 空 |
| `reason` | 理由 | 複数行テキスト | 空 |
| `manager_name` | 上司（表示用） | 1行テキスト・読み取り専用 | 空 |

**使えるメソッド**
| メソッド | 動き |
|---|---|
| `g_form.getValue(name)` | 値を**文字列**で返す（空なら `''`） |
| `g_form.setValue(name, value)` | 値をセット |
| `g_form.clearValue(name)` | 値を空にする |
| `g_form.addInfoMessage(msg)` | フォーム上部にお知らせ |
| `g_form.addErrorMessage(msg)` | フォーム上部にエラー |
| `g_form.clearMessages()` | 上部のお知らせ・エラーを消す (公式) |
| `g_form.showFieldMsg(name, msg, type)` | 欄の下にメッセージ（type：`'info'` / `'error'`） |
| `g_form.hideFieldMsg(name)` | 欄の下のメッセージを消す |
| `g_form.setMandatory(name, bool)` | 必須にする／外す |
| `g_form.setDisplay(name, bool)` | 表示／非表示 |
| `g_form.setReadOnly(name, bool)` | 読み取り専用にする／外す |

**イベントの再現**
| 操作ボタン | 呼ぶもの |
|---|---|
| 「フォームを開く」 | `onLoad()`。さらに各 onChange を `isLoading = true` で呼ぶ（onChange はフォームを開いたときにも動く (公式)） |
| 欄の値を書き換える | その欄の `onChange(control, oldValue, newValue, isLoading=false)`。`control` は `null` でよい |
| 「申請する」 | `onSubmit()`。`false` を返したら「申請を中止しました」。それ以外なら必須チェック → 「申請しました」 |

- 実行方法：Worker 内で「操作を記録する g_form」を用意してハンドラーを実行し、最後のフォームの状態（値・メッセージ・必須など）と戻り値を画面側に返して表示する。

### 7-2. サーバー側（GlideRecord・gs）
**練習用データ**（実物の sc_req_item は金額などを変数で持つが、練習用に列として簡略化している）

`sys_user`
| sys_id | user_name | name | manager |
|---|---|---|---|
| u001 | taro.shinsei | Taro Shinsei | u002 |
| u002 | hanako.joushi | Hanako Joushi | u003 |
| u003 | jiro.bucho | Jiro Bucho | （空） |
| u004 | saburo.it | Saburo IT | u002 |

`sc_req_item`
| sys_id | number | item_name | amount | approval | opened_by |
|---|---|---|---|---|---|
| r001 | RITM0010001 | ノートPC | 150000 | approved | u001 |
| r002 | RITM0010002 | マウス | 3000 | approved | u001 |
| r003 | RITM0010003 | モニター | 35000 | requested | u004 |
| r004 | RITM0010004 | 椅子 | 80000 | rejected | u001 |
| r005 | RITM0010005 | キーボード | 12000 | requested | u001 |
| r006 | RITM0010006 | プリンター | 120000 | approved | u004 |

`incident`（state：1=New、2=In Progress、6=Resolved、7=Closed（要確認））
| sys_id | number | priority | state | short_description | caller_id |
|---|---|---|---|---|---|
| i001 | INC0010001 | 1 | 2 | メールが送れない | u001 |
| i002 | INC0010002 | 3 | 1 | プリンターが動かない | u004 |
| i003 | INC0010003 | 2 | 6 | VPNにつながらない | u001 |
| i004 | INC0010004 | 1 | 1 | システムにログインできない | u004 |
| i005 | INC0010005 | 4 | 7 | 画面が暗い | u001 |

- 値はすべて文字列で保存する（`getValue` は文字列を返す）。比較は、両方が数値として読めるなら数値で比べる。

**GlideRecord（使えるメソッド）**
| メソッド | 動き |
|---|---|
| `new GlideRecord(table)` | テーブルを指定 |
| `addQuery(field, value)` / `addQuery(field, op, value)` | 条件。op は `=` `!=` `>` `>=` `<` `<=` `CONTAINS` `STARTSWITH` `IN` |
| `orderBy(field)` / `orderByDesc(field)` | 並べ替え |
| `setLimit(n)` | 件数の上限 |
| `query()` | 検索を実行 |
| `next()` / `hasNext()` | 次の1件へ／次があるか |
| `get(sys_id)` / `get(field, value)` | 1件取得（見つかれば `true`） |
| `getValue(field)` | 値（文字列、なければ `null`） |
| `getUniqueValue()` | sys_id |
| `getRowCount()` | 件数 |
| `initialize()` → `setValue()` → `insert()` | 新規作成（sys_id を返す） |
| `setValue()` → `update()` | 更新 |
| `deleteRecord()` | 削除 |
| `gr.number` のようなプロパティ読み取り | 文字列を返す簡易対応（本物は GlideElement。違いを注記する） |

**gs**
| メソッド | 動き |
|---|---|
| `gs.info(msg)` / `gs.warn(msg)` / `gs.error(msg)` | ログ欄に出力 |
| `gs.addInfoMessage(msg)` / `gs.addErrorMessage(msg)` | 画面上部のメッセージとして表示 |
| `gs.nil(value)` | 空なら `true` |

**Business Rule の再現**
- ひな形：
  ```javascript
  (function executeRule(current, previous /*null when async*/) {
      // ここに書く
  })(current, previous);
  ```
- 設定欄：テーブル、タイミング（before / after）、操作（insert / update）、対象レコードの値。
- before：`current` の変更はそのまま保存される。`current.setAbortAction(true)` で保存を中止する。
- after：`current` を変えても保存されない（`current.update()` は使わない、と注記）。
- async / display は「説明のみ」（実行の再現はしない）。

### 7-3. Script Include ＋ GlideAjax
- Script Include の設定欄：名前、Client callable（チェックボックス）。
- 書き方：
  ```javascript
  var GetManagerName = Class.create();
  GetManagerName.prototype = Object.extendsObject(AbstractAjaxProcessor, {
      getName: function() {
          var userId = this.getParameter('sysparm_user_id');
          // GlideRecord で上司を探して名前を返す
      },
      type: 'GetManagerName'
  });
  ```
- クライアント側：
  ```javascript
  var ga = new GlideAjax('GetManagerName');
  ga.addParam('sysparm_name', 'getName');
  ga.addParam('sysparm_user_id', g_form.getValue('requested_for'));
  ga.getXMLAnswer(function(answer) {
      g_form.setValue('manager_name', answer);
  });
  ```
- 再現するルール（公式に合わせる）：
  - Script Include の名前とクラス名が一致していないとエラー
  - Client callable にチェックがないとエラー
  - `_` で始まる関数はクライアントから呼べない
- `getXMLAnswer` のコールバックは 300 ミリ秒ほど遅らせて呼ぶ（非同期を体感するため）。

---

## 8. データ保存

- **保存場所**：localStorage（キー：`scriptquest:v1`）に JSON で保存。`schemaVersion` を持たせ、将来の形式変更に備える。
- **保存する内容**：
  ```json
  {
    "schemaVersion": 1,
    "xp": 0,
    "clearedQuests": { "w1-q1": { "clearedAt": "2026-12-12", "noHint": true, "viewedAnswer": false } },
    "daily": { "lastClearedGameDate": "2026-12-11", "streak": 3, "bestStreak": 5, "history": ["2026-12-09", "2026-12-10", "2026-12-11"] },
    "practice": { "js": "…", "client": "…", "server": "…", "ajax": { "include": "…", "client": "…" }, "snippets": [] },
    "settings": { "fontSize": "M", "symbolBar": true }
  }
  ```
- **iPhone での注意**：Safari では、7日間そのサイトを使わないと保存データが消えることがある。ただし、ホーム画面に追加したWebアプリはこのルールの対象外。(公式：WebKit)
  - → 初回起動時に「ホーム画面に追加して使ってね」と案内する。
- **バックアップ**：記録画面から JSON の書き出し（ファイル保存・コピー）と読み込みができるようにする。(提案)

---

## 9. 問題データの形式

`src/content/worlds/w1.json` のようにワールドごとに1ファイル。あとから問題を足しやすくする。

```json
{
  "id": "w1",
  "name": "はじまりの村",
  "theme": "JavaScript の基本",
  "quests": [
    {
      "id": "w1-q1",
      "title": "はじめての呪文",
      "goal": "console.log で文字や数値を結果欄に出せるようになる",
      "mode": "js",
      "lesson": [
        { "text": "console.log() は、かっこの中身を結果欄に出す命令です。", "code": "console.log(\"こんにちは\");" },
        { "text": "文字は \" \" か ' ' で囲みます。数値は囲みません。計算もできます。", "code": "console.log(123);\nconsole.log(1 + 2);" },
        { "text": "文の終わりには ; （セミコロン）を付けます。", "code": "console.log(\"冒険へ\");" }
      ],
      "mini": [
        {
          "type": "choice",
          "q": "console.log(\"3 + 4\"); の結果は？",
          "options": ["7", "3 + 4", "エラー"],
          "answer": 1,
          "explain": "\" \" で囲むと文字として扱われるので、計算されずにそのまま表示されます。",
          "daily": true
        },
        {
          "type": "fill",
          "q": "結果欄に「やあ」と出したい。空欄に入るのは？",
          "code": "console.___(\"やあ\");",
          "options": ["log", "print", "show"],
          "answer": 0,
          "explain": "結果欄（コンソール）に出すのは console.log です。",
          "daily": true
        },
        {
          "type": "order",
          "q": "「1」→「2」の順に表示されるように並べよう",
          "lines": ["console.log(2);", "console.log(1);"],
          "answerOrder": [1, 0],
          "explain": "コードは上から順に実行されます。"
        }
      ],
      "task": {
        "q": "1行目に「冒険をはじめる」、2行目に数値の 2026 を表示しよう",
        "starter": "// ここに書こう\n",
        "tests": [
          { "type": "output", "expected": ["冒険をはじめる", "2026"] },
          { "type": "mustUse", "pattern": "console\\.log" }
        ],
        "hints": [
          "console.log を2回使います。",
          "文字は \" \" で囲み、数値は囲みません。"
        ],
        "answer": "console.log(\"冒険をはじめる\");\nconsole.log(2026);",
        "daily": false
      },
      "realDiff": null,
      "refs": ["https://developer.mozilla.org/ja/docs/Learn_web_development/Core/Scripting/What_is_JavaScript"]
    }
  ]
}
```

- `mode`：`js` / `client` / `server` / `br`（Business Rule）/ `ajax`
- `realDiff`：ServiceNow クエストで「本物との違い」を書く欄（W5 以降は必須）
- `refs`：参考にした公式ドキュメントの URL（W5 以降は必須）
- **問題文の作成ルール**：説明は短く、1カードに1つのことだけ。ServiceNow の説明は第10章の公式ドキュメントに合わせ、推測で書かない。

---

## 10. 開発の進め方（フェーズ）

各フェーズの終わりに、スマホ（iPhone の Safari ＋ ホーム画面追加）で動作確認する。

| フェーズ | 作るもの | 完了の条件 |
|---|---|---|
| 1 | 画面の骨組み（4タブ）、CodeMirror ＋ 記号バー、Worker での実行・2秒停止・出力表示、W1〜W2 の問題、XP・レベル、保存、PWA・GitHub Pages | w1-q1 をスマホでクリアでき、XP が増え、再起動しても残る。`while(true){}` を実行しても2秒で止まる |
| 2 | W3〜W4、デイリー（朝4時区切り・連続日数）、称号、記録画面、練習場（JS モード） | 3:59 と 4:00 で日付が切り替わることをテストで確認。デイリーが同じ日は同じ問題 |
| 3 | 画面側の練習用 g_form、練習場（画面側モード）、W5 | 「フォームを開く」で onLoad と onChange（isLoading=true）が動く。onSubmit が false で申請中止 |
| 4 | サーバー側の練習用 GlideRecord・gs・Business Rule、Script Include ＋ GlideAjax、W6〜W7、最終決戦、バックアップの書き出し・読み込み | 最終決戦の5条件がすべて判定できる。書き出したデータを読み込むと元に戻る |

- テスト：日付計算（朝4時区切り）、XP・レベル計算、練習用 GlideRecord の検索条件は、自動テスト（Vitest など）を書く。(提案)

---

## 11. フォルダ構成（案）

```
/
├─ index.html
├─ vite.config.js
├─ public/            … アイコン、manifest
├─ src/
│  ├─ main.js
│  ├─ ui/             … map.js, quest.js, daily.js, practice.js, records.js
│  ├─ editor/         … codemirror.js, symbolBar.js
│  ├─ runner/         … runner.worker.js, runCode.js, format.js, errorsJa.js
│  ├─ mock-servicenow/… gform.js, glideRecord.js, gs.js, businessRule.js, glideAjax.js, scriptInclude.js, sampleData.js
│  ├─ game/           … xp.js, levels.js, titles.js, daily.js, unlock.js, gameDate.js
│  ├─ storage/        … store.js, backup.js
│  └─ content/worlds/ … w1.json 〜 w7.json, final.json（scripts/content から作る）
├─ scripts/content/   … 問題データの元（w1.mjs 〜 final.mjs）。npm run content で JSON を作り直す
└─ SPEC.md
```

---

## 12. 参考（公式ドキュメント）

### JavaScript・Web
- JavaScript とは（MDN）：https://developer.mozilla.org/ja/docs/Learn_web_development/Core/Scripting/What_is_JavaScript
- Web Worker の使い方（MDN）：https://developer.mozilla.org/ja/docs/Web/API/Web_Workers_API/Using_web_workers
- Worker.terminate()（MDN）：https://developer.mozilla.org/docs/Web/API/Worker/terminate
- CodeMirror：https://codemirror.net/
- @codemirror/view 変更履歴：https://cdn.jsdelivr.net/npm/@codemirror/view@6.43.0/CHANGELOG.md
- Monaco Editor（モバイル非対応の記載）：https://microsoft.github.io/monaco-editor
- WebKit の追跡防止（ホーム画面Webアプリの扱い）：https://webkit.org/tracking-prevention/

### ServiceNow
- Client scripts：https://www.servicenow.com/docs/r/api-reference/scripts/client-scripts.html
- Client script のベストプラクティス：https://www.servicenow.com/docs/r/api-reference/scripts/client-script-best-practices.html
- GlideForm (g_form) - Client：https://www.servicenow.com/docs/r/api-reference/c_GlideFormAPI.html
- Business rules：https://www.servicenow.com/docs/r/api-reference/business-rules-classic/c_BusinessRules.html
- GlideRecord - Global：https://www.servicenow.com/docs/r/api-reference/server-api-reference/c_GlideRecordAPI.html
- Querying tables in script：https://www.servicenow.com/docs/r/api-reference/scripts/c_UsingGlideRecordToQueryTables.html
- Script includes：https://www.servicenow.com/docs/r/api-reference/scripts/c_ScriptIncludes.html
- GlideAjax - Client：https://www.servicenow.com/docs/r/api-reference/c_GlideAjaxAPI.html
- GlideAjax と Script Include（AJAX）：https://www.servicenow.com/docs/r/api-reference/scripts/p_AJAX.html
- JavaScript modes（ES12 / ES5）：https://www.servicenow.com/docs/r/api-reference/scripts/c_JS_modes.html

---

## 13. 未決定のこと

- ~~アプリ名~~ → 「スクリプトクエスト」に決定（2026-12-11）
- 画面の色・デザインの方向性（RPG 風の地図の見た目）→ **仮決定**：夜の冒険地図（濃い藍色の背景＋金色のアクセント）。変えたい場合は `src/styles/main.css` の先頭の色の変数を直す（2026-12-12）
- 音を付けるかどうか → **仮決定**：付けない（電車などで使うことを考えて）。必要になったら追加する（2026-12-12）

---

## 14. 実装で決めたこと・追加したこと（2026-12-12）

作りながら決めたこと。上の章と食いちがう場合は、この章が新しい。

### 14-1. 問題データ（第9章への追加）
- 問題データの元は `scripts/content/*.mjs`（コードをそのまま書けるので読みやすい）。`npm run content` で `src/content/worlds/*.json` を作り直す。JSON を直接直した場合は、次に `npm run content` を実行すると上書きされるので注意。
- `mode` に **`include`**（Script Include ＋ サーバー側スクリプト）を追加（W7-q1 で使う）。
- クエスト：`summary`（地図に出す一言）、`column`（最後の説明カードに出すコラム `{ title, text }`）を追加。
- 説明カード：`note`（補足）、`mode`（そのカードだけ別の種類で動かす）、`run`（動かす条件：`formValues` / `actions` / `onChangeField` / `include` / `br`）、`includeCode`（Script Include のコード）、`runnable: false`（▶ 動かす を出さない）、`expectError` / `expectTimeout`（エラー・時間切れになるのが正しい例）を追加。
- ミニ問題：`mono: true`（選択肢をコードの書体で出す）を追加。選択式・穴埋めの選択肢と、並べ替えの行は、表示のたびに並べ替える。
- コード課題：
  - `starter` / `answer` は、`ajax` / `include` のときは `{ include, client }` / `{ include, server }` の形。
  - `include`（Script Include の設定の初期値 `{ name, clientCallable }`）、`answerInclude`（模範解答の設定）、`onChangeField`（onChange が見張る欄）、`br`（Business Rule の設定 `{ table, when, operation }`）を追加。
  - `parts`：最終決戦のように、いくつかのパートに分かれた課題（パートごとに `title` / `q` / `mode` / `starter` / `tests` / `answer`）。
- テストの種類：
  - `output`：表示された行（console.log / gs.info）。`globals` で変数に値を入れて、いろいろな値で試せる（W2〜W3。課題の中でその変数を自分で作ると不合格にして、理由を表示する）
  - `function`：関数を呼んで戻り値を確かめる（`fn` / `args` / `expected`。W4）
  - `form`：フォームを開く・欄を変える・申請する（`formInit` / `steps` / `expect`。`expect` には `values` / `infoMessages` / `errorMessages` / `messageIncludes` / `fieldMsg` / `submitted` / `returnValue` / `mandatory` / `readOnly` / `display`）
  - `db`：サーバー側の結果（`expect` には `logs` / `logsInclude` / `aborted` / `errorMessages` / `infoMessages` / `count` / `record`。BR では `record` で保存しようとする値を渡す）
  - `mustUse` / `mustNotUse`：書き方の確認（コメントは除いて調べる。`editor` で欄を指定できる）
- `daily: true` のミニ問題・コード課題が、デイリーの出題の候補になる。

### 14-2. 保存データ（第8章への追加）
- `daily.todayPick`：その日に選んだデイリーの問題（同じ日は同じ問題にするため）
- `practice.br`（BR のコード）、`practice.options`（練習場の選択：モード・onChange の欄・BR の設定など）、`practice.db`（練習場の練習用データベース。null なら初期状態）
- `settings.installTipDismissed`：「ホーム画面に追加」の案内を閉じたか

### 14-3. 画面・動き
- エディタ：CodeMirror の basicSetup から、**入力補完と折りたたみを外した**（スマホで Enter キーや表示のじゃまになるため）。自動でかっこを閉じる機能はあり。
- SyntaxError のときは、かっこの数を数えて「{ が1個多い（閉じ忘れ？）」のようなヒントを出し、だいたいの行に印を付ける。
- 判定の途中で時間切れ（無限ループ）になったら、残りのテストは動かさない（2秒ずつ待たせないため）。
- サーバー側の実行結果の下に「練習用データの変化」（追加・変更・削除されたレコード）を出す。クエストでは毎回初期状態から、練習場では続きから。
- 練習場の AJAX のひな形は、onLoad と onChange（申請者）の両方で上司の名前を出す形。
- Script Include の関数名は、仕様の例の `getName` ではなく **`getManagerName`** にした（`AbstractAjaxProcessor` 側にも同じような名前の関数がある可能性があり、本物で重なるのを避けるため。未確認なので、アプリでは理由を断定して教えない）。
- ServiceNow のクエスト（W5 以降）のコード例は、公式のサンプルに合わせて `var` で書く。

