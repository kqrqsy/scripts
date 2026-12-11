// 練習場（SPEC 5）：自由にコードを書いて実行する
// モード：JavaScript / 画面側（g_form）/ サーバー側（GlideRecord・Business Rule）/ AJAX
// 各モードで最後に書いたコードを自動保存。名前を付けて保存（最大30件）もできる。
import { h, clear } from './dom.js';
import { createEditor } from '../editor/codemirror.js';
import { getState, updateState } from '../state.js';
import { runInWorker } from '../runner/runCode.js';
import { renderRun, errorLineOf } from './output.js';
import { renderForm } from './formView.js';
import { openDialog, confirmDialog, toast } from './dialog.js';
import { freshDb, TABLE_COLUMNS } from '../mock-servicenow/sampleData.js';
import { FORM_FIELDS, initialFormState } from '../mock-servicenow/gform.js';
import { BR_TEMPLATE } from '../mock-servicenow/businessRule.js';
import { MAX_SNIPPETS } from '../storage/store.js';

export const STARTERS = {
  js: '// 自由に JavaScript を書いて ▶ 実行 しよう\nconsole.log("こんにちは、練習場");\n',
  client: `function onLoad() {
  // フォームを開いたときに動く
  g_form.addInfoMessage('フォームを開きました');
}

function onChange(control, oldValue, newValue, isLoading, isTemplate) {
  if (isLoading || newValue === '') {
    return;
  }
  // 見張っている欄の値が変わったときに動く
  g_form.showFieldMsg('amount', '金額が ' + newValue + ' に変わりました', 'info');
}

function onSubmit() {
  // 「申請する」を押したときに動く（false を返すと中止）
}
`,
  server: `// Scripts - Background のイメージ。練習用データベースに対して動きます
var gr = new GlideRecord('incident');
gr.addQuery('state', 1);
gr.query();
while (gr.next()) {
  gs.info(gr.getValue('number') + ' ' + gr.getValue('short_description'));
}
gs.info('件数: ' + gr.getRowCount());
`,
  br: BR_TEMPLATE.replace('\t// ここに書く', "\tif (parseInt(current.getValue('amount'), 10) > 1000000) {\n\t\tgs.addErrorMessage('金額が上限を超えています');\n\t\tcurrent.setAbortAction(true);\n\t}"),
  ajaxInclude: `var GetManagerName = Class.create();
GetManagerName.prototype = Object.extendsObject(AbstractAjaxProcessor, {
    getManagerName: function() {
        var userId = this.getParameter('sysparm_user_id');
        var user = new GlideRecord('sys_user');
        if (user.get(userId)) {
            var mgr = new GlideRecord('sys_user');
            if (mgr.get(user.getValue('manager'))) {
                return mgr.getValue('name');
            }
        }
        return '';
    },
    type: 'GetManagerName'
});
`,
  ajaxClient: `function onLoad() {
  showManager(g_form.getValue('requested_for'));
}

// 「onChange が見張る欄」を requested_for（申請者）にすると、申請者を変えたときに動く
function onChange(control, oldValue, newValue, isLoading, isTemplate) {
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
}
`,
};

const MODES = [
  { id: 'js', label: 'JavaScript' },
  { id: 'client', label: '画面側' },
  { id: 'server', label: 'サーバー側' },
  { id: 'ajax', label: 'AJAX' },
];
const SN_NOTE = '練習用の簡易版です。本物とは細かい動きが違うことがあります。仕上げは PDI で確認しよう。';
const BR_WHEN_TEXT = {
  before: '保存の前に動く。current の変更はそのまま保存される。current.setAbortAction(true) で保存を中止できる。',
  after: '保存のあとに動く。current を変えても保存されない（current.update() は使わない）。ほかのレコードを更新するときに使う。',
  async: '保存のあと、裏側（あとで）動く。画面の応答を待たせたくない重い処理に使う。※ この練習場では説明のみ（実行の再現はしません）',
  display: 'フォームを表示する前に動く。g_scratchpad でクライアントスクリプトに値を渡すときに使う。※ この練習場では説明のみ（実行の再現はしません）',
};

const opt = () => getState().practice.options || {};
const setOpt = (patch) =>
  updateState((s) => {
    s.practice.options = { ...(s.practice.options || {}), ...patch };
  }, { quiet: true });
const practiceDb = () => getState().practice.db || freshDb();

