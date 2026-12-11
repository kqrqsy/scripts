// 説明のコード例を色分けして表示する（エディタを使わない、読むだけのコード）
import { highlightCode, classHighlighter } from '@lezer/highlight';
import { javascriptLanguage } from '@codemirror/lang-javascript';

export function highlightedCode(code, { wrap = false } = {}) {
  const pre = document.createElement('pre');
  pre.className = `code${wrap ? ' wrap' : ''}`;
  const codeEl = document.createElement('code');
  const src = String(code ?? '');
  try {
    highlightCode(
      src,
      javascriptLanguage.parser.parse(src),
      classHighlighter,
      (text, classes) => {
        if (classes) {
          const span = document.createElement('span');
          span.className = classes;
          span.textContent = text;
          codeEl.append(span);
        } else {
          codeEl.append(text);
        }
      },
      () => codeEl.append('\n'),
    );
  } catch {
    codeEl.textContent = src;
  }
  pre.append(codeEl);
  return pre;
}
