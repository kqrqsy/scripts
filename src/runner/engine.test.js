import { describe, it, expect } from 'vitest';
import { execute } from './engine.js';
import { initialFormState } from '../mock-servicenow/gform.js';
import { formatValue } from './format.js';

const lines = (r) => r.logs.filter((l) => l.level === 'log' || l.level === 'info').map((l) => l.text);

describe('値の表示ルール', () => {
  it('文字列・数値・真偽値・null・undefined・配列・オブジェクト', () => {
    expect(formatValue('abc')).toBe('abc');
    expect(formatValue(12)).toBe('12');
    expect(formatValue(true)).toBe('true');
    expect(formatValue(null)).toBe('null');
    expect(formatValue(undefined)).toBe('undefined');
    expect(formatValue([1, 'a'])).toBe('[1,"a"]');
    expect(formatValue({ hp: 10 })).toBe('{"hp":10}');
  });
});

describe('JavaScript の実行', () => {
  it('console.log の出力を取り込む', async () => {
    const r = await execute({ mode: 'js', code: 'console.log("こんにちは");\nconsole.log(1 + 2, "個");' });
    expect(r.error).toBeNull();
    expect(lines(r)).toEqual(['こんにちは', '3 個']);
  });
  it('エラーは名前・メッセージ・行番号・日本語のヒント', async () => {
    const r = await execute({ mode: 'js', code: 'console.log(1);\nconsole.log(2);\nconsle.log(3);' });
    expect(r.error.name).toBe('ReferenceError');
    expect(r.error.line).toBe(3);
    expect(r.error.hint).toContain('定義されていない名前');
    expect(lines(r)).toEqual(['1', '2']);
  });
  it('書き方の間違いは SyntaxError', async () => {
    const r = await execute({ mode: 'js', code: 'console.log("a";' });
    expect(r.error.name).toBe('SyntaxError');
    expect(r.error.hint).toContain('かっこ');
  });
  it('関数を呼んで戻り値を返す', async () => {
    const r = await execute({
      mode: 'js',
      code: 'function check(n) { return n <= 10000; }\nfunction pair(a){ return [a, {x: a}]; }',
      calls: [{ name: 'check', args: [5000] }, { name: 'check', args: [20000] }, { name: 'pair', args: [1] }, { name: 'nope', args: [] }],
    });
    expect(r.calls[0]).toEqual({ ok: true, value: true });
    expect(r.calls[1]).toEqual({ ok: true, value: false });
    expect(r.calls[2]).toEqual({ ok: true, value: [1, { x: 1 }] });
    expect(r.calls[3].missing).toBe(true);
  });
  it('setTimeout のあとの出力も待つ', async () => {
    const r = await execute({ mode: 'js', code: 'setTimeout(() => console.log("あと"), 50);\nconsole.log("先");' });
    expect(lines(r)).toEqual(['先', 'あと']);
  });
});

