// スクリプトクエスト：アプリの入口。下部タブと画面の切り替え（SPEC 1）
import './styles/main.css';
import { h, clear } from './ui/dom.js';
import { getState, subscribe } from './state.js';
import { renderMap, renderWorld } from './ui/map.js';
import { renderQuest } from './ui/quest.js';
import { renderDaily } from './ui/daily.js';
import { renderPractice } from './ui/practice.js';
import { renderRecords } from './ui/records.js';
import { symbolBar } from './editor/symbolBar.js';
import { maybeShowInstallTip } from './ui/installTip.js';

const TABS = [
  { id: 'map', icon: '🗺', label: 'クエスト', hash: '#/map' },
  { id: 'daily', icon: '📅', label: 'デイリー', hash: '#/daily' },
  { id: 'practice', icon: '🛠', label: '練習場', hash: '#/practice' },
  { id: 'records', icon: '📜', label: '記録', hash: '#/records' },
];

const ROUTES = [
  { re: /^#\/map$/, tab: 'map', render: () => renderMap() },
  { re: /^#\/world\/([\w-]+)$/, tab: 'map', render: (id) => renderWorld(id) },
  { re: /^#\/quest\/([\w-]+)$/, tab: 'map', render: (id) => renderQuest(id) },
  { re: /^#\/daily$/, tab: 'daily', render: () => renderDaily() },
  { re: /^#\/practice$/, tab: 'practice', render: () => renderPractice() },
  { re: /^#\/records$/, tab: 'records', render: () => renderRecords() },
];

const view = document.getElementById('view');
const tabbar = document.getElementById('tabbar');
let current = null;
let currentHash = null;
let reverting = false;

function drawTabs(active) {
  clear(tabbar);
  for (const t of TABS) {
    tabbar.append(h('button', {
      class: t.id === active ? 'active' : '',
      'aria-current': t.id === active ? 'page' : undefined,
      onclick: () => {
        if (location.hash === t.hash) route(true);
        else location.hash = t.hash;
      },
    }, h('span', { class: 'ico', 'aria-hidden': 'true' }, t.icon), h('span', null, t.label)));
  }
}

// 確認ダイアログを出している間は、ほかの画面の移動を受け付けない（ダイアログが重ならないように）
let asking = false;

async function route(force = false) {
  if (reverting) {
    reverting = false;
    return;
  }
  if (asking) return;
  let hash = location.hash || '#/map';
  if (!force && hash === currentHash) return;
  // 途中のクエストを抜けるときは確認する
  if (current && current.confirmLeave && hash !== currentHash) {
    asking = true;
    let ok = false;
    try {
      ok = await current.confirmLeave();
    } finally {
      asking = false;
    }
    if (!ok) {
      if (location.hash !== currentHash) {
        reverting = true;
        location.hash = currentHash;
      }
      return;
    }
    // ダイアログの間に移動先が変わっていたら、最後の移動先へ
    hash = location.hash || '#/map';
    if (hash === currentHash) return;
  }
  let match = null;
  let args = [];
  for (const r of ROUTES) {
    const m = hash.match(r.re);
    if (m) {
      match = r;
      args = m.slice(1);
      break;
    }
  }
  if (!match) {
    location.replace('#/map');
    return;
  }
  if (current && current.destroy) current.destroy();
  current = match.render(...args);
  currentHash = hash;
  clear(view).append(current.el);
  drawTabs(match.tab);
  window.scrollTo({ top: 0 });
}

function applySettings(state) {
  document.documentElement.dataset.font = state.settings.fontSize || 'M';
  symbolBar.setEnabled(state.settings.symbolBar !== false);
}

applySettings(getState());
subscribe(applySettings);
window.addEventListener('hashchange', () => route());
if (!location.hash) location.replace('#/map');
route();
maybeShowInstallTip();
