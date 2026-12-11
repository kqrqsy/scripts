// SyntaxError の行番号を推測する（ブラウザによっては、new Function の書き方の間違いに行番号が付かないため）。
// CodeMirror が使っている構文解析（lezer）で、最初に解析できなかった場所を探す。
import { javascriptLanguage } from '@codemirror/lang-javascript';

export function guessSyntaxErrorLine(code) {
  const src = String(code ?? '');
  const tree = javascriptLanguage.parser.parse(src);
  let pos = null;
  tree.iterate({
    enter(node) {
      if (pos !== null) return false;
      if (node.type.isError) {
        pos = node.from;
        return false;
      }
      return undefined;
    },
  });
  if (pos === null) return null;
  return src.slice(0, pos).split('\n').length;
}
