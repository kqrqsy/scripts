// 練習用 Business Rule の再現（SPEC 7-2）
// ・before：current の変更はそのまま保存される。current.setAbortAction(true) で保存を中止する
// ・after：保存したあとに動く。current を変えても保存されない
// ・async / display は説明のみ（実行の再現はしない）

export const BR_TEMPLATE = `(function executeRule(current, previous /*null when async*/) {

\t// ここに書く

})(current, previous);
`;

/**
 * current と previous を用意する。
 * br: { table, when: 'before'|'after', operation: 'insert'|'update', record: {項目: 値}, sysId }
 */
export function prepareCurrent(GlideRecord, br) {
  const current = new GlideRecord(br.table);
  let previous = null;
  if (br.operation === 'update') {
    previous = new GlideRecord(br.table);
    if (!previous.get(br.sysId)) previous = null;
    current.get(br.sysId);
  } else {
    current.initialize();
  }
  for (const [k, v] of Object.entries(br.record || {})) current.setValue(k, v);
  current._isCurrent = true;
  current._brWhen = br.when;
  current._operation = br.operation;
  return { current, previous };
}

/** after の Business Rule は、先に保存してから動く */
export function saveBeforeAfterRule(current, br) {
  if (br.when !== 'after') return null;
  const id = br.operation === 'insert' ? current._insertNow() : current._updateNow();
  // after では current を変えても保存されないので、保存した内容を覚えておく
  return id;
}

/** before の Business Rule が終わったあと：中止でなければ保存する */
export function finishBeforeRule(current, br) {
  if (br.when !== 'before') return { aborted: false, sysId: null };
  if (current._abort) return { aborted: true, sysId: null };
  const id = br.operation === 'insert' ? current._insertNow() : current._updateNow();
  return { aborted: false, sysId: id };
}