/** 練習場のコードの読み書き（key: js / client / server / br / ajax.include / ajax.client） */
function readCode(key) {
  const p = getState().practice;
  if (key === 'ajax.include') return p.ajax.include || STARTERS.ajaxInclude;
  if (key === 'ajax.client') return p.ajax.client || STARTERS.ajaxClient;
  return p[key] || STARTERS[key];
}
function writeCode(key, value) {
  updateState((s) => {
    if (key === 'ajax.include') s.practice.ajax.include = value;
    else if (key === 'ajax.client') s.practice.ajax.client = value;
    else s.practice[key] = value;
  }, { quiet: true });
}

function dbTableView(db, table) {
  const cols = TABLE_COLUMNS[table] || Object.keys((db[table] || [])[0] || {});
  const initialIds = new Set((freshDb()[table] || []).map((r) => r.sys_id));
  return h('div', { class: 'db-table' }, h('table', null,
    h('thead', null, h('tr', null, cols.map((c) => h('th', null, c)))),
    h('tbody', null, (db[table] || []).map((r) => h('tr', { class: initialIds.has(r.sys_id) ? '' : 'new' }, cols.map((c) => h('td', null, r[c] ?? '')))))));
}

/** 練習用データベースの中身を見る欄 */
function dbViewer() {
  const wrap = h('details', { class: 'card' }, h('summary', null, '🗄 練習用データベースを見る'));
  const sel = h('select', null, Object.keys(TABLE_COLUMNS).map((t) => h('option', { value: t, selected: t === (opt().dbTable || 'sc_req_item') }, t)));
  const area = h('div');
  const draw = () => clear(area).append(dbTableView(practiceDb(), sel.value), h('div', { class: 'small faint' }, '緑の行は、練習で追加したレコードです。'));
  sel.addEventListener('change', () => {
    setOpt({ dbTable: sel.value });
    draw();
  });
  wrap.append(h('div', { style: { marginTop: '8px' } }, sel), area);
  draw();
  return { el: wrap, refresh: draw };
}

