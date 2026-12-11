// 称号（SPEC 4-3）。レベルがこの値以上になると、その称号になる
export const TITLES = [
  { level: 1, title: '見習い冒険者' },
  { level: 3, title: '村のスクリプト見習い' },
  { level: 5, title: '森を抜けし者' },
  { level: 8, title: '洞窟の探索者' },
  { level: 10, title: '魔法書の読み手' },
  { level: 12, title: '城下町の書記官' },
  { level: 14, title: '迷宮の踏破者' },
  { level: 16, title: '橋をかける者' },
  { level: 18, title: '王城の技師' },
  { level: 20, title: 'CAD候補生' },
];

export function titleForLevel(level) {
  let title = TITLES[0].title;
  for (const t of TITLES) if (level >= t.level) title = t.title;
  return title;
}
