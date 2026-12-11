// よくあるエラーの日本語ヒント（SPEC 6-4）
const HINTS = {
  ReferenceError: '定義されていない名前を使っています。つづりと、変数を作ったかを確認しよう',
  SyntaxError: '書き方の間違いがあります。かっこやクォートの閉じ忘れを確認しよう',
  TypeError: '値の種類に合わない使い方をしています。undefined になっていないか確認しよう',
  RangeError: '数の範囲がおかしいか、関数が自分自身を呼び続けています',
};

export function hintFor(name) {
  return HINTS[name] || null;
}
