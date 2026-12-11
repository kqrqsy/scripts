// ミニ問題（選択式・穴埋め・並べ替え）。SPEC 3
// 間違えたら解説を表示して、もう一度挑戦できる（減点なし）
// 選択式・穴埋めの選択肢と、並べ替えの行は、表示のたびに並べ替える
import { h, clear, richText } from './dom.js';
import { highlightedCode } from '../editor/highlight.js';

/** 0〜n-1 を混ぜた並び。avoid（正解の並び）と同じにならないようにする */
function shuffled(n, avoid) {
  const idx = [...Array(n).keys()];
  for (let tries = 0; tries < 20; tries++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    if (!avoid || n < 2 || idx.some((v, i) => v !== avoid[i])) break;
  }
  return idx;
}

/** 穴埋めのコード：___ の部分を、選んだ答えの表示に置き換える */
function fillCode(code, chosen) {
  const pre = h('pre', { class: 'code wrap' });
  const parts = String(code).split('___');
  parts.forEach((p, i) => {
    pre.append(p);
    if (i < parts.length - 1) pre.append(h('span', { class: 'blank' }, chosen ?? '　'));
  });
  return pre;
}

/**
 * ミニ問題1問を表示する。onCorrect() は正解したときに呼ばれる。
 * 戻り値：要素
 */
export function renderMini(mini, { onCorrect } = {}) {
  const root = h('div', { class: 'mini' });
  let solved = false;

  const showExplain = (ok) => {
    root.querySelectorAll('.explain').forEach((e) => e.remove());
    root.append(h('div', { class: `explain ${ok ? 'ok' : 'ng'}` },
      h('b', null, ok ? '⭕ 正解！' : '❌ ちがいます。解説を読んで、もう一度挑戦しよう'),
      richText(mini.explain || '')));
    if (ok && !solved) {
      solved = true;
      if (onCorrect) onCorrect();
    }
  };

  const draw = () => {
    clear(root);
    root.append(richText(mini.q));
    if (mini.type === 'choice' || mini.type === 'fill') {
      if (mini.type === 'choice' && mini.code) root.append(highlightedCode(mini.code, { wrap: true }));
      const codeSlot = h('div');
      if (mini.type === 'fill') codeSlot.append(fillCode(mini.code, null));
      root.append(codeSlot);
      const opts = h('div', { class: 'opts' });
      // 選択肢は毎回並べ替えて出す（正解の位置を覚えてしまわないように）
      shuffled(mini.options.length, null).forEach((i) => {
        const o = mini.options[i];
        const b = h('button', {
          class: `opt${mini.type === 'fill' || mini.mono ? ' mono' : ''}`,
          onclick: () => {
            if (solved) return;
            const ok = i === mini.answer;
            opts.querySelectorAll('.opt').forEach((x) => x.classList.remove('right', 'wrong'));
            b.classList.add(ok ? 'right' : 'wrong');
            if (mini.type === 'fill') clear(codeSlot).append(fillCode(mini.code, o));
            if (ok) opts.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
            showExplain(ok);
          },
        }, o);
        opts.append(b);
      });
      root.append(opts);
    } else if (mini.type === 'order') {
      const order = shuffled(mini.lines.length, mini.answerOrder);
      const picked = [];
      const area = h('div', { class: 'order-area' });
      const pool = h('div', { class: 'opts' });
      const check = h('button', { class: 'btn primary block', disabled: true }, 'こたえる');
      const reset = h('button', { class: 'btn small ghost' }, 'やり直す');
      const refresh = () => {
        clear(area);
        picked.forEach((li, k) => area.append(h('button', {
          class: 'order-line',
          onclick: () => {
            if (solved) return;
            picked.splice(k, 1);
            refresh();
          },
        }, h('span', { class: 'n' }, String(k + 1)), mini.lines[li])));
        clear(pool);
        order.filter((li) => !picked.includes(li)).forEach((li) => pool.append(h('button', {
          class: 'order-line',
          onclick: () => {
            if (solved) return;
            picked.push(li);
            refresh();
          },
        }, mini.lines[li])));
        check.disabled = solved || picked.length !== mini.lines.length;
      };
      check.addEventListener('click', () => {
        const ok = picked.every((li, k) => li === mini.answerOrder[k]);
        showExplain(ok);
        if (!ok) {
          picked.length = 0;
          refresh();
        } else {
          check.disabled = true;
          reset.disabled = true;
        }
      });
      reset.addEventListener('click', () => {
        if (solved) return;
        picked.length = 0;
        refresh();
      });
      root.append(h('div', { class: 'small muted' }, '下の行を、上から実行される順にタップしよう'), area, pool, h('div', { class: 'row between', style: { marginTop: '10px' } }, reset, check));
      refresh();
    }
  };
  draw();
  return root;
}
