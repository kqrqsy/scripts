import { code, MDN } from './lib.mjs';

const G = '// テストのたびに、いろいろな値が入ります（自分で作らないでね）';

export default {
  id: 'w2',
  label: 'W2',
  name: '分かれ道の森',
  theme: '条件分岐',
  icon: '🌲',
  intro: '道が分かれる森。条件によって、実行するコードを選ぶ方法を覚えよう。',
  quests: [
    {
      id: 'w2-q1',
      title: '道しるべ',
      summary: 'if / else if / else',
      goal: 'if / else if / else で、条件によって動きを変えられるようになる',
      mode: 'js',
      lesson: [
        { text: '`if (条件) { … }` は、条件が `true`（正しい）のときだけ `{ }` の中を実行します。', code: code`
          const hp = 30;
          if (hp < 50) {
            console.log("薬草を使おう");
          }
          console.log("冒険を続ける");` },
        { text: '`else { … }` は「そうでないとき」に実行します。どちらか**片方だけ**が実行されます。', code: code`
          const gold = 40;
          if (gold >= 100) {
            console.log("剣を買える");
          } else {
            console.log("お金が足りない");
          }` },
        { text: '`else if` で条件をいくつも並べられます。**上から順に**調べて、最初に当てはまった1つだけを実行します。', code: code`
          const score = 75;
          if (score >= 80) {
            console.log("A");
          } else if (score >= 60) {
            console.log("B");
          } else {
            console.log("C");
          }` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`
          const s = 85;
          if (s >= 60) {
            console.log("合格");
          } else if (s >= 80) {
            console.log("優秀");
          }`, options: ['合格', '優秀', '合格 と 優秀 の2行'], answer: 0, explain: '上から順に調べ、最初に当てはまった `s >= 60` だけが実行されます。順番が大事です。', daily: true },
        { type: 'fill', q: 'hp が 0 以下なら「たおれた」と出したい。空欄は？', code: '___ (hp <= 0) {\n  console.log("たおれた");\n}', options: ['if', 'when', 'for'], answer: 0, explain: '条件で分けるのは `if` です。', daily: true },
        { type: 'order', q: 'gold が 100 以上なら「買える」、そうでなければ「買えない」。正しく並べよう', lines: ['if (gold >= 100) {', '  console.log("買える");', '} else {', '  console.log("買えない");', '}'], answerOrder: [0, 1, 2, 3, 4], explain: '`if (条件) { … } else { … }` の形です。' },
      ],
      task: {
        q: '`hp`（今の体力）によって表示を変えよう。\n・hp が 70 以上 → `元気`\n・hp が 30 以上 → `ふつう`\n・それより少ない → `ピンチ`',
        starter: `${G}\n// 例：hp が 80 なら「元気」と表示\n\nif (hp >= 70) {\n  console.log("元気");\n}\n`,
        tests: [
          { type: 'output', globals: { hp: 80 }, expected: ['元気'] },
          { type: 'output', globals: { hp: 70 }, expected: ['元気'] },
          { type: 'output', globals: { hp: 45 }, expected: ['ふつう'] },
          { type: 'output', globals: { hp: 30 }, expected: ['ふつう'] },
          { type: 'output', globals: { hp: 10 }, expected: ['ピンチ'] },
          { type: 'mustUse', pattern: 'else\\s+if', label: 'else if を使っている', message: 'else if を使って書こう' },
        ],
        hints: ['`else if (hp >= 30) { … }` を足します。', '最後に `else { console.log("ピンチ"); }` を付けます。'],
        answer: code`
          if (hp >= 70) {
            console.log("元気");
          } else if (hp >= 30) {
            console.log("ふつう");
          } else {
            console.log("ピンチ");
          }`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Statements/if...else')],
    },
    {
      id: 'w2-q2',
      title: 'くらべる目',
      summary: '比較演算子、=== と == の違い',
      goal: '値を比べる記号を使い分け、=== と == の違いを説明できるようになる',
      mode: 'js',
      lesson: [
        { text: '**比較演算子**：`>` 大きい、`<` 小さい、`>=` 以上、`<=` 以下、`===` 等しい、`!==` 等しくない。結果は `true` か `false` です。', code: code`
          console.log(5 > 3);
          console.log(5 <= 3);
          console.log(5 === 5);
          console.log(5 !== 5);` },
        { text: '`===` は「種類も値も同じ」なら `true`。`==` は種類が違うと**自動で変換してから**比べます。', code: code`
          console.log(100 === "100");
          console.log(100 == "100");` },
        { text: '`==` の自動変換は、思わぬ結果になることがあります。基本は `===` と `!==` を使おう。', code: code`
          console.log(0 == "");
          console.log(0 === "");
          console.log(null == undefined);` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`console.log(7 === "7");`, options: ['true', 'false', 'エラー'], answer: 1, explain: '`===` は種類も比べます。数値と文字列なので `false` です。', daily: true },
        { type: 'choice', q: '次のコードの結果は？', code: code`console.log(7 == "7");`, options: ['true', 'false', 'エラー'], answer: 0, explain: '`==` は文字列 "7" を数値に変換してから比べるので `true` になります。', daily: true },
        { type: 'fill', q: '`answer` が "yes" と等しくない（種類もふくめて）ときに実行したい。空欄は？', code: 'if (answer ___ "yes") {\n  console.log("やり直し");\n}', options: ['!==', '=!', '<>'], answer: 0, explain: '「等しくない」は `!==` です。', daily: true },
      ],
      task: {
        q: '合言葉チェック：`word`（文字列）が `"ひらけゴマ"` と等しければ `門が開いた`、そうでなければ `合言葉がちがう` と表示しよう。比べるのは `===` で。',
        starter: `${G}\n\n`,
        tests: [
          { type: 'output', globals: { word: 'ひらけゴマ' }, expected: ['門が開いた'] },
          { type: 'output', globals: { word: 'ひらけごま' }, expected: ['合言葉がちがう'] },
          { type: 'output', globals: { word: '' }, expected: ['合言葉がちがう'] },
          { type: 'mustUse', pattern: '===', label: '=== を使っている', message: '=== で比べよう' },
        ],
        hints: ['`if (word === "ひらけゴマ") { … }` の形です。', '`else { console.log("合言葉がちがう"); }` を付けます。'],
        answer: code`
          if (word === "ひらけゴマ") {
            console.log("門が開いた");
          } else {
            console.log("合言葉がちがう");
          }`,
        daily: true,
      },
      realDiff: null,
      refs: [MDN('Reference/Operators/Strict_equality'), MDN('Reference/Operators/Equality')],
    },
    {
      id: 'w2-q3',
      title: 'ふたつの鍵',
      summary: '&&（かつ）、||（または）、!（でない）',
      goal: '&& と || と ! で、条件を組み合わせられるようになる',
      mode: 'js',
      lesson: [
        { text: '`&&`（かつ）：両方が `true` のときだけ `true`。', code: code`
          const hasKey = true;
          const hasMap = false;
          console.log(hasKey && hasMap);
          console.log(hasKey && true);` },
        { text: '`||`（または）：どちらか一方でも `true` なら `true`。', code: code`
          const isMember = false;
          const hasCoupon = true;
          if (isMember || hasCoupon) {
            console.log("割引できます");
          }` },
        { text: '`!`（でない）：`true` と `false` を反対にします。', code: code`
          const isLocked = false;
          console.log(!isLocked);
          if (!isLocked) {
            console.log("扉は開いている");
          }` },
        { text: '範囲のチェックは `&&` や `||` で書きます。「1 以上 かつ 10 以下」「1 より小さい または 10 より大きい（範囲外）」。', code: code`
          const n = 15;
          console.log(n >= 1 && n <= 10);
          console.log(n < 1 || n > 10);` },
      ],
      mini: [
        { type: 'choice', q: '`true && false` の結果は？', options: ['true', 'false', 'エラー'], answer: 1, explain: '`&&` は両方が true のときだけ true です。', daily: true },
        { type: 'choice', q: '「金額 a が 1 以上 100 以下」を正しく表す条件は？', options: ['a >= 1 && a <= 100', 'a >= 1 || a <= 100', '1 <= a <= 100'], answer: 0, explain: '`1 <= a <= 100` は、先に `1 <= a`（true か false）を計算してから 100 と比べてしまうので、うまくいきません。`&&` で2つに分けて書きます。', daily: true },
        { type: 'fill', q: '`isOpen` が false（閉まっている）のときに実行したい。空欄は？', code: 'if (___isOpen) {\n  console.log("閉まっている");\n}', options: ['!', '&&', '||'], answer: 0, explain: '`!` で true と false が反対になります。', daily: true },
      ],
      task: {
        q: '宝箱を開けよう。\n・鍵 `hasKey` が `false` → `鍵がない`\n・鍵はあるが、レベル `level` が 5 より小さい → `レベルが足りない`\n・鍵があって **かつ** level が 5 以上 → `宝箱を開けた`',
        starter: `${G}\n// hasKey は true か false、level は数値です\n\n`,
        tests: [
          { type: 'output', globals: { hasKey: true, level: 5 }, expected: ['宝箱を開けた'] },
          { type: 'output', globals: { hasKey: true, level: 12 }, expected: ['宝箱を開けた'] },
          { type: 'output', globals: { hasKey: false, level: 12 }, expected: ['鍵がない'] },
          { type: 'output', globals: { hasKey: true, level: 4 }, expected: ['レベルが足りない'] },
          { type: 'output', globals: { hasKey: false, level: 1 }, expected: ['鍵がない'] },
          { type: 'mustUse', pattern: '&&|!', label: '&& か ! を使っている', message: '&&（かつ）や !（でない）を使って書こう' },
        ],
        hints: ['最初に `if (hasKey && level >= 5)` を調べると、宝箱を開けられるかがわかります。', 'そうでないときは、`else if (!hasKey)` で鍵がないかを調べ、残りは「レベルが足りない」です。'],
        answer: code`
          if (hasKey && level >= 5) {
            console.log("宝箱を開けた");
          } else if (!hasKey) {
            console.log("鍵がない");
          } else {
            console.log("レベルが足りない");
          }`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Operators/Logical_AND'), MDN('Reference/Operators/Logical_OR'), MDN('Reference/Operators/Logical_NOT')],
    },
    {
      id: 'w2-q4',
      title: '正体を見抜く',
      summary: 'Number()、isNaN()、文字列→数値の変換',
      goal: '文字列を数値に変換し、数値として読めるかを調べられるようになる',
      mode: 'js',
      lesson: [
        { text: '入力された値は**文字列**のことが多いです（フォームの入力欄の値も文字列）。文字列のまま `+` すると、計算ではなく連結になってしまいます。', code: code`
          const input = "1500";
          console.log(input + 500);` },
        { text: '`Number(値)` で文字列を**数値に変換**できます。', code: code`
          const input = "1500";
          const n = Number(input);
          console.log(n + 500);
          console.log(typeof n);`, note: '`parseInt("1500", 10)` でも整数に変換できます。ServiceNow のサンプルでもよく見かけます。' },
        { text: '数値として読めない文字列は `NaN`（Not a Number：数ではない）になります。`isNaN(値)` が `true` なら「数ではない」です。', code: code`
          console.log(Number("abc"));
          console.log(isNaN(Number("abc")));
          console.log(isNaN(Number("120")));` },
        { text: '注意：空の文字列 `""` は `Number("")` で `0` になってしまいます。空かどうかは**先に**調べよう。', code: code`
          console.log(Number(""));
          const text = "";
          if (text === "") {
            console.log("未入力です");
          }` },
      ],
      mini: [
        { type: 'choice', q: '次のコードの結果は？', code: code`console.log(Number("20") + 5);`, options: ['205', '25', 'NaN'], answer: 1, explain: '`Number("20")` で数値の 20 になるので、計算されて 25 です。', daily: true },
        { type: 'choice', q: '`Number("12a")` の結果は？', options: ['12', 'NaN', 'エラーで止まる'], answer: 1, explain: '数値として読めない文字が入っていると `NaN` になります（エラーにはなりません）。', daily: true },
        { type: 'fill', q: '`text` が数値として読めないかを調べたい。空欄は？', code: 'if (___(Number(text))) {\n  console.log("数値を入れてください");\n}', options: ['isNaN', 'isNumber', 'typeof'], answer: 0, explain: '`isNaN()` は「数ではない」とき true を返します。', daily: true },
      ],
      task: {
        q: '入力 `input`（文字列）をチェックしよう。\n・空（`""`）→ `未入力です`\n・数値として読めない → `数値を入れてください`\n・読めた → その数を **2倍** した数を表示（例：`"150"` なら `300`）',
        starter: `${G}\n// input は文字列です（例："150"）\n\n`,
        tests: [
          { type: 'output', globals: { input: '' }, expected: ['未入力です'] },
          { type: 'output', globals: { input: 'abc' }, expected: ['数値を入れてください'] },
          { type: 'output', globals: { input: '150' }, expected: ['300'] },
          { type: 'output', globals: { input: '0' }, expected: ['0'] },
          { type: 'output', globals: { input: '12a' }, expected: ['数値を入れてください'] },
          { type: 'mustUse', pattern: 'isNaN', label: 'isNaN を使っている', message: 'isNaN で数値として読めるかを調べよう' },
        ],
        hints: ['最初に `if (input === "")` で空かどうかを調べます。', '`const n = Number(input);` を作り、`else if (isNaN(n))` で読めないかを調べ、最後は `console.log(n * 2);` です。'],
        answer: code`
          const n = Number(input);
          if (input === "") {
            console.log("未入力です");
          } else if (isNaN(n)) {
            console.log("数値を入れてください");
          } else {
            console.log(n * 2);
          }`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Global_Objects/Number'), MDN('Reference/Global_Objects/isNaN'), MDN('Reference/Global_Objects/parseInt')],
    },
    {
      id: 'w2-boss',
      title: '森の番人',
      summary: '金額が 1〜1,000,000 の範囲かチェックして結果を返す',
      goal: '入力チェック（空 → 数値か → 範囲）を順番どおりに書けるようになる',
      mode: 'js',
      lesson: [
        { text: '入力チェックは**順番**が大事です。①空か → ②数値として読めるか → ③範囲の中か。前のチェックを通ったものだけが、次へ進みます。', code: code`
          const text = "120";
          const n = Number(text);
          if (text === "") {
            console.log("未入力");
          } else if (isNaN(n)) {
            console.log("数値ではない");
          } else if (n < 1 || n > 99) {
            console.log("1〜99 の範囲外");
          } else {
            console.log("OK");
          }` },
        { text: '**境界の値**（ちょうど 1 や、ちょうど上限）を必ず確かめよう。「より大きい `>`」と「以上 `>=`」の違いで結果が変わります。', code: code`
          const n = 1000000;
          console.log(n > 1000000);
          console.log(n >= 1000000);` },
      ],
      mini: [
        { type: 'choice', q: '「1〜1,000,000 の範囲**外**」を表す条件は？', options: ['n < 1 || n > 1000000', 'n < 1 && n > 1000000', 'n <= 1 || n >= 1000000'], answer: 0, explain: '1 より小さい「または」1,000,000 より大きい、です。`&&` だと両方を同時に満たす数はないので、いつも false です。', daily: true },
        { type: 'choice', q: '次のコードの結果は？', code: code`
          const t = "";
          console.log(isNaN(Number(t)));`, options: ['true', 'false'], answer: 1, explain: '`Number("")` は 0 なので、`isNaN` は false です。だから、空のチェックを先にします。', daily: true },
        { type: 'order', q: 'チェックの順番に並べよう', lines: ['if (text === "") {', '  console.log("未入力");', '} else if (isNaN(Number(text))) {', '  console.log("数値ではない");', '} else {', '  console.log("OK");', '}'], answerOrder: [0, 1, 2, 3, 4, 5, 6], explain: '空 → 数値か → OK の順。それぞれの `{ }` の中に、その場合の表示を書きます。' },
      ],
      task: {
        q: '申請金額 `amount`（文字列）をチェックしよう。\n・空 → `金額を入れてください`\n・数値として読めない → `数値を入れてください`\n・1 より小さい、または 1,000,000 より大きい → `1〜1,000,000 円の範囲で入れてください`\n・それ以外 → `OK`',
        starter: `${G}\n// amount は文字列です（例："5000"）\n\n`,
        tests: [
          { type: 'output', globals: { amount: '' }, expected: ['金額を入れてください'] },
          { type: 'output', globals: { amount: 'abc' }, expected: ['数値を入れてください'] },
          { type: 'output', globals: { amount: '5000' }, expected: ['OK'] },
          { type: 'output', globals: { amount: '1' }, expected: ['OK'] },
          { type: 'output', globals: { amount: '1000000' }, expected: ['OK'] },
          { type: 'output', globals: { amount: '0' }, expected: ['1〜1,000,000 円の範囲で入れてください'] },
          { type: 'output', globals: { amount: '1000001' }, expected: ['1〜1,000,000 円の範囲で入れてください'] },
          { type: 'output', globals: { amount: '-5' }, expected: ['1〜1,000,000 円の範囲で入れてください'] },
        ],
        hints: ['`const n = Number(amount);` を作り、`if (amount === "")` → `else if (isNaN(n))` → `else if (範囲外)` → `else` の順に書きます。', '範囲外は `n < 1 || n > 1000000` です。'],
        answer: code`
          const n = Number(amount);
          if (amount === "") {
            console.log("金額を入れてください");
          } else if (isNaN(n)) {
            console.log("数値を入れてください");
          } else if (n < 1 || n > 1000000) {
            console.log("1〜1,000,000 円の範囲で入れてください");
          } else {
            console.log("OK");
          }`,
        daily: false,
      },
      realDiff: null,
      refs: [MDN('Reference/Statements/if...else'), MDN('Reference/Operators/Logical_OR')],
    },
  ],
};
