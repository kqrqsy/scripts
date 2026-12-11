import { code } from './lib.mjs';

const SN = {
  gr: 'https://www.servicenow.com/docs/r/api-reference/server-api-reference/c_GlideRecordAPI.html',
  query: 'https://www.servicenow.com/docs/r/api-reference/scripts/c_UsingGlideRecordToQueryTables.html',
  br: 'https://www.servicenow.com/docs/r/api-reference/business-rules-classic/c_BusinessRules.html',
};

const BR_SETTINGS = { table: 'sc_req_item', when: 'before', operation: 'insert' };
const brRun = (record) => ({ br: { ...BR_SETTINGS, record } });

export default {
  id: 'w6',
  label: 'W6',
  name: 'データの地下迷宮',
  theme: 'ServiceNow サーバー側（GlideRecord・Business Rule）',
  icon: '🗝',
  intro: 'サーバー側でデータ（レコード）を探して、読んで、書き換えよう。最後は、保存のときに自動で動く Business Rule に挑みます。',
  quests: [
    // ---------------------------------------------------------------- w6-q1
    {
      id: 'w6-q1',
      title: '地下への扉',
      summary: 'new GlideRecord → query() → while (next())',
      goal: 'GlideRecord でテーブルのレコードを1件ずつ取り出せるようになる',
      mode: 'server',
      lesson: [
        { text: 'ここからは **サーバー側**です。データ（レコード）がある ServiceNow のサーバーで動きます。練習では、管理者がスクリプトを試す画面「Scripts - Background」のイメージで動かします。出力は `gs.info()` を使います。', code: code`
          gs.info('地下迷宮へようこそ');
          gs.info('1 + 2 = ' + (1 + 2));` },
        { text: '`GlideRecord` は、テーブル（表）のレコードを読み書きする道具です。`new GlideRecord(\'テーブル名\')` で作り、`query()` で探して、`while (gr.next())` で1件ずつ取り出します。\n\n練習用のテーブル：`sys_user`（ユーザー）／`sc_req_item`（申請）／`incident`（インシデント）', code: code`
          var gr = new GlideRecord('incident');
          gr.query();
          while (gr.next()) {
            gs.info(gr.getValue('number'));
          }` },
        { text: '`next()` は、次のレコードがあれば `true` を返して、そのレコードに進みます。なくなったら `false` で、ループが終わります。1件だけ見たいときは `if (gr.next())` を使います。', code: code`
          var gr = new GlideRecord('sys_user');
          gr.query();
          if (gr.next()) {
            gs.info('最初のユーザー：' + gr.getValue('name'));
          }` },
      ],
      mini: [
        { type: 'order', q: 'インシデントの番号を全部出す。正しく並べよう', lines: ["var gr = new GlideRecord('incident');", 'gr.query();', 'while (gr.next()) {', "  gs.info(gr.getValue('number'));", '}'], answerOrder: [0, 1, 2, 3, 4], explain: '作る → query() で探す → while (next()) で1件ずつ、の順です。', daily: true },
        { type: 'choice', q: 'サーバー側で出力するときの基本は？', options: ['gs.info()', 'g_form.addInfoMessage()', 'alert()'], answer: 0, mono: true, explain: 'サーバー側には画面がないので、`gs.info()` でログに出します。g_form や alert は画面側の道具です。', daily: true },
        { type: 'choice', q: 'gr.next() が false を返すのはいつ？', options: ['もう次のレコードがないとき', '最初のレコードのとき', '値が空のとき'], answer: 0, explain: '次のレコードがなくなると false になり、while のループが終わります。', daily: true },
      ],
      task: {
        q: 'ユーザー（`sys_user` テーブル）を全部取り出して、名前（`name`）を1行ずつ `gs.info` で出そう。',
        starter: code`
          var gr = new GlideRecord('sys_user');
          // 探して、1件ずつ名前を出そう
          `,
        tests: [
          { type: 'db', label: '4人の名前が順に出る', expect: { logs: ['Taro Shinsei', 'Hanako Joushi', 'Jiro Bucho', 'Saburo IT'] } },
          { type: 'mustUse', pattern: 'while\\s*\\(\\s*\\w+\\.next\\(\\s*\\)\\s*\\)', label: 'while (gr.next()) で1件ずつ取り出している', message: 'while (gr.next()) { … } で1件ずつ取り出そう' },
        ],
        hints: ['`gr.query();` で探してから、`while (gr.next()) { … }` で1件ずつ取り出します。', "ループの中で `gs.info(gr.getValue('name'));` と書きます。"],
        answer: code`
          var gr = new GlideRecord('sys_user');
          gr.query();
          while (gr.next()) {
            gs.info(gr.getValue('name'));
          }`,
        daily: true,
      },
      realDiff: [
        '本物の Scripts - Background では、gs.info の出力の頭に「*** Script:」が付きます。',
        '本物では、レコードの並び順は決まっていません。順番が大事なときは orderBy を使います（このアプリでは、データの順に出ます）。',
        '練習用データは3つのテーブルだけで、列も少なくしています。本物の sc_req_item（申請の明細）は、金額などをカタログの「変数」で持つことが多いです。',
      ],
      refs: [SN.gr, SN.query],
    },
    // ---------------------------------------------------------------- w6-q2
    {
      id: 'w6-q2',
      title: '条件の鍵',
      summary: 'addQuery(項目, 値) / addQuery(項目, 演算子, 値)',
      goal: 'addQuery で条件を付けて、必要なレコードだけを取り出せるようになる',
      mode: 'server',
      lesson: [
        { text: '`addQuery(項目, 値)` で「項目が値と同じ」レコードだけに絞ります。`query()` の**前**に書きます。', code: code`
          var gr = new GlideRecord('incident');
          gr.addQuery('priority', '1');
          gr.query();
          while (gr.next()) {
            gs.info(gr.getValue('number') + '：' + gr.getValue('short_description'));
          }` },
        { text: '`addQuery(項目, 演算子, 値)` で、`>`・`>=`・`<`・`<=`・`!=` などの比べ方が使えます。addQuery を2つ書くと「**両方**を満たす」（AND）になります。', code: code`
          var gr = new GlideRecord('sc_req_item');
          gr.addQuery('amount', '>=', 50000);
          gr.addQuery('approval', 'approved');
          gr.query();
          while (gr.next()) {
            gs.info(gr.getValue('item_name') + ' ' + gr.getValue('amount'));
          }` },
        { text: 'インシデントの状態（`state`）は数字で持っています：1=New、2=In Progress、3=On Hold、6=Resolved、7=Closed、8=Canceled。「Closed 以外」は `!=` で書けます。', code: code`
          var gr = new GlideRecord('incident');
          gr.addQuery('state', '!=', 7);
          gr.addQuery('caller_id', 'u001');
          gr.query();
          while (gr.next()) {
            gs.info(gr.getValue('number') + ' state=' + gr.getValue('state'));
          }` },
      ],
      mini: [
        { type: 'choice', q: '「優先度（priority）が 1 のインシデント」に絞るには？', options: ["gr.addQuery('priority', '1');", "gr.addQuery('1', 'priority');", "gr.query('priority', '1');"], answer: 0, mono: true, explain: '`addQuery(項目, 値)` の順です。そのあとで `query()` を呼びます。', daily: true },
        { type: 'fill', q: '金額が 10000 より大きい申請に絞りたい。空欄は？', code: "gr.addQuery('amount', '___', 10000);", options: ['>', '>=', '='], answer: 0, explain: '「より大きい」は `>`、「以上」は `>=` です。', daily: true },
        { type: 'choice', q: 'addQuery を2つ書くと？', options: ['両方の条件を満たすレコードだけ（AND）', 'どちらかを満たすレコード（OR）', 'あとに書いた条件だけが使われる'], answer: 0, explain: 'addQuery を重ねると AND（両方）になります。', daily: true },
      ],
      task: {
        q: '申請（`sc_req_item`）のうち、**承認済み**（`approval` が `approved`）で、金額（`amount`）が **100000 以上**のものの、品名（`item_name`）を `gs.info` で出そう。',
        starter: code`
          var gr = new GlideRecord('sc_req_item');
          // 条件を2つ付けよう

          gr.query();
          while (gr.next()) {
            gs.info(gr.getValue('item_name'));
          }`,
        tests: [
          { type: 'db', label: '「ノートPC」「プリンター」の2件が出る', expect: { logs: ['ノートPC', 'プリンター'] } },
          { type: 'mustUse', pattern: "addQuery\\(\\s*['\"]approval['\"]", label: 'approval の条件を付けている', message: "gr.addQuery('approval', 'approved'); を書こう" },
          { type: 'mustUse', pattern: "addQuery\\(\\s*['\"]amount['\"]\\s*,\\s*['\"]>=['\"]", label: "amount に '>=' の条件を付けている", message: "gr.addQuery('amount', '>=', 100000); を書こう" },
        ],
        hints: ["承認済みは `gr.addQuery('approval', 'approved');` です。", "100000 以上は `gr.addQuery('amount', '>=', 100000);` です。どちらも `gr.query();` より前に書きます。"],
        answer: code`
          var gr = new GlideRecord('sc_req_item');
          gr.addQuery('approval', 'approved');
          gr.addQuery('amount', '>=', 100000);
          gr.query();
          while (gr.next()) {
            gs.info(gr.getValue('item_name'));
          }`,
        daily: true,
      },
      realDiff: [
        '本物では `addEncodedQuery` で、一覧画面のフィルター条件（例：`priority=1^state!=7`）をそのまま使う書き方もよく使います。このアプリでは使えません。',
        'OR の条件は `addOrCondition` などで作ります。このアプリでは使えません。',
        '練習用データの値はすべて文字列で持っていますが、数の比べっこ（>= など）は数として比べています。',
      ],
      refs: [SN.query, SN.gr],
    },
    // ---------------------------------------------------------------- w6-q3
    {
      id: 'w6-q3',
      title: '宝の記録',
      summary: 'getValue、gs.info、getRowCount',
      goal: 'レコードの値を読んで、件数や合計を出せるようになる',
      mode: 'server',
      lesson: [
        { text: '`gr.getValue(項目)` は値を**文字列**で返します（空なら `null`）。合計を出すときは `Number()` で数にしてから足します。', code: code`
          var gr = new GlideRecord('sc_req_item');
          gr.query();
          var total = 0;
          while (gr.next()) {
            total = total + Number(gr.getValue('amount'));
          }
          gs.info('合計：' + total);` },
        { text: '`getRowCount()` で、見つかったレコードの件数が分かります。`gs.info` は、`{0}` の場所に後ろの値を入れて出すこともできます。', code: code`
          var gr = new GlideRecord('incident');
          gr.addQuery('priority', '1');
          gr.query();
          gs.info('優先度1のインシデント：{0} 件', gr.getRowCount());` },
        { text: '`opened_by`（申請者）のような**参照**の項目は、`getValue` だと sys_id（例：`u001`）です。名前で見たいときは `getDisplayValue` を使います。', code: code`
          var gr = new GlideRecord('sc_req_item');
          gr.addQuery('approval', 'requested');
          gr.query();
          while (gr.next()) {
            gs.info('{0}：{1}（{2} / {3}）', gr.getValue('number'), gr.getValue('item_name'), gr.getValue('opened_by'), gr.getDisplayValue('opened_by'));
          }` },
      ],
      mini: [
        { type: 'choice', q: "`gr.getValue('amount')` が返す値の種類は？", options: ['文字列', '数値', '配列'], answer: 0, explain: '`"150000"` のような文字列です。計算する前に `Number()` で数にします。', daily: true },
        { type: 'fill', q: '見つかった件数を出したい。空欄は？', code: "gs.info('件数：' + gr.___());", options: ['getRowCount', 'length', 'count'], answer: 0, explain: '件数は `getRowCount()` です。', daily: true },
        { type: 'choice', q: "`gs.info('{0} さん、{1} 件', 'Taro', 3)` の出力は？", options: ['Taro さん、3 件', '{0} さん、{1} 件', 'Taro3 さん、 件'], answer: 0, explain: '`{0}` に1つ目、`{1}` に2つ目の値が入ります。', daily: true },
      ],
      task: {
        q: 'Taro Shinsei（sys_id は `u001`）が出した申請（`opened_by` が `u001`）の**件数**と**金額の合計**を出そう。出力は次の2行：\n\n`件数：4`\n`合計：245000`\n\n（件数は `getRowCount()` を使おう）',
        starter: code`
          var gr = new GlideRecord('sc_req_item');
          gr.addQuery('opened_by', 'u001');
          gr.query();
          var total = 0;
          // 1件ずつ金額を足そう

          gs.info('件数：' + 0);
          gs.info('合計：' + total);`,
        tests: [
          { type: 'db', label: '「件数：4」「合計：245000」が出る', expect: { logs: ['件数：4', '合計：245000'] } },
          { type: 'mustUse', pattern: '\\.getRowCount\\(\\s*\\)', label: 'getRowCount() を使っている', message: '件数は gr.getRowCount() で出そう' },
        ],
        hints: ["`while (gr.next()) { total = total + Number(gr.getValue('amount')); }` で足します。", "件数の行は `gs.info('件数：' + gr.getRowCount());` にします。"],
        answer: code`
          var gr = new GlideRecord('sc_req_item');
          gr.addQuery('opened_by', 'u001');
          gr.query();
          var total = 0;
          while (gr.next()) {
            total = total + Number(gr.getValue('amount'));
          }
          gs.info('件数：' + gr.getRowCount());
          gs.info('合計：' + total);`,
        daily: true,
      },
      realDiff: [
        '本物では、件数を数えるだけなら GlideAggregate を使うほうが速いです（getRowCount はレコードを全部読み込むので、大きなテーブルでは重くなります）。このアプリには GlideAggregate はありません。',
        '本物の金額の項目（通貨など）は、getValue の値の形が少し違うことがあります。',
      ],
      refs: [SN.gr, SN.query],
    },
    // ---------------------------------------------------------------- w6-q4
    {
      id: 'w6-q4',
      title: '書き換えの魔法',
      summary: 'initialize / setValue / insert / update（練習用データのみ）',
      goal: 'レコードを新しく作ったり、書き換えたりできるようになる',
      mode: 'server',
      lesson: [
        { text: '新しいレコードを作るには、`initialize()` → `setValue()` → `insert()`。`insert()` は、作ったレコードの sys_id を返します。番号（number）は自動で付きます。', code: code`
          var gr = new GlideRecord('incident');
          gr.initialize();
          gr.setValue('short_description', '会議室のプロジェクターが映らない');
          gr.setValue('priority', '3');
          var id = gr.insert();
          gs.info('作った：' + gr.getValue('number') + '（sys_id ' + id + '）');`, note: '▶ 動かす と、結果の下に「練習用データの変化」が出ます。練習用データは毎回、最初の状態から始まります。' },
        { text: '今あるレコードを変えるには、取り出して → `setValue()` → `update()`。`get(sys_id)` で1件を直接取り出せます（見つかれば true）。', code: code`
          var gr = new GlideRecord('incident');
          if (gr.get('i002')) {
            gr.setValue('state', '2');
            gr.update();
            gs.info(gr.getValue('number') + ' を In Progress にした');
          }` },
        { text: '条件に合うものを**まとめて**書き換えるときは、while の中で `update()` します。⚠ 本物では書き換えを元に戻すのは大変です。まず件数を確かめるなど、**練習用の環境（PDI）で慎重に**試しましょう。', code: code`
          var gr = new GlideRecord('incident');
          gr.addQuery('state', 6);
          gr.query();
          while (gr.next()) {
            gr.setValue('state', 7);
            gr.update();
            gs.info(gr.getValue('number') + ' をクローズ');
          }` },
      ],
      mini: [
        { type: 'order', q: '新しいインシデントを作る。正しく並べよう', lines: ["var gr = new GlideRecord('incident');", 'gr.initialize();', "gr.setValue('short_description', 'PCが重い');", 'gr.insert();'], answerOrder: [0, 1, 2, 3], explain: '作る → initialize() → setValue() で値を入れる → insert() で保存、の順です。', daily: true },
        { type: 'choice', q: 'insert() が返すものは？', options: ['作ったレコードの sys_id', '作ったレコードの件数', 'true か false'], answer: 0, explain: 'insert() は、作ったレコードの sys_id を返します。', daily: true },
        { type: 'choice', q: '今あるレコードの値を変えて保存するのは？', options: ['update()', 'insert()', 'query()'], answer: 0, mono: true, explain: '新しく作るのは insert()、今あるものを保存し直すのは update() です。', daily: true },
      ],
      task: {
        q: '次の2つをしよう。\n\n1. 新しいインシデントを作る：短い説明（`short_description`）は `Wi-Fiがつながらない`、優先度（`priority`）は `2`、報告者（`caller_id`）は `u004`\n2. インシデント `INC0010002`（sys_id は `i002`）の状態（`state`）を `2`（In Progress）に変える',
        starter: code`
          // 1. 新しいインシデントを作ろう
          var inc = new GlideRecord('incident');


          // 2. INC0010002（sys_id は i002）の state を 2 にしよう
          var gr = new GlideRecord('incident');
          `,
        tests: [
          { type: 'db', label: '「Wi-Fiがつながらない」のインシデントができている', expect: { record: { table: 'incident', where: [['short_description', '=', 'Wi-Fiがつながらない']], values: { priority: '2', caller_id: 'u004' }, label: '新しいインシデント' } } },
          { type: 'db', label: 'インシデントは6件（1件だけ増えた）', expect: { count: { table: 'incident', equals: 6, label: 'インシデントの件数' } } },
          { type: 'db', label: 'INC0010002 の state が 2', expect: { record: { table: 'incident', where: [['sys_id', '=', 'i002']], values: { state: '2' }, label: 'INC0010002' } } },
          { type: 'mustUse', pattern: '\\.insert\\(\\s*\\)', label: 'insert() で作っている', message: 'inc.insert(); で保存しよう' },
          { type: 'mustUse', pattern: '\\.update\\(\\s*\\)', label: 'update() で書き換えている', message: 'gr.update(); で保存しよう' },
        ],
        hints: ["1 は `inc.initialize();` のあと、`inc.setValue('short_description', 'Wi-Fiがつながらない');` などを3つ書いて `inc.insert();` です。", "2 は `if (gr.get('i002')) { gr.setValue('state', '2'); gr.update(); }` です。"],
        answer: code`
          // 1. 新しいインシデントを作ろう
          var inc = new GlideRecord('incident');
          inc.initialize();
          inc.setValue('short_description', 'Wi-Fiがつながらない');
          inc.setValue('priority', '2');
          inc.setValue('caller_id', 'u004');
          inc.insert();

          // 2. INC0010002（sys_id は i002）の state を 2 にしよう
          var gr = new GlideRecord('incident');
          if (gr.get('i002')) {
            gr.setValue('state', '2');
            gr.update();
          }`,
        daily: false,
      },
      realDiff: [
        'このアプリのクエストでは、練習用データは実行のたびに最初の状態から始まります（練習場では続きから）。本物のデータは元に戻らないので、書き換えは必ず PDI などの練習用の環境で試しましょう。',
        '本物では、保存するときにほかの Business Rule やデータの決まり（必須の項目など）も動きます。',
        'deleteRecord() で削除もできますが、本物では取り消しが難しいので特に注意します。',
      ],
      refs: [SN.gr],
    },
    // ---------------------------------------------------------------- w6-boss
    {
      id: 'w6-boss',
      title: '迷宮の番人',
      summary: 'Business Rule（before insert）：上限超えなら gs.addErrorMessage ＋ current.setAbortAction(true)',
      goal: '保存の前に動く Business Rule で、値をチェックして保存を止められるようになる',
      mode: 'br',
      lesson: [
        { text: '**Business Rule（BR）**は、**レコードが保存されるとき**にサーバー側で自動で動くスクリプトです。テーブル・タイミング（before など）・操作（insert など）を選んで作ります。`current` は、保存しようとしているレコードです。', code: code`
          (function executeRule(current, previous /*null when async*/) {
            gs.info('保存しようとしている品名：' + current.getValue('item_name'));
          })(current, previous);`, mode: 'br', run: brRun({ item_name: 'タブレット', amount: '60000', approval: 'requested', opened_by: 'u001' }), note: '▶ 動かす では、sc_req_item に「タブレット（60000）」を新しく保存しようとしたときの before insert の BR を試します。' },
        { text: 'before の BR で `current.setAbortAction(true)` を呼ぶと、**保存を中止**できます。理由は `gs.addErrorMessage()` で画面に伝えます。', code: code`
          (function executeRule(current, previous /*null when async*/) {
            if (current.getValue('item_name') === null) {
              gs.addErrorMessage('品名がありません');
              current.setAbortAction(true);
            }
          })(current, previous);`, mode: 'br', run: brRun({ item_name: '', amount: '1000', approval: 'requested', opened_by: 'u001' }), note: 'getValue は、空のとき null を返します。' },
        { text: 'before では、current の値を**書き換えてから**保存させることもできます。このとき `current.update()` は呼びません（そのまま保存されます）。', code: code`
          (function executeRule(current, previous /*null when async*/) {
            if (current.getValue('approval') === null) {
              current.setValue('approval', 'requested');
            }
          })(current, previous);`, mode: 'br', run: brRun({ item_name: 'ペン', amount: '200', opened_by: 'u001' }) },
      ],
      column: {
        title: 'Business Rule の4つのタイミング',
        text: '**before**：保存の前（値のチェックや書き換え）／**after**：保存のあと（ほかのレコードを更新するなど）／**async**：保存のあと、少し遅れて裏で（時間のかかる処理）／**display**：フォームを表示する前（画面で使う値を `g_scratchpad` で渡す）。\n\nbefore の BR で `current.update()` を呼ぶと、二重に保存されたり、BR が何度も動いたりする原因になります。呼ばないのが決まりです。',
      },
      mini: [
        { type: 'choice', q: 'before の BR で保存を中止するのは？', options: ['current.setAbortAction(true)', 'return false', 'current.update()'], answer: 0, mono: true, explain: 'BR では `current.setAbortAction(true)` で中止します。`return false` は画面側の onSubmit の止め方です。', daily: true },
        { type: 'choice', q: 'before の BR の中で current.update() は？', options: ['呼ばない（二重の保存や、繰り返しの原因）', '最後に必ず呼ぶ', '値を変えたときだけ呼ぶ'], answer: 0, explain: 'before で変えた current は、そのまま保存されます。update() を呼ぶと二重に保存される原因になります。', daily: true },
        { type: 'choice', q: '保存のあとで、別のテーブルのレコードを更新したい。合うタイミングは？', options: ['after', 'before', 'display'], answer: 0, explain: '保存が終わってからの処理は after（時間がかかるなら async）です。', daily: true },
      ],
      task: {
        q: '申請（`sc_req_item`）の **before insert** の Business Rule を作ろう。金額（`amount`）が **1000000 より大きい**ときは、`gs.addErrorMessage` で `金額の上限（100万円）を超えています` を出して、保存を中止しよう（`current.setAbortAction(true)`）。',
        br: BR_SETTINGS,
        starter: code`
          (function executeRule(current, previous /*null when async*/) {

            // 金額が 1000000 より大きければ、エラーを出して保存を中止しよう

          })(current, previous);`,
        tests: [
          { type: 'db', label: '金額 1500000 → 中止（エラー1件・申請は増えない）', record: { item_name: 'サーバー', amount: '1500000', approval: 'requested', opened_by: 'u001' }, expect: { aborted: true, errorMessages: 1, count: { table: 'sc_req_item', equals: 6, label: '申請の件数' } } },
          { type: 'db', label: '金額ちょうど 1000000 → 保存される', record: { item_name: '会議用ディスプレイ', amount: '1000000', approval: 'requested', opened_by: 'u001' }, expect: { aborted: false, errorMessages: 0, count: { table: 'sc_req_item', equals: 7, label: '申請の件数' } } },
          { type: 'db', label: '金額 50000 → 保存される', record: { item_name: 'マウスパッド', amount: '50000', approval: 'requested', opened_by: 'u004' }, expect: { aborted: false, record: { table: 'sc_req_item', where: [['item_name', '=', 'マウスパッド']], values: { amount: '50000' }, label: 'マウスパッドの申請' } } },
          { type: 'mustUse', pattern: 'setAbortAction\\(\\s*true\\s*\\)', label: 'current.setAbortAction(true) を使っている', message: 'current.setAbortAction(true); で保存を中止しよう' },
        ],
        hints: ["`var amount = Number(current.getValue('amount'));` で金額を数にします。", "`if (amount > 1000000) { gs.addErrorMessage('金額の上限（100万円）を超えています'); current.setAbortAction(true); }` と書きます。"],
        answer: code`
          (function executeRule(current, previous /*null when async*/) {
            var amount = Number(current.getValue('amount'));
            if (amount > 1000000) {
              gs.addErrorMessage('金額の上限（100万円）を超えています');
              current.setAbortAction(true);
            }
          })(current, previous);`,
        daily: false,
      },
      realDiff: [
        '本物の BR には「条件（Condition）」や「Filter Conditions」の欄もあり、スクリプトを書かずに動く条件を決められます。このアプリでは、スクリプトの中の if で書きます。',
        'このアプリの BR は before と after だけ動きます。async と display は説明だけです。',
        '本物では、gs.addErrorMessage のメッセージは、保存しようとした画面の上部に出ます。',
      ],
      refs: [SN.br, SN.gr],
    },
  ],
};
