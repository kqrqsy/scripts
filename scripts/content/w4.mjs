import { code, MDN } from './lib.mjs';

export default {
  id: 'w4',
  label: 'W4',
  name: '魔法書の塔',
  theme: '関数とオブジェクト',
  icon: '🗼',
  intro: '呪文（関数）を自分で作り、ステータス表（オブジェクト）を読み書きしよう。ServiceNow の準備の総仕上げです。',
  quests: [
    {
      id: 'w4-q1',
      title: '呪文を作る',
      summary: 'function の定義と呼び出し',
      goal: '関数を作って、呼び出せるようになる',
      mode: 'js',
      lesson: [
        { text: '**関数**は、ひとまとまりの処理に名前を付けたものです。`function 名前() { … }` で作り、`名前()` で**呼び出す**と中身が動きます。', code: code`
          function greet() {
            console.log("ようこそ、魔法書の塔へ");
          }
          greet();
          greet();` },
        { text: '作っただけでは動きません。呼んだときに動きます。何度でも呼べます。', code: code`
          function fire() {
            console.log("ファイア！");
          }
          console.log("呪文を覚えた");
          fire();` },
        { text: 'ServiceNow のクライアントスクリプトは、`function onLoad() { … }` のような関数を書いておくと、**ServiceNow が決まったタイミングで呼んでくれる**しくみです（W5 で学びます）。', code: code`
          function onLoad() {
            console.log("フォームが開いた");
          }
          // 本物の ServiceNow では、ここを ServiceNow が呼んでくれる
          onLoad();` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`
          function a() {
            console.log("A");
          }
          console.log("B");`, options: ['A と B', 'B だけ', 'A だけ'], answer: 1, explain: '関数 a は作っただけで、呼んでいないので "A" は表示されません。', daily: true },
        { type: 'fill', q: '関数 heal を作りたい。空欄は？', code: '___ heal() {\n  console.log("回復");\n}', options: ['function', 'func', 'def'], answer: 0, explain: 'JavaScript では `function` で関数を作ります。', daily: true },
        { type: 'order', q: '関数を作って呼び出す。正しく並べよう', lines: ['function shout() {', '  console.log("やあ！");', '}', 'shout();'], answerOrder: [0, 1, 2, 3], explain: '`function 名前() { … }` で作り、`名前();` で呼びます。' },
      ],
      task: {
        q: '関数 `castSpell` を作り、中で `呪文をとなえた` と表示しよう。そして、その関数を **2回** 呼ぼう。',
        starter: '// 関数 castSpell を作ろう\n\n// 2回呼ぼう\n',
        tests: [
          { type: 'output', expected: ['呪文をとなえた', '呪文をとなえた'] },
          { type: 'mustUse', pattern: 'function\\s+castSpell\\s*\\(', label: '関数 castSpell を作っている', message: 'function castSpell() { … } で関数を作ろう' },
          { type: 'mustUse', pattern: '(castSpell\\s*\\(\\s*\\)[\\s\\S]*){3}', label: 'castSpell() を2回呼んでいる', message: 'castSpell(); を2回書いて呼び出そう' },
        ],
        hints: ['`function castSpell() { console.log("呪文をとなえた"); }` で作ります。', '関数の外で `castSpell();` を2回書きます。'],
        answer: code`
          function castSpell() {
            console.log("呪文をとなえた");
          }
          castSpell();
          castSpell();`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Guide/Functions'), MDN('Reference/Statements/function')],
    },
    {
      id: 'w4-q2',
      title: '呪文の材料',
      summary: '引数と return',
      goal: '引数で材料を渡し、return で結果を返す関数を作れるようになる',
      mode: 'js',
      lesson: [
        { text: '**引数**は、関数に渡す「材料」です。`( )` の中に名前を書いておくと、呼ぶときに渡した値が入ります。', code: code`
          function hello(name) {
            console.log(\`こんにちは、\${name}\`);
          }
          hello("アレン");
          hello("ミナ");` },
        { text: '引数はカンマ `,` で区切って、いくつでも使えます。', code: code`
          function attack(power, times) {
            console.log(\`ダメージ \${power * times}\`);
          }
          attack(10, 3);` },
        { text: '`return 値` で、結果を**呼んだ側に返します**。return を実行すると、関数はそこで終わります。', code: code`
          function double(n) {
            return n * 2;
          }
          const a = double(5);
          console.log(a);
          console.log(double(21));` },
        { text: '返ってきた値は、そのまま if の条件にも使えます。', code: code`
          function canBuy(gold, price) {
            return gold >= price;
          }
          if (canBuy(100, 80)) {
            console.log("買える");
          }` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`
          function f(x) {
            return x + 1;
          }
          console.log(f(4));`, options: ['4', '5', 'x + 1'], answer: 1, explain: '4 が x に入り、4 + 1 = 5 が返ります。', daily: true },
        { type: 'choice', q: '次のコードで表示されるものは？', code: code`
          function g() {
            return 1;
            console.log("A");
          }
          g();`, options: ['A', '1', '何も表示されない'], answer: 2, explain: 'return で関数は終わるので "A" は表示されません。また、返ってきた 1 を表示していないので、何も表示されません。', daily: true },
        { type: 'fill', q: '税額（価格の1割）を返したい。空欄は？', code: 'function tax(price) {\n  ___ price * 0.1;\n}', options: ['return', 'console.log', 'give'], answer: 0, explain: '呼んだ側に値を返すのは `return` です。', daily: true },
      ],
      task: {
        q: '関数 `totalPrice(price, count)` を作ろう。\n・合計（`price × count`）を **返す**（return）\n・ただし、合計が 10000 以上なら、1割引き（`合計 × 0.9`）を返す\n例：`totalPrice(100, 3)` → `300`、`totalPrice(5000, 2)` → `9000`',
        starter: 'function totalPrice(price, count) {\n  // ここに書こう\n}\n\n// ためしに呼んでみる\nconsole.log(totalPrice(100, 3));\n',
        tests: [
          { type: 'function', fn: 'totalPrice', args: [100, 3], expected: 300 },
          { type: 'function', fn: 'totalPrice', args: [5000, 2], expected: 9000 },
          { type: 'function', fn: 'totalPrice', args: [9999, 1], expected: 9999 },
          { type: 'function', fn: 'totalPrice', args: [2500, 4], expected: 9000 },
          { type: 'function', fn: 'totalPrice', args: [3000, 0], expected: 0 },
        ],
        hints: ['まず `const total = price * count;` を作ります。', '`if (total >= 10000) { return total * 0.9; }` のあとに `return total;` です。'],
        answer: code`
          function totalPrice(price, count) {
            const total = price * count;
            if (total >= 10000) {
              return total * 0.9;
            }
            return total;
          }

          console.log(totalPrice(100, 3));`,
        daily: true,
      },
      realDiff: null,
      refs: [MDN('Guide/Functions'), MDN('Reference/Statements/return')],
    },
    {
      id: 'w4-q3',
      title: 'ステータス表',
      summary: 'オブジェクト（プロパティ、ドット記法）',
      goal: 'オブジェクトを作り、プロパティを読み書きできるようになる',
      mode: 'js',
      lesson: [
        { text: '**オブジェクト** `{ }` は、「名前: 値」の組（**プロパティ**）をまとめたものです。`オブジェクト.名前` で読めます（**ドット記法**）。', code: code`
          const hero = { name: "アレン", level: 5, hp: 42 };
          console.log(hero.name);
          console.log(hero.level);` },
        { text: 'ドット記法で書き換えたり、新しいプロパティを足したりできます。', code: code`
          const hero = { name: "アレン", hp: 42 };
          hero.hp = hero.hp - 10;
          hero.job = "剣士";
          console.log(hero);` },
        { text: '`オブジェクト["名前"]` の書き方でも読めます。名前を変数で指定したいときに使います。ないプロパティは `undefined` です。', code: code`
          const hero = { name: "アレン", hp: 42 };
          const key = "hp";
          console.log(hero[key]);
          console.log(hero.mp);` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`
          const item = { name: "鍵", price: 50 };
          console.log(item.price);`, options: ['鍵', '50', 'price'], answer: 1, explain: '`item.price` は price プロパティの値 50 です。', daily: true },
        { type: 'choice', q: '次のコードの結果は？', code: code`
          const a = { x: 1 };
          console.log(a.y);`, options: ['0', 'null', 'undefined'], answer: 2, explain: 'ないプロパティを読むと `undefined` です。', daily: true },
        { type: 'fill', q: 'hero の hp を 100 にしたい。空欄は？', code: 'hero___hp = 100;', options: ['.', ',', ':'], answer: 0, explain: 'ドット記法 `hero.hp` で書き換えます。', daily: true },
      ],
      task: {
        q: '2つの関数を作ろう。\n① `levelUp(hero)`：hero の `level` を 1、`hp` を 10 増やして、その hero を返す\n② `statusText(hero)`：`"アレン Lv5 HP42"` のような文字列を返す（名前 Lv レベル HP 体力）',
        starter: 'function levelUp(hero) {\n  // ここに書こう\n}\n\nfunction statusText(hero) {\n  // ここに書こう\n}\n\nconst h = { name: "アレン", level: 5, hp: 42 };\nconsole.log(statusText(h));\n',
        tests: [
          { type: 'function', fn: 'levelUp', args: [{ name: 'アレン', level: 5, hp: 42 }], expected: { name: 'アレン', level: 6, hp: 52 } },
          { type: 'function', fn: 'levelUp', args: [{ name: 'ミナ', level: 1, hp: 10 }], expected: { name: 'ミナ', level: 2, hp: 20 } },
          { type: 'function', fn: 'statusText', args: [{ name: 'アレン', level: 5, hp: 42 }], expected: 'アレン Lv5 HP42' },
          { type: 'function', fn: 'statusText', args: [{ name: 'ミナ', level: 12, hp: 130 }], expected: 'ミナ Lv12 HP130' },
        ],
        hints: ['`hero.level = hero.level + 1;` のように書き換えて、最後に `return hero;` です。', '`return `${hero.name} Lv${hero.level} HP${hero.hp}`;` のように、テンプレートリテラルで作れます。'],
        answer: 'function levelUp(hero) {\n  hero.level = hero.level + 1;\n  hero.hp = hero.hp + 10;\n  return hero;\n}\n\nfunction statusText(hero) {\n  return `${hero.name} Lv${hero.level} HP${hero.hp}`;\n}\n\nconst h = { name: "アレン", level: 5, hp: 42 };\nconsole.log(statusText(h));',
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Guide/Working_with_objects'), MDN('Reference/Operators/Property_accessors')],
    },
    {
      id: 'w4-q4',
      title: '巻物の束',
      summary: 'オブジェクトの配列（申請データのリスト）',
      goal: 'オブジェクトの配列をループで処理して、絞り込みや合計ができるようになる',
      mode: 'js',
      lesson: [
        { text: '**オブジェクトの配列**は、データの一覧によく使われます。ServiceNow の「レコードの一覧」のイメージです。', code: code`
          const requests = [
            { number: "RITM0010001", item: "ノートPC", amount: 150000 },
            { number: "RITM0010002", item: "マウス", amount: 3000 },
          ];
          console.log(requests.length);
          console.log(requests[1].item);` },
        { text: '`for...of` で1件ずつ取り出し、ドット記法でプロパティを読みます。', code: code`
          const requests = [
            { number: "RITM0010001", item: "ノートPC" },
            { number: "RITM0010002", item: "マウス" },
          ];
          for (const r of requests) {
            console.log(\`\${r.number}: \${r.item}\`);
          }` },
        { text: '条件で絞り込んで合計する形。W6 では、これを本物そっくりの練習用データベースでやります。', code: code`
          const requests = [
            { item: "ノートPC", amount: 150000, approval: "approved" },
            { item: "椅子", amount: 80000, approval: "rejected" },
            { item: "マウス", amount: 3000, approval: "approved" },
          ];
          let total = 0;
          for (const r of requests) {
            if (r.approval === "approved") {
              total += r.amount;
            }
          }
          console.log(\`承認済みの合計: \${total}\`);` },
      ],
      mini: [
        { type: 'choice', q: '`requests[0].amount` の意味は？', options: ['0番目の申請の金額', '金額の0番目', '申請の数'], answer: 0, explain: '`requests[0]` で最初の申請（オブジェクト）を取り出し、`.amount` でその金額を読みます。', daily: true },
        { type: 'fill', q: '申請を1件ずつ取り出したい。空欄は？', code: 'for (const r ___ requests) {\n  console.log(r.item);\n}', options: ['of', 'in', '='], answer: 0, explain: '中身を1つずつ取り出すのは `for...of` です。', daily: true },
        { type: 'order', q: '承認済みの金額の合計を表示する。正しく並べよう', lines: ['let total = 0;', 'for (const r of requests) {', '  if (r.approval === "approved") {', '    total += r.amount;', '  }', '}', 'console.log(total);'], answerOrder: [0, 1, 2, 3, 4, 5, 6], explain: '合計の変数 → ループ → 条件 → 足す → 表示、の順です。' },
      ],
      task: {
        q: '関数 `summarize(requests)` を作ろう。承認済み（`approval` が `"approved"`）の申請の**件数**と**合計金額**を、`{ count: 件数, total: 合計 }` というオブジェクトで返す。',
        starter: 'function summarize(requests) {\n  // ここに書こう\n}\n\nconst sample = [\n  { item: "ノートPC", amount: 150000, approval: "approved" },\n  { item: "椅子", amount: 80000, approval: "rejected" },\n  { item: "マウス", amount: 3000, approval: "approved" },\n];\nconsole.log(summarize(sample));\n',
        tests: [
          { type: 'function', fn: 'summarize', args: [[{ item: 'ノートPC', amount: 150000, approval: 'approved' }, { item: '椅子', amount: 80000, approval: 'rejected' }, { item: 'マウス', amount: 3000, approval: 'approved' }]], expected: { count: 2, total: 153000 } },
          { type: 'function', fn: 'summarize', args: [[]], expected: { count: 0, total: 0 } },
          { type: 'function', fn: 'summarize', args: [[{ item: 'モニター', amount: 35000, approval: 'requested' }, { item: 'プリンター', amount: 120000, approval: 'approved' }]], expected: { count: 1, total: 120000 } },
        ],
        hints: ['`let count = 0;` と `let total = 0;` を作り、`for (const r of requests)` で回します。', '最後に `return { count: count, total: total };` です。'],
        answer: code`
          function summarize(requests) {
            let count = 0;
            let total = 0;
            for (const r of requests) {
              if (r.approval === "approved") {
                count++;
                total += r.amount;
              }
            }
            return { count: count, total: total };
          }

          const sample = [
            { item: "ノートPC", amount: 150000, approval: "approved" },
            { item: "椅子", amount: 80000, approval: "rejected" },
            { item: "マウス", amount: 3000, approval: "approved" },
          ];
          console.log(summarize(sample));`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Guide/Working_with_objects'), MDN('Reference/Statements/for...of')],
    },
    {
      id: 'w4-boss',
      title: '塔の賢者',
      summary: '申請オブジェクトを受け取り、チェック結果を返す関数を作る',
      goal: '入力チェックを関数にまとめ、結果をオブジェクトで返せるようになる',
      mode: 'js',
      lesson: [
        { text: 'チェックを**関数**にまとめると、何度でも同じチェックができます。結果は `{ ok: true か false, message: "…" }` のようなオブジェクトで返すと便利です。', code: code`
          function checkName(name) {
            if (name === "") {
              return { ok: false, message: "名前を入れてください" };
            }
            return { ok: true, message: "OK" };
          }
          console.log(checkName(""));
          console.log(checkName("アレン"));` },
        { text: '**早めの return**：だめな場合を先に return して抜けると、if が深くならず読みやすくなります。', code: code`
          function checkLevel(level) {
            if (level < 1) {
              return "低すぎる";
            }
            if (level > 99) {
              return "高すぎる";
            }
            return "OK";
          }
          console.log(checkLevel(0));
          console.log(checkLevel(50));` },
      ],
      mini: [
        { type: 'choice', q: '関数の中で `return` を実行すると？', options: ['関数がそこで終わる', '次の行に進む', 'エラーになる'], answer: 0, explain: 'return を実行すると、値を返して関数はそこで終わります。', daily: true },
        { type: 'choice', q: '次のコードの結果は？', code: code`
          function f(n) {
            if (n > 10) {
              return "大";
            }
            return "小";
          }
          console.log(f(10));`, options: ['大', '小', 'undefined'], answer: 1, explain: '10 は「10 より大きい」ではないので、下の return "小" まで進みます。', daily: true },
        { type: 'fill', q: 'オブジェクトを返したい。空欄は？', code: 'return { ok: true, message ___ "OK" };', options: [':', '=', '=>'], answer: 0, explain: 'オブジェクトのプロパティは `名前: 値` と書きます。' },
      ],
      task: {
        q: '関数 `checkRequest(req)` を作ろう。`req` は `{ item_name: 品名, amount: 金額 }`（どちらも**文字列**。フォームの入力と同じ）です。上から順にチェックして、`{ ok, message }` を返す。\n1. 品名が空 → `{ ok: false, message: "品名を入れてください" }`\n2. 金額が空 → `{ ok: false, message: "金額を入れてください" }`\n3. 金額が数値として読めない → `{ ok: false, message: "金額は数値で入れてください" }`\n4. 1〜1,000,000 の範囲外 → `{ ok: false, message: "金額は1〜1,000,000円で入れてください" }`\n5. 100,000 以上 → `{ ok: true, message: "10万円以上なので上司の承認が必要です" }`\n6. それ以外 → `{ ok: true, message: "OK" }`',
        starter: 'function checkRequest(req) {\n  // ここに書こう\n}\n\nconsole.log(checkRequest({ item_name: "マウス", amount: "3000" }));\n',
        tests: [
          { type: 'function', fn: 'checkRequest', args: [{ item_name: '', amount: '3000' }], expected: { ok: false, message: '品名を入れてください' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: 'マウス', amount: '' }], expected: { ok: false, message: '金額を入れてください' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: 'マウス', amount: '三千' }], expected: { ok: false, message: '金額は数値で入れてください' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: 'マウス', amount: '0' }], expected: { ok: false, message: '金額は1〜1,000,000円で入れてください' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: '車', amount: '1000001' }], expected: { ok: false, message: '金額は1〜1,000,000円で入れてください' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: 'ノートPC', amount: '150000' }], expected: { ok: true, message: '10万円以上なので上司の承認が必要です' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: 'モニター', amount: '100000' }], expected: { ok: true, message: '10万円以上なので上司の承認が必要です' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: 'マウス', amount: '3000' }], expected: { ok: true, message: 'OK' } },
          { type: 'function', fn: 'checkRequest', args: [{ item_name: '社長の椅子', amount: '1000000' }], expected: { ok: true, message: '10万円以上なので上司の承認が必要です' } },
        ],
        hints: ['`const n = Number(req.amount);` を作り、チェックごとに `if (…) { return { ok: false, message: "…" }; }` を上から並べます。', '範囲外は `n < 1 || n > 1000000`、10万円以上は `n >= 100000` です。最後に `return { ok: true, message: "OK" };`。'],
        answer: code`
          function checkRequest(req) {
            const n = Number(req.amount);
            if (req.item_name === "") {
              return { ok: false, message: "品名を入れてください" };
            }
            if (req.amount === "") {
              return { ok: false, message: "金額を入れてください" };
            }
            if (isNaN(n)) {
              return { ok: false, message: "金額は数値で入れてください" };
            }
            if (n < 1 || n > 1000000) {
              return { ok: false, message: "金額は1〜1,000,000円で入れてください" };
            }
            if (n >= 100000) {
              return { ok: true, message: "10万円以上なので上司の承認が必要です" };
            }
            return { ok: true, message: "OK" };
          }

          console.log(checkRequest({ item_name: "マウス", amount: "3000" }));`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Guide/Functions'), MDN('Guide/Working_with_objects')],
    },
  ],
};
