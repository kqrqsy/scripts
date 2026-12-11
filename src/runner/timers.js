// ユーザーのコードが使うタイマー（setTimeout など）を数えておき、
// 全部終わるまで待てるようにする（GlideAjax のコールバックなど、あとから動く処理のため）。
const realSetTimeout = globalThis.setTimeout.bind(globalThis);
const realClearTimeout = globalThis.clearTimeout.bind(globalThis);
const realSetInterval = globalThis.setInterval.bind(globalThis);
const realClearInterval = globalThis.clearInterval.bind(globalThis);

export function createTimers({ onError }) {
  const active = new Map(); // 自分の番号 → { real, interval }
  let seq = 0;
  let waiters = [];

  const check = () => {
    if (active.size === 0) {
      const ws = waiters;
      waiters = [];
      ws.forEach((w) => w());
    }
  };

  const wrap = (fn, args) => () => {
    try {
      if (typeof fn === 'function') fn(...args);
    } catch (e) {
      onError(e);
    }
  };

  const api = {
    setTimeout(fn, ms = 0, ...args) {
      const id = ++seq;
      const real = realSetTimeout(() => {
        active.delete(id);
        wrap(fn, args)();
        check();
      }, Number(ms) || 0);
      active.set(id, { real, interval: false });
      return id;
    },
    setInterval(fn, ms = 0, ...args) {
      const id = ++seq;
      const real = realSetInterval(wrap(fn, args), Math.max(Number(ms) || 0, 1));
      active.set(id, { real, interval: true });
      return id;
    },
    clearTimeout(id) {
      const t = active.get(id);
      if (!t) return;
      (t.interval ? realClearInterval : realClearTimeout)(t.real);
      active.delete(id);
      check();
    },
  };
  api.clearInterval = api.clearTimeout;

  /** タイマーが全部終わるまで待つ。maxMs を過ぎたら true（待ちきれなかった）を返す */
  async function idle(maxMs) {
    const deadline = Date.now() + maxMs;
    for (;;) {
      // Promise の続き（then）を先に動かす
      await new Promise((r) => realSetTimeout(r, 0));
      if (active.size === 0) return false;
      const left = deadline - Date.now();
      if (left <= 0) return true;
      await Promise.race([
        new Promise((r) => waiters.push(r)),
        new Promise((r) => realSetTimeout(r, left)),
      ]);
    }
  }

  function clearAll() {
    for (const t of active.values()) (t.interval ? realClearInterval : realClearTimeout)(t.real);
    active.clear();
    check();
  }

  return { api, idle, clearAll, schedule: api.setTimeout };
}
