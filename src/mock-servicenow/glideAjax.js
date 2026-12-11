// 練習用 GlideAjax（SPEC 7-3）。
// callServer(名前, パラメーター) でサーバー側（Script Include）を呼び、
// 結果は 300 ミリ秒ほど遅らせてコールバックに渡す（非同期を体感するため）。

export const AJAX_DELAY_MS = 300;

export function createGlideAjaxClass({ callServer, schedule, log }) {
  return class GlideAjax {
    constructor(processor) {
      this._processor = String(processor);
      this._params = {};
    }

    addParam(name, value) {
      const n = String(name);
      if (n !== 'sysparm_name' && !n.startsWith('sysparm_')) {
        log.note(`（注意）addParam('${n}', …)：パラメーターの名前は「sysparm_」で始めよう。`);
      }
      this._params[n] = value === null || value === undefined ? '' : String(value);
    }

    getXMLAnswer(callback) {
      if (typeof callback !== 'function') {
        log.note('（注意）getXMLAnswer には、答えを受け取る関数（コールバック）を渡そう。');
        return;
      }
      const params = { ...this._params };
      schedule(() => callback(callServer(this._processor, params)), AJAX_DELAY_MS);
    }

    getXML(callback) {
      if (typeof callback !== 'function') return;
      const params = { ...this._params };
      schedule(() => {
        const answer = callServer(this._processor, params);
        callback({ responseXML: { documentElement: { getAttribute: (n) => (n === 'answer' ? answer : null) } } });
      }, AJAX_DELAY_MS);
    }
  };
}
