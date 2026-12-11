import { code } from './lib.mjs';

const SN = {
  si: 'https://www.servicenow.com/docs/r/api-reference/scripts/c_ScriptIncludes.html',
  ga: 'https://www.servicenow.com/docs/r/api-reference/c_GlideAjaxAPI.html',
  ajax: 'https://www.servicenow.com/docs/r/api-reference/scripts/p_AJAX.html',
  gr: 'https://www.servicenow.com/docs/r/api-reference/server-api-reference/c_GlideRecordAPI.html',
};

const HELLO_AJAX = code`
  var HelloAjax = Class.create();
  HelloAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
    sayHello: function() {
      return 'こんにちは、サーバーです';
    },

    type: 'HelloAjax'
  });`;
const HELLO_RUN = { include: { name: 'HelloAjax', clientCallable: true } };

const ONCHANGE_HEAD = 'function onChange(control, oldValue, newValue, isLoading, isTemplate) {';

export default {
  id: 'w7',
  label: 'W7',
  name: 'つなぎの橋',
  theme: 'Script Include と GlideAjax',
  icon: '🌉',
  intro: 'サーバー側の部品（Script Include）を作り、画面側から GlideAjax で呼び出そう。画面とサーバーをつなぐ橋をかけます。',
  quests: [
    // ---------------------------------------------------------------- w7-q1
    {
      id: 'w7-q1',
      title: '橋の設計図',
      summary: 'Script Include（Class.create()、再利用できるサーバー側の部品）',
      goal: 'Script Include を作って、サーバー側スクリプトから呼べるようになる',
      mode: 'include',
      lesson: [
        { text: '**Script Include** は、何度も使うサーバー側の処理をまとめておく部品です。`Class.create()` でクラスを作り、`prototype` に関数（メソッド）を書きます。Script Include の**名前（Name）とクラスの名前は同じ**にします。', includeCode: code`
          var BridgeTools = Class.create();
          BridgeTools.prototype = {
            initialize: function() {
            },

            hello: function(name) {
              return name + 'さん、橋へようこそ';
            },

            type: 'BridgeTools'
          };`, code: code`
          var tools = new BridgeTools();
          gs.info(tools.hello('Taro'));
          gs.info(tools.hello('Hanako'));`, run: { include: { name: 'BridgeTools', clientCallable: false } }, note: '下の「サーバー側スクリプト」から、上の Script Include を new して使っています。' },
        { text: 'メソッドの中では、GlideRecord も使えます。「sys_id からユーザーの名前を返す」のような処理を部品にしておけば、どこからでも同じ書き方で使えます。', includeCode: code`
          var UserTools = Class.create();
          UserTools.prototype = {
            initialize: function() {
            },

            getUserName: function(userId) {
              var gr = new GlideRecord('sys_user');
              if (gr.get(userId)) {
                return gr.getValue('name');
              }
              return '';
            },

            type: 'UserTools'
          };`, code: code`
          var tools = new UserTools();
          gs.info(tools.getUserName('u001'));
          gs.info(tools.getUserName('u004'));`, run: { include: { name: 'UserTools', clientCallable: false } } },
        { text: '`initialize` は `new` したときに最初に呼ばれます。`this.名前` に値を入れておくと、同じ部品のほかのメソッドから使えます。', includeCode: code`
          var Counter = Class.create();
          Counter.prototype = {
            initialize: function(start) {
              this.count = start;
            },

            up: function() {
              this.count = this.count + 1;
              return this.count;
            },

            type: 'Counter'
          };`, code: code`
          var c = new Counter(10);
          gs.info(c.up());
          gs.info(c.up());`, run: { include: { name: 'Counter', clientCallable: false } } },
      ],
      mini: [
        { type: 'choice', q: 'Script Include の「名前（Name）」と「クラスの名前」は？', options: ['同じにする', 'ちがう名前にする', 'どちらでもよい'], answer: 0, explain: '名前とクラス名（`var 名前 = Class.create();`）は同じにします。ちがうと呼び出せません。', daily: true },
        { type: 'fill', q: 'クラスを作る1行目。空欄は？', code: 'var PriceTools = ___;', options: ['Class.create()', 'new Class()', 'function()'], answer: 0, explain: 'Script Include は `Class.create()` で作ります。', daily: true },
        { type: 'choice', q: 'Script Include が向いているのは？', options: ['いろいろな場所から使う、サーバー側の処理をまとめるとき', '画面の欄の下にメッセージを出すとき', 'フォームを開いたときに必ず動かしたいとき'], answer: 0, explain: 'Script Include は、サーバー側の「部品」です。Business Rule やほかのスクリプト、GlideAjax（画面側）から呼べます。', daily: true },
      ],
      task: {
        q: 'Script Include `RequestTools` に、メソッド `countByUser(userId)` を作ろう。申請（`sc_req_item`）のうち、`opened_by` が userId のものの**件数**を返す。\n\nサーバー側スクリプトはできています（そのままで OK）。',
        include: { name: 'RequestTools', clientCallable: false },
        starter: {
          include: code`
            var RequestTools = Class.create();
            RequestTools.prototype = {
              initialize: function() {
              },

              // countByUser(userId) を作ろう：opened_by が userId の申請の件数を返す

              type: 'RequestTools'
            };`,
          server: code`
            var tools = new RequestTools();
            gs.info('Taro：' + tools.countByUser('u001'));
            gs.info('Saburo：' + tools.countByUser('u004'));
            gs.info('Hanako：' + tools.countByUser('u002'));`,
        },
        tests: [
          { type: 'db', label: '「Taro：4」「Saburo：2」「Hanako：0」が出る', expect: { logs: ['Taro：4', 'Saburo：2', 'Hanako：0'] } },
          { type: 'mustUse', editor: 'include', pattern: 'countByUser\\s*:\\s*function', label: 'countByUser を Script Include に作っている', message: 'countByUser: function(userId) { … }, を Script Include に書こう' },
        ],
        hints: ["`countByUser: function(userId) { … },` を `type` の前に書きます（最後のカンマを忘れずに）。", "中は `var gr = new GlideRecord('sc_req_item'); gr.addQuery('opened_by', userId); gr.query(); return gr.getRowCount();` です。"],
        answer: {
          include: code`
            var RequestTools = Class.create();
            RequestTools.prototype = {
              initialize: function() {
              },

              countByUser: function(userId) {
                var gr = new GlideRecord('sc_req_item');
                gr.addQuery('opened_by', userId);
                gr.query();
                return gr.getRowCount();
              },

              type: 'RequestTools'
            };`,
          server: code`
            var tools = new RequestTools();
            gs.info('Taro：' + tools.countByUser('u001'));
            gs.info('Saburo：' + tools.countByUser('u004'));
            gs.info('Hanako：' + tools.countByUser('u002'));`,
        },
        daily: false,
      },
      realDiff: [
        '本物の Script Include には「どのアプリから使えるか（Accessible from）」などの設定もあります。',
        'このアプリのサーバー側スクリプトは Scripts - Background のイメージです。本物では、Business Rule やほかの Script Include からも同じように呼べます。',
      ],
      refs: [SN.si],
    },
    // ---------------------------------------------------------------- w7-q2
    {
      id: 'w7-q2',
      title: '対岸への合図',
      summary: "GlideAjax、addParam('sysparm_name', ...)、getXMLAnswer",
      goal: '画面側から GlideAjax で Script Include を呼んで、返事を受け取れるようになる',
      mode: 'ajax',
      lesson: [
        { text: '画面側（クライアント）からサーバーのデータを使いたいときは、**GlideAjax** でサーバー側の Script Include を呼びます。呼ばれる側の Script Include は、`Object.extendsObject(AbstractAjaxProcessor, { … })` で作り、**Client callable** にチェックを入れます。', includeCode: HELLO_AJAX, code: code`
          function onLoad() {
            var ga = new GlideAjax('HelloAjax');
            ga.addParam('sysparm_name', 'sayHello');
            ga.getXMLAnswer(function(answer) {
              g_form.addInfoMessage(answer);
            });
          }`, run: HELLO_RUN, note: '▶ 動かす と、フォームを開いたとき（onLoad）にサーバーを呼びます。' },
        { text: '呼び方の流れ：① `new GlideAjax(\'Script Include の名前\')` ② `addParam(\'sysparm_name\', \'関数の名前\')` で呼びたい関数を指定 ③ `getXMLAnswer(関数)` で送って、返事を受け取る。返事は `answer` に**文字列**で入ります。', includeCode: code`
          var RequestAjax = Class.create();
          RequestAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
            countRequests: function() {
              var gr = new GlideRecord('sc_req_item');
              gr.query();
              return gr.getRowCount();
            },

            type: 'RequestAjax'
          });`, code: code`
          function onLoad() {
            var ga = new GlideAjax('RequestAjax');
            ga.addParam('sysparm_name', 'countRequests');
            ga.getXMLAnswer(function(answer) {
              g_form.addInfoMessage('申請は全部で ' + answer + ' 件');
              console.log(typeof answer);
            });
          }`, run: { include: { name: 'RequestAjax', clientCallable: true } } },
        { text: 'よくあるまちがい：Script Include の名前と GlideAjax の名前がちがう／Client callable のチェックがない／sysparm_name がない。▶ 動かす と、練習用のメッセージで教えてくれます（この例は名前のつづりミス）。', includeCode: HELLO_AJAX, code: code`
          function onLoad() {
            var ga = new GlideAjax('HelloAjx');
            ga.addParam('sysparm_name', 'sayHello');
            ga.getXMLAnswer(function(answer) {
              g_form.addInfoMessage('返事：' + answer);
            });
          }`, run: HELLO_RUN },
      ],
      mini: [
        { type: 'order', q: 'GlideAjax で sayHello を呼ぶ。正しく並べよう', lines: ["var ga = new GlideAjax('HelloAjax');", "ga.addParam('sysparm_name', 'sayHello');", 'ga.getXMLAnswer(function(answer) {', '  g_form.addInfoMessage(answer);', '});'], answerOrder: [0, 1, 2, 3, 4], explain: '作る → sysparm_name で関数を指定 → getXMLAnswer で送って返事を受け取る、の順です。', daily: true },
        { type: 'fill', q: '呼びたい関数を指定する。空欄は？', code: "ga.addParam('___', 'sayHello');", options: ['sysparm_name', 'function', 'name'], answer: 0, explain: '呼びたい関数の名前は `sysparm_name` で送ります。', daily: true },
        { type: 'choice', q: 'GlideAjax から呼ばれる Script Include に必要な設定は？', options: ['Client callable にチェック', '名前をすべて小文字にする', 'onLoad の中に書く'], answer: 0, explain: 'Client callable にチェックがないと、画面側からは呼べません。', daily: true },
      ],
      task: {
        q: 'フォームを開いたとき（onLoad）に、GlideAjax で Script Include `ItemAjax` の関数 `getItemCount` を呼んで、上部のお知らせに `登録済みの申請：6件`（6 は返事の値）と出そう。\n\nScript Include はできています（Client callable にもチェック済み）。クライアントスクリプトを完成させよう。',
        include: { name: 'ItemAjax', clientCallable: true },
        starter: {
          include: code`
            var ItemAjax = Class.create();
            ItemAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
              getItemCount: function() {
                var gr = new GlideRecord('sc_req_item');
                gr.query();
                return gr.getRowCount();
              },

              type: 'ItemAjax'
            });`,
          client: code`
            function onLoad() {
              // GlideAjax で ItemAjax の getItemCount を呼ぼう

            }`,
        },
        tests: [
          { type: 'form', label: 'フォームを開く → 「登録済みの申請：6件」', formInit: {}, steps: [{ type: 'load' }], expect: { infoMessages: 1, messageIncludes: '登録済みの申請：6件' } },
          { type: 'mustUse', editor: 'client', pattern: "sysparm_name", label: 'sysparm_name で関数を指定している', message: "ga.addParam('sysparm_name', 'getItemCount'); を書こう" },
          { type: 'mustUse', editor: 'client', pattern: '\\.getXMLAnswer\\(', label: 'getXMLAnswer で返事を受け取っている', message: 'ga.getXMLAnswer(function(answer) { … }); で返事を受け取ろう' },
        ],
        hints: ["`var ga = new GlideAjax('ItemAjax');` と `ga.addParam('sysparm_name', 'getItemCount');` を書きます。", "`ga.getXMLAnswer(function(answer) { g_form.addInfoMessage('登録済みの申請：' + answer + '件'); });` です。"],
        answer: {
          include: code`
            var ItemAjax = Class.create();
            ItemAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
              getItemCount: function() {
                var gr = new GlideRecord('sc_req_item');
                gr.query();
                return gr.getRowCount();
              },

              type: 'ItemAjax'
            });`,
          client: code`
            function onLoad() {
              var ga = new GlideAjax('ItemAjax');
              ga.addParam('sysparm_name', 'getItemCount');
              ga.getXMLAnswer(function(answer) {
                g_form.addInfoMessage('登録済みの申請：' + answer + '件');
              });
            }`,
        },
        daily: false,
      },
      realDiff: [
        '本物の GlideAjax は、ネットワークを通ってサーバーとやり取りします。このアプリでは、同じ画面の中で約0.3秒待ってから返事が来るようにしています。',
        'getXMLAnswer は、返事を文字列で受け取る簡単な方法です。ほかに getXML（XML で受け取る）もあります。',
        '返事を待って止まる書き方（getXMLWait）は、Service Portal などで使えないため、このアプリでは扱いません。',
      ],
      refs: [SN.ga, SN.ajax],
    },
    // ---------------------------------------------------------------- w7-q3
    {
      id: 'w7-q3',
      title: '返事を待つ',
      summary: 'コールバック関数と非同期（すぐには返ってこない）',
      goal: '返事はあとから来る（非同期）ことを理解して、返事を使う処理をコールバックの中に書けるようになる',
      mode: 'ajax',
      lesson: [
        { text: 'getXMLAnswer に渡した関数（**コールバック**）は、**サーバーから返事が来たときに**呼ばれます。すぐには呼ばれません。だから、下の行のほうが先に動きます。', includeCode: HELLO_AJAX, code: code`
          function onLoad() {
            var ga = new GlideAjax('HelloAjax');
            ga.addParam('sysparm_name', 'sayHello');
            ga.getXMLAnswer(function(answer) {
              console.log('2. 返事が来た：' + answer);
            });
            console.log('1. 頼んだ（まだ返事は来ていない）');
          }`, run: HELLO_RUN },
        { text: 'JavaScript の `setTimeout(関数, ミリ秒)` でも、同じ「あとで動く」を体験できます。', code: code`
          console.log('A');
          setTimeout(function() {
            console.log('C（1秒後）');
          }, 1000);
          console.log('B');`, mode: 'js' },
        { text: 'よくあるまちがい：返事を外の変数に入れて、**すぐ使おうとする**。そのときはまだ返事が来ていません。返事を使う処理は、**コールバックの中**に書きます。', includeCode: HELLO_AJAX, code: code`
          function onLoad() {
            var result = '（まだ）';
            var ga = new GlideAjax('HelloAjax');
            ga.addParam('sysparm_name', 'sayHello');
            ga.getXMLAnswer(function(answer) {
              result = answer;
            });
            g_form.addInfoMessage('返事：' + result);
          }`, run: HELLO_RUN },
      ],
      mini: [
        { type: 'choice', q: '表示される順番は？', code: code`
          console.log('A');
          setTimeout(function() {
            console.log('B');
          }, 0);
          console.log('C');`, options: ['A → C → B', 'A → B → C', 'C → A → B'], answer: 0, explain: 'setTimeout の関数は「あとで」動きます。0ミリ秒でも、今の処理（A と C）が終わってからです。', daily: true },
        { type: 'choice', q: '返事（answer）を使う処理は、どこに書く？', options: ['getXMLAnswer に渡した関数の中', 'getXMLAnswer の次の行', 'onSubmit の中'], answer: 0, explain: '返事が来てから動くのは、コールバック（getXMLAnswer に渡した関数）の中だけです。', daily: true },
        { type: 'choice', q: '「コールバック」とは？', options: ['あとで呼んでもらうために渡しておく関数', 'サーバーの名前', 'エラーの種類'], answer: 0, explain: '「終わったら、この関数を呼んでね」と渡しておく関数をコールバックと呼びます。', daily: true },
      ],
      task: {
        q: 'フォームを開いたとき、次の順に動くようにしよう。\n\n1. すぐに、上部のお知らせに `読み込み中…` を出す\n2. 返事が来たら、上部のメッセージを全部消して（`clearMessages`）、`承認待ち：2件` を出す（2 は返事の値）\n\nScript Include `PendingAjax` の `countPending` はできています。',
        include: { name: 'PendingAjax', clientCallable: true },
        starter: {
          include: code`
            var PendingAjax = Class.create();
            PendingAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
              countPending: function() {
                var gr = new GlideRecord('sc_req_item');
                gr.addQuery('approval', 'requested');
                gr.query();
                return gr.getRowCount();
              },

              type: 'PendingAjax'
            });`,
          client: code`
            function onLoad() {
              // 1. すぐに「読み込み中…」を出す

              var ga = new GlideAjax('PendingAjax');
              ga.addParam('sysparm_name', 'countPending');
              ga.getXMLAnswer(function(answer) {
                // 2. 返事が来たら、メッセージを消して「承認待ち：〇件」を出す

              });
            }`,
        },
        tests: [
          { type: 'form', label: '最後は「承認待ち：2件」だけが出ている', formInit: {}, steps: [{ type: 'load' }], expect: { infoMessages: 1, messageIncludes: '承認待ち：2件' } },
          { type: 'mustUse', editor: 'client', pattern: '読み込み中', label: '「読み込み中…」を出している', message: "g_form.addInfoMessage('読み込み中…'); を、GlideAjax を呼ぶ前に書こう" },
          { type: 'mustUse', editor: 'client', pattern: 'clearMessages\\(\\s*\\)', label: 'clearMessages() で消している', message: 'コールバックの中で g_form.clearMessages(); を書こう' },
        ],
        hints: ["1 は onLoad の最初に `g_form.addInfoMessage('読み込み中…');` です。", "2 はコールバックの中に `g_form.clearMessages();` と `g_form.addInfoMessage('承認待ち：' + answer + '件');` を書きます。"],
        answer: {
          include: code`
            var PendingAjax = Class.create();
            PendingAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
              countPending: function() {
                var gr = new GlideRecord('sc_req_item');
                gr.addQuery('approval', 'requested');
                gr.query();
                return gr.getRowCount();
              },

              type: 'PendingAjax'
            });`,
          client: code`
            function onLoad() {
              g_form.addInfoMessage('読み込み中…');
              var ga = new GlideAjax('PendingAjax');
              ga.addParam('sysparm_name', 'countPending');
              ga.getXMLAnswer(function(answer) {
                g_form.clearMessages();
                g_form.addInfoMessage('承認待ち：' + answer + '件');
              });
            }`,
        },
        daily: false,
      },
      realDiff: [
        '本物では、返事までの時間はネットワークやサーバーの混み具合で変わります。このアプリでは約0.3秒です。',
        'このアプリでは、あとから動く処理を最大で約2秒まで待ちます。',
      ],
      refs: [SN.ga, SN.ajax],
    },
    // ---------------------------------------------------------------- w7-q4
    {
      id: 'w7-q4',
      title: '橋の通行証',
      summary: 'Client callable、AbstractAjaxProcessor、getParameter、_ で始まる関数は呼べない',
      goal: 'GlideAjax から呼べる Script Include を自分で作れるようになる',
      mode: 'ajax',
      lesson: [
        { text: '画面側から値を送るときは `addParam(\'sysparm_〇〇\', 値)` で送り、Script Include 側で `this.getParameter(\'sysparm_〇〇\')` で受け取ります。名前は `sysparm_` で始めます。', includeCode: code`
          var UserAjax = Class.create();
          UserAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
            getUserName: function() {
              var userId = this.getParameter('sysparm_user_id');
              var gr = new GlideRecord('sys_user');
              if (gr.get(userId)) {
                return gr.getValue('name');
              }
              return '';
            },

            type: 'UserAjax'
          });`, code: code`
          function onLoad() {
            var ga = new GlideAjax('UserAjax');
            ga.addParam('sysparm_name', 'getUserName');
            ga.addParam('sysparm_user_id', g_form.getValue('requested_for'));
            ga.getXMLAnswer(function(answer) {
              g_form.addInfoMessage('申請者：' + answer);
            });
          }`, run: { include: { name: 'UserAjax', clientCallable: true } } },
        { text: '名前が `_`（アンダースコア）で始まる関数は、**画面側からは呼べません**。Script Include の中だけで使う「内緒の関数」にしたいときに使います。', includeCode: code`
          var SecretAjax = Class.create();
          SecretAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
            getGreeting: function() {
              return this._makeText('Taro');
            },

            _makeText: function(name) {
              return name + 'さん、通ってよし';
            },

            type: 'SecretAjax'
          });`, code: code`
          function onLoad() {
            var ga = new GlideAjax('SecretAjax');
            ga.addParam('sysparm_name', '_makeText');
            ga.getXMLAnswer(function(answer) {
              g_form.addInfoMessage('返事：' + answer);
            });
          }`, run: { include: { name: 'SecretAjax', clientCallable: true } }, note: '`sysparm_name` を `getGreeting` に変えると呼べます（中で _makeText を使うのは OK）。' },
        { text: 'GlideAjax で呼ぶ Script Include の決まりのまとめ：\n① `Object.extendsObject(AbstractAjaxProcessor, { … })` で作る\n② **Client callable** にチェック\n③ 名前（Name）とクラス名を同じにする\n④ 値は `this.getParameter()` で受け取る\n⑤ `return` した値が、画面側の `answer` になる' },
      ],
      mini: [
        { type: 'fill', q: '画面側から送った sysparm_user_id を受け取る。空欄は？', code: "var userId = this.___('sysparm_user_id');", options: ['getParameter', 'getValue', 'addParam'], answer: 0, explain: 'Script Include 側では `this.getParameter()` で受け取ります。', daily: true },
        { type: 'choice', q: '画面側から呼べない関数は？', options: ['_check', 'check', 'checkAll'], answer: 0, mono: true, explain: '`_` で始まる関数は、画面側（GlideAjax）からは呼べません。', daily: true },
        { type: 'choice', q: 'GlideAjax で呼ぶ Script Include の正しい書き方は？', options: ['Object.extendsObject(AbstractAjaxProcessor, { … })', '{ … }（ふつうのオブジェクトだけ）', 'function onLoad() { … }'], answer: 0, mono: true, explain: 'AbstractAjaxProcessor を引き継ぐと、getParameter などが使えるようになります。', daily: true },
      ],
      task: {
        q: 'Script Include を自分で作ろう。\n\n- 名前：`ManagerAjax`（**Client callable** にチェック）\n- 関数 `getManagerId`：`sysparm_user_id` で受け取ったユーザーの、上司（`manager`）の sys_id を返す\n\nクライアントスクリプトはできています（申請者の上司の sys_id を、上部のお知らせに出します）。',
        include: { name: '', clientCallable: false },
        answerInclude: { name: 'ManagerAjax', clientCallable: true },
        starter: {
          include: code`
            var ManagerAjax = Class.create();
            ManagerAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
              // getManagerId を作ろう：sysparm_user_id のユーザーの上司（manager）の sys_id を返す

              type: 'ManagerAjax'
            });`,
          client: code`
            function onLoad() {
              var ga = new GlideAjax('ManagerAjax');
              ga.addParam('sysparm_name', 'getManagerId');
              ga.addParam('sysparm_user_id', g_form.getValue('requested_for'));
              ga.getXMLAnswer(function(answer) {
                g_form.addInfoMessage('上司の sys_id：' + answer);
              });
            }`,
        },
        tests: [
          { type: 'form', label: '申請者 u001 → 「上司の sys_id：u002」', formInit: { requested_for: 'u001' }, steps: [{ type: 'load' }], expect: { messageIncludes: '上司の sys_id：u002' } },
          { type: 'form', label: '申請者 u002 → 「上司の sys_id：u003」', formInit: { requested_for: 'u002' }, steps: [{ type: 'load' }], expect: { messageIncludes: '上司の sys_id：u003' } },
          { type: 'mustUse', editor: 'include', pattern: 'this\\.getParameter\\(', label: 'this.getParameter で受け取っている', message: "this.getParameter('sysparm_user_id') で受け取ろう" },
        ],
        hints: ['まず「Script Include の設定」で、名前に `ManagerAjax` を入れて、Client callable にチェックを入れます。', "`getManagerId: function() { var userId = this.getParameter('sysparm_user_id'); var gr = new GlideRecord('sys_user'); if (gr.get(userId)) { return gr.getValue('manager'); } return ''; },` です。"],
        answer: {
          include: code`
            var ManagerAjax = Class.create();
            ManagerAjax.prototype = Object.extendsObject(AbstractAjaxProcessor, {
              getManagerId: function() {
                var userId = this.getParameter('sysparm_user_id');
                var gr = new GlideRecord('sys_user');
                if (gr.get(userId)) {
                  return gr.getValue('manager');
                }
                return '';
              },

              type: 'ManagerAjax'
            });`,
          client: code`
            function onLoad() {
              var ga = new GlideAjax('ManagerAjax');
              ga.addParam('sysparm_name', 'getManagerId');
              ga.addParam('sysparm_user_id', g_form.getValue('requested_for'));
              ga.getXMLAnswer(function(answer) {
                g_form.addInfoMessage('上司の sys_id：' + answer);
              });
            }`,
        },
        daily: false,
      },
      realDiff: [
        '本物の画面では、バージョンによって「Client callable」の項目名や並びが少しちがうことがあります。',
        '本物では、画面側から呼べる Script Include に、アクセスの制限（だれが呼べるか）も関係します。このアプリにはありません。',
      ],
      refs: [SN.ajax, SN.ga, SN.si],
    },
    // ---------------------------------------------------------------- w7-boss
    {
      id: 'w7-boss',
      title: '橋の守り手',
      summary: '申請者の上司の名前をサーバーから取ってきてフォームに表示',
      goal: 'Script Include と GlideAjax を組み合わせて、サーバーのデータを画面に出せるようになる',
      mode: 'ajax',
      lesson: [
        { text: 'ボスの課題は「申請者の上司の名前を、上司の欄に出す」。必要な部品は3つ：① サーバー側で上司の名前を探す Script Include ② それを呼ぶ GlideAjax ③ 呼ぶタイミング（onLoad・onChange）。' },
        { text: '参照の項目は `getDisplayValue` で表示名（名前）を取れます（W6 で学びました）。上司の名前は「申請者のレコードの manager の表示名」です。', code: code`
          var gr = new GlideRecord('sys_user');
          if (gr.get('u004')) {
            gs.info('上司の sys_id：' + gr.getValue('manager'));
            gs.info('上司の名前：' + gr.getDisplayValue('manager'));
          }`, mode: 'server' },
        { text: 'onLoad と onChange で同じことをするなら、**自分で関数を作って**両方から呼ぶとすっきりします（W4 の関数）。onChange では `isLoading` のときは何もしない（onLoad がやるので）のがポイントです。', code: code`
          function onLoad() {
            showName(g_form.getValue('requested_for'));
          }

          ${ONCHANGE_HEAD}
            if (isLoading) {
              return;
            }
            showName(newValue);
          }

          function showName(userId) {
            g_form.addInfoMessage('申請者の sys_id：' + userId);
          }`, mode: 'client', run: { onChangeField: 'requested_for', actions: [{ type: 'load' }, { type: 'change', field: 'requested_for', value: 'u004' }] } },
      ],
      mini: [
        { type: 'choice', q: '申請者が変わったときにも上司の名前を出したい。使うのは？', options: ['onChange（申請者の欄を見張る）', 'onSubmit', 'Business Rule の display'], answer: 0, explain: '欄の値が変わったときは onChange です。', daily: true },
        { type: 'choice', q: '上司の名前を返す Script Include で、ユーザーの sys_id を受け取るには？', options: ["this.getParameter('sysparm_user_id')", "g_form.getValue('requested_for')", "current.getValue('requested_for')"], answer: 0, mono: true, explain: 'Script Include（サーバー側）では g_form は使えません。画面から送った値は this.getParameter で受け取ります。', daily: true },
        { type: 'fill', q: '返事（上司の名前）を上司の欄に入れる。空欄は？', code: "ga.getXMLAnswer(function(answer) {\n  g_form.___('manager_name', answer);\n});", options: ['setValue', 'getValue', 'addInfoMessage'], answer: 0, explain: '欄に値を入れるのは setValue です。', daily: true },
      ],
      task: {
        q: '申請者（`requested_for`）の上司の**名前**を、サーバーから取ってきて、上司の欄（`manager_name`）に入れよう。\n\n- **Script Include**：名前 `GetManagerName`（Client callable）。関数 `getManagerName` が、`sysparm_user_id` のユーザーの上司の名前を返す。上司がいなければ空の文字列を返す\n- **クライアントスクリプト**：フォームを開いたとき（onLoad）と、申請者が変わったとき（onChange）に、上司の名前を入れる',
        onChangeField: 'requested_for',
        include: { name: '', clientCallable: false },
        answerInclude: { name: 'GetManagerName', clientCallable: true },
        starter: {
          include: code`
            var GetManagerName = Class.create();
            GetManagerName.prototype = Object.extendsObject(AbstractAjaxProcessor, {
              // getManagerName を作ろう：sysparm_user_id のユーザーの上司の名前を返す

              type: 'GetManagerName'
            });`,
          client: code`
            function onLoad() {
              // フォームを開いたとき：上司の名前を入れる

            }

            ${ONCHANGE_HEAD}
              // 申請者が変わったとき：上司の名前を入れる

            }`,
        },
        tests: [
          { type: 'form', label: '申請者 u001 でフォームを開く → 上司は Hanako Joushi', formInit: { requested_for: 'u001' }, steps: [{ type: 'load' }], expect: { values: { manager_name: 'Hanako Joushi' } } },
          { type: 'form', label: '申請者を u002 に変える → 上司は Jiro Bucho', formInit: { requested_for: 'u001' }, steps: [{ type: 'load' }, { type: 'change', field: 'requested_for', value: 'u002' }], expect: { values: { manager_name: 'Jiro Bucho' } } },
          { type: 'form', label: '申請者を u003（上司なし）に変える → 空', formInit: { requested_for: 'u001' }, steps: [{ type: 'load' }, { type: 'change', field: 'requested_for', value: 'u003' }], expect: { values: { manager_name: '' } } },
          { type: 'mustUse', editor: 'include', pattern: 'this\\.getParameter\\(', label: 'this.getParameter で受け取っている', message: "this.getParameter('sysparm_user_id') で受け取ろう" },
          { type: 'mustUse', editor: 'client', pattern: 'new\\s+GlideAjax\\(', label: 'GlideAjax で呼んでいる', message: "new GlideAjax('GetManagerName') で呼ぼう" },
        ],
        hints: ["Script Include は `var gr = new GlideRecord('sys_user'); if (gr.get(userId)) { return gr.getDisplayValue('manager'); } return '';` で上司の名前を返せます。設定（名前・Client callable）も忘れずに。", "クライアントは `function showManager(userId) { … }` を作って GlideAjax を書き、`ga.getXMLAnswer(function(answer) { g_form.setValue('manager_name', answer); });`。onLoad からは `showManager(g_form.getValue('requested_for'))`、onChange からは `isLoading` でなければ `showManager(newValue)` を呼びます。"],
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
              showManager(g_form.getValue('requested_for'));
            }

            ${ONCHANGE_HEAD}
              if (isLoading) {
                return;
              }
              showManager(newValue);
            }

            function showManager(userId) {
              var ga = new GlideAjax('GetManagerName');
              ga.addParam('sysparm_name', 'getManagerName');
              ga.addParam('sysparm_user_id', userId);
              ga.getXMLAnswer(function(answer) {
                g_form.setValue('manager_name', answer);
              });
            }`,
        },
        daily: false,
      },
      realDiff: [
        '本物では、onLoad と onChange は別々の Client Script（レコード）なので、共通の関数（この例の showManager）は、それぞれに書きます。',
        '本物の上司の欄は、参照の項目（sys_user）にすることが多いです。このアプリでは、名前を表示するための文字の欄にしています。',
      ],
      refs: [SN.ajax, SN.ga, SN.si],
    },
  ],
};
