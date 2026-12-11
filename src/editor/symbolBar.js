// 記号バー（SPEC 6-2）：キーボードの上に出る、横スクロールのボタン列。
// ボタンを押してもエディタのフォーカスが外れないようにして、カーソル位置に記号を入れる。
import { undo, redo, insertTab } from '@codemirror/commands';

const KEYS = ['(', ')', '{', '}', '[', ']', ';', '.', ',', "'", '"', '`', '=', '<', '>', '!', '&', '|', '+', '-', '*', '/', '_'];

class SymbolBar {
  constructor() {
    this.view = null;
    this.enabled = true;
    this.el = null;
    this.hideTimer = null;
  }

  build() {
    if (this.el) return;
    const bar = document.createElement('div');
    bar.className = 'symbol-bar hidden';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', '記号の入力');
    const add = (label, action, cls = '') => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (cls) b.className = cls;
      let start = null;
      let moved = false;
      // スマホ：指を少し動かしたら（横スクロール）押したことにしない
      b.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        start = { x: t.clientX, y: t.clientY };
        moved = false;
      }, { passive: true });
      b.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        if (start && Math.hypot(t.clientX - start.x, t.clientY - start.y) > 8) moved = true;
      }, { passive: true });
      b.addEventListener('touchend', (e) => {
        if (moved) return;
        e.preventDefault(); // フォーカスを外さない・クリックを二重にしない
        action();
      });
      // PC：マウスを押してもフォーカスを外さない
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => action());
      bar.append(b);
    };
    add('Tab', () => this.run((v) => insertTab(v)), 'word');
    for (const k of KEYS) add(k, () => this.insert(k));
    add('↶ 戻す', () => this.run((v) => undo(v)), 'word');
    add('↷ やり直し', () => this.run((v) => redo(v)), 'word');
    document.body.append(bar);
    this.el = bar;
    const vv = window.visualViewport;
    const place = () => this.place();
    if (vv) {
      vv.addEventListener('resize', place);
      vv.addEventListener('scroll', place);
    }
    window.addEventListener('resize', place);
  }

  insert(text) {
    this.run((v) => {
      v.dispatch(v.state.replaceSelection(text), { scrollIntoView: true, userEvent: 'input.type' });
      return true;
    });
  }

  run(fn) {
    if (!this.view) return;
    fn(this.view);
    this.view.focus();
  }

  /** キーボードのすぐ上に置く（iPhone ではキーボードで画面の見える部分が変わるため） */
  place() {
    if (!this.el || this.el.classList.contains('hidden')) return;
    const vv = window.visualViewport;
    const h = this.el.offsetHeight;
    const top = vv ? vv.offsetTop + vv.height - h : window.innerHeight - h;
    this.el.style.top = `${Math.max(0, top)}px`;
  }

  setEnabled(on) {
    this.enabled = on;
    if (!on && this.el) this.el.classList.add('hidden');
  }

  attach(view) {
    clearTimeout(this.hideTimer);
    this.view = view;
    if (!this.enabled) return;
    this.build();
    this.el.classList.remove('hidden');
    this.place();
    // キーボードが出るのを待ってから、もう一度位置を合わせる
    setTimeout(() => this.place(), 300);
  }

  detach(view) {
    if (view && this.view !== view) return;
    this.hideTimer = setTimeout(() => {
      this.view = null;
      if (this.el) this.el.classList.add('hidden');
    }, 120);
  }
}

export const symbolBar = new SymbolBar();
