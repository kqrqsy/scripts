// ダイアログ・確認・お知らせ（トースト）
import { h } from './dom.js';

/** ダイアログを出す。buttons: [{ label, class, value }]。押したボタンの value で解決する */
export function openDialog({ title, body, buttons = [{ label: 'OK', class: 'primary', value: true }], wide = false, dismissValue = null }) {
  return new Promise((resolve) => {
    const close = (v) => {
      overlay.remove();
      resolve(v);
    };
    const dialog = h('div', { class: `dialog${wide ? ' wide' : ''}`, role: 'dialog', 'aria-modal': 'true' },
      title ? h('h2', null, title) : null,
      body,
      h('div', { class: 'actions' }, buttons.map((b) => h('button', { class: `btn ${b.class || ''}`, onclick: () => close(b.value) }, b.label))));
    const overlay = h('div', { class: 'overlay', onclick: (e) => { if (e.target === overlay) close(dismissValue); } }, dialog);
    document.body.append(overlay);
  });
}

export function confirmDialog(title, message, okLabel = 'はい', danger = false) {
  return openDialog({
    title,
    body: h('p', null, message),
    buttons: [
      { label: 'やめる', class: 'ghost', value: false },
      { label: okLabel, class: danger ? 'danger' : 'primary', value: true },
    ],
    dismissValue: false,
  });
}

let toastTimer = null;
export function toast(text, ms = 2200) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), ms);
}

/** レベルアップの演出（控えめなアニメーション） */
export function showLevelUp(level, title, titleChanged) {
  return openDialog({
    body: h('div', { class: 'levelup' },
      h('div', { class: 'muted small' }, 'LEVEL UP!'),
      h('div', { class: 'big' }, `Lv ${level}`),
      titleChanged ? h('div', null, h('div', { class: 'small muted', style: { marginTop: '10px' } }, '新しい称号'), h('div', { class: 'ttl' }, title)) : h('div', { class: 'small muted', style: { marginTop: '6px' } }, `称号：${title}`)),
    buttons: [{ label: 'やったね', class: 'primary', value: true }],
  });
}
