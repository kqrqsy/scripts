// 練習用データ（SPEC 7-2）。本物の ServiceNow ではない。
// 実物の sc_req_item は金額などを「変数」で持つが、練習用に列として簡略化している。
// 値はすべて文字列で保存する（getValue は文字列を返すため）。

export const SAMPLE_DATA = {
  sys_user: [
    { sys_id: 'u001', user_name: 'taro.shinsei', name: 'Taro Shinsei', manager: 'u002' },
    { sys_id: 'u002', user_name: 'hanako.joushi', name: 'Hanako Joushi', manager: 'u003' },
    { sys_id: 'u003', user_name: 'jiro.bucho', name: 'Jiro Bucho', manager: '' },
    { sys_id: 'u004', user_name: 'saburo.it', name: 'Saburo IT', manager: 'u002' },
  ],
  sc_req_item: [
    { sys_id: 'r001', number: 'RITM0010001', item_name: 'ノートPC', amount: '150000', approval: 'approved', opened_by: 'u001' },
    { sys_id: 'r002', number: 'RITM0010002', item_name: 'マウス', amount: '3000', approval: 'approved', opened_by: 'u001' },
    { sys_id: 'r003', number: 'RITM0010003', item_name: 'モニター', amount: '35000', approval: 'requested', opened_by: 'u004' },
    { sys_id: 'r004', number: 'RITM0010004', item_name: '椅子', amount: '80000', approval: 'rejected', opened_by: 'u001' },
    { sys_id: 'r005', number: 'RITM0010005', item_name: 'キーボード', amount: '12000', approval: 'requested', opened_by: 'u001' },
    { sys_id: 'r006', number: 'RITM0010006', item_name: 'プリンター', amount: '120000', approval: 'approved', opened_by: 'u004' },
  ],
  // state：1=New、2=In Progress、3=On Hold、6=Resolved、7=Closed、8=Canceled
  incident: [
    { sys_id: 'i001', number: 'INC0010001', priority: '1', state: '2', short_description: 'メールが送れない', caller_id: 'u001' },
    { sys_id: 'i002', number: 'INC0010002', priority: '3', state: '1', short_description: 'プリンターが動かない', caller_id: 'u004' },
    { sys_id: 'i003', number: 'INC0010003', priority: '2', state: '6', short_description: 'VPNにつながらない', caller_id: 'u001' },
    { sys_id: 'i004', number: 'INC0010004', priority: '1', state: '1', short_description: 'システムにログインできない', caller_id: 'u004' },
    { sys_id: 'i005', number: 'INC0010005', priority: '4', state: '7', short_description: '画面が暗い', caller_id: 'u001' },
  ],
};

/** 各テーブルの列（表示順） */
export const TABLE_COLUMNS = {
  sys_user: ['sys_id', 'user_name', 'name', 'manager'],
  sc_req_item: ['sys_id', 'number', 'item_name', 'amount', 'approval', 'opened_by'],
  incident: ['sys_id', 'number', 'priority', 'state', 'short_description', 'caller_id'],
};

/** 参照項目（sys_user の sys_id を持つ列） */
export const REFERENCE_FIELDS = {
  sys_user: { manager: 'sys_user' },
  sc_req_item: { opened_by: 'sys_user' },
  incident: { caller_id: 'sys_user' },
};

/** 番号の頭文字（新しく作ったときに自動で付ける） */
export const NUMBER_PREFIX = { sc_req_item: 'RITM', incident: 'INC' };

/** 初期状態の練習用データ（コピー） */
export function freshDb() {
  return structuredClone(SAMPLE_DATA);
}
