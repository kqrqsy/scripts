// ゲーム上の日付（朝4時区切り）の計算は、このファイルの1か所にまとめる。
// 「ゲーム上の日付」＝ 端末の現地時刻で、朝4:00より前なら前の日として扱った日付（'YYYY-MM-DD'）。

export const DAY_START_HOUR = 4;

const pad = (n) => String(n).padStart(2, '0');

/** 現地時刻の Date から 'YYYY-MM-DD' を作る */
function localYmd(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** その時刻の「ゲーム上の日付」を返す（例：12/12 3:59 → '2026-12-11'） */
export function gameDateOf(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (date.getHours() < DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return localYmd(d);
}

/** 'YYYY-MM-DD' に日数を足す（マイナスで引く）。時差の影響を受けないよう UTC で計算する */
export function addDays(ymd, days) {
  const [y, m, d] = ymd.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** 'YYYY-MM-DD' の曜日（0=日曜） */
export function weekdayOf(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
