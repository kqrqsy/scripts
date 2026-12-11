// コードを書きやすくするためのタグ：インデントをそろえ、\` と \${ をそのまま使えるようにする
export const code = (strings, ...vals) => {
  let s = String.raw({ raw: strings.raw }, ...vals);
  s = s.replace(/\\`/g, '`').replace(/\\\$\{/g, '${');
  const lines = s.replace(/^\n/, '').replace(/\s+$/, '').split('\n');
  const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(ind)).join('\n');
};
export const MDN = (path) => `https://developer.mozilla.org/ja/docs/Web/JavaScript/${path}`;
