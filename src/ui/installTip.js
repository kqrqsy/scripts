// 初回起動時の「ホーム画面に追加して使ってね」の案内（SPEC 8）
// iPhone の Safari では、7日間そのサイトを使わないと保存データが消えることがある。
// ホーム画面に追加した Web アプリはこのルールの対象外。
import { h } from './dom.js';
import { openDialog } from './dialog.js';
import { getState, updateState } from '../state.js';

export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export async function maybeShowInstallTip() {
  if (isStandalone() || getState().settings.installTipDismissed) return;
  await openDialog({
    title: '📱 ホーム画面に追加して使ってね',
    body: h('div', null,
      h('p', null, 'iPhone の Safari では、7日間このサイトを開かないと、記録が消えてしまうことがあります。ホーム画面に追加したアプリなら、このルールの対象外です。'),
      h('ol', { class: 'small' },
        h('li', null, 'Safari の下にある 共有ボタン（□に↑）をタップ'),
        h('li', null, '「ホーム画面に追加」をタップ'),
        h('li', null, 'ホーム画面のアイコンから開く')),
      h('p', { class: 'small muted' }, '記録の画面から、データの書き出し（バックアップ）もできます。')),
    buttons: [{ label: 'わかった', class: 'primary', value: true }],
  });
  updateState((s) => {
    s.settings.installTipDismissed = true;
  });
}
