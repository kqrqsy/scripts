import { code } from './lib.mjs';

const SN = {
  clientScripts: 'https://www.servicenow.com/docs/r/api-reference/scripts/client-scripts.html',
  bestPractices: 'https://www.servicenow.com/docs/r/api-reference/scripts/client-script-best-practices.html',
  gform: 'https://www.servicenow.com/docs/r/api-reference/c_GlideFormAPI.html',
};

const ONCHANGE_HEAD = 'function onChange(control, oldValue, newValue, isLoading, isTemplate) {';

export default {
  id: 'w5',
  label: 'W5',
  name: 'フォームの城下町',
  theme: 'ServiceNow 画面側（クライアントスクリプト）',
  icon: '🏯',
  intro: 'ServiceNow の画面（フォーム）を動かすクライアントスクリプトを学ぼう。練習用フォーム「備品購入申請」で、値の読み書き・メッセージ・入力チェックを試します。',
  quests: [
    // ---------------------------------------------------------------- w5-q1
    {
      id: 'w5-q1',
      title: '城下町の掲示板',
      summary: 'onLoad、g_form.getValue / setValue',
      goal: 'フォームを開いたときに動く onLoad で、欄の値を読んだり入れたりできるようになる',
      mode: 'client',
      lesson: [
        { text: 'ここからは ServiceNow の**画面側（クライアントスクリプト）**です。ブラウザの中で、フォーム（入力画面）に対して動きます。`function onLoad() { … }` を書いておくと、**フォームを開いたとき**に ServiceNow が呼んでくれます。', code: code`
          function onLoad() {
            g_form.setValue('reason', '業務で使うため');
          }`, note: '▶ 動かす と、練習用フォーム「備品購入申請」を開いたときの様子が見られます。ここから先は、ServiceNow のサンプルに合わせて `var` で書きます。' },
        { text: '`g_form` は、フォームを操作するための道具です。`g_form.setValue(欄の名前, 値)` で欄に値を入れます。欄の名前は、画面の「金額」のような表示名ではなく、`amount` のような**名前（name）**を使います。\n\n練習用フォームの欄：申請者 `requested_for`／品名 `item_name`／金額 `amount`／理由 `reason`／上司 `manager_name`', code: code`
          function onLoad() {
            g_form.setValue('item_name', 'ノートPC');
            g_form.setValue('amount', 120000);
          }` },
        { text: '`g_form.getValue(欄の名前)` で欄の値を読みます。**返ってくる値はいつも文字列**です。金額も `"5000"` という文字列なので、計算や比べる前に `Number()` で数値にします。', code: code`
          function onLoad() {
            var amount = g_form.getValue('amount');
            console.log(typeof amount);
            console.log(amount + 1);
            console.log(Number(amount) + 1);
          }`, run: { formValues: { amount: '5000' } }, note: '本物では、console.log の出力はブラウザの開発者ツール（コンソール）に出ます。' },
        { text: '何も入っていない欄の `getValue` は `\'\'`（空の文字列）です。「空なら入れる」はよく使う形です。', code: code`
          function onLoad() {
            var name = g_form.getValue('item_name');
            if (name === '') {
              g_form.setValue('item_name', '（品名を入れてください）');
            }
          }` },
      ],
      mini: [
        { type: 'choice', q: 'フォームを開いたときに ServiceNow が呼んでくれる関数は？', options: ['onLoad', 'onOpen', 'onStart'], answer: 0, mono: true, explain: '`function onLoad() { … }` を書いておくと、フォームを開いたときに呼ばれます。', daily: true },
        { type: 'choice', q: '金額（amount）に 3000 と入っているとき、次のコードの結果は？', code: code`
          var a = g_form.getValue('amount');
          console.log(a + 1);`, options: ['3001', '30001', 'エラーになる'], answer: 1, explain: 'getValue は文字列 `"3000"` を返します。文字列 + 1 は「つなげる」なので `"30001"` です。計算するなら `Number(a) + 1` にします。', daily: true },
        { type: 'fill', q: '品名（item_name）に「マウス」を入れたい。空欄は？', code: "g_form.___('item_name', 'マウス');", options: ['setValue', 'getValue', 'value'], answer: 0, explain: '値を入れるのは `setValue`、読むのは `getValue` です。', daily: true },
      ],
      task: {
        q: 'フォームを開いたとき（onLoad）に、理由（`reason`）が**空なら** `業務で使うため` を入れよう。すでに何か入っているときは、そのままにしよう。',
        starter: code`
          function onLoad() {
            // 理由（reason）が空なら「業務で使うため」を入れよう

          }`,
        tests: [
          { type: 'form', label: '理由が空のとき → 「業務で使うため」が入る', formInit: {}, steps: [{ type: 'load' }], expect: { values: { reason: '業務で使うため' } } },
          { type: 'form', label: '理由に「会議用」が入っているとき → そのまま', formInit: { reason: '会議用' }, steps: [{ type: 'load' }], expect: { values: { reason: '会議用' } } },
          { type: 'mustUse', pattern: "g_form\\.getValue\\(\\s*['\"]reason['\"]\\s*\\)", label: 'g_form.getValue で理由を読んでいる', message: "g_form.getValue('reason') で今の値を読もう" },
        ],
        hints: ["まず `var reason = g_form.getValue('reason');` で今の値を読みます。空の欄は `''`（空の文字列）です。", "`if (reason === '') { g_form.setValue('reason', '業務で使うため'); }` と書きます。"],
        answer: code`
          function onLoad() {
            var reason = g_form.getValue('reason');
            if (reason === '') {
              g_form.setValue('reason', '業務で使うため');
            }
          }`,
        daily: true,
      },
      realDiff: [
        '本物では、クライアントスクリプトは「Client Script」のレコードとして作ります。テーブルと種類（onLoad / onChange / onSubmit など）を選んで保存し、1つのレコードには1つの種類の関数を書きます。このアプリでは1つの欄にまとめて書けます。',
        '練習用フォームの欄は5つだけで、金額も文字列の欄にしています。',
        '本物の備品申請はサービスカタログ（カタログアイテム）で作ることが多く、その場合は Catalog Client Script を使い、変数の名前で値を読みます。',
      ],
      refs: [SN.clientScripts, SN.gform],
    },
    // ---------------------------------------------------------------- w5-q2
    {
      id: 'w5-q2',
      title: 'お触れを出す',
      summary: 'addInfoMessage / addErrorMessage / clearMessages / showFieldMsg',
      goal: 'フォームの上部や欄の下に、お知らせやエラーを出せるようになる',
      mode: 'client',
      lesson: [
        { text: '`g_form.addInfoMessage(文)` はフォームの上部に**お知らせ**、`g_form.addErrorMessage(文)` は**エラー**を出します。', code: code`
          function onLoad() {
            g_form.addInfoMessage('申請は月末までに出してください');
            g_form.addErrorMessage('金額が入っていません');
          }` },
        { text: '`g_form.clearMessages()` で、上部のメッセージを全部消せます。古いメッセージを消してから新しく出す、という使い方をします。', code: code`
          function onLoad() {
            g_form.addInfoMessage('古いお知らせ');
            g_form.clearMessages();
            g_form.addInfoMessage('新しいお知らせ');
          }` },
        { text: '`g_form.showFieldMsg(欄の名前, 文, 種類)` は、**欄のすぐ下**にメッセージを出します。種類は `info`・`warning`・`error` の3つ。消すときは `g_form.hideFieldMsg(欄の名前)` です。', code: code`
          function onLoad() {
            g_form.showFieldMsg('amount', '税込みの金額を入れてください', 'info');
            g_form.showFieldMsg('reason', '具体的に書いてください', 'warning');
            g_form.showFieldMsg('item_name', '品名が空です', 'error');
          }` },
      ],
      column: {
        title: 'UI ポリシーとの使い分け',
        text: '「必須にする」「表示/非表示」「読み取り専用」だけなら、スクリプトより **UI ポリシー**（設定画面で条件と動きを選ぶしくみ）を使うのが、公式のおすすめです。スクリプトは、メッセージを出す・値を計算する・決まりをチェックするなど、UI ポリシーでできないことに使いましょう。',
      },
      mini: [
        { type: 'choice', q: 'フォームの上部にエラーを出すのは？', options: ['g_form.addErrorMessage()', 'g_form.addInfoMessage()', 'console.log()'], answer: 0, mono: true, explain: 'エラーは `addErrorMessage`、お知らせは `addInfoMessage` です。console.log は画面には出ません（開発者ツールに出ます）。', daily: true },
        { type: 'fill', q: '金額の欄の下に「警告」を出したい。空欄は？', code: "g_form.showFieldMsg('amount', '高めの金額です', '___');", options: ['warning', 'alert', 'red'], answer: 0, explain: 'showFieldMsg の種類は `info`・`warning`・`error` の3つです。', daily: true },
        { type: 'choice', q: '「理由」の欄を必須にしたいだけ。公式のおすすめは？', options: ['UI ポリシーを使う', 'onLoad で g_form.setMandatory を書く', 'onSubmit で毎回チェックする'], answer: 0, explain: '必須・表示/非表示・読み取り専用だけなら、スクリプトより UI ポリシーがおすすめです（コラム参照）。', daily: true },
      ],
      task: {
        q: 'フォームを開いたとき（onLoad）に、次の2つをしよう。\n\n1. 上部にお知らせ（info）で `備品購入申請です` を出す\n2. 金額（`amount`）が空なら、金額の欄の下に `金額を入れてください` を **error** で出す',
        starter: code`
          function onLoad() {
            // 1. 上部にお知らせ「備品購入申請です」

            // 2. 金額が空なら、金額の欄の下にエラー「金額を入れてください」

          }`,
        tests: [
          { type: 'form', label: '金額が空のとき → お知らせ ＋ 金額の欄の下に error', formInit: {}, steps: [{ type: 'load' }], expect: { infoMessages: 1, messageIncludes: '備品購入申請です', fieldMsg: { amount: 'error' } } },
          { type: 'form', label: '金額に 3000 が入っているとき → お知らせだけ', formInit: { amount: '3000' }, steps: [{ type: 'load' }], expect: { infoMessages: 1, errorMessages: 0, fieldMsg: { amount: 'none' } } },
        ],
        hints: ["お知らせは `g_form.addInfoMessage('備品購入申請です');` です。", "`if (g_form.getValue('amount') === '') { g_form.showFieldMsg('amount', '金額を入れてください', 'error'); }` と書きます。"],
        answer: code`
          function onLoad() {
            g_form.addInfoMessage('備品購入申請です');
            if (g_form.getValue('amount') === '') {
              g_form.showFieldMsg('amount', '金額を入れてください', 'error');
            }
          }`,
        daily: true,
      },
      realDiff: [
        'メッセージの見た目（色や出る場所）は、画面の種類（標準のフォーム、Service Portal など）によって違います。',
        'showFieldMsg には4つ目の引数（メッセージの位置までスクロールするか）もあります。このアプリでは使いません。',
        'UI ポリシーは、このアプリにはありません（本物では設定画面で作ります）。',
      ],
      refs: [SN.gform, SN.bestPractices],
    },
    // ---------------------------------------------------------------- w5-q3
    {
      id: 'w5-q3',
      title: '値が変わるとき',
      summary: 'onChange(control, oldValue, newValue, isLoading)、isLoading の確認',
      goal: '欄の値が変わったときに動く onChange を書けるようになる',
      mode: 'client',
      lesson: [
        { text: '`onChange` は、**決めた欄の値が変わったとき**に呼ばれます。どの欄を見張るかは、本物では Client Script の設定（Field name）で選びます。ここでは**金額（amount）**を見張ります。`oldValue` は変わる前、`newValue` は変わった後の値です。', code: code`
          ${ONCHANGE_HEAD}
            console.log('前：' + oldValue + ' → 後：' + newValue);
          }`, run: { onChangeField: 'amount', formValues: { amount: '1000' }, actions: [{ type: 'load' }, { type: 'change', field: 'amount', value: '5000' }] }, note: '▶ 動かす では「金額 1000 でフォームを開く → 金額を 5000 に変える」を試します。' },
        { text: '上の結果で、2行出たのに気づきましたか？ onChange は**フォームを開いたときにも呼ばれます**（そのとき `isLoading` が `true`）。開いただけで動かないように、最初に確認して `return` で抜けるのが決まり文句です。', code: code`
          ${ONCHANGE_HEAD}
            if (isLoading || newValue === '') {
              return;
            }
            console.log('金額が ' + newValue + ' に変わった');
          }`, run: { onChangeField: 'amount', formValues: { amount: '1000' }, actions: [{ type: 'load' }, { type: 'change', field: 'amount', value: '5000' }] } },
        { text: '`newValue` も**文字列**です。数として比べるときは `Number(newValue)` にします。同じメッセージが重ならないよう、先に `hideFieldMsg` で消してから出すと安心です。', code: code`
          ${ONCHANGE_HEAD}
            if (isLoading || newValue === '') {
              return;
            }
            g_form.hideFieldMsg('amount');
            if (Number(newValue) >= 50000) {
              g_form.showFieldMsg('amount', '高めの金額です', 'warning');
            }
          }`, run: { onChangeField: 'amount', actions: [{ type: 'load' }, { type: 'change', field: 'amount', value: '60000' }] } },
      ],
      mini: [
        { type: 'choice', q: 'フォームを開いたときに onChange が呼ばれると、isLoading は？', options: ['true', 'false', 'undefined'], answer: 0, mono: true, explain: 'フォームを開いたときは `isLoading` が `true` です。だから最初に `if (isLoading) return;` のように確認します。', daily: true },
        { type: 'choice', q: '金額を 1000 から 3000 に変えた。oldValue と newValue は？', options: ['oldValue は "1000"、newValue は "3000"', 'oldValue は "3000"、newValue は "1000"', 'どちらも "3000"'], answer: 0, explain: '`oldValue` が変わる前、`newValue` が変わった後です。どちらも文字列です。', daily: true },
        { type: 'fill', q: 'フォームを開いたときは何もしないようにしたい。空欄は？', code: "if (___ || newValue === '') {\n  return;\n}", options: ['isLoading', 'oldValue', 'isTemplate'], answer: 0, explain: '`isLoading` が true のときはフォームを開いたところなので、return で抜けます。', daily: true },
      ],
      task: {
        q: '金額（`amount`）が変わったとき（onChange）に、金額が **10000 以上**なら、金額の欄の下に `上長の確認が必要です` を **warning** で出そう。10000 より小さくなったら、欄の下のメッセージを消そう（`hideFieldMsg`）。\n\nフォームを開いたとき（isLoading）は何もしないこと。',
        onChangeField: 'amount',
        starter: code`
          ${ONCHANGE_HEAD}
            // フォームを開いたとき（isLoading）は何もしない

            // 10000 以上なら warning、小さければメッセージを消す

          }`,
        tests: [
          { type: 'form', label: '金額 20000 でフォームを開いた → 何も出さない', formInit: { amount: '20000' }, steps: [{ type: 'load' }], expect: { fieldMsg: { amount: 'none' } } },
          { type: 'form', label: '金額を 15000 に変えた → warning', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '15000' }], expect: { fieldMsg: { amount: 'warning' } } },
          { type: 'form', label: '金額をちょうど 10000 に変えた → warning', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '10000' }], expect: { fieldMsg: { amount: 'warning' } } },
          { type: 'form', label: '15000 → 800 に変えた → メッセージが消える', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '15000' }, { type: 'change', field: 'amount', value: '800' }], expect: { fieldMsg: { amount: 'none' } } },
        ],
        hints: ["最初に `if (isLoading || newValue === '') { return; }` を書きます。", "`g_form.hideFieldMsg('amount');` で消してから、`if (Number(newValue) >= 10000) { g_form.showFieldMsg('amount', '上長の確認が必要です', 'warning'); }` と書きます。"],
        answer: code`
          ${ONCHANGE_HEAD}
            if (isLoading || newValue === '') {
              return;
            }
            g_form.hideFieldMsg('amount');
            if (Number(newValue) >= 10000) {
              g_form.showFieldMsg('amount', '上長の確認が必要です', 'warning');
            }
          }`,
        daily: false,
      },
      realDiff: [
        '本物では、onChange で見張る欄は Client Script の設定「Field name」で選びます。このアプリでは課題ごとに決まっています（練習場では選べます）。',
        '本物の onChange は、ほかのスクリプトが setValue で値を変えたときにも呼ばれます。このアプリでは、フォームを開いたときと、テストや練習場で欄を変えたときだけ呼ばれます。',
        '`control` はその欄の画面の部品（HTML の要素）、`isTemplate` はテンプレートで値が入ったときに true になります。どちらも、このアプリでは使いません（control は null です）。',
      ],
      refs: [SN.clientScripts, SN.gform],
    },
    // ---------------------------------------------------------------- w5-q4
    {
      id: 'w5-q4',
      title: '送信の関所',
      summary: 'onSubmit、return false で送信を止める',
      goal: '申請（保存）の前にチェックして、ダメなら止められるようになる',
      mode: 'client',
      lesson: [
        { text: '`onSubmit` は、**申請ボタンを押したとき（保存の直前）**に呼ばれます。', code: code`
          function onSubmit() {
            console.log('申請ボタンが押された');
          }`, run: { actions: [{ type: 'load' }, { type: 'submit' }] }, note: '▶ 動かす では「フォームを開く → 申請する」を試します。' },
        { text: '`return false` を返すと、**申請が止まります**。何も返さないか `true` を返すと、そのまま進みます。止めるときは、理由をメッセージで伝えましょう。', code: code`
          function onSubmit() {
            if (g_form.getValue('item_name') === '') {
              g_form.addErrorMessage('品名を入れてください');
              return false;
            }
          }`, run: { actions: [{ type: 'load' }, { type: 'submit' }] } },
        { text: '文字の数は `.length` で分かります。「必須にするだけ」なら UI ポリシーですが、「5文字以上」「金額の範囲」のような**決まりのチェック**は onSubmit の出番です。', code: code`
          function onSubmit() {
            var reason = g_form.getValue('reason');
            console.log(reason.length);
            if (reason.length < 5) {
              g_form.addErrorMessage('理由が短すぎます');
              return false;
            }
          }`, run: { formValues: { reason: '会議' }, actions: [{ type: 'load' }, { type: 'submit' }] } },
      ],
      mini: [
        { type: 'choice', q: '申請を止めるには、onSubmit で何を返す？', options: ['false', 'true', "'stop'"], answer: 0, mono: true, explain: '`return false;` で申請（保存）が止まります。', daily: true },
        { type: 'choice', q: '品名が「マウス」のとき、申請はどうなる？', code: code`
          function onSubmit() {
            if (g_form.getValue('item_name') === '') {
              return false;
            }
          }`, options: ['申請される', '止まる', 'エラーになる'], answer: 0, explain: '品名は空ではないので if の中に入らず、何も返しません。false を返していないので、申請は進みます。', daily: true },
        { type: 'order', q: 'onSubmit の中身。品名が空なら、エラーを出して止める。正しく並べよう', lines: ["var name = g_form.getValue('item_name');", "if (name === '') {", "  g_form.addErrorMessage('品名を入れてください');", '  return false;', '}'], answerOrder: [0, 1, 2, 3, 4], explain: 'return すると関数はそこで終わるので、メッセージは return より前に出します。' },
      ],
      task: {
        q: '申請するとき（onSubmit）に、理由（`reason`）が **5文字より短い**（空も含む）なら、理由の欄の下に `理由は5文字以上で書いてください` を **error** で出して、申請を止めよう。5文字以上なら、申請を進めよう。',
        starter: code`
          function onSubmit() {
            // 理由が5文字より短ければ、欄の下にエラーを出して止めよう

          }`,
        tests: [
          { type: 'form', label: '理由が空 → 止める ＋ 欄の下に error', formInit: { item_name: 'マウス', amount: '3000' }, steps: [{ type: 'load' }, { type: 'submit' }], expect: { submitted: false, returnValue: false, fieldMsg: { reason: 'error' } } },
          { type: 'form', label: '理由が「会議」（2文字）→ 止める', formInit: { item_name: 'マウス', amount: '3000', reason: '会議' }, steps: [{ type: 'load' }, { type: 'submit' }], expect: { submitted: false, fieldMsg: { reason: 'error' } } },
          { type: 'form', label: '理由が「あいうえお」（5文字）→ 申請される', formInit: { item_name: 'マウス', amount: '3000', reason: 'あいうえお' }, steps: [{ type: 'load' }, { type: 'submit' }], expect: { submitted: true } },
          { type: 'form', label: '理由が「会議で使うため」→ 申請される', formInit: { item_name: 'マウス', amount: '3000', reason: '会議で使うため' }, steps: [{ type: 'load' }, { type: 'submit' }], expect: { submitted: true, fieldMsg: { reason: 'none' } } },
        ],
        hints: ["`var reason = g_form.getValue('reason');` で読んで、`reason.length < 5` で短いか確認します。", "短ければ `g_form.showFieldMsg('reason', '理由は5文字以上で書いてください', 'error');` のあとに `return false;` です。"],
        answer: code`
          function onSubmit() {
            var reason = g_form.getValue('reason');
            g_form.hideFieldMsg('reason');
            if (reason.length < 5) {
              g_form.showFieldMsg('reason', '理由は5文字以上で書いてください', 'error');
              return false;
            }
          }`,
        daily: true,
      },
      realDiff: [
        '本物の onSubmit は、Submit・Update・Save など、保存するボタンを押したときに動きます。このアプリでは「申請する」ボタン1つです。',
        'onSubmit の中で GlideAjax（W7）の返事を待ってから止める・進める、という書き方は、そのままではうまく動きません（返事を待たずに保存が進むため）。',
      ],
      refs: [SN.clientScripts, SN.bestPractices],
    },
    // ---------------------------------------------------------------- w5-boss
    {
      id: 'w5-boss',
      title: '城下町の検問',
      summary: '備品購入申請：10万円以上で注意（onChange）＋範囲チェック（onSubmit）',
      goal: 'onChange と onSubmit を組み合わせて、申請フォームの入力チェックを作れるようになる',
      mode: 'client',
      lesson: [
        { text: '検問の仕事は2つ。金額が変わったら**注意**を出す（onChange）、申請のときに**範囲**を確認して止める（onSubmit）。この練習では1つの欄に両方の関数を書きます。', code: code`
          ${ONCHANGE_HEAD}
            if (isLoading || newValue === '') {
              return;
            }
            // 金額が変わったときの注意
          }

          function onSubmit() {
            // 申請のときの確認
          }`, runnable: false },
        { text: '数字ではない文字を `Number()` にすると `NaN`（数ではない）になります。**NaN との比べっこは、いつも false** なので、範囲チェックをすり抜けてしまいます。`isNaN()` で確認しましょう。', code: code`
          var amount = Number('abc');
          console.log(amount);
          console.log(isNaN(amount));
          console.log(amount < 1);
          console.log(amount > 1000000);`, mode: 'js' },
        { text: '範囲の外かどうかは `||`（または）でまとめると書きやすいです。例：品名が 2〜20 文字でなければ止める。', code: code`
          function onSubmit() {
            var name = g_form.getValue('item_name');
            if (name.length < 2 || name.length > 20) {
              g_form.addErrorMessage('品名は 2〜20 文字で入れてください');
              return false;
            }
          }`, run: { formValues: { item_name: 'A' }, actions: [{ type: 'load' }, { type: 'submit' }] } },
      ],
      mini: [
        { type: 'choice', q: "`Number('abc') < 1` の結果は？", options: ['false', 'true', 'エラーになる'], answer: 0, mono: true, explain: "`Number('abc')` は NaN。NaN との比べっこはいつも false です。だから `isNaN()` での確認が必要です。", daily: true },
        { type: 'fill', q: '金額が 1〜1000000 の範囲の「外」なら true にしたい。空欄は？', code: 'if (amount < 1 ___ amount > 1000000) {', options: ['||', '&&', '!'], answer: 0, explain: '「1より小さい」**または**「1000000より大きい」なので `||` です。`&&` だと両方同時に満たす数がないので、いつも false になります。', daily: true },
        { type: 'choice', q: '画面側（onSubmit）でチェックしていれば、サーバー側のチェックはいらない？', options: ['いる。画面を通らない保存もあるから', 'いらない。画面で止めれば十分', 'いらない。サーバー側では動かせないから'], answer: 0, explain: 'ほかのスクリプトや連携からの保存は、画面のチェックを通りません。大事なチェックはサーバー側（Business Rule など）でも行います。最終決戦で作ります。', daily: true },
      ],
      task: {
        q: '備品購入申請の検問を作ろう。\n\n1. **onChange（金額）**：金額が **100000 以上**になったら、上部にお知らせ（info）で `10万円以上の申請は、上長の承認が必要です` を出す。フォームを開いたとき（isLoading）は何もしない。\n2. **onSubmit**：金額が **1〜1000000 の範囲の外**（空や、数字でないものも含む）なら、上部にエラー（error）を出して申請を止める。範囲内なら申請を進める。',
        onChangeField: 'amount',
        starter: code`
          ${ONCHANGE_HEAD}
            // 1. 金額が 100000 以上なら、上部にお知らせ

          }

          function onSubmit() {
            // 2. 金額が 1〜1000000 の範囲の外なら、エラーを出して止める

          }`,
        tests: [
          { type: 'form', label: '金額 150000 でフォームを開いた → 何も出さない', formInit: { amount: '150000' }, steps: [{ type: 'load' }], expect: { infoMessages: 0 } },
          { type: 'form', label: '金額を 120000 に変えた → お知らせ', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '120000' }], expect: { infoMessages: { min: 1 }, messageIncludes: '上長の承認が必要です' } },
          { type: 'form', label: '金額をちょうど 100000 に変えた → お知らせ', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '100000' }], expect: { infoMessages: { min: 1 } } },
          { type: 'form', label: '金額を 99999 に変えた → 何も出さない', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '99999' }], expect: { infoMessages: 0 } },
          { type: 'form', label: '金額が空のまま申請 → 止める', formInit: { item_name: 'ノートPC', reason: '業務で使うため' }, steps: [{ type: 'load' }, { type: 'submit' }], expect: { submitted: false, errorMessages: { min: 1 } } },
          { type: 'form', label: '金額 0 で申請 → 止める', formInit: { item_name: 'ノートPC', reason: '業務で使うため' }, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '0' }, { type: 'submit' }], expect: { submitted: false, errorMessages: { min: 1 } } },
          { type: 'form', label: '金額 1000001 で申請 → 止める', formInit: { item_name: 'ノートPC', reason: '業務で使うため' }, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '1000001' }, { type: 'submit' }], expect: { submitted: false, errorMessages: { min: 1 } } },
          { type: 'form', label: '金額「abc」で申請 → 止める', formInit: { item_name: 'ノートPC', reason: '業務で使うため' }, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: 'abc' }, { type: 'submit' }], expect: { submitted: false, errorMessages: { min: 1 } } },
          { type: 'form', label: '金額 1 で申請 → 申請される', formInit: { item_name: 'ノートPC', reason: '業務で使うため' }, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '1' }, { type: 'submit' }], expect: { submitted: true } },
          { type: 'form', label: '金額 1000000 で申請 → 申請される', formInit: { item_name: 'ノートPC', reason: '業務で使うため' }, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '1000000' }, { type: 'submit' }], expect: { submitted: true } },
        ],
        hints: ["onChange は `if (isLoading || newValue === '') { return; }` で始めて、`Number(newValue) >= 100000` なら `g_form.addInfoMessage(…)` です。", "onSubmit では `var amount = Number(g_form.getValue('amount'));` として、`isNaN(amount) || amount < 1 || amount > 1000000` なら `g_form.addErrorMessage(…)` のあと `return false;` です。空の文字列は Number で 0 になるので、amount < 1 で止まります。"],
        answer: code`
          ${ONCHANGE_HEAD}
            if (isLoading || newValue === '') {
              return;
            }
            if (Number(newValue) >= 100000) {
              g_form.addInfoMessage('10万円以上の申請は、上長の承認が必要です');
            }
          }

          function onSubmit() {
            var amount = Number(g_form.getValue('amount'));
            if (isNaN(amount) || amount < 1 || amount > 1000000) {
              g_form.addErrorMessage('金額は 1〜1,000,000 円の範囲で入れてください');
              return false;
            }
          }`,
        daily: false,
      },
      realDiff: [
        '本物では、onChange と onSubmit は別々の Client Script（レコード）として作ります。',
        '画面側のチェックは、画面を通らない保存（ほかのスクリプトや連携からの保存など）では動きません。大事なチェックはサーバー側でも行います（最終決戦で作ります）。',
        '金額の欄は、本物では通貨や数値の種類の欄にすることが多く、入れられる値そのものが限られます。このアプリでは文字列の欄なので、数字でない値も入ります。',
      ],
      refs: [SN.clientScripts, SN.gform, SN.bestPractices],
    },
  ],
};
