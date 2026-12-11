// 練習用 gs（GlideSystem）。SPEC 7-2
// log: { add(level, text) }、messages: 画面上部のメッセージを入れる配列

/** gs.info('こんにちは {0}', name) のような {0} {1} の置き換え */
function fill(msg, args) {
  let s = String(msg);
  args.forEach((a, i) => {
    s = s.split(`{${i}}`).join(String(a));
  });
  return s;
}

export function createGs({ log, messages, userId = 'u001' }) {
  return {
    info: (msg, ...args) => log.add('info', fill(msg, args)),
    warn: (msg, ...args) => log.add('gswarn', fill(msg, args)),
    error: (msg, ...args) => log.add('gserror', fill(msg, args)),
    debug: (msg, ...args) => log.add('info', fill(msg, args)),
    print: (msg) => log.add('info', String(msg)),
    log: (msg) => log.add('info', String(msg)),
    addInfoMessage: (msg) => messages.push({ type: 'info', text: String(msg) }),
    addErrorMessage: (msg) => messages.push({ type: 'error', text: String(msg) }),
    nil: (v) => v === null || v === undefined || v === '' || (typeof v === 'object' && v !== null && String(v) === ''),
    getUserID: () => userId,
  };
}
