// 練習用フォーム（備品購入申請）の表示
import { h } from './dom.js';
import { FORM_FIELDS } from '../mock-servicenow/gform.js';

const STATUS_TEXT = {
  submitted: '✅ 申請しました',
  aborted: '🛑 申請を中止しました（onSubmit が false を返しました）',
  mandatory: '🛑 必須項目が入っていないので、申請できませんでした',
};

/**
 * form: フォームの状態、users: sys_user の一覧（申請者の選択肢）
 * interactive: true なら入力でき、onFieldChange(name, value) が呼ばれる
 */
export function renderForm(form, { users = [], interactive = false, onFieldChange, title = '備品購入申請' } = {}) {
  const box = h('div', { class: `snform${interactive ? '' : ' static'}` });
  box.append(h('div', { class: 'sn-title' }, h('span', null, `📝 ${title}`), h('span', { class: 'small', style: { color: '#6a6f84', fontWeight: 400 } }, '練習用フォーム')));
  for (const m of form.messages || []) box.append(h('div', { class: `sn-msg ${m.type}` }, m.text));
  for (const def of FORM_FIELDS) {
    const f = form.fields[def.name];
    if (!f || f.display === false) continue;
    const id = `f-${def.name}-${Math.random().toString(36).slice(2, 7)}`;
    let input;
    const fire = (value) => interactive && onFieldChange && onFieldChange(def.name, value);
    if (def.type === 'reference') {
      input = h('select', { id, disabled: !interactive || f.readOnly, onchange: (e) => fire(e.target.value) },
        h('option', { value: '' }, '（なし）'),
        users.map((u) => h('option', { value: u.sys_id, selected: u.sys_id === f.value }, `${u.name}（${u.sys_id}）`)));
      if (f.value && !users.some((u) => u.sys_id === f.value)) input.append(h('option', { value: f.value, selected: true }, f.value));
    } else if (def.type === 'text') {
      input = h('textarea', { id, readOnly: !interactive || f.readOnly, onchange: (e) => fire(e.target.value) });
      input.value = f.value;
    } else {
      input = h('input', { id, type: 'text', readOnly: !interactive || f.readOnly, disabled: f.readOnly, inputmode: def.name === 'amount' ? 'numeric' : undefined, onchange: (e) => fire(e.target.value) });
      input.value = f.value;
    }
    const msgs = (form.fieldMsgs && form.fieldMsgs[def.name]) || [];
    box.append(h('div', { class: 'sn-field' },
      h('label', { for: id }, f.mandatory ? h('span', { class: 'req' }, '*') : null, def.label, h('span', { style: { color: '#8a8fa3', marginLeft: '6px', fontSize: '0.9em' } }, def.name)),
      input,
      msgs.map((m) => h('div', { class: `fmsg ${m.type}` }, m.text))));
  }
  if (form.status && STATUS_TEXT[form.status]) box.append(h('div', { class: `status ${form.status}` }, STATUS_TEXT[form.status]));
  return box;
}
