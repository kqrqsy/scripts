import { code } from './lib.mjs';

const SN = {
  clientScripts: 'https://www.servicenow.com/docs/r/api-reference/scripts/client-scripts.html',
  bestPractices: 'https://www.servicenow.com/docs/r/api-reference/scripts/client-script-best-practices.html',
  ajax: 'https://www.servicenow.com/docs/r/api-reference/scripts/p_AJAX.html',
  gr: 'https://www.servicenow.com/docs/r/api-reference/server-api-reference/c_GlideRecordAPI.html',
  br: 'https://www.servicenow.com/docs/r/api-reference/business-rules-classic/c_BusinessRules.html',
};

const ONCHANGE_HEAD = 'function onChange(control, oldValue, newValue, isLoading, isTemplate) {';
const APPLY = { item_name: 'ノートPC', reason: '業務で使うため' };
const submitWith = (amount) => [{ type: 'load' }, { type: 'change', field: 'amount', value: amount }, { type: 'submit' }];
const BR_SETTINGS = { table: 'sc_req_item', when: 'before', operation: 'insert' };
const brRecord = (amount) => ({ item_name: '備品', amount, approval: 'requested', opened_by: 'u001' });

export default {
  id: 'final',
  label: '最終決戦',
  name: '申請の王城',
  theme: '総仕上げ：備品購入申請を完成させる',
  icon: '🏰',
  intro: 'これまでの冒険のすべてを使って、備品購入申請を完成させよう。画面側とサーバー側の両方から、申請を守ります。',
  quests: [
    {
      id: 'final-boss',
      title: '申請の王城',
      summary: '備品購入申請を完成させる（5つの条件）',
      goal: '画面側・サーバー側・GlideAjax・Business Rule を組み合わせて、1つの業務（備品購入申請）を作れるようになる',
      mode: 'client',
      lesson: [
        { text: '最終決戦は、これまでの総仕上げです。備品購入申請を、次の5つで完成させます。\n① 入力中の注意（onChange）\n② 申請前のチェック（onSubmit）\n③ 上司の名前の表示（onLoad ＋ GlideAjax ＋ Script Include）\n④ データの集計（GlideRecord）\n⑤ 保存時のルール（Business Rule）' },
        { text: '大事な考え方：**画面側のチェック（onSubmit）は、すり抜けられることがある**。ほかのスクリプトや連携（データの取り込みなど）でレコードが保存されるときは、画面を通らないからです。▶ 動かす で試してみよう。', code: code`
          // 画面を通らない保存の例（Scripts - Background のイメージ）
          var gr = new GlideRecord('sc_req_item');
          gr.initialize();
          gr.setValue('item_name', '高すぎる机');
          gr.setValue('amount', 9999999);
          gr.insert();
          gs.info('onSubmit は動かないので、そのまま保存された');`, mode: 'server' },
        { text: 'だから、大事なチェックは**サーバー側（Business Rule）でも**行います。画面側のチェックは「使う人にすぐ知らせるため」、サーバー側のチェックは「データを必ず守るため」と考えよう。' },
      ],
      mini: [
        { type: 'choice', q: '画面を通らない保存でも、金額のチェックを効かせるには？', options: ['Business Rule（before）でもチェックする', 'onSubmit を2つ書く', 'onChange でチェックする'], answer: 0, explain: 'Business Rule はサーバー側で保存のたびに動くので、画面を通らない保存でも動きます。', daily: true },
        { type: 'choice', q: '画面にサーバーのデータ（上司の名前）を出したい。使うのは？', options: ['GlideAjax ＋ Script Include', 'onLoad の中で GlideRecord を使う', 'Business Rule の after'], answer: 0, explain: '画面側からサーバーのデータを使うときは GlideAjax で Script Include を呼びます。画面側で GlideRecord を使う書き方もありますが、おすすめされていません。', daily: true },
        { type: 'choice', q: 'Taro の承認済みの申請の合計金額を出すのに使うのは？', options: ['GlideRecord（サーバー側）', 'g_form.getValue（画面側）', 'showFieldMsg（画面側）'], answer: 0, explain: 'テーブルのレコードを集計するのは、サーバー側の GlideRecord です。', daily: true },
      ],
      task: {
        q: '備品購入申請を完成させよう。**5つの条件をすべて満たすとクリア！** パートごとに ▶ 実行 して、1つずつ合格させよう。',
        parts: [
          {
            title: 'onChange（金額）：10万円以上で注意',
            q: '金額（`amount`）が **100000 以上**になったら、上部にお知らせ（info）を出そう（文は自由）。フォームを開いたとき（isLoading）は何もしないこと。',
            mode: 'client',
            onChangeField: 'amount',
            starter: code`
              ${ONCHANGE_HEAD}
                // 金額が 100000 以上なら、上部にお知らせ

              }`,
            tests: [
              { type: 'form', label: '金額 150000 でフォームを開いた → 何も出さない', formInit: { amount: '150000' }, steps: [{ type: 'load' }], expect: { infoMessages: 0 } },
              { type: 'form', label: '金額を 120000 に変えた → お知らせ', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '120000' }], expect: { infoMessages: { min: 1 } } },
              { type: 'form', label: '金額をちょうど 100000 に変えた → お知らせ', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '100000' }], expect: { infoMessages: { min: 1 } } },
              { type: 'form', label: '金額を 5000 に変えた → 何も出さない', formInit: {}, steps: [{ type: 'load' }, { type: 'change', field: 'amount', value: '5000' }], expect: { infoMessages: 0 } },
            ],
            answer: code`
              ${ONCHANGE_HEAD}
                if (isLoading || newValue === '') {
                  return;
                }
                if (Number(newValue) >= 100000) {
                  g_form.addInfoMessage('10万円以上の申請は、上長の承認が必要です');
                }
              }`,
          },
          {
            title: 'onSubmit：1〜1,000,000 円の範囲外なら止める',
            q: '金額が **1〜1000000 の範囲の外**（空や、数字でないものも含む）なら、上部にエラー（error）を出して申請を止めよう。範囲内なら申請を進めよう。',
            mode: 'client',
            starter: code`
              function onSubmit() {
                // 金額が 1〜1000000 の範囲の外なら、エラーを出して止める

              }`,
            tests: [
              { type: 'form', label: '金額が空のまま申請 → 止める', formInit: APPLY, steps: [{ type: 'load' }, { type: 'submit' }], expect: { submitted: false, errorMessages: { min: 1 } } },
              { type: 'form', label: '金額 0 → 止める', formInit: APPLY, steps: submitWith('0'), expect: { submitted: false, errorMessages: { min: 1 } } },
              { type: 'form', label: '金額 1000001 → 止める', formInit: APPLY, steps: submitWith('1000001'), expect: { submitted: false, errorMessages: { min: 1 } } },
              { type: 'form', label: '金額「12万」（数字でない）→ 止める', formInit: APPLY, steps: submitWith('12万'), expect: { submitted: false, errorMessages: { min: 1 } } },
              { type: 'form', label: '金額 1 → 申請される', formInit: APPLY, steps: submitWith('1'), expect: { submitted: true } },
              { type: 'form', label: '金額 1000000 → 申請される', formInit: APPLY, steps: submitWith('1000000'), expect: { submitted: true } },
            ],
            answer: code`
              function onSubmit() {
                var amount = Number(g_form.getValue('amount'));
                if (isNaN(amount) || amount < 1 || amount > 1000000) {
                  g_form.addErrorMessage('金額は 1〜1,000,000 円の範囲で入れてください');
                  return false;
                }
              }`,
          },
          {
            title: 'onLoad ＋ GlideAjax：上司の名前を表示',
            q: 'フォームを開いたとき（onLoad）に、申請者（`requested_for`）の上司の**名前**を、上司の欄（`manager_name`）に入れよう。Script Include も自分で作ろう（名前・Client callable の設定も）。',
            mode: 'ajax',
            include: { name: '', clientCallable: false },
            answerInclude: { name: 'GetManagerName', clientCallable: true },
            starter: {
              include: code`
                var GetManagerName = Class.create();
                GetManagerName.prototype = Object.extendsObject(AbstractAjaxProcessor, {
                  // sysparm_user_id のユーザーの上司の名前を返す関数を作ろう

                  type: 'GetManagerName'
                });`,
              client: code`
                function onLoad() {
                  // GlideAjax で上司の名前を取ってきて、manager_name に入れよう

                }`,
            },
            tests: [
              { type: 'form', label: '申請者 u001 → 上司は Hanako Joushi', formInit: { requested_for: 'u001' }, steps: [{ type: 'load' }], expect: { values: { manager_name: 'Hanako Joushi' } } },
              { type: 'form', label: '申請者 u002 → 上司は Jiro Bucho', formInit: { requested_for: 'u002' }, steps: [{ type: 'load' }], expect: { values: { manager_name: 'Jiro Bucho' } } },
              { type: 'mustUse', editor: 'client', pattern: 'new\\s+GlideAjax\\(', label: 'GlideAjax で呼んでいる', message: "new GlideAjax('GetManagerName') で呼ぼう" },
            ],
            answer: {
              include: code`
                var GetManagerName = Class.create();
                GetManagerName.prototype = Object.extendsObject(AbstractAjaxProcessor, {
                  getManagerName: function() {
                    var userId = this.getParameter('sysparm_user_id');
                    var gr = new GlideRecord('sys_user');
                    if (gr.get(userId)) {
                      return gr.getDisplayValue('manager');
                    }
                    return '';
                  },

                  type: 'GetManagerName'
                });`,
              client: code`
                function onLoad() {
                  var ga = new GlideAjax('GetManagerName');
                  ga.addParam('sysparm_name', 'getManagerName');
                  ga.addParam('sysparm_user_id', g_form.getValue('requested_for'));
                  ga.getXMLAnswer(function(answer) {
                    g_form.setValue('manager_name', answer);
                  });
                }`,
            },
          },
          {
            title: 'サーバー側：Taro の承認済み申請の件数と合計',
            q: 'Taro Shinsei（`u001`）が出した申請のうち、**承認済み**（`approval` が `approved`）のものの**件数**と**金額の合計**を、`gs.info` で次の2行で出そう。\n\n`件数：〇`\n`合計：〇`',
            mode: 'server',
            starter: code`
              var gr = new GlideRecord('sc_req_item');
              // 条件を付けて探し、件数と合計を出そう
              `,
            tests: [
              { type: 'db', label: '「件数：2」「合計：153000」が出る', expect: { logs: ['件数：2', '合計：153000'] } },
              { type: 'mustUse', pattern: "addQuery\\(\\s*['\"]approval['\"]", label: 'approval の条件を付けている', message: "gr.addQuery('approval', 'approved'); を書こう" },
            ],
            answer: code`
              var gr = new GlideRecord('sc_req_item');
              gr.addQuery('opened_by', 'u001');
              gr.addQuery('approval', 'approved');
              gr.query();
              var total = 0;
              while (gr.next()) {
                total = total + Number(gr.getValue('amount'));
              }
              gs.info('件数：' + gr.getRowCount());
              gs.info('合計：' + total);`,
          },
          {
            title: 'Business Rule（before insert）：サーバー側でも金額チェック',
            q: '申請（`sc_req_item`）の **before insert** の Business Rule で、金額が **1〜1000000 の範囲の外**（空や、数字でないものも含む）なら、`gs.addErrorMessage` でエラーを出して保存を中止しよう。画面のチェックをすり抜けた保存も、ここで止められます。',
            mode: 'br',
            br: BR_SETTINGS,
            starter: code`
              (function executeRule(current, previous /*null when async*/) {

                // 金額が 1〜1000000 の範囲の外なら、エラーを出して保存を中止しよう

              })(current, previous);`,
            tests: [
              { type: 'db', label: '金額 9999999 → 中止', record: brRecord('9999999'), expect: { aborted: true, errorMessages: { min: 1 }, count: { table: 'sc_req_item', equals: 6, label: '申請の件数' } } },
              { type: 'db', label: '金額 0 → 中止', record: brRecord('0'), expect: { aborted: true, errorMessages: { min: 1 } } },
              { type: 'db', label: '金額が空 → 中止', record: brRecord(''), expect: { aborted: true } },
              { type: 'db', label: '金額「abc」→ 中止', record: brRecord('abc'), expect: { aborted: true } },
              { type: 'db', label: '金額 1000000 → 保存される', record: brRecord('1000000'), expect: { aborted: false, count: { table: 'sc_req_item', equals: 7, label: '申請の件数' } } },
              { type: 'db', label: '金額 50000 → 保存される', record: brRecord('50000'), expect: { aborted: false, errorMessages: 0 } },
            ],
            answer: code`
              (function executeRule(current, previous /*null when async*/) {
                var amount = Number(current.getValue('amount'));
                if (isNaN(amount) || amount < 1 || amount > 1000000) {
                  gs.addErrorMessage('金額は 1〜1,000,000 円の範囲にしてください');
                  current.setAbortAction(true);
                }
              })(current, previous);`,
          },
        ],
        hints: [
          '①②は W5（フォームの城下町）、③は W7（つなぎの橋）、④は W6 の q3、⑤は W6 のボスの復習です。各パートの「種類」を見て、どのワールドの書き方か思い出そう。',
          "⑤ の Business Rule は、② の onSubmit と同じ範囲チェックを `Number(current.getValue('amount'))` で行い、止めるときは `current.setAbortAction(true)` です。④ は `addQuery` を2つ（opened_by と approval）付けます。",
        ],
        daily: false,
      },
      realDiff: [
        '本物の備品購入申請は、サービスカタログ（カタログアイテム・変数・Catalog Client Script・承認のフロー）で作ることが多いです。このアプリでは、学んだ書き方を練習するために、ふつうのフォームと簡単な表で作っています。',
        '本物で作るときは、PDI（個人用の開発インスタンス）で、1つずつ動きを確かめながら作りましょう。',
      ],
      refs: [SN.clientScripts, SN.bestPractices, SN.ajax, SN.gr, SN.br],
    },
  ],
};
