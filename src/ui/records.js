// 記録画面（SPEC 1-2）：レベル・称号・経験値・進み具合・デイリー・設定
import { h, clear } from './dom.js';
import { getState, updateState, replaceState, resetState } from '../state.js';
import { levelInfo, MAX_LEVEL } from '../game/levels.js';
import { TITLES } from '../game/titles.js';
import { WORLDS, TOTAL_QUESTS } from '../content/index.js';
import { worldProgress } from '../game/unlock.js';
import { gameDateOf, addDays, weekdayOf } from '../game/gameDate.js';
import { currentStreak } from '../game/daily.js';
import { exportJson, parseBackup, backupFileName } from '../storage/backup.js';
import { openDialog, confirmDialog, toast } from './dialog.js';

const DOW = ['日', '月', '火', '水', '木', '金', '土'];

/** 直近4週間のカレンダー（今週を最後の行にして、日曜はじまりで4行） */
function calendar(history, today) {
  const done = new Set(history || []);
  const start = addDays(today, -(weekdayOf(today) + 21));
  const grid = h('div', { class: 'cal' }, DOW.map((d) => h('div', { class: 'dow' }, d)));
  for (let i = 0; i < 28; i++) {
    const d = addDays(start, i);
    const cls = ['day'];
    if (done.has(d)) cls.push('done');
    if (d === today) cls.push('today');
    if (d > today) cls.push('future');
    grid.append(h('div', { class: cls.join(' '), title: d }, String(Number(d.slice(8)))));
  }
  return grid;
}

