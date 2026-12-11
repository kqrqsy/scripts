// アプリ全体の状態（保存データ）を持つ場所。変更はかならず updateState() を通す。
import { loadState, saveState, defaultState } from './storage/store.js';

let state = loadState();
const listeners = new Set();
let saveTimer = null;

export function getState() {
  return state;
}

/**
 * 状態を変える。fn には書き換えてよいコピーが渡される。
 * quiet: true のときは画面の再描画を知らせず、保存も少し遅らせる（コードの自動保存など）
 */
export function updateState(fn, { quiet = false } = {}) {
  const next = structuredClone(state);
  fn(next);
  state = next;
  if (quiet) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveState(state), 400);
    return;
  }
  clearTimeout(saveTimer);
  saveState(state);
  listeners.forEach((l) => l(state));
}

export function replaceState(next) {
  state = next;
  clearTimeout(saveTimer);
  saveState(state);
  listeners.forEach((l) => l(state));
}

export function resetState() {
  replaceState(defaultState());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// 画面を閉じる直前に、待っている保存をすませる
addEventListener('pagehide', () => {
  clearTimeout(saveTimer);
  saveState(state);
});
