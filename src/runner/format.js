// console.log の値の表示ルール（SPEC 6-4）
// ・文字列 → そのまま
// ・数値・真偽値・null・undefined → String(value)
// ・配列・オブジェクト → JSON.stringify(value)
// ※ 本物のブラウザのコンソールとは表示が少し違う
const GR_MARK = Symbol.for('scriptquest.GlideRecord');

function replacer(key, value) {
  if (value && typeof value === 'object' && value[GR_MARK]) return '[object GlideRecord]';
  if (typeof value === 'bigint') return String(value);
  return value;
}

export function formatValue(v) {
  if (typeof v === 'string') return v;
  if (v === null || v === undefined || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v);
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'function') return `[関数 ${v.name || '（名前なし）'}]`;
  if (v[GR_MARK]) return '[object GlideRecord]';
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  try {
    const s = JSON.stringify(v, replacer);
    return s === undefined ? String(v) : s;
  } catch {
    return '[表示できないオブジェクト（自分自身を含んでいるなど）]';
  }
}

export function formatArgs(args) {
  return args.map(formatValue).join(' ');
}

/** 判定結果で「期待」「実際」を見せるときの表示（文字列は " " で囲んで、数値との違いをわかるようにする） */
export function formatDetail(v) {
  if (typeof v === 'string') return JSON.stringify(v);
  if (v && typeof v === 'object' && v.__undefined) return 'undefined';
  return formatValue(v);
}