describe('画面側（g_form）', () => {
  const code = `
function onLoad() {
  g_form.addInfoMessage('ようこそ');
}
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
  console.log('onChange ' + isLoading + ' ' + newValue);
  if (isLoading || newValue === '') return;
  if (Number(newValue) >= 100000) g_form.showFieldMsg('amount', '10万円以上です', 'info');
}
function onSubmit() {
  if (g_form.getValue('item_name') === '') {
    g_form.addErrorMessage('品名を入れてください');
    return false;
  }
}`;
  it('フォームを開くと onLoad と onChange（isLoading=true）が動く', async () => {
    const r = await execute({ mode: 'client', code, onChangeField: 'amount', actions: [{ type: 'load' }] });
    expect(r.error).toBeNull();
    expect(r.form.messages).toEqual([{ type: 'info', text: 'ようこそ' }]);
    expect(lines(r)).toEqual(['onChange true ']);
  });
  it('欄の値を書き換えると onChange（isLoading=false）', async () => {
    const r = await execute({ mode: 'client', code, onChangeField: 'amount', actions: [{ type: 'change', field: 'amount', value: '150000' }] });
    expect(lines(r)).toEqual(['onChange false 150000']);
    expect(r.form.fieldMsgs.amount[0].type).toBe('info');
  });
  it('getValue は文字列', async () => {
    const r = await execute({ mode: 'client', code: 'function onLoad(){ console.log(typeof g_form.getValue("amount")); }', form: initialFormState({ amount: 5 }), actions: [{ type: 'load' }] });
    expect(lines(r)).toEqual(['string']);
  });
  it('onSubmit が false を返すと申請中止', async () => {
    const r = await execute({ mode: 'client', code, actions: [{ type: 'submit' }] });
    expect(r.actionResults[0]).toMatchObject({ type: 'submit', returnValue: false, outcome: 'aborted' });
    expect(r.form.messages[0].type).toBe('error');
  });
  it('それ以外なら必須チェック → 申請', async () => {
    const r = await execute({ mode: 'client', code, form: initialFormState({ item_name: 'ペン' }), actions: [{ type: 'submit' }] });
    expect(r.actionResults[0].outcome).toBe('submitted');
    const r2 = await execute({ mode: 'client', code: 'function onLoad(){ g_form.setMandatory("reason", true); }', form: initialFormState({}), actions: [{ type: 'load' }, { type: 'submit' }] });
    expect(r2.actionResults[1].outcome).toBe('mandatory');
  });
});

describe('サーバー側（GlideRecord・gs）', () => {
  it('gs.info とデータの書き換え', async () => {
    const r = await execute({
      mode: 'server',
      code: `var gr = new GlideRecord('sc_req_item');
gr.addQuery('opened_by', 'u001');
gr.addQuery('approval', 'approved');
gr.query();
var total = 0;
while (gr.next()) { total += parseInt(gr.getValue('amount'), 10); }
gs.info('件数: ' + gr.getRowCount() + ' 合計: ' + total);
var n = new GlideRecord('incident');
n.initialize();
n.setValue('short_description', 'テスト');
n.insert();`,
    });
    expect(r.error).toBeNull();
    expect(lines(r)).toEqual(['件数: 2 合計: 153000']);
    expect(r.db.incident).toHaveLength(6);
  });
  it('gs.info の {0} の置き換え', async () => {
    const r = await execute({ mode: 'server', code: "gs.info('{0} さん {1}', 'Taro', 3);" });
    expect(lines(r)).toEqual(['Taro さん 3']);
  });
});

describe('Business Rule', () => {
  const code = `(function executeRule(current, previous) {
  if (parseInt(current.getValue('amount'), 10) > 1000000) {
    gs.addErrorMessage('金額が上限を超えています');
    current.setAbortAction(true);
  }
})(current, previous);`;
  const br = { table: 'sc_req_item', when: 'before', operation: 'insert' };
  it('before insert：上限超えなら中止', async () => {
    const r = await execute({ mode: 'br', code, br: { ...br, record: { item_name: '車', amount: '2000000' } } });
    expect(r.aborted).toBe(true);
    expect(r.messages).toEqual([{ type: 'error', text: '金額が上限を超えています' }]);
    expect(r.db.sc_req_item).toHaveLength(6);
  });
  it('before insert：上限以内なら保存され、current の変更も保存される', async () => {
    const c2 = "(function executeRule(current, previous) { current.setValue('approval', 'requested'); })(current, previous);";
    const r = await execute({ mode: 'br', code: c2, br: { ...br, record: { item_name: 'ペン', amount: '100' } } });
    expect(r.aborted).toBe(false);
    expect(r.db.sc_req_item).toHaveLength(7);
    expect(r.db.sc_req_item[6]).toMatchObject({ item_name: 'ペン', approval: 'requested', number: 'RITM0010007' });
  });
  it('after：current を変えても保存されない', async () => {
    const c2 = "(function executeRule(current, previous) { current.setValue('approval', 'approved'); })(current, previous);";
    const r = await execute({ mode: 'br', code: c2, br: { ...br, when: 'after', record: { item_name: 'ペン', amount: '100' } } });
    expect(r.db.sc_req_item[6].approval).toBe('');
  });
  it('before で current.update() を呼ぶと注意が出る', async () => {
    const c2 = '(function executeRule(current, previous) { current.update(); })(current, previous);';
    const r = await execute({ mode: 'br', code: c2, br: { ...br, record: { item_name: 'ペン' } } });
    expect(r.logs.some((l) => l.level === 'note' && l.text.includes('current.update()'))).toBe(true);
    expect(r.db.sc_req_item).toHaveLength(7);
  });
  it('update の previous', async () => {
    const c2 = "(function executeRule(current, previous) { gs.info(previous.getValue('state') + '→' + current.getValue('state')); })(current, previous);";
    const r = await execute({ mode: 'br', code: c2, br: { table: 'incident', when: 'before', operation: 'update', sysId: 'i002', record: { state: '2' } } });
    expect(lines(r)).toEqual(['1→2']);
  });
});

