// 画面側から、コードを Web Worker で動かす（SPEC 6-3）。
// ・実行のたびに新しい Worker を作る
// ・2秒たっても終わらなければ worker.terminate() で止める
export const TIMEOUT_MS = 2000;
export const TIMEOUT_MESSAGE = '2秒以内に終わりませんでした。無限ループになっていないか確認しよう';

export function runInWorker(req, { timeoutMs = TIMEOUT_MS } = {}) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' });
    const streamed = [];
    let finished = false;
    let timer = null;

    const finish = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      clearTimeout(loadTimer);
      worker.terminate();
      resolve(result);
    };
    const timedOut = () =>
      finish({
        timedOut: true,
        logs: streamed,
        messages: [],
        error: { name: '時間切れ', message: TIMEOUT_MESSAGE, line: null, hint: null },
      });

    // Worker の読み込みに失敗したとき用（10秒）
    const loadTimer = setTimeout(() => finish({ logs: [], messages: [], error: { name: 'Error', message: 'コードを動かす準備ができませんでした。アプリを開き直してください。', line: null } }), 10000);

    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'start') {
        clearTimeout(loadTimer);
        timer = setTimeout(timedOut, timeoutMs);
      } else if (m.type === 'log') {
        streamed.push(m.entry);
      } else if (m.type === 'done') {
        finish(m.result);
      }
    };
    worker.onerror = (e) => {
      e.preventDefault?.();
      finish({ logs: streamed, messages: [], error: { name: 'Error', message: e.message || 'コードを動かせませんでした', line: null } });
    };
    worker.postMessage(req);
  });
}
