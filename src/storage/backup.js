// バックアップの書き出し・読み込み（SPEC 8）
import { migrate } from './store.js';

/** 書き出し用の JSON 文字列 */
export function exportJson(state) {
  return JSON.stringify({ app: 'scriptquest', exportedAt: new Date().toISOString(), ...state }, null, 2);
}

/** 書き出したファイルの名前（例：scriptquest-backup-2026-12-12.json） */
export function backupFileName(gameDate) {
  return `scriptquest-backup-${gameDate}.json`;
}

/** 読み込み。おかしなデータなら、日本語のメッセージで Error を投げる */
export function parseBackup(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('JSON として読めませんでした。書き出したファイルの中身をそのまま使ってください。');
  }
  if (!raw || typeof raw !== 'object' || (raw.app !== 'scriptquest' && !('schemaVersion' in raw))) {
    throw new Error('スクリプトクエストのバックアップではないようです。');
  }
  const { app, exportedAt, ...rest } = raw;
  return migrate(rest);
}