describe('Script Include ＋ GlideAjax', () => {
  const include = `var GetManagerName = Class.create();
GetManagerName.prototype = Object.extendsObject(AbstractAjaxProcessor, {
    getManagerName: function() {
        var userId = this.getParameter('sysparm_user_id');
        var user = new GlideRecord('sys_user');
        if (user.get(userId)) {
            var mgr = new GlideRecord('sys_user');
            if (mgr.get(user.getValue('manager'))) return mgr.getValue('name');
        }
        return '';
    },
    _secret: function() { return 'ひみつ'; },
    type: 'GetManagerName'
});`;
  const client = (method = 'getManagerName', name = 'GetManagerName') => `function onLoad() {
  var ga = new GlideAjax('${name}');
  ga.addParam('sysparm_name', '${method}');
  ga.addParam('sysparm_user_id', g_form.getValue('requested_for'));
  ga.getXMLAnswer(function(answer) {
    g_form.setValue('manager_name', answer);
  });
  console.log('先に動く');
}`;
  const req = (over = {}) => ({ mode: 'ajax', code: { include, client: client() }, include: { name: 'GetManagerName', clientCallable: true }, actions: [{ type: 'load' }], ...over });
  it('上司の名前をサーバーから取ってくる（あとから届く）', async () => {
    const r = await execute(req());
    expect(r.error).toBeNull();
    expect(r.form.fields.manager_name.value).toBe('Hanako Joushi');
    expect(lines(r)).toEqual(['先に動く']);
  });
  it('申請者を変えると別の上司', async () => {
    const r = await execute(req({ form: initialFormState({ requested_for: 'u002' }) }));
    expect(r.form.fields.manager_name.value).toBe('Jiro Bucho');
  });
  it('Client callable にチェックがないとエラー', async () => {
    const r = await execute(req({ include: { name: 'GetManagerName', clientCallable: false } }));
    expect(r.form.fields.manager_name.value).toBe('');
    expect(r.logs.some((l) => l.text.includes('Client callable'))).toBe(true);
  });
  it('名前とクラス名が一致していないとエラー', async () => {
    const r = await execute(req({ include: { name: 'GetManager', clientCallable: true }, code: { include, client: client('getManagerName', 'GetManager') } }));
    expect(r.logs.some((l) => l.text.includes('一致していません'))).toBe(true);
  });
  it('_ で始まる関数は呼べない', async () => {
    const r = await execute(req({ code: { include, client: client('_secret') } }));
    expect(r.form.fields.manager_name.value).toBe('');
    expect(r.logs.some((l) => l.text.includes('_ で始まる関数'))).toBe(true);
  });
  it('サーバー側スクリプトから Script Include を使う（include モード）', async () => {
    const inc = `var Calc = Class.create();
Calc.prototype = {
  initialize: function() {},
  tax: function(n) { return Math.floor(n * 1.1); },
  type: 'Calc'
};`;
    const r = await execute({ mode: 'include', code: { include: inc, server: 'var c = new Calc();\ngs.info(c.tax(1000));' }, include: { name: 'Calc', clientCallable: false } });
    expect(lines(r)).toEqual(['1100']);
  });
});
