// 練習用 g_form（SPEC 7-1）。練習用フォーム：備品購入申請
// 本物の g_form の主な動きだけを真似している。

export const FORM_TABLE = 'sc_req_item';

export const FORM_FIELDS = [
  { name: 'requested_for', label: '申請者', type: 'reference', initial: 'u001' },
  { name: 'item_name', label: '品名', type: 'string', initial: '' },
  { name: 'amount', label: '金額', type: 'string', initial: '' },
  { name: 'reason', label: '理由', type: 'text', initial: '' },
  { name: 'manager_name', label: '上司（表示用）', type: 'string', initial: '', readOnly: true },
];

/** フォームの初期状態。values で初期値を上書きできる */
export function initialFormState(values = {}) {
  const fields = {};
  for (const f of FORM_FIELDS) {
    fields[f.name] = {
      value: values[f.name] !== undefined ? String(values[f.name]) : f.initial,
      mandatory: false,
      display: true,
      readOnly: Boolean(f.readOnly),
    };
  }
  return { fields, messages: [], fieldMsgs: {}, status: null };
}

export function labelOf(name) {
  const f = FORM_FIELDS.find((x) => x.name === name);
  return f ? f.label : name;
}

/** state（フォームの状態）を書き換える g_form を作る。log: { note(text) } */
export function createGForm(state, log = { note() {} }) {
  const warned = new Set();
  const field = (name, method) => {
    const f = state.fields[name];
    if (!f && !warned.has(name)) {
      warned.add(name);
      log.note(`（練習用の注意）g_form.${method}('${name}'…)：「${name}」という欄はこのフォームにありません。欄の名前（name）を確認しよう。使える欄：${Object.keys(state.fields).join(', ')}`);
    }
    return f;
  };
  const toStr = (v) => (v === null || v === undefined ? '' : String(v));

  return {
    getValue(name) {
      const f = field(name, 'getValue');
      return f ? f.value : '';
    },
    setValue(name, value) {
      const f = field(name, 'setValue');
      if (f) f.value = toStr(value);
    },
    clearValue(name) {
      const f = field(name, 'clearValue');
      if (f) f.value = '';
    },
    addInfoMessage(msg) {
      state.messages.push({ type: 'info', text: toStr(msg) });
    },
    addErrorMessage(msg) {
      state.messages.push({ type: 'error', text: toStr(msg) });
    },
    clearMessages() {
      state.messages = [];
    },
    showFieldMsg(name, msg, type = 'info') {
      const f = field(name, 'showFieldMsg');
      if (!f) return;
      const t = type === 'error' ? 'error' : type === 'warning' ? 'warning' : 'info';
      (state.fieldMsgs[name] = state.fieldMsgs[name] || []).push({ type: t, text: toStr(msg) });
    },
    showErrorBox(name, msg) {
      this.showFieldMsg(name, msg, 'error');
    },
    hideFieldMsg(name) {
      if (field(name, 'hideFieldMsg')) delete state.fieldMsgs[name];
    },
    hideErrorBox(name) {
      this.hideFieldMsg(name);
    },
    setMandatory(name, flag) {
      const f = field(name, 'setMandatory');
      if (f) f.mandatory = flag !== false;
    },
    setDisplay(name, flag) {
      const f = field(name, 'setDisplay');
      if (f) f.display = flag !== false;
    },
    setVisible(name, flag) {
      this.setDisplay(name, flag);
    },
    setReadOnly(name, flag) {
      const f = field(name, 'setReadOnly');
      if (f) f.readOnly = flag !== false;
    },
    isMandatory(name) {
      const f = field(name, 'isMandatory');
      return f ? f.mandatory : false;
    },
    getLabelOf(name) {
      return labelOf(name);
    },
    getTableName() {
      return FORM_TABLE;
    },
    isNewRecord() {
      return true;
    },
  };
}

/** 申請時の必須チェック。入っていない必須欄の表示名の配列を返す */
export function missingMandatory(state) {
  return Object.entries(state.fields)
    .filter(([, f]) => f.mandatory && f.display !== false && String(f.value).trim() === '')
    .map(([name]) => labelOf(name));
}
