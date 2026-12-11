import { code, MDN } from './lib.mjs';

const G = '// テストのたびに、いろいろな値が入ります（自分で作らないでね）';

export default {
  id: 'w3',
  label: 'W3',
  name: 'くり返しの洞窟',
  theme: '繰り返しと配列',
  icon: '⛰️',
  intro: 'こだまの響く洞窟。同じことを何度もくり返す方法と、たくさんの値をまとめる「配列」を覚えよう。',
  quests: [
    {
      id: 'w3-q1',
      title: 'こだま',
      summary: 'for 文',
      goal: 'for 文で、決まった回数のくり返しを書けるようになる',
      mode: 'js',
      lesson: [
        { text: '`for` は決まった回数くり返す文です。`( )` の中は3つ：①はじめ `let i = 0` ②続ける条件 `i < 3` ③1回ごとにすること `i++`（i を1増やす）。', code: code`
          for (let i = 0; i < 3; i++) {
            console.log(i);
          }` },
        { text: 'はじめの値や条件を変えると、回数や数え方が変わります。`i++` は `i = i + 1` の短い書き方です。', code: code`
          for (let i = 1; i <= 5; i++) {
            console.log(\`こだま \${i} 回目\`);
          }` },
        { text: 'くり返しで**合計**を作る形：ループの外で変数を作り、ループの中で足していきます。', code: code`
          let total = 0;
          for (let i = 1; i <= 10; i++) {
            total = total + i;
          }
          console.log(total);` },
      ],
      mini: [
        { type: 'choice', q: '次のコードは何行表示する？', code: code`
          for (let i = 0; i < 3; i++) {
            console.log(i);
          }`, options: ['2行', '3行', '4行'], answer: 1, explain: 'i が 0, 1, 2 のときに表示して、3 になったら `i < 3` が false なので終わります。', daily: true },
        { type: 'fill', q: '1 から 5 まで（5 もふくめて）表示したい。空欄は？', code: 'for (let i = 1; i ___ 5; i++) {\n  console.log(i);\n}', options: ['<=', '<', '>='], answer: 0, explain: '5 もふくめるので「以下」の `<=` です。', daily: true },
        { type: 'order', q: '1〜3 の合計を表示する。正しく並べよう', lines: ['let total = 0;', 'for (let i = 1; i <= 3; i++) {', '  total = total + i;', '}', 'console.log(total);'], answerOrder: [0, 1, 2, 3, 4], explain: '合計の変数はループの前に作り、表示はループが終わってからです。' },
      ],
      task: {
        q: '`n`（数値）回だけ `やっほー` と表示し、最後に `こだまが n 回返ってきた`（n には数）と表示しよう。\n例：n が 3 なら「やっほー」×3行、そして「こだまが 3 回返ってきた」。',
        starter: `${G}\n// n は数値です（例：3）\n\n`,
        tests: [
          { type: 'output', globals: { n: 3 }, expected: ['やっほー', 'やっほー', 'やっほー', 'こだまが 3 回返ってきた'] },
          { type: 'output', globals: { n: 1 }, expected: ['やっほー', 'こだまが 1 回返ってきた'] },
          { type: 'output', globals: { n: 0 }, expected: ['こだまが 0 回返ってきた'] },
          { type: 'mustUse', pattern: '\\bfor\\s*\\(', label: 'for 文を使っている', message: 'for 文を使って書こう' },
        ],
        hints: ['`for (let i = 0; i < n; i++) { … }` で n 回くり返します。', '最後の行はループの**外**で、`console.log(`こだまが ${n} 回返ってきた`);` です。'],
        answer: 'for (let i = 0; i < n; i++) {\n  console.log("やっほー");\n}\nconsole.log(`こだまが ${n} 回返ってきた`);',
        daily: true,
      },
      realDiff: null,
      refs: [MDN('Reference/Statements/for'), MDN('Guide/Loops_and_iteration')],
    },
    {
      id: 'w3-q2',
      title: '終わらない道',
      summary: 'while、無限ループの怖さ',
      goal: 'while 文を書けて、無限ループにならない書き方がわかるようになる',
      mode: 'js',
      lesson: [
        { text: '`while (条件) { … }` は、条件が `true` の**あいだ**くり返します。', code: code`
          let hp = 3;
          while (hp > 0) {
            console.log(\`HP: \${hp}\`);
            hp = hp - 1;
          }
          console.log("休憩しよう");` },
        { text: '条件がずっと `true` のままだと、永遠に終わらない**無限ループ**になります。このアプリは2秒で止めますが、本物のブラウザやサーバーでは固まってしまいます。「▶ 動かす」で体験してみよう。', code: code`
          let steps = 0;
          while (steps < 3) {
            console.log("歩いた");
            // steps = steps + 1; を書き忘れた！
          }`, expectTimeout: true },
        { text: '`break` を使うと、ループの途中で抜けられます。`while (true)` と組み合わせるときは、必ず抜ける道を作ろう。', code: code`
          let n = 0;
          while (true) {
            n = n + 1;
            if (n >= 3) {
              break;
            }
          }
          console.log(n);` },
      ],
      mini: [
        { type: 'choice', q: '次のコードはどうなる？', code: code`
          let i = 0;
          while (i < 3) {
            console.log(i);
          }`, options: ['0, 1, 2 と表示される', '0 がずっと表示される（無限ループ）', '何も表示されない'], answer: 1, explain: 'i が増えないので `i < 3` がずっと true。無限ループです。`i++` が必要です。', daily: true },
        { type: 'fill', q: 'ループをすぐに抜けたい。空欄は？', code: 'if (found) {\n  ___;\n}', options: ['break', 'stop', 'exit'], answer: 0, explain: 'ループを抜けるのは `break` です。', daily: true },
        { type: 'choice', q: '`while (x < 10) { … }` が必ず終わるために必要なのは？', options: ['ループの中で x が増えていくこと', 'x を const で作ること', 'ループの中に console.log を書くこと'], answer: 0, explain: '条件に使っている値が変わっていかないと、いつまでも終わりません。', daily: true },
      ],
      task: {
        q: '所持金 `gold` から、1泊 300 ゴールドの宿代を、**払えるあいだ**払い続けよう（`while` を使う）。\n払うたびに `のこり X` を表示し、最後に `N 泊した` と表示しよう。\n例：gold が 1000 → のこり 700 / のこり 400 / のこり 100 / 3 泊した',
        starter: `${G}\n// gold は数値です（例：1000）\nlet nights = 0;\n\n`,
        tests: [
          { type: 'output', globals: { gold: 1000 }, expected: ['のこり 700', 'のこり 400', 'のこり 100', '3 泊した'] },
          { type: 'output', globals: { gold: 300 }, expected: ['のこり 0', '1 泊した'] },
          { type: 'output', globals: { gold: 100 }, expected: ['0 泊した'] },
          { type: 'mustUse', pattern: '\\bwhile\\s*\\(', label: 'while 文を使っている', message: 'while 文を使って書こう' },
        ],
        hints: ['条件は「300 以上あるあいだ」なので `while (gold >= 300)` です。', 'ループの中で `gold = gold - 300;` と `nights++;` をして、`console.log(`のこり ${gold}`);`。最後に泊数を表示します。'],
        answer: 'let nights = 0;\nwhile (gold >= 300) {\n  gold = gold - 300;\n  nights++;\n  console.log(`のこり ${gold}`);\n}\nconsole.log(`${nights} 泊した`);',
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Statements/while'), MDN('Reference/Statements/break')],
    },
    {
      id: 'w3-q3',
      title: '宝箱の列',
      summary: '配列（作り方、length、添字、push）',
      goal: '配列を作り、要素の数・取り出し・追加ができるようになる',
      mode: 'js',
      lesson: [
        { text: '**配列** `[ ]` は、値を順番に並べてまとめたものです。`.length` で数がわかります。', code: code`
          const items = ["薬草", "毒消し", "鍵"];
          console.log(items);
          console.log(items.length);` },
        { text: '中身は**添字**（インデックス）で取り出します。添字は **0 から**数えます。最後は `length - 1` 番。ない番号は `undefined` です。', code: code`
          const items = ["薬草", "毒消し", "鍵"];
          console.log(items[0]);
          console.log(items[2]);
          console.log(items[items.length - 1]);
          console.log(items[3]);` },
        { text: '`push(値)` で後ろに追加、`配列[番号] = 値` で書き換えられます。`const` の配列でも、中身は変えられます（入れ直しはできません）。', code: code`
          const bag = ["薬草"];
          bag.push("鍵");
          bag[0] = "上薬草";
          console.log(bag);
          console.log(bag.length);` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`
          const a = ["A", "B", "C"];
          console.log(a[1]);`, options: ['A', 'B', 'C'], answer: 1, explain: '添字は 0 から数えるので、`a[1]` は2番目の "B" です。', daily: true },
        { type: 'choice', q: '`["x", "y"].length` の結果は？', options: ['1', '2', '3'], answer: 1, explain: 'length は中身の数です。2つあるので 2 です。', daily: true },
        { type: 'fill', q: '配列 `bag` の後ろに「盾」を追加したい。空欄は？', code: 'bag.___("盾");', options: ['push', 'add', 'append'], answer: 0, explain: '配列の後ろに追加するのは `push` です。', daily: true },
      ],
      task: {
        q: '配列 `chests` に宝の名前が入っています（例：`["金貨", "宝石", "古い地図"]`）。\n1行目：宝箱の数\n2行目：最初の宝\n3行目：最後の宝\nそのあと `"王冠"` を push して、4行目：新しい宝箱の数 を表示しよう。',
        starter: `${G}\n// chests は配列です（例：["金貨", "宝石", "古い地図"]）\n\n`,
        tests: [
          { type: 'output', globals: { chests: ['金貨', '宝石', '古い地図'] }, expected: ['3', '金貨', '古い地図', '4'] },
          { type: 'output', globals: { chests: ['銀の鍵'] }, expected: ['1', '銀の鍵', '銀の鍵', '2'] },
          { type: 'output', globals: { chests: ['A', 'B', 'C', 'D', 'E'] }, expected: ['5', 'A', 'E', '6'] },
          { type: 'mustUse', pattern: '\\.push\\s*\\(', label: 'push を使っている', message: 'push で "王冠" を追加しよう' },
        ],
        hints: ['数は `chests.length`、最初は `chests[0]` です。', '最後は `chests[chests.length - 1]`。`chests.push("王冠");` のあとで、もう一度 `chests.length` を表示します。'],
        answer: code`
          console.log(chests.length);
          console.log(chests[0]);
          console.log(chests[chests.length - 1]);
          chests.push("王冠");
          console.log(chests.length);`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Global_Objects/Array'), MDN('Reference/Global_Objects/Array/push')],
    },
    {
      id: 'w3-q4',
      title: '宝の数え上げ',
      summary: '配列＋ループ（for / for...of）、合計・最大値',
      goal: '配列をループで1つずつ見て、合計や最大値を求められるようになる',
      mode: 'js',
      lesson: [
        { text: '`for` と添字で、配列を前から順番に見ていけます。', code: code`
          const golds = [120, 50, 300];
          for (let i = 0; i < golds.length; i++) {
            console.log(\`\${i + 1}番目: \${golds[i]}\`);
          }` },
        { text: '`for (const 名前 of 配列)` は、中身を1つずつ取り出します。添字がいらないときに便利です。', code: code`
          const items = ["薬草", "鍵", "地図"];
          for (const item of items) {
            console.log(item);
          }` },
        { text: '合計：外で `0` から始めて、1つずつ足します。`total += g` は `total = total + g` の短い書き方です。', code: code`
          const golds = [120, 50, 300];
          let total = 0;
          for (const g of golds) {
            total += g;
          }
          console.log(total);` },
        { text: '最大値：最初の値を「仮の最大」にして、それより大きいものが来たら入れ替えます。', code: code`
          const golds = [120, 50, 300, 80];
          let max = golds[0];
          for (const g of golds) {
            if (g > max) {
              max = g;
            }
          }
          console.log(max);` },
      ],
      mini: [
        { type: 'choice', q: '`total += 5` と同じ意味は？', options: ['total = total + 5', 'total = 5', 'total + 5 = total'], answer: 0, explain: '`+=` は「今の値に足して入れ直す」です。', daily: true },
        { type: 'fill', q: '配列 `list` の中身を1つずつ取り出したい。空欄は？', code: 'for (const x ___ list) {\n  console.log(x);\n}', options: ['of', 'in', 'at'], answer: 0, explain: '中身を取り出すのは `for...of` です（`for...in` は添字（番号）が出てくるので別物です）。', daily: true },
        { type: 'order', q: '配列 `nums` の最大値を表示する。正しく並べよう', lines: ['let max = nums[0];', 'for (const n of nums) {', '  if (n > max) {', '    max = n;', '  }', '}', 'console.log(max);'], answerOrder: [0, 1, 2, 3, 4, 5, 6], explain: '仮の最大を作る → ループで比べて入れ替える → 最後に表示、の順です。' },
      ],
      task: {
        q: '配列 `prices`（数値）の合計と最大値を表示しよう。\n1行目：`合計: X`\n2行目：`最大: Y`',
        starter: `${G}\n// prices は数値の配列です（例：[120, 50, 300, 80]）\n\n`,
        tests: [
          { type: 'output', globals: { prices: [120, 50, 300, 80] }, expected: ['合計: 550', '最大: 300'] },
          { type: 'output', globals: { prices: [5] }, expected: ['合計: 5', '最大: 5'] },
          { type: 'output', globals: { prices: [3, 9, 2, 9] }, expected: ['合計: 23', '最大: 9'] },
          { type: 'output', globals: { prices: [-5, -2, -8] }, expected: ['合計: -15', '最大: -2'] },
          { type: 'mustUse', pattern: '\\bfor\\s*\\(', label: 'ループを使っている', message: 'for か for...of を使って書こう' },
        ],
        hints: ['合計は `let total = 0;` から、最大は `let max = prices[0];` から始めます。', 'マイナスの数だけの配列もあります。最大の仮の値を 0 にすると、うまくいきません。'],
        answer: code`
          let total = 0;
          let max = prices[0];
          for (const p of prices) {
            total += p;
            if (p > max) {
              max = p;
            }
          }
          console.log(\`合計: \${total}\`);
          console.log(\`最大: \${max}\`);`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Statements/for...of'), MDN('Guide/Loops_and_iteration')],
    },
    {
      id: 'w3-boss',
      title: '洞窟の主',
      summary: '申請金額の配列から、合計と上限超えの件数を出す',
      goal: '1回のループで「合計」と「条件に合う件数」を同時に数えられるようになる',
      mode: 'js',
      lesson: [
        { text: '「条件に合うものを数える」形：数える変数を `0` から始めて、条件に合ったら `++` で1増やします。', code: code`
          const scores = [80, 45, 92, 60];
          let passed = 0;
          for (const s of scores) {
            if (s >= 60) {
              passed++;
            }
          }
          console.log(\`合格: \${passed}人\`);` },
        { text: '1回のループで、合計と件数を**同時に**出せます。ServiceNow でも「レコードを1件ずつ見て、合計や件数を出す」はよくある形です（W6 で GlideRecord と組み合わせます）。', code: code`
          const hps = [30, 120, 75];
          let total = 0;
          let strong = 0;
          for (const hp of hps) {
            total += hp;
            if (hp > 100) {
              strong++;
            }
          }
          console.log(\`合計HP: \${total}\`);
          console.log(\`HP100超え: \${strong}体\`);` },
      ],
      mini: [
        { type: 'choice', q: '件数を数える変数の、最初の値は？', options: ['0', '1', '配列の長さ'], answer: 0, explain: 'まだ1件も数えていないので 0 から始めます。', daily: true },
        { type: 'choice', q: '次のコードの結果は？', code: code`
          const a = [100, 200];
          let c = 0;
          for (const x of a) {
            if (x > 150) {
              c++;
            }
          }
          console.log(c);`, options: ['0', '1', '2'], answer: 1, explain: '150 より大きいのは 200 の1つだけです。', daily: true },
        { type: 'fill', q: '`count` を1増やしたい。空欄は？', code: 'count___;', options: ['++', '+1', '=+'], answer: 0, explain: '`count++` は `count = count + 1` と同じです。' },
      ],
      task: {
        q: '申請金額の配列 `amounts` と、上限 `limit` が入っています。\n1行目：`合計: X円`\n2行目：`上限超え: N件`（limit **より大きい**もの）\nを表示しよう。',
        starter: `${G}\n// amounts は数値の配列、limit は数値です\n\n`,
        tests: [
          { type: 'output', globals: { amounts: [150000, 3000, 80000, 12000, 120000], limit: 100000 }, expected: ['合計: 365000円', '上限超え: 2件'] },
          { type: 'output', globals: { amounts: [], limit: 100 }, expected: ['合計: 0円', '上限超え: 0件'] },
          { type: 'output', globals: { amounts: [100, 101, 99], limit: 100 }, expected: ['合計: 300円', '上限超え: 1件'] },
          { type: 'mustUse', pattern: '\\bfor\\s*\\(', label: 'ループを使っている', message: 'for か for...of を使って書こう' },
        ],
        hints: ['`let total = 0;` と `let over = 0;` を作り、ループの中で `total += a;` します。', '`if (a > limit) { over++; }` で上限超えを数えます。ちょうど limit のものは数えません。'],
        answer: code`
          let total = 0;
          let over = 0;
          for (const a of amounts) {
            total += a;
            if (a > limit) {
              over++;
            }
          }
          console.log(\`合計: \${total}円\`);
          console.log(\`上限超え: \${over}件\`);`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Statements/for...of'), MDN('Reference/Operators/Increment')],
    },
  ],
};
