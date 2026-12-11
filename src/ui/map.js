// クエスト（地図）画面とクエスト一覧（SPEC 1-1）
import { h } from './dom.js';
import { WORLDS, findWorld } from '../content/index.js';
import { getState } from '../state.js';
import { worldStatus, worldProgress, isQuestUnlocked } from '../game/unlock.js';
import { levelInfo } from '../game/levels.js';
import { questKind } from '../game/xp.js';

const STATUS = {
  locked: { icon: '🔒', label: '未解放', chip: '' },
  progress: { icon: '▶', label: '進行中', chip: 'blue' },
  cleared: { icon: '✅', label: 'クリア', chip: 'green' },
};

export function renderMap() {
  const st = getState();
  const info = levelInfo(st.xp);
  const root = h('div');
  root.append(h('h1', { class: 'page-title' }, '🗺 スクリプトクエスト'));
  root.append(h('div', { class: 'map-head' },
    h('div', { class: 'lv' },
      h('div', { class: 'row between' }, h('span', null, h('b', null, `Lv ${info.level}`), ` ${info.title}`), h('span', { class: 'small muted' }, `${st.xp} XP`)),
      h('div', { class: 'bar', style: { marginTop: '4px' } }, h('span', { style: { width: `${Math.round(info.progress * 100)}%` } })))));

  const map = h('div', { class: 'map' });
  for (const w of WORLDS) {
    const status = worldStatus(WORLDS, st.clearedQuests, w);
    const { done, total } = worldProgress(st.clearedQuests, w);
    const S = STATUS[status];
    const card = h('button', {
      class: `world-card ${status}${w.id === 'final' ? ' final' : ''}`,
      'aria-disabled': status === 'locked' ? 'true' : undefined,
      onclick: () => {
        if (status !== 'locked') location.hash = `#/world/${w.id}`;
      },
    },
      h('div', { class: 'medal' }, w.icon || '⭐'),
      h('div', { class: 'info' },
        h('div', { class: 'wid' }, w.label || w.id.toUpperCase()),
        h('div', { class: 'name' }, w.name),
        h('div', { class: 'theme' }, w.theme),
        h('div', { class: 'meta' },
          h('div', { class: 'bar green' }, h('span', { style: { width: `${(done / total) * 100}%` } })),
          h('span', { class: 'small muted' }, `${done}/${total}`),
          h('span', { class: `chip ${S.chip}` }, `${S.icon} ${S.label}`))));
    map.append(card);
  }
  root.append(map);
  return { el: root };
}

export function renderWorld(worldId) {
  const st = getState();
  const w = findWorld(worldId);
  const root = h('div');
  if (!w) {
    root.append(h('p', null, 'ワールドが見つかりません。'), h('a', { href: '#/map' }, '地図に戻る'));
    return { el: root };
  }
  root.append(h('div', { class: 'topbar' },
    h('button', { class: 'back-btn', 'aria-label': '地図に戻る', onclick: () => (location.hash = '#/map') }, '←'),
    h('h1', null, `${w.icon || ''} ${w.name}`)));
  root.append(h('p', { class: 'page-sub' }, `${w.label || w.id.toUpperCase()}：${w.theme}`));
  if (w.intro) root.append(h('div', { class: 'notice info' }, w.intro));
  for (const q of w.quests) {
    const cleared = Boolean(st.clearedQuests[q.id]);
    const unlocked = isQuestUnlocked(WORLDS, st.clearedQuests, q.id);
    const kind = questKind(q.id);
    const rec = st.clearedQuests[q.id];
    root.append(h('button', {
      class: `quest-row${unlocked ? '' : ' locked'}${kind !== 'quest' ? ' boss' : ''}`,
      onclick: () => {
        if (unlocked) location.hash = `#/quest/${q.id}`;
      },
    },
      h('div', { class: 'st' }, cleared ? '✅' : unlocked ? (kind === 'quest' ? '▶' : '⚔') : '🔒'),
      h('div', { class: 't' },
        h('b', null, q.title),
        h('span', null, q.summary || q.goal)),
      kind === 'boss' ? h('span', { class: 'chip gold' }, 'ボス') : kind === 'final' ? h('span', { class: 'chip gold' }, '最終決戦') : null,
      rec && rec.noHint ? h('span', { class: 'chip', title: 'ノーヒントでクリア' }, '✨') : null));
  }
  return { el: root };
}