function download(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importFromText(text, rerender) {
  let next;
  try {
    next = parseBackup(text);
  } catch (e) {
    await openDialog({ title: '読み込めませんでした', body: h('p', null, e.message) });
    return;
  }
  const info = levelInfo(next.xp);
  const ok = await confirmDialog('データを読み込みますか？', `今のデータは、読み込んだデータ（Lv ${info.level}・${next.xp} XP・クリア ${Object.keys(next.clearedQuests).length} 個）に置き換わります。`, '読み込む');
  if (!ok) return;
  replaceState(next);
  toast('データを読み込みました');
  rerender();
}

export function renderRecords() {
  const root = h('div');
  const draw = () => {
    clear(root);
    const st = getState();
    const info = levelInfo(st.xp);
    const today = gameDateOf();
    const clearedCount = Object.keys(st.clearedQuests).length;

    root.append(h('h1', { class: 'page-title' }, '📜 記録'));

    // レベル
    root.append(h('div', { class: 'card lv-card' },
      h('div', { class: 'small muted' }, 'レベル'),
      h('div', { class: 'lv-num' }, `Lv ${info.level}`),
      h('div', { class: 'lv-title' }, `「${info.title}」`),
      h('div', { class: 'bar' }, h('span', { style: { width: `${Math.round(info.progress * 100)}%` } })),
      h('div', { class: 'small muted', style: { marginTop: '6px' } },
        info.xpForNext === null ? `最大レベル（Lv${MAX_LEVEL}）に到達！ 累計 ${st.xp} XP` : `次のレベルまで あと ${info.xpForNext - info.xpIntoLevel} XP（累計 ${st.xp} XP）`)));

    const streak = currentStreak(st.daily, today);
    root.append(h('div', { class: 'stats' },
      h('div', { class: 'stat' }, h('div', { class: 'v' }, `${clearedCount}/${TOTAL_QUESTS}`), h('div', { class: 'k' }, 'クリアしたクエスト')),
      h('div', { class: 'stat' }, h('div', { class: 'v' }, `${st.xp}`), h('div', { class: 'k' }, '経験値（XP）')),
      h('div', { class: 'stat' }, h('div', { class: 'v' }, `${streak}日`), h('div', { class: 'k' }, 'デイリー連続（今）')),
      h('div', { class: 'stat' }, h('div', { class: 'v' }, `${st.daily.bestStreak || 0}日`), h('div', { class: 'k' }, 'デイリー連続（最高）'))));

    // ワールドごとの進み具合
    const wp = h('div', { class: 'card' }, h('h3', null, '🗺 ワールドごとの進み具合'));
    for (const w of WORLDS) {
      const p = worldProgress(st.clearedQuests, w);
      wp.append(h('div', { class: 'wp-row' },
        h('span', null, w.icon || '⭐'),
        h('div', null, h('div', { class: 'small' }, w.name), h('div', { class: 'bar green' }, h('span', { style: { width: `${(p.done / p.total) * 100}%` } }))),
        h('span', { class: 'small muted', style: { textAlign: 'right' } }, `${p.done}/${p.total}`)));
    }
    root.append(wp);

    // デイリーのカレンダー
    root.append(h('div', { class: 'card' },
      h('h3', null, '📅 直近4週間のデイリー'),
      calendar(st.daily.history, today),
      h('div', { class: 'small muted', style: { marginTop: '6px' } }, '★ はデイリーをクリアした日。1日の区切りは朝4:00です。')));

    // 称号の一覧
    root.append(h('details', { class: 'card' },
      h('summary', null, '🏅 称号の一覧'),
      h('div', { class: 'small', style: { marginTop: '6px' } }, TITLES.map((t) =>
        h('div', { class: 'row between', style: { opacity: info.level >= t.level ? 1 : 0.45 } }, h('span', null, `${info.level >= t.level ? '🏅' : '🔒'} ${t.title}`), h('span', { class: 'muted' }, `Lv ${t.level}`))))));

    // 設定
    const settings = h('div', { class: 'card' }, h('h3', null, '⚙ 設定'));
    const fontSeg = h('div', { class: 'seg' }, ['S', 'M', 'L'].map((v) => h('button', {
      class: st.settings.fontSize === v ? 'active' : '',
      onclick: () => {
        updateState((s) => (s.settings.fontSize = v));
        draw();
      },
    }, { S: '小', M: '中', L: '大' }[v])));
    settings.append(h('div', { class: 'small muted' }, '文字の大きさ'), fontSeg);
    const sym = h('input', {
      type: 'checkbox',
      checked: st.settings.symbolBar !== false,
      onchange: (e) => updateState((s) => (s.settings.symbolBar = e.target.checked)),
    });
    settings.append(h('label', { class: 'check-row' }, sym, h('span', null, '記号バーを表示する（コード入力中、キーボードの上に記号のボタンを出す）')));
    root.append(settings);

    // バックアップ
    const backup = h('div', { class: 'card' }, h('h3', null, '💾 データのバックアップ'),
      h('p', { class: 'small muted' }, '機種変更や、もしものときのために書き出しておこう。書き出したファイル（JSON）を読み込むと、元に戻せます。'));
    const fileInput = h('input', {
      type: 'file',
      accept: 'application/json,.json',
      class: 'hidden',
      onchange: async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        await importFromText(await f.text(), draw);
        e.target.value = '';
      },
    });
    backup.append(
      h('div', { class: 'row' },
        h('button', { class: 'btn small', onclick: () => download(backupFileName(gameDateOf()), exportJson(getState())) }, '⬇ ファイルに書き出す'),
        h('button', {
          class: 'btn small',
          onclick: async () => {
            try {
              await navigator.clipboard.writeText(exportJson(getState()));
              toast('コピーしました。メモアプリなどに貼り付けて保存しよう');
            } catch {
              openDialog({ title: 'コピーできませんでした', body: h('textarea', { readOnly: true, style: { minHeight: '200px' } }, exportJson(getState())) });
            }
          },
        }, '📋 コピーする')),
      h('div', { class: 'row', style: { marginTop: '8px' } },
        h('button', { class: 'btn small', onclick: () => fileInput.click() }, '⬆ ファイルから読み込む'),
        h('button', {
          class: 'btn small',
          onclick: async () => {
            const ta = h('textarea', { placeholder: 'ここに書き出したデータ（JSON）を貼り付け', style: { minHeight: '180px' } });
            const ok = await openDialog({ title: '貼り付けて読み込む', body: ta, buttons: [{ label: 'やめる', class: 'ghost', value: false }, { label: '読み込む', class: 'primary', value: true }], dismissValue: false });
            if (ok) await importFromText(ta.value, draw);
          },
        }, '📋 貼り付けて読み込む')),
      fileInput);
    root.append(backup);

    // 全データリセット（2回確認）
    root.append(h('div', { class: 'card' },
      h('h3', null, '🗑 全データリセット'),
      h('p', { class: 'small muted' }, 'レベル・クリア記録・デイリー・練習場のコード・設定をすべて消して、最初からにします。'),
      h('button', {
        class: 'btn danger small',
        onclick: async () => {
          if (!(await confirmDialog('全データをリセットしますか？', 'すべての記録が消えます。先にバックアップを書き出しておくと安心です。', 'リセットする', true))) return;
          if (!(await confirmDialog('本当にリセットしますか？', 'この操作は元に戻せません。', '本当にリセットする', true))) return;
          resetState();
          toast('リセットしました');
          draw();
        },
      }, 'リセットする')));

    root.append(h('p', { class: 'small faint center' }, 'スクリプトクエスト v0.1.0 ／ ServiceNow の部分は練習用の簡易版です（本物の ServiceNow ではありません）'));
  };
  draw();
  return { el: root };
}
