// 問題データ（src/content/worlds/*.json）を、このフォルダの *.mjs から作り直す。
// 使い方：npm run content            … 全部のワールド
//         npm run content -- w5 w6   … 指定したワールドだけ
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ALL = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'final'];
const outDir = fileURLToPath(new URL('../../src/content/worlds/', import.meta.url));
const names = process.argv.slice(2).length ? process.argv.slice(2) : ALL;

for (const n of names) {
  if (!ALL.includes(n)) {
    console.error(`「${n}」というワールドはありません。使えるもの：${ALL.join(', ')}`);
    process.exit(1);
  }
  const mod = await import(`./${n}.mjs`);
  writeFileSync(`${outDir}${n}.json`, JSON.stringify(mod.default, null, 2) + '\n', 'utf8');
  console.log(`${n}.json を作りました（クエスト ${mod.default.quests.length} 個）`);
}
console.log('npm test で、問題データのテストが通るか確認しよう');