export function renderPractice() {
  const root = h('div');
  let editors = [];
  const destroyEditors = () => {
    editors.forEach((e) => e.destroy());
    editors = [];
  };

  const addEditor = (parent, key, label) => {
    parent.append(h('div', { class: 'editor-label' }, `✎ ${label}`));
    const box = h('div', { class: 'editor-box' });
    parent.append(box);
    const ed = createEditor(box, { doc: readCode(key), label, onChange: (v) => writeCode(key, v) });
    ed.key = key;
    editors.push(ed);
    return ed;
  };

  /** 名前を付けて保存・読み込み */
  const snippetButtons = (modeKey, getCode, setCode) => {
    const save = h('button', { class: 'btn small' }, '💾 名前を付けて保存');
    const load = h('button', { class: 'btn small' }, '📂 保存したコード');
    save.addEventListener('click', async () => {
      if (getState().practice.snippets.length >= MAX_SNIPPETS) {
        openDialog({ title: '保存できません', body: h('p', null, `保存できるのは ${MAX_SNIPPETS} 件までです。「保存したコード」から、いらないものを消してね。`) });
        return;
      }
      const input = h('input', { type: 'text', placeholder: '例：onChange の練習' });
      const ok = await openDialog({ title: '名前を付けて保存', body: h('div', null, input), buttons: [{ label: 'やめる', class: 'ghost', value: false }, { label: '保存', class: 'primary', value: true }], dismissValue: false });
      const name = input.value.trim();
      if (!ok) return;
      if (!name) {
        toast('名前を入れてね');
        return;
      }
      updateState((s) => {
        s.practice.snippets.push({ name, mode: modeKey, code: getCode(), savedAt: new Date().toISOString() });
      });
      toast(`「${name}」を保存しました`);
    });
    load.addEventListener('click', () => {
      const list = h('div');
      const drawList = () => {
        clear(list);
        const items = getState().practice.snippets.map((s, i) => ({ ...s, i })).filter((s) => s.mode === modeKey);
        if (!items.length) list.append(h('p', { class: 'muted' }, 'このモードで保存したコードはまだありません。'));
        for (const s of items) {
          list.append(h('div', { class: 'row between', style: { borderBottom: '1px solid var(--line)', padding: '6px 0' } },
            h('div', null, h('b', null, s.name), h('div', { class: 'small faint' }, new Date(s.savedAt).toLocaleString('ja-JP'))),
            h('div', { class: 'row' },
              h('button', {
                class: 'btn small primary',
                onclick: () => {
                  setCode(s.code);
                  overlayClose();
                  toast(`「${s.name}」を読み込みました`);
                },
              }, '読み込む'),
              h('button', {
                class: 'btn small danger',
                onclick: async () => {
                  if (!(await confirmDialog('削除しますか？', `「${s.name}」を削除します。`, '削除する', true))) return;
                  updateState((st) => st.practice.snippets.splice(s.i, 1));
                  drawList();
                },
              }, '削除'))));
        }
        list.append(h('div', { class: 'small faint', style: { marginTop: '6px' } }, `保存数：${getState().practice.snippets.length} / ${MAX_SNIPPETS}（全モードの合計）`));
      };
      let overlayClose = () => {};
      drawList();
      openDialog({ title: '📂 保存したコード', body: list, wide: true, buttons: [{ label: '閉じる', class: 'ghost', value: true }] });
      overlayClose = () => document.querySelector('.overlay')?.remove();
    });
    return h('div', { class: 'row', style: { marginTop: '8px' } }, save, load);
  };

  const resetDbButton = (after) => h('button', {
    class: 'btn small danger',
    onclick: async () => {
      if (!(await confirmDialog('練習データを初期状態に戻しますか？', '練習用データベース（sys_user / sc_req_item / incident）を最初の状態に戻します。書いたコードは消えません。', '戻す'))) return;
      updateState((s) => (s.practice.db = null));
      toast('練習データを初期状態に戻しました');
      if (after) after();
    },
  }, '↺ 練習データを初期状態に戻す');

  const runButton = (label = '▶ 実行') => h('button', { class: 'btn run' }, label);

  const showResult = (area, result, opts, keyOfWhere) => {
    clear(area).append(renderRun(result, opts));
    for (const ed of editors) ed.markErrorLine(null);
    if (result.error) {
      const line = errorLineOf(result.error, opts.codeOf);
      const key = keyOfWhere(result.error.where);
      const ed = editors.find((e) => e.key === key);
      if (line && ed) ed.markErrorLine(line);
    }
  };

  // ---------- JavaScript ----------
  function drawJs(body) {
    const ed = addEditor(body, 'js', 'JavaScript');
    const out = h('div');
    const run = runButton();
    run.addEventListener('click', async () => {
      run.disabled = true;
      const r = await runInWorker({ mode: 'js', code: ed.getValue() });
      run.disabled = false;
      showResult(out, r, { consoleNote: true, codeOf: () => ed.getValue() }, () => 'js');
    });
    body.append(h('div', { class: 'task-actions' }, run), out, snippetButtons('js', () => ed.getValue(), (c) => ed.setValue(c)));
  }

  // ---------- 画面側（g_form）・AJAX ----------
  function drawFormMode(body, isAjax) {
    body.append(h('div', { class: 'notice warn small' }, `⚠ ${SN_NOTE}`));
    let incEd = null;
    let nameInput = null;
    let cb = null;
    if (isAjax) {
      const o = opt().ajaxInclude || { name: 'GetManagerName', clientCallable: true };
      nameInput = h('input', { type: 'text', value: o.name, autocapitalize: 'off', autocorrect: 'off', spellcheck: false, oninput: () => setOpt({ ajaxInclude: { name: nameInput.value.trim(), clientCallable: cb.checked } }) });
      cb = h('input', { type: 'checkbox', checked: o.clientCallable, onchange: () => setOpt({ ajaxInclude: { name: nameInput.value.trim(), clientCallable: cb.checked } }) });
      body.append(h('div', { class: 'card', style: { background: 'var(--bg3)', padding: '10px' } },
        h('div', { class: 'small muted' }, 'Script Include の設定'),
        h('label', { class: 'field' }, h('span', null, '名前（Name）'), nameInput),
        h('label', { class: 'check-row' }, cb, h('span', null, 'Client callable'))));
      incEd = addEditor(body, 'ajax.include', 'Script Include（サーバー側）');
    }
    const fieldKey = isAjax ? 'ajaxOnChange' : 'clientOnChange';
    const sel = h('select', { onchange: () => setOpt({ [fieldKey]: sel.value }) },
      h('option', { value: '' }, '（onChange を使わない）'),
      FORM_FIELDS.map((f) => h('option', { value: f.name, selected: (opt()[fieldKey] ?? (isAjax ? 'requested_for' : 'amount')) === f.name }, `${f.name}（${f.label}）`)));
    body.append(h('label', { class: 'field', style: { marginTop: '8px' } }, h('span', null, 'onChange が見張る欄'), sel));
    const clientKey = isAjax ? 'ajax.client' : 'client';
    const clientEd = addEditor(body, clientKey, 'クライアントスクリプト（onLoad / onChange / onSubmit）');

    let form = initialFormState();
    const formArea = h('div');
    const out = h('div');
    const users = () => practiceDb().sys_user || [];
    const drawForm = () => clear(formArea).append(renderForm(form, { users: users(), interactive: true, onFieldChange: (name, value) => act({ type: 'change', field: name, value }) }));
    const act = async (action) => {
      const req = {
        mode: isAjax ? 'ajax' : 'client',
        code: isAjax ? { include: incEd.getValue(), client: clientEd.getValue() } : clientEd.getValue(),
        form,
        actions: [action],
        onChangeField: sel.value || undefined,
        db: practiceDb(),
      };
      if (isAjax) req.include = { name: nameInput.value.trim(), clientCallable: cb.checked };
      const r = await runInWorker(req);
      if (r.form) form = r.form;
      if (isAjax && r.db) updateState((s) => (s.practice.db = r.db), { quiet: true });
      drawForm();
      const title = { load: '結果欄（フォームを開いた）', change: `結果欄（${action.field} を変更）`, submit: '結果欄（申請する）' }[action.type];
      showResult(out, r, { title, codeOf: (w) => (w === 'include' ? incEd.getValue() : clientEd.getValue()) }, (w) => (w === 'include' ? 'ajax.include' : clientKey));
    };
    const openBtn = h('button', { class: 'btn primary', onclick: () => { form = initialFormState(); act({ type: 'load' }); } }, '📂 フォームを開く');
    const submitBtn = h('button', { class: 'btn', onclick: () => act({ type: 'submit' }) }, '📨 申請する');
    body.append(
      h('div', { class: 'small muted', style: { marginTop: '10px' } }, '「フォームを開く」で onLoad と onChange（isLoading = true）が動きます。欄を書き換えて確定すると onChange、「申請する」で onSubmit が動きます。'),
      h('div', { class: 'task-actions' }, openBtn, submitBtn),
      formArea,
      out,
      snippetButtons(isAjax ? 'ajax' : 'client',
        () => (isAjax ? { include: incEd.getValue(), client: clientEd.getValue() } : clientEd.getValue()),
        (c) => {
          if (isAjax && typeof c === 'object') {
            incEd.setValue(c.include || '');
            clientEd.setValue(c.client || '');
          } else clientEd.setValue(typeof c === 'string' ? c : c.client || '');
        }));
    if (isAjax) {
      const viewer = dbViewer();
      body.append(viewer.el, resetDbButton(() => viewer.refresh()));
    }
    drawForm();
  }

  // ---------- サーバー側 ----------
  function drawServer(body) {
    body.append(h('div', { class: 'notice warn small' }, `⚠ ${SN_NOTE}`));
    const kind = opt().serverKind || 'background';
    body.append(h('div', { class: 'seg', style: { marginBottom: '10px' } },
      [['background', 'スクリプト実行（Background）'], ['br', 'Business Rule']].map(([k, label]) => h('button', {
        class: kind === k ? 'active' : '',
        onclick: () => {
          setOpt({ serverKind: k });
          draw();
        },
      }, label))));
    const viewer = dbViewer();
    const out = h('div');
    if (kind === 'background') {
      const ed = addEditor(body, 'server', 'サーバー側スクリプト');
      const run = runButton();
      run.addEventListener('click', async () => {
        run.disabled = true;
        const before = practiceDb();
        const r = await runInWorker({ mode: 'server', code: ed.getValue(), db: before });
        run.disabled = false;
        if (r.db) updateState((s) => (s.practice.db = r.db), { quiet: true });
        showResult(out, r, { codeOf: () => ed.getValue(), dbBase: before }, () => 'server');
        viewer.refresh();
      });
      body.append(h('div', { class: 'task-actions' }, run), out, snippetButtons('server', () => ed.getValue(), (c) => ed.setValue(c)));
    } else {
      const br = { table: 'sc_req_item', when: 'before', operation: 'insert', sysId: '', record: { item_name: '社長の椅子', amount: '2000000' }, ...(opt().br || {}) };
      const saveBr = () => setOpt({ br });
      const settings = h('div', { class: 'card', style: { background: 'var(--bg3)', padding: '10px' } });
      const drawSettings = () => {
        clear(settings);
        const db = practiceDb();
        const tableSel = h('select', { onchange: () => { br.table = tableSel.value; br.record = {}; br.sysId = ''; saveBr(); drawSettings(); } },
          Object.keys(TABLE_COLUMNS).map((t) => h('option', { value: t, selected: t === br.table }, t)));
        const whenSel = h('select', { onchange: () => { br.when = whenSel.value; saveBr(); drawSettings(); } },
          ['before', 'after', 'async', 'display'].map((w) => h('option', { value: w, selected: w === br.when }, w)));
        const opSel = h('select', { onchange: () => { br.operation = opSel.value; saveBr(); drawSettings(); } },
          ['insert', 'update'].map((o) => h('option', { value: o, selected: o === br.operation }, o)));
        settings.append(
          h('div', { class: 'small muted' }, 'Business Rule の設定'),
          h('label', { class: 'field' }, h('span', null, 'テーブル'), tableSel),
          h('label', { class: 'field' }, h('span', null, 'タイミング（When）'), whenSel),
          h('div', { class: 'small', style: { margin: '-4px 0 8px', color: 'var(--muted)' } }, BR_WHEN_TEXT[br.when]),
          h('label', { class: 'field' }, h('span', null, '操作'), opSel));
        if (br.operation === 'update') {
          const rows = db[br.table] || [];
          if (!br.sysId && rows[0]) br.sysId = rows[0].sys_id;
          const idSel = h('select', { onchange: () => { br.sysId = idSel.value; saveBr(); } },
            rows.map((r) => h('option', { value: r.sys_id, selected: r.sys_id === br.sysId }, `${r.sys_id} ${r.number || r.name || ''}`)));
          settings.append(h('label', { class: 'field' }, h('span', null, '更新するレコード'), idSel));
        }
        settings.append(h('div', { class: 'small muted', style: { marginTop: '4px' } }, br.operation === 'insert' ? '新しく作るレコードの値（current）' : '書き換える値（空欄の項目は変えない）'));
        for (const col of (TABLE_COLUMNS[br.table] || []).filter((c) => c !== 'sys_id' && c !== 'number')) {
          const inp = h('input', { type: 'text', value: br.record[col] ?? '', oninput: () => { if (inp.value === '') delete br.record[col]; else br.record[col] = inp.value; saveBr(); } });
          settings.append(h('label', { class: 'field' }, h('span', null, col), inp));
        }
      };
      drawSettings();
      body.append(settings);
      const ed = addEditor(body, 'br', 'Business Rule のスクリプト');
      const run = runButton('▶ 保存してみる（Business Rule を動かす）');
      run.addEventListener('click', async () => {
        if (br.when === 'async' || br.when === 'display') {
          clear(out).append(h('div', { class: 'notice info' }, `「${br.when}」は説明のみです（この練習場では実行の再現はしません）。${BR_WHEN_TEXT[br.when]}`));
          return;
        }
        run.disabled = true;
        const record = br.operation === 'update' ? Object.fromEntries(Object.entries(br.record).filter(([, v]) => v !== '')) : br.record;
        const before = practiceDb();
        const r = await runInWorker({ mode: 'br', code: ed.getValue(), db: before, br: { ...br, record } });
        run.disabled = false;
        if (r.db) updateState((s) => (s.practice.db = r.db), { quiet: true });
        showResult(out, r, { codeOf: () => ed.getValue(), dbBase: before }, () => 'br');
        if (!r.error && !r.aborted) out.append(h('div', { class: 'notice ok' }, `✅ 保存しました（${br.operation === 'insert' ? '新規作成' : '更新'}：${r.savedSysId || ''}）`));
        viewer.refresh();
      });
      body.append(h('div', { class: 'task-actions' }, run), out, snippetButtons('br', () => ed.getValue(), (c) => ed.setValue(c)));
    }
    body.append(viewer.el, resetDbButton(() => viewer.refresh()));
  }

  function draw() {
    destroyEditors();
    clear(root);
    const mode = opt().mode || 'js';
    root.append(h('h1', { class: 'page-title' }, '🛠 練習場'));
    root.append(h('p', { class: 'page-sub' }, '自由にコードを書いて試せます。書いたコードは自動で保存されます。'));
    root.append(h('div', { class: 'seg', style: { marginBottom: '12px' } }, MODES.map((m) => h('button', {
      class: m.id === mode ? 'active' : '',
      onclick: () => {
        setOpt({ mode: m.id });
        draw();
      },
    }, m.label))));
    const body = h('div', { class: 'card' });
    root.append(body);
    if (mode === 'js') drawJs(body);
    else if (mode === 'client') drawFormMode(body, false);
    else if (mode === 'server') drawServer(body);
    else if (mode === 'ajax') drawFormMode(body, true);
  }

  draw();
  return { el: root, destroy: destroyEditors };
}
