'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('algebra-practice.js', 'utf8'), context);
const parse = expression => Array.from(context.parsePolynomial(expression));
assert.deepEqual(parse('(x+2)(x+3)'), [6,5,1]);
assert.deepEqual(parse('-x^2+5x+6'), [6,5,-1]);
assert.deepEqual(parse('3(x+2)'), [6,3]);
assert.ok(Math.abs(parse('x/2+x/3')[1] - 5/6) < 1e-12);
for (const invalid of ['1/x', 'x/0', 'alert(1)', '1/(0.0000000000001x+1)', 'x^7', 'x+', '']) {
  assert.throws(() => parse(invalid), undefined, invalid);
}
console.log('Polynomial parser checks passed.');
