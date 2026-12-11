// データの保存（SPEC 8）。localStorage に JSON で保存する。
export const STORAGE_KEY = 'scriptquest:v1';
export const SCHEMA_VERSION = 1;
export const MAX_SNIPPETS = 30;

export function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    xp: 0,
    // 例：{ "w1-q1": { clearedAt: "2026-12-12", noHint: true, viewedAnswer: false } }
    clearedQuests: {},
    daily: {
      lastClearedGameDate: null,
      streak: 0,
      bestStreak: 0,
      history: [],
      // その日に選んだ問題（同じ日に開き直しても同じ問題にするため）
      todayPick: null,
    },
    practice: {
      js: '',
      client: '',
      server: '',
      br: '',
      ajax: { include: '', client: '' },
      // 練習場の設定（onChange の対象欄、Business Rule の設定、Script Include の設定）
      options: {},
      // 練習用データベース（null なら初期状態）
      db: null,
      snippets: [],
    },
    settings: { fontSize: 'M', symbolBar: true, installTipDismissed: false },
  };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** 足りない項目を初期値で補う（古い形式や壊れたデータでも動くように） */
function fillDefaults(value, defaults) {
  if (!isObj(defaults)) return value === undefined ? defaults : value;
  if (!isObj(value)) return structuredClone(defaults);
  const out = { ...value };
  for (const [k, d] of Object.entries(defaults)) {
    if (d === null) {
      if (!(k in out)) out[k] = null;
    } else if (isObj(d)) {
      out[k] = fillDefaults(value[k], d);
    } else if (Array.isArray(d)) {
      out[k] = Array.isArray(value[k]) ? value[k] : [];
    } else if (typeof value[k] !== typeof d) {
      out[k] = d;
    }
  }
  return out;
}

/** 読み込んだデータを、今の形式にそろえる。将来 schemaVersion を上げたときは、ここで変換する */
export function migrate(raw) {
  if (!isObj(raw)) return defaultState();
  const version = Number(raw.schemaVersion) || 1;
  if (version > SCHEMA_VERSION) {
    throw new Error('新しい版のアプリで作られたデータです。アプリを更新してから読み込んでください。');
  }
  const state = fillDefaults(raw, defaultState());
  state.schemaVersion = SCHEMA_VERSION;
  return state;
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const text = storage.getItem(STORAGE_KEY);
    if (!text) return defaultState();
    return migrate(JSON.parse(text));
  } catch (e) {
    console.warn('保存データを読み込めませんでした', e);
    return defaultState();
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
