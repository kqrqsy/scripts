import { code, MDN } from './lib.mjs';

export default {
  id: 'w1',
  label: 'W1',
  name: 'はじまりの村',
  theme: 'JavaScript の基本',
  icon: '🏡',
  intro: '冒険のはじまり。結果を表示する呪文、値を入れておく袋、値の種類、計算を覚えよう。',
  quests: [
    {
      id: 'w1-q1',
      title: 'はじめての呪文',
      summary: 'console.log、文字列と数値の出力、;',
      goal: 'console.log で文字や数値を結果欄に出せるようになる',
      mode: 'js',
      lesson: [
        { text: '`console.log()` は、かっこの中身を**結果欄**に出す命令です。「▶ 動かす」を押してみよう。', code: code`console.log("こんにちは");` },
        { text: '文字は `" "` か `\' \'` で囲みます（**文字列**）。数値は囲みません。数値なら計算もできます。', code: code`
          console.log("冒険者");
          console.log(123);
          console.log(1 + 2);` },
        { text: '文の終わりには `;`（セミコロン）を付けます。コードは**上から順に**1行ずつ実行されます。', code: code`
          console.log("1ばんめ");
          console.log("2ばんめ");
          console.log("3ばんめ");` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`console.log("3 + 4");`, options: ['7', '3 + 4', 'エラー'], answer: 1, explain: '`" "` で囲むと文字として扱われるので、計算されずにそのまま表示されます。', daily: true },
        { type: 'fill', q: '結果欄に「やあ」と出したい。空欄に入るのは？', code: 'console.___("やあ");', options: ['log', 'print', 'show'], answer: 0, explain: '結果欄（コンソール）に出すのは `console.log` です。', daily: true },
        { type: 'order', q: '「1」→「2」の順に表示されるように並べよう', lines: ['console.log(2);', 'console.log(1);'], answerOrder: [1, 0], explain: 'コードは上から順に実行されます。', daily: true },
      ],
      task: {
        q: '1行目に「冒険をはじめる」、2行目に数値の 2026 を表示しよう。',
        starter: '// ここに書こう\n',
        tests: [
          { type: 'output', expected: ['冒険をはじめる', '2026'] },
          { type: 'mustUse', pattern: 'console\\.log', label: 'console.log を使っている', message: 'console.log を使って表示しよう' },
        ],
        hints: ['console.log を2回使います。', '文字は `" "` で囲み、数値は囲みません。'],
        answer: code`
          console.log("冒険をはじめる");
          console.log(2026);`,
        daily: false,
      },
      realDiff: null,
      refs: ['https://developer.mozilla.org/ja/docs/Learn_web_development/Core/Scripting/What_is_JavaScript'],
    },
    {
      id: 'w1-q2',
      title: '道具袋',
      summary: '変数 let / const / var の違い',
      goal: '変数を作って値を入れ、let と const を使い分けられるようになる',
      mode: 'js',
      lesson: [
        { text: '**変数**は、値に名前を付けて入れておく「袋」です。`let 名前 = 値;` で作ります。`let` の袋は、あとから入れ直せます。', code: code`
          let gold = 100;
          console.log(gold);
          gold = 150;
          console.log(gold);` },
        { text: '`const` で作った袋は**入れ直せません**。入れ直そうとすると TypeError になります。「▶ 動かす」で確かめよう。', code: code`
          const hero = "アレン";
          console.log(hero);
          hero = "ボブ";`, expectError: true },
        { text: '`var` は古い書き方です。ServiceNow のスクリプトやサンプルでは、今も `var` をよく見かけます（古い書き方で動く場所があるため）。', code: code`
          var potion = 3;
          potion = potion - 1;
          console.log(potion);` },
        { text: '使い分けの目安：変わらない値は `const`、あとで入れ直すなら `let`。ServiceNow のコードを読むときは `var` も「let のようなもの」と思って読めば OK です。', code: code`
          const TAX_RATE = 0.1;
          let price = 1000;
          price = price + price * TAX_RATE;
          console.log(price);` },
      ],
      mini: [
        { type: 'choice', q: 'あとで値を入れ直す予定の変数を作るのに、いちばん合うのは？', options: ['const', 'let', '変数は入れ直せない'], answer: 1, explain: '`let` で作った変数は入れ直せます。`const` は入れ直せません。', daily: true },
        { type: 'choice', q: '次のコードを実行するとどうなる？', code: code`
          const level = 1;
          level = 2;`, options: ['level が 2 になる', 'エラーになる（TypeError）', 'level は 1 のまま、何も起きない'], answer: 1, explain: '`const` の変数に入れ直そうとすると TypeError になります。', daily: true },
        { type: 'fill', q: '変わらない値（税率）を入れる変数を作りたい。空欄に入るのは？', code: '___ TAX_RATE = 0.1;', options: ['const', 'let', 'console'], answer: 0, explain: '変わらない値には `const` を使います。' },
      ],
      task: {
        q: '宿屋の名前 `"ほしぞら亭"` を `const` の変数 `innName` に入れて表示しよう。次に、所持金 `gold` を `let` で作って 100 を入れ、30 使ったあと（`gold = gold - 30;`）の `gold` を表示しよう。\n\n結果欄は「ほしぞら亭」「70」の2行になります。',
        starter: '// 宿屋の名前を const で作って表示\n\n// 所持金を let で作って、30 使ってから表示\n',
        tests: [
          { type: 'output', expected: ['ほしぞら亭', '70'] },
          { type: 'mustUse', pattern: 'const\\s+innName', label: 'innName を const で作っている', message: '宿屋の名前は const で作ろう' },
          { type: 'mustUse', pattern: 'let\\s+gold', label: 'gold を let で作っている', message: '所持金は let で作ろう' },
        ],
        hints: ['`const innName = "ほしぞら亭";` のように作ります。', '`let gold = 100;` → `gold = gold - 30;` → `console.log(gold);` の順です。'],
        answer: code`
          const innName = "ほしぞら亭";
          console.log(innName);
          let gold = 100;
          gold = gold - 30;
          console.log(gold);`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Statements/let'), MDN('Reference/Statements/const'), MDN('Reference/Statements/var')],
    },
    {
      id: 'w1-q3',
      title: 'アイテムの種類',
      summary: 'データ型（数値・文字列・真偽値・undefined・null）、typeof',
      goal: '値の種類（データ型）を知り、typeof で調べられるようになる',
      mode: 'js',
      lesson: [
        { text: '値には**種類**（データ型）があります。数値 `100`、文字列 `"薬草"`、真偽値（正しいか正しくないか）`true` / `false`。', code: code`
          console.log(100);
          console.log("薬草");
          console.log(true);` },
        { text: '`typeof 値` で種類を調べられます。数値は `number`、文字列は `string`、真偽値は `boolean`。', code: code`
          console.log(typeof 100);
          console.log(typeof "薬草");
          console.log(typeof true);` },
        { text: '`undefined` は「まだ何も入っていない」、`null` は「わざと空にした」という意味です。`typeof null` が `object` になるのは、JavaScript の昔からのクセです。', code: code`
          let item;
          console.log(item);
          console.log(typeof item);
          let box = null;
          console.log(box);
          console.log(typeof box);` },
        { text: '`"100"`（文字列）と `100`（数値）は、見た目が似ていても**別の種類**です。ServiceNow の画面側では、欄の値が文字列で返ってくるので、ここは大事なポイントです。', code: code`
          console.log(typeof "100");
          console.log(typeof 100);` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`console.log(typeof "42");`, options: ['number', 'string', 'boolean'], answer: 1, explain: '`" "` で囲まれているので文字列（string）です。', daily: true },
        { type: 'choice', q: '次のコードの結果は？', code: code`
          let x;
          console.log(x);`, options: ['null', 'undefined', '0'], answer: 1, explain: '何も入れていない変数は `undefined` です。', daily: true },
        { type: 'fill', q: '値の種類を調べたい。空欄に入るのは？', code: 'console.log(___ true);', options: ['typeof', 'type', 'kind'], answer: 0, explain: '種類を調べるのは `typeof` です。' , daily: true },
      ],
      task: {
        q: '`typeof` を使って、次の4つの値の種類を順に表示しよう：`2026`、`"勇者"`、`false`、`undefined`\n\n結果欄は「number」「string」「boolean」「undefined」になります。',
        starter: '// typeof を4回使おう\n',
        tests: [
          { type: 'output', expected: ['number', 'string', 'boolean', 'undefined'] },
          { type: 'mustUse', pattern: '(typeof[\\s\\S]*){4}', label: 'typeof を4回使っている', message: '文字を直接書かずに、typeof を4回使って調べよう' },
        ],
        hints: ['`console.log(typeof 2026);` のように書きます。', '`undefined` もそのまま `typeof undefined` と書けます。'],
        answer: code`
          console.log(typeof 2026);
          console.log(typeof "勇者");
          console.log(typeof false);
          console.log(typeof undefined);`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Operators/typeof'), MDN('Guide/Grammar_and_types')],
    },
    {
      id: 'w1-q4',
      title: '宿屋の計算',
      summary: '算術演算子、文字列の連結、テンプレートリテラル',
      goal: '計算と、文字と値をつなげた表示ができるようになる',
      mode: 'js',
      lesson: [
        { text: '計算の記号（**算術演算子**）：`+` たす、`-` ひく、`*` かける、`/` わる、`%` わり算のあまり。', code: code`
          console.log(10 + 3);
          console.log(10 - 3);
          console.log(10 * 3);
          console.log(10 / 4);
          console.log(10 % 3);` },
        { text: '文字列に `+` を使うと**つながります**（連結）。文字列と数値を `+` すると、数値も文字としてつながるので注意。', code: code`
          console.log("宿代は" + 50 + "ゴールド");
          console.log("1" + 2);
          console.log(1 + 2);` },
        { text: '**テンプレートリテラル**：`` ` ``（バッククォート）で囲み、`${ }` の中に変数や計算を書くと、その値が入ります。', code: code`
          const price = 50;
          const nights = 3;
          console.log(\`宿代は \${price * nights} ゴールド\`);` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`console.log("5" + 3);`, options: ['8', '53', 'エラー'], answer: 1, explain: '文字列 `"5"` に `+` すると、3 も文字としてつながって `53` になります。', daily: true },
        { type: 'choice', q: '`10 % 4` の結果は？', options: ['2', '2.5', '40'], answer: 0, explain: '`%` はわり算のあまり。10 ÷ 4 = 2 あまり 2 です。', daily: true },
        { type: 'fill', q: '「価格は 120 円」と表示したい。空欄に入るのは？', code: 'const p = 120;\nconsole.log(`価格は ___ 円`);', options: ['${p}', '{p}', '$p'], answer: 0, explain: 'テンプレートリテラルでは `${変数}` と書きます。', daily: true },
      ],
      task: {
        q: '宿代は1泊 `price`（80 ゴールド）、泊まる日数は `nights`（3 泊）です。合計を計算して、**テンプレートリテラル**で「合計は 240 ゴールド」と表示しよう。',
        starter: 'const price = 80;\nconst nights = 3;\n\n// テンプレートリテラル（` `）で表示しよう\n',
        tests: [
          { type: 'output', expected: ['合計は 240 ゴールド'] },
          { type: 'mustUse', pattern: '`[^`]*\\$\\{[^`]*`', label: 'テンプレートリテラルを使っている', message: '` ` で囲み、${ } を使って書こう' },
          { type: 'mustUse', pattern: 'price\\s*\\*\\s*nights|nights\\s*\\*\\s*price', label: 'price と nights をかけ算している', message: '240 を直接書かずに、price * nights で計算しよう' },
        ],
        hints: ['合計は `price * nights` で計算できます。', '`console.log(`合計は ${price * nights} ゴールド`);` の形です。'],
        answer: 'const price = 80;\nconst nights = 3;\nconsole.log(`合計は ${price * nights} ゴールド`);',
        daily: true,
      },
      realDiff: null,
      refs: [MDN('Guide/Expressions_and_operators'), MDN('Reference/Template_literals')],
    },
    {
      id: 'w1-boss',
      title: '村の門番',
      summary: '所持金と買い物の計算をして結果を出力',
      goal: '変数・計算・表示を組み合わせて、買い物の計算ができるようになる',
      mode: 'js',
      lesson: [
        { text: 'ボス戦の前に、ここまでのまとめ。変数に値を入れ、計算し、テンプレートリテラルで表示します。', code: code`
          const gold = 500;
          const swordPrice = 300;
          const rest = gold - swordPrice;
          console.log(\`のこり \${rest} ゴールド\`);` },
        { text: '計算の順番：`*` と `/` は、`+` と `-` より**先に**計算されます。先に計算したいところは `( )` で囲みます。', code: code`
          console.log(100 + 50 * 2);
          console.log((100 + 50) * 2);` },
      ],
      mini: [
        { type: 'choice', q: '`100 + 50 * 2` の結果は？', options: ['300', '200', '150'], answer: 1, explain: '`*` が先なので、50 * 2 = 100、そこに 100 をたして 200 です。', daily: true },
        { type: 'order', q: 'ポーション2個の代金を払ったあとの所持金を表示する。正しい順に並べよう', lines: ['const gold = 200;', 'const potion = 30;', 'const rest = gold - potion * 2;', 'console.log(`のこり ${rest}`);'], answerOrder: [0, 1, 2, 3], explain: '使う変数は、使う前に作っておきます。作る → 計算 → 表示 の順です。', daily: true },
        { type: 'fill', q: '所持金 `gold` から 30 を減らして入れ直したい。空欄に入るのは？', code: 'gold = gold ___ 30;', options: ['-', '+', '*'], answer: 0, explain: '減らすのは `-` です。右側を計算してから、左の変数に入れ直します。' },
      ],
      task: {
        q: '門番に通行料を払おう。所持金 `gold` は 1000。剣 `sword`（450）と盾 `shield`（300）を1つずつ、ポーション `potion`（30）を **3個** 買います。\n\n次の2行を表示しよう。\n1行目：`買い物の合計：840`\n2行目：`のこり：160`',
        starter: 'const gold = 1000;\nconst sword = 450;\nconst shield = 300;\nconst potion = 30;\n\n// 買い物の合計を計算しよう\n\n// のこりを計算しよう\n\n// 2行を表示しよう\n',
        tests: [
          { type: 'output', expected: ['買い物の合計：840', 'のこり：160'] },
          { type: 'mustUse', pattern: 'potion\\s*\\*\\s*3|3\\s*\\*\\s*potion', label: 'ポーション3個を potion * 3 で計算している', message: '840 や 160 を直接書かずに、変数で計算しよう（ポーションは potion * 3）' },
          { type: 'mustUse', pattern: 'gold\\s*-', label: 'gold から引き算している', message: 'のこりは gold から合計を引いて計算しよう' },
        ],
        hints: ['合計は `sword + shield + potion * 3` です。', '`const total = sword + shield + potion * 3;` と `const rest = gold - total;` を作って、`console.log(`買い物の合計：${total}`);` のように表示します。'],
        answer: 'const gold = 1000;\nconst sword = 450;\nconst shield = 300;\nconst potion = 30;\n\nconst total = sword + shield + potion * 3;\nconst rest = gold - total;\n\nconsole.log(`買い物の合計：${total}`);\nconsole.log(`のこり：${rest}`);',
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Guide/Expressions_and_operators')],
    },
  ],
};
