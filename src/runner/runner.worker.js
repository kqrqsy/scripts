// コードを動かす Web Worker（SPEC 6-3）。
// 実行のたびに新しく作られ、終わったら（または2秒たったら）止められる。
// Worker の中からは画面の部品（DOM）を触れない。
import { execute } from './engine.js';

const post = self.postMessage.bind(self);

// （安全対策）ユーザーのコードから、通信やほかのスクリプトの読み込みをできなくしておく
for (const name of ['fetch', 'XMLHttpRequest', 'importScripts', 'WebSocket', 'EventSource', 'indexedDB', 'caches', 'postMessage']) {
  try {
    Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false });
  } catch {
    // 消せないものはそのまま
  }
}

const MAX_STREAM = 300;

self.onmessage = async (e) => {
  post({ type: 'start' });
  let streamed = 0;
  const result = await execute(e.data, {
    // 途中で止められても、そこまでの出力を見せられるように、少しずつ送る
    onLog: (entry) => {
      if (streamed++ < MAX_STREAM) post({ type: 'log', entry });
    },
  });
  post({ type: 'done', result });
};
