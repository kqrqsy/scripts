// 練習用 Script Include の部品（SPEC 7-3）：Class.create()、Object.extendsObject、AbstractAjaxProcessor

export const Class = {
  create() {
    return function () {
      if (typeof this.initialize === 'function') this.initialize.apply(this, arguments);
    };
  },
};

/** Object.extendsObject(親, { ... }) を使えるようにする */
export function ensureExtendsObject() {
  if (typeof Object.extendsObject === 'function') return;
  Object.defineProperty(Object, 'extendsObject', {
    configurable: true,
    writable: true,
    value(parent, props) {
      const proto = Object.create(parent && parent.prototype ? parent.prototype : Object.prototype);
      return Object.assign(proto, props);
    },
  });
}

/** 練習用 AbstractAjaxProcessor（クライアントから呼べる Script Include の親） */
export function createAbstractAjaxProcessor() {
  const AbstractAjaxProcessor = Class.create();
  AbstractAjaxProcessor.prototype = {
    initialize(request, responseXML, gc) {
      this.request = request;
      this.responseXML = responseXML;
      this.gc = gc;
    },
    getParameter(name) {
      return this.request ? this.request.getParameter(name) : null;
    },
    type: 'AbstractAjaxProcessor',
  };
  return AbstractAjaxProcessor;
}

/** Script Include の名前として使えるか（JavaScript の名前として正しいか） */
export function isValidIncludeName(name) {
  return /^[A-Za-z_$][\w$]*$/.test(String(name || ''));
}

/** コードの中の「var 名前 = Class.create()」の名前を探す（エラーの説明用） */
export function findClassName(code) {
  const m = String(code || '').match(/(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*Class\.create\s*\(/);
  return m ? m[1] : null;
}
