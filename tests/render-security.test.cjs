const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync(new URL('../index.html', `file://${__filename}`), 'utf8');
const renderer = html.match(/function esc\(s\)[\s\S]*?(?=\nfunction toast\()/);
assert.ok(renderer, 'renderer functions must remain available for regression testing');
const context = {};
vm.runInNewContext(`${renderer[0]}; globalThis.tgRender = tgRender;`, context);

test('quotes in user-authored Markdown URLs cannot escape href attributes', () => {
  const output = context.tgRender('[x](https://safe.example/"onmouseover="x)');
  assert.match(output, /href="https:\/\/safe\.example\/&quot;onmouseover=&quot;x"/);
  assert.doesNotMatch(output, /href="[^"]*"onmouseover=/);
});

test('ordinary Markdown links still render as links', () => {
  assert.equal(
    context.tgRender('[read me](https://example.com/path)'),
    '<a href="https://example.com/path" target="_blank" rel="noopener">read me</a>'
  );
});
