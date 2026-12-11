// 練習用 GlideRecord（SPEC 7-2）。本物の GlideRecord の主な動きだけを真似している。
// 本物との主な違い：gr.number のようなプロパティは、本物では GlideElement だが、ここでは文字列を返す。
import { TABLE_COLUMNS, REFERENCE_FIELDS, NUMBER_PREFIX } from './sampleData.js';

export const GR_MARK = Symbol.for('scriptquest.GlideRecord');

const OPERATORS = ['=', '!=', '>', '>=', '<', '<=', 'CONTAINS', 'DOES NOT CONTAIN', 'STARTSWITH', 'ENDSWITH', 'IN', 'NOT IN', 'ISEMPTY', 'ISNOTEMPTY'];

/** 数値として読めるか（空文字は読めない扱い） */
export function isNumeric(v) {
  if (v === null || v === undefined) return false;
  const s = String(v).trim();
  return s !== '' && !Number.isNaN(Number(s));
}

/** 2つの値を比べる。両方が数値として読めるなら数値で、そうでなければ文字列で比べる */
export function compareValues(a, b) {
  if (isNumeric(a) && isNumeric(b)) return Number(a) - Number(b);
  const x = String(a ?? '');
  const y = String(b ?? '');
  return x < y ? -1 : x > y ? 1 : 0;
}

function toList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v));
  return String(value ?? '').split(',').map((s) => s.trim());
}

/** 1件のレコードが条件に合うか */
export function matchCondition(record, { field, op, value }) {
  const v = record[field] ?? '';
  switch (op) {
    case '=': return compareValues(v, value) === 0;
    case '!=': return compareValues(v, value) !== 0;
    case '>': return compareValues(v, value) > 0;
    case '>=': return compareValues(v, value) >= 0;
    case '<': return compareValues(v, value) < 0;
    case '<=': return compareValues(v, value) <= 0;
    case 'CONTAINS': return String(v).includes(String(value));
    case 'DOES NOT CONTAIN': return !String(v).includes(String(value));
    case 'STARTSWITH': return String(v).startsWith(String(value));
    case 'ENDSWITH': return String(v).endsWith(String(value));
    case 'IN': return toList(value).some((x) => compareValues(v, x) === 0);
    case 'NOT IN': return !toList(value).some((x) => compareValues(v, x) === 0);
    case 'ISEMPTY': return v === '';
    case 'ISNOTEMPTY': return v !== '';
    default: return false;
  }
}

