# CLAUDE.md — スクリプトクエスト 開発ルール

このリポジトリは、JavaScript と ServiceNow のスクリプトを学ぶ個人用アプリ「スクリプトクエスト」です。仕様は `SPEC.md` が正本です（実装で決めたことは §14）。

## 進め方

- 作業前に `SPEC.md` を読む。仕様を変えたら `SPEC.md` も更新する
- 説明・コメント・UIの文言は日本語にする。開発者は初心者寄りなので、手順は番号付きで丁寧に書く
- 作業の終わりには、次の2つを書いて報告する
  - スマホ（iPhone の Safari ＋ ホーム画面追加）で確認する手順
  - 動作確認のチェックリスト

## 技術スタック

| 用途 | 使うもの |
|---|---|
| 言語・UI | JavaScript（フレームワークなし）、Vite |
| エディタ | CodeMirror 6（`@codemirror/view` は 6.43.0 以上） |
| コードの実行 | Web Worker（実行のたびに作り、2秒で止める） |
| PWA化 | vite-plugin-pwa |
| 保存 | localStorage（キー `scriptquest:v1`） |
| テスト | Vitest |
| 公開 | GitHub Pages（GitHub Actions） |

## 必ず守ること

### 問題データ
- 問題データの元は `scripts/content/*.mjs`。直したら `npm run content` で JSON を作り直し、`npm test` を通す
- ServiceNow の説明は、公式ドキュメントで確かめたことだけを書く。推測や記憶で断定しない
- ServiceNow のクエスト（W5 以降）には、`realDiff`（本物との違い）と `refs`（公式ドキュメントの URL）を必ず付ける
- 練習用の g_form / GlideRecord / gs などにない機能を、問題で使わない（使うなら先に練習用の部品に足す）

### 日付・数値
- 1日の区切り（朝4:00）は `src/game/gameDate.js` の1か所にまとめる
- XP・レベルの数値は `src/game/xp.js`・`src/game/levels.js` に集める

### データ
- ユーザーのデータを外部に送らない（外部への通信はしない）
- 保存データの形を変えるときは `SCHEMA_VERSION` を上げて、`src/storage/store.js` の `migrate` で古いデータを変換する

## テスト

次は Vitest で自動テストを書いてある。変えたら必ず `npm test` を通す。

- 日付計算（朝4時区切り）、XP・レベル、解放条件、デイリーの出題と連続日数
- 練習用 GlideRecord の検索条件、コードの実行（エンジン）、自動判定
- 保存データの読み込み・バックアップ
- 問題データ（模範解答は合格・ひな形は不合格・説明のコード例が動く・全36クエスト・最大1,190 XP）

## コミット

- 小さい単位でコミットする
- コミットメッセージは日本語でよい
