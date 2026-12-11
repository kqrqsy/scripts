// コード入力欄（CodeMirror 6）。SPEC 6-2
// ・行番号、かっこの自動補完、自動インデントを有効にする
// ・スマホで使いやすいよう、basicSetup から「折りたたみ」と「入力候補の表示」を外している
//   （入力候補が出ていると、改行キーで候補が入ってしまうため）
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, highlightSpecialChars, Decoration } from '@codemirror/view';
import { EditorState, StateField, StateEffect } from '@codemirror/state';
import { history, defaultKeymap, historyKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { bracketMatching, indentOnInput, syntaxHighlighting, indentUnit } from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { classHighlighter } from '@lezer/highlight';
import { symbolBar } from './symbolBar.js';

// エラーの行に色を付ける
const setErrorLine = StateEffect.define();
const errorLineField = StateField.define({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (e.is(setErrorLine)) {
        if (e.value === null || e.value < 1 || e.value > tr.state.doc.lines) deco = Decoration.none;
        else deco = Decoration.set([Decoration.line({ class: 'cm-errorLine' }).range(tr.state.doc.line(e.value).from)]);
      }
    }
    if (tr.docChanged) deco = Decoration.none;
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/**
 * parent の中にエディタを作る。
 * 戻り値：{ view, getValue, setValue, markErrorLine, destroy }
 */
export function createEditor(parent, { doc = '', onChange, label = 'コード入力欄' } = {}) {
  let view;
  const extensions = [
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightSpecialChars(),
    history(),
    drawSelection(),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    highlightActiveLine(),
    syntaxHighlighting(classHighlighter),
    javascript(),
    indentUnit.of('  '),
    EditorState.tabSize.of(2),
    EditorView.lineWrapping,
    errorLineField,
    keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
    EditorView.contentAttributes.of({ autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': label }),
    EditorView.updateListener.of((u) => {
      if (u.docChanged && onChange) onChange(u.state.doc.toString());
    }),
    EditorView.domEventHandlers({
      focus: () => symbolBar.attach(view),
      blur: () => symbolBar.detach(view),
    }),
  ];
  view = new EditorView({ state: EditorState.create({ doc, extensions }), parent });
  return {
    view,
    getValue: () => view.state.doc.toString(),
    setValue(text) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: String(text ?? '') } });
    },
    markErrorLine(line) {
      view.dispatch({ effects: setErrorLine.of(line ?? null) });
    },
    destroy() {
      symbolBar.detach(view);
      view.destroy();
    },
  };
}