function newSysId() {
  const c = globalThis.crypto;
  if (c && c.randomUUID) return c.randomUUID().replace(/-/g, '');
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

function columnsOf(db, table) {
  if (TABLE_COLUMNS[table]) return TABLE_COLUMNS[table];
  const set = new Set(['sys_id']);
  for (const r of db[table] || []) Object.keys(r).forEach((k) => set.add(k));
  return [...set];
}

function nextNumber(db, table) {
  const prefix = NUMBER_PREFIX[table];
  if (!prefix) return '';
  let max = 0;
  for (const r of db[table] || []) {
    const m = String(r.number || '').match(/(\d+)$/);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return prefix + String(max + 1).padStart(7, '0');
}

/**
 * 練習用データベース（db）につながった GlideRecord クラスを作る。
 * log: { note(text) } … 練習用の注意を出す
 */
export function createGlideRecordClass(db, log = { note() {} }) {
  const warned = new Set();
  const noteOnce = (key, text) => {
    if (warned.has(key)) return;
    warned.add(key);
    log.note(text);
  };

  const handler = {
    get(target, prop, receiver) {
      if (typeof prop === 'symbol' || prop in target) return Reflect.get(target, prop, receiver);
      // gr.number のような読み取り：文字列を返す（本物は GlideElement）
      if (target._hasColumn(prop)) return target._cur ? String(target._cur[prop] ?? '') : undefined;
      return undefined;
    },
    set(target, prop, value) {
      if (typeof prop === 'string' && !(prop in target) && target._hasColumn(prop)) {
        target.setValue(prop, value);
        return true;
      }
      return Reflect.set(target, prop, value);
    },
  };

  class GlideRecord {
    constructor(table) {
      this[GR_MARK] = true;
      this._table = String(table);
      this._conds = [];
      this._order = [];
      this._limit = null;
      this._results = null;
      this._pos = -1;
      this._cur = null;
      this._isNew = false;
      this._abort = false;
      // Business Rule の current として使うときの情報
      this._isCurrent = false;
      this._brWhen = null;
      this._operation = null;
      this._updateCalled = false;
      if (!db[this._table]) {
        noteOnce(`table:${table}`, `（練習用の注意）テーブル「${table}」はありません。本物でもエラーにはならず、0件になるので気をつけよう。練習用にあるのは sys_user / sc_req_item / incident です。`);
      }
      return new Proxy(this, handler);
    }

    _rows() {
      return db[this._table] || [];
    }

    _hasColumn(field) {
      return columnsOf(db, this._table).includes(field);
    }

    _checkField(field, where) {
      if (this._hasColumn(field)) return true;
      noteOnce(`field:${this._table}.${field}:${where}`, `（練習用の注意）${this._table} に「${field}」という項目はありません。`
        + (where === 'query' ? '本物では、この条件が無視されて全件が対象になることがあります。' : ''));
      return false;
    }

    _blank() {
      return Object.fromEntries(columnsOf(db, this._table).map((c) => [c, '']));
    }

    getTableName() {
      return this._table;
    }

    initialize() {
      this._cur = this._blank();
      this._isNew = true;
    }

    addQuery(field, op, value) {
      if (arguments.length === 1) {
        noteOnce('encoded', '（練習用の注意）addQuery(条件の文字列) の書き方は、この練習用では使えません。addQuery(項目, 値) か addQuery(項目, 演算子, 値) で書こう。');
        return;
      }
      if (arguments.length === 2) {
        value = op;
        op = '=';
      }
      const o = String(op).toUpperCase();
      if (!OPERATORS.includes(o)) {
        noteOnce(`op:${op}`, `（練習用の注意）演算子「${op}」は、この練習用では使えません。使えるもの：${OPERATORS.join(' ')}`);
        return;
      }
      if (!this._checkField(field, 'query')) return;
      this._conds.push({ field, op: o, value: Array.isArray(value) ? value : value === null || value === undefined ? '' : String(value) });
    }

    addNullQuery(field) {
      this.addQuery(field, 'ISEMPTY', '');
    }

    addNotNullQuery(field) {
      this.addQuery(field, 'ISNOTEMPTY', '');
    }

    addEncodedQuery() {
      noteOnce('encodedq', '（練習用の注意）addEncodedQuery は、この練習用では使えません。addQuery で書こう。');
    }

    orderBy(field) {
      if (this._checkField(field, 'order')) this._order.push({ field, desc: false });
    }

    orderByDesc(field) {
      if (this._checkField(field, 'order')) this._order.push({ field, desc: true });
    }

    setLimit(n) {
      this._limit = Number(n);
    }

    query() {
      let rows = this._rows().filter((r) => this._conds.every((c) => matchCondition(r, c)));
      if (this._order.length) {
        rows = [...rows].sort((a, b) => {
          for (const { field, desc } of this._order) {
            const c = compareValues(a[field] ?? '', b[field] ?? '');
            if (c !== 0) return desc ? -c : c;
          }
          return 0;
        });
      }
      if (this._limit !== null && this._limit >= 0) rows = rows.slice(0, this._limit);
      this._results = rows.map((r) => r.sys_id);
      this._pos = -1;
      this._cur = null;
    }

    _load(sysId) {
      const r = this._rows().find((x) => x.sys_id === sysId);
      this._cur = r ? { ...this._blank(), ...r } : null;
      this._isNew = false;
    }

    next() {
      if (!this._results) return false;
      if (this._pos + 1 >= this._results.length) {
        this._pos = this._results.length;
        this._cur = null;
        return false;
      }
      this._pos++;
      this._load(this._results[this._pos]);
      return true;
    }

    hasNext() {
      return Boolean(this._results) && this._pos + 1 < this._results.length;
    }

    get(a, b) {
      const [field, value] = arguments.length >= 2 ? [a, b] : ['sys_id', a];
      if (arguments.length >= 2 && !this._checkField(field, 'get')) return false;
      const r = this._rows().find((x) => compareValues(x[field] ?? '', value ?? '') === 0 && String(value ?? '') !== '');
      if (!r) {
        this._results = [];
        this._pos = 0;
        this._cur = null;
        return false;
      }
      this._results = [r.sys_id];
      this._pos = 0;
      this._load(r.sys_id);
      return true;
    }

    isValidRecord() {
      return Boolean(this._cur);
    }

    getValue(field) {
      if (!this._cur) return null;
      if (!this._hasColumn(field)) {
        this._checkField(field, 'get');
        return null;
      }
      const v = this._cur[field];
      return v === '' || v === undefined || v === null ? null : String(v);
    }

    getDisplayValue(field) {
      if (!this._cur) return '';
      if (field === undefined) return String(this._cur.number || this._cur.name || this._cur.sys_id || '');
      const refTable = (REFERENCE_FIELDS[this._table] || {})[field];
      const v = this._cur[field] ?? '';
      if (refTable && v) {
        const ref = (db[refTable] || []).find((x) => x.sys_id === v);
        return ref ? String(ref.name ?? ref.number ?? v) : '';
      }
      return String(v);
    }

    getUniqueValue() {
      return this._cur ? String(this._cur.sys_id || '') || null : null;
    }

    getRowCount() {
      return this._results ? this._results.length : 0;
    }

    setValue(field, value) {
      if (!this._cur) {
        this._cur = this._blank();
        this._isNew = true;
      }
      if (!this._checkField(field, 'set')) return;
      this._cur[field] = value === null || value === undefined ? '' : String(value);
    }

    _insertNow() {
      if (!db[this._table]) db[this._table] = [];
      const rec = { ...this._blank(), ...(this._cur || {}) };
      rec.sys_id = newSysId();
      if ('number' in rec && !rec.number) rec.number = nextNumber(db, this._table);
      db[this._table].push(rec);
      this._cur = { ...rec };
      this._isNew = false;
      return rec.sys_id;
    }

    _updateNow() {
      if (!this._cur || this._isNew || !this._cur.sys_id) return this._insertNow();
      const rows = this._rows();
      const i = rows.findIndex((x) => x.sys_id === this._cur.sys_id);
      if (i < 0) return this._insertNow();
      rows[i] = { ...rows[i], ...this._cur };
      return this._cur.sys_id;
    }

    insert() {
      if (this._isCurrent) {
        log.note('（注意）Business Rule の中で current.insert() は使わないようにしよう。');
      }
      return this._insertNow();
    }

    update() {
      if (this._isCurrent) {
        this._updateCalled = true;
        if (this._brWhen === 'before') {
          log.note('（注意）before の Business Rule では current.update() を呼ばないようにしよう。current の変更は自動で保存されます（公式のおすすめ）。');
          return this._cur ? this._cur.sys_id || null : null;
        }
        log.note('（注意）Business Rule で current.update() を呼ぶと、Business Rule がもう一度動いてしまうことがあります（公式では使わないことをすすめています）。');
      }
      return this._updateNow();
    }

    deleteRecord() {
      if (!this._cur) return false;
      const rows = this._rows();
      const i = rows.findIndex((x) => x.sys_id === this._cur.sys_id);
      if (i < 0) return false;
      rows.splice(i, 1);
      this._cur = null;
      return true;
    }

    // ---- Business Rule の current 用 ----
    setAbortAction(flag) {
      this._abort = Boolean(flag);
    }

    isActionAborted() {
      return this._abort;
    }

    operation() {
      return this._operation;
    }

    isNewRecord() {
      return this._isNew;
    }

    toString() {
      return '[object GlideRecord]';
    }
  }

  return GlideRecord;
}
