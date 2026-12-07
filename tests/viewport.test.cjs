const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const html = readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function load({ viewport = true, touch = true } = {}) {
  const properties = {};
  const nodes = new Map();
  const element = () => ({
    style: { setProperty: (key, value) => properties[key] = value },
    dataset: {}, listeners: {}, children: [], value: '', scrollHeight: 900, scrollTop: 0,
    addEventListener(event, callback) { this.listeners[event] = callback; },
    setAttribute() {}, insertAdjacentHTML() {},
    appendChild(child) { this.children.push(child); },
    focus() { document.activeElement = this; },
  });
  const document = {
    documentElement: element(), body: element(), activeElement: null,
    getElementById(id) { if (!nodes.has(id)) nodes.set(id, element()); return nodes.get(id); },
    createElement: element,
  };
  const visualViewport = Object.assign(element(), { height: 740, offsetTop: 0, scale: 1 });
  const window = Object.assign(element(), {
    innerHeight: 800, visualViewport: viewport ? visualViewport : undefined,
    setInterval() {}, matchMedia: () => ({ matches: !touch }),
  });
  vm.runInNewContext(script, {
    document, window, Intl, Date,
    localStorage: { getItem() {}, setItem() {} },
    getSelection: () => ({ toString: () => '' }),
  });
  return { properties, nodes, document, window, visualViewport };
}

test('terminal follows the visible area when a keyboard shrinks and pans it', () => {
  const app = load();
  assert.equal(app.properties['--app-height'], '740px');
  app.nodes.get('input').focus();
  Object.assign(app.visualViewport, { height: 320, offsetTop: 110 });
  app.visualViewport.listeners.resize();
  assert.equal(app.properties['--app-height'], '320px');
  assert.equal(app.properties['--app-top'], '110px');
  assert.equal(app.nodes.get('body').scrollTop, 900);
  Object.assign(app.visualViewport, { height: 740, offsetTop: 0 });
  app.visualViewport.listeners.resize();
  assert.equal(app.properties['--app-height'], '740px');
  assert.equal(app.properties['--app-top'], '0px');
});

test('viewport panning is followed but pinch zoom does not relayout the page', () => {
  const app = load();
  app.visualViewport.offsetTop = 90;
  app.visualViewport.listeners.scroll();
  assert.equal(app.properties['--app-top'], '90px');
  Object.assign(app.visualViewport, { scale: 2, height: 200 });
  app.visualViewport.listeners.resize();
  assert.equal(app.properties['--app-height'], '740px');
});

test('older webviews fall back to window resizing', () => {
  const app = load({ viewport: false });
  assert.equal(app.properties['--app-height'], '800px');
  app.window.innerHeight = 350;
  app.window.listeners.resize();
  assert.equal(app.properties['--app-height'], '350px');
});

test('mobile loading and command buttons do not force the keyboard open', () => {
  const app = load();
  assert.notEqual(app.document.activeElement, app.nodes.get('input'));
  app.nodes.get('guide').children[0].listeners.click();
  assert.notEqual(app.document.activeElement, app.nodes.get('input'));
});

test('desktop retains automatic input focus', () => {
  const app = load({ touch: false });
  assert.equal(app.document.activeElement, app.nodes.get('input'));
});
