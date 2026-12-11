import { describe, it, expect } from 'vitest';
import { createGlideRecordClass, compareValues, matchCondition } from './glideRecord.js';
import { freshDb } from './sampleData.js';

function setup() {
  const db = freshDb();
  const notes = [];
  const GlideRecord = createGlideRecordClass(db, { note: (t) => notes.push(t) });
  return { db, notes, GlideRecord };
}
function numbers(gr) {
  const out = [];
  gr.query();
  while (gr.next()) out.push(gr.getValue('number'));
  return out;
}

describe('値の比べ方', () => {
  it('両方が数値として読めるなら数値で比べる', () => {
    expect(compareValues('150000', 100000)).toBeGreaterThan(0);
    expect(compareValues('9', '10')).toBeLessThan(0); // 文字列なら '9' > '10' になってしまう
    expect(compareValues('abc', 'abd')).toBeLessThan(0);
  });
  it('演算子', () => {
    const r = { amount: '35000', item_name: 'モニター' };
    expect(matchCondition(r, { field: 'amount', op: '>=', value: '35000' })).toBe(true);
    expect(matchCondition(r, { field: 'amount', op: '<', value: '35000' })).toBe(false);
    expect(matchCondition(r, { field: 'item_name', op: 'CONTAINS', value: 'ニタ' })).toBe(true);
    expect(matchCondition(r, { field: 'item_name', op: 'STARTSWITH', value: 'モニ' })).toBe(true);
    expect(matchCondition(r, { field: 'amount', op: 'IN', value: '3000,35000' })).toBe(true);
    expect(matchCondition(r, { field: 'amount', op: '!=', value: 35000 })).toBe(false);
  });
});

describe('練習用 GlideRecord の検索', () => {
  it('条件なしで全件', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('incident');
    expect(numbers(gr)).toHaveLength(5);
    expect(gr.getRowCount()).toBe(5);
  });
  it('addQuery(項目, 値) は「=」', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('sc_req_item');
    gr.addQuery('approval', 'approved');
    expect(numbers(gr)).toEqual(['RITM0010001', 'RITM0010002', 'RITM0010006']);
  });
  it('addQuery を重ねると「かつ」', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('sc_req_item');
    gr.addQuery('approval', 'approved');
    gr.addQuery('opened_by', 'u001');
    expect(numbers(gr)).toEqual(['RITM0010001', 'RITM0010002']);
  });
  it('addQuery(項目, 演算子, 値)：数値として比べる', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('sc_req_item');
    gr.addQuery('amount', '>=', 100000);
    expect(numbers(gr)).toEqual(['RITM0010001', 'RITM0010006']);
  });
  it('CONTAINS / STARTSWITH / IN', () => {
    const { GlideRecord } = setup();
    let gr = new GlideRecord('incident');
    gr.addQuery('short_description', 'CONTAINS', 'プリンター');
    expect(numbers(gr)).toEqual(['INC0010002']);
    gr = new GlideRecord('sys_user');
    gr.addQuery('user_name', 'STARTSWITH', 'ha');
    gr.query();
    gr.next();
    expect(gr.getValue('name')).toBe('Hanako Joushi');
    gr = new GlideRecord('incident');
    gr.addQuery('state', 'IN', '1,2');
    expect(numbers(gr)).toEqual(['INC0010001', 'INC0010002', 'INC0010004']);
  });
  it('orderBy / orderByDesc / setLimit', () => {
    const { GlideRecord } = setup();
    let gr = new GlideRecord('sc_req_item');
    gr.orderByDesc('amount');
    gr.setLimit(2);
    expect(numbers(gr)).toEqual(['RITM0010001', 'RITM0010006']);
    gr = new GlideRecord('incident');
    gr.orderBy('priority');
    gr.addQuery('state', '1');
    expect(numbers(gr)).toEqual(['INC0010004', 'INC0010002']);
  });
  it('get(sys_id) / get(項目, 値)', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('sys_user');
    expect(gr.get('u002')).toBe(true);
    expect(gr.getValue('name')).toBe('Hanako Joushi');
    expect(gr.get('user_name', 'saburo.it')).toBe(true);
    expect(gr.getUniqueValue()).toBe('u004');
    expect(gr.get('u999')).toBe(false);
  });
  it('getValue は文字列。空なら null', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('sys_user');
    gr.get('u003');
    expect(gr.getValue('manager')).toBeNull();
    gr.get('u001');
    expect(gr.getValue('manager')).toBe('u002');
    const r = new GlideRecord('sc_req_item');
    r.get('r001');
    expect(r.getValue('amount')).toBe('150000');
    expect(typeof r.getValue('amount')).toBe('string');
  });
  it('gr.number のようなプロパティは文字列を返す（簡易対応）', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('sc_req_item');
    gr.get('r001');
    expect(gr.number).toBe('RITM0010001');
    expect(gr.amount > 100000).toBe(true);
  });
  it('hasNext', () => {
    const { GlideRecord } = setup();
    const gr = new GlideRecord('sys_user');
    gr.addQuery('manager', 'u002');
    gr.query();
    expect(gr.hasNext()).toBe(true);
    gr.next();
    gr.next();
    expect(gr.hasNext()).toBe(false);
  });
  it('ない項目で検索すると注意が出る', () => {
    const { GlideRecord, notes } = setup();
    const gr = new GlideRecord('incident');
    gr.addQuery('statee', '1');
    expect(numbers(gr)).toHaveLength(5);
    expect(notes.join()).toContain('statee');
  });
  it('ないテーブルは0件（注意が出る）', () => {
    const { GlideRecord, notes } = setup();
    const gr = new GlideRecord('incidnt');
    expect(numbers(gr)).toHaveLength(0);
    expect(notes.join()).toContain('incidnt');
  });
});

describe('練習用 GlideRecord の書き換え', () => {
  it('initialize → setValue → insert で1件増え、番号が付く', () => {
    const { GlideRecord, db } = setup();
    const gr = new GlideRecord('incident');
    gr.initialize();
    gr.setValue('short_description', 'テスト');
    gr.setValue('priority', 3);
    const id = gr.insert();
    expect(typeof id).toBe('string');
    expect(db.incident).toHaveLength(6);
    const added = db.incident[5];
    expect(added.number).toBe('INC0010006');
    expect(added.priority).toBe('3');
  });
  it('setValue → update', () => {
    const { GlideRecord, db } = setup();
    const gr = new GlideRecord('incident');
    gr.get('i002');
    gr.setValue('state', 2);
    gr.update();
    expect(db.incident.find((r) => r.sys_id === 'i002').state).toBe('2');
  });
  it('while で回しながら update', () => {
    const { GlideRecord, db } = setup();
    const gr = new GlideRecord('incident');
    gr.addQuery('state', '1');
    gr.query();
    while (gr.next()) {
      gr.setValue('state', '2');
      gr.update();
    }
    expect(db.incident.filter((r) => r.state === '1')).toHaveLength(0);
  });
  it('deleteRecord', () => {
    const { GlideRecord, db } = setup();
    const gr = new GlideRecord('sc_req_item');
    gr.get('r004');
    expect(gr.deleteRecord()).toBe(true);
    expect(db.sc_req_item).toHaveLength(5);
  });
});
