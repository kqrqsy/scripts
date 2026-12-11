# スクリプトクエスト

JavaScript の基本と、ServiceNow のスクリプト（画面側・サーバー側）を、RPG のクエスト形式で学ぶ自分専用のスマホアプリ（PWA）です。
仕様は [SPEC.md](SPEC.md)、開発のルールは [CLAUDE.md](CLAUDE.md) にあります。

※ ServiceNow の部分は練習用の簡易版です（本物の ServiceNow ではありません）。仕上げは PDI（個人用の開発インスタンス）で確認しましょう。

## よく使うコマンド

| やりたいこと | コマンド |
|---|---|
| 最初に1回だけ：必要なものを入れる | `npm install` |
| 手元で動かす（PCとスマホで確認） | `npm run dev` |
| テストを実行する | `npm test` |
| 公開用にビルドする | `npm run build` |
| 問題データ（JSON）を作り直す | `npm run content` |
| アイコン（`public/icon.svg`）を変えたあと、PNGを作り直す | `npm run icons` |

## 問題を直す・足す

1. `scripts/content/` の中の、そのワールドのファイル（例：`w5.mjs`）を直す
2. `npm run content` を実行する → `src/content/worlds/*.json` が作り直される
3. `npm test` を実行する
   - 「模範解答が合格するか」「最初のコード（ひな形）のままでは不合格になるか」「説明のコード例がエラーなく動くか」を自動で確かめます

※ `src/content/worlds/*.json` を直接直しても動きますが、次に `npm run content` を実行すると上書きされます。

## 同じWi-Fiのスマホで確認する

1. PCで `npm run dev` を実行する
2. 表示される `Network: http://192.168.x.x:5173/` のアドレスを、スマホのブラウザで開く
   - PCとスマホが同じWi-Fiにつながっている必要があります
   - Windowsで「ファイアウォール」の確認が出たら、「プライベートネットワーク」を許可します
3. この方法では、ホーム画面への追加（PWAのインストール）は試せません（HTTPSではないため）

## GitHub Pages で公開する（最初の1回だけの設定）

1. GitHub で新しいリポジトリを作る（例：`scriptquest`。無料プランで Pages を使うには Public にする）
   - リポジトリ名は英数字にしておくと、アドレスが分かりやすくなります
2. このフォルダをそのリポジトリにつなぎ、`main` ブランチを push する
   ```
   git remote add origin https://github.com/ユーザー名/scriptquest.git
   git push -u origin main
   ```
3. GitHub のリポジトリ画面で「Settings」→「Pages」を開き、「Source」を **GitHub Actions** にする
4. 「Actions」タブで「GitHub Pages に公開」が緑色のチェックになるまで待つ（数分）
5. `https://ユーザー名.github.io/scriptquest/` をスマホの Safari で開く
6. 共有ボタン →「ホーム画面に追加」で、アプリとして使えるようになる

2回目からは、`main` に push するだけで自動で公開されます（公開の前にテストが動き、失敗したら公開されません）。

## データについて

- 進み具合（レベル・クリア記録・デイリー・練習場のコード・設定）は、その端末のブラウザの中（localStorage）だけに保存されます。サーバーには送りません。
- iPhone の Safari では、7日間使わないと保存データが消えることがあります。**ホーム画面に追加して使えば、このルールの対象外**です。
- 機種変更やもしものときのために、「記録」タブの「データのバックアップ」で書き出しておけます。

## 参考にした公式ドキュメント

SPEC.md の「12. 参考（公式ドキュメント）」を見てください。各クエストの最後にも、そのクエストで参考にしたページのリンクがあります。
