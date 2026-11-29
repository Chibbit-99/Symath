'use strict';

// These exercises accept polynomials in x, including factors and division by
// non-zero numeric constants. They do not accept variable denominators.
function parsePolynomial(source) {
  if (source.length > 160) throw new Error('Use an expression shorter than 160 characters.');
  const input = source.toLowerCase().replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/\s+/g, '');
  const tokens = input.match(/(?:\d+(?:\.\d*)?|\.\d+)|[x()+*/^\-]/g) || [];
  if (!tokens.length || tokens.join('') !== input || tokens.length > 100) throw new Error('Use numbers, x, parentheses, +, −, *, / and ^.');
  let cursor = 0;
  const trim = poly => { while (poly.length > 1 && poly.at(-1) === 0) poly.pop(); return poly; };
  function add(a, b, sign = 1) { return trim(Array.from({length:Math.max(a.length,b.length)}, (_, i) => (a[i] || 0) + sign * (b[i] || 0))); }
  function multiply(a, b) {
    if (a.length + b.length - 2 > 6) throw new Error('Use a polynomial of degree at most 6.');
    const result = Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) result[i+j] += a[i] * b[j];
    if (result.some(value => !Number.isFinite(value) || Math.abs(value) > 1e12)) throw new Error('The coefficients are too large.');
    return trim(result);
  }
  function atom() {
    const token = tokens[cursor++];
    if (token === 'x') return [0,1];
    if (token === '(') {
      const result = expression();
      if (tokens[cursor++] !== ')') throw new Error('Check your parentheses.');
      return result;
    }
    if (token && /^(?:\d|\.)/.test(token)) {
      const value = Number(token);
      if (!Number.isFinite(value) || Math.abs(value) > 1e12) throw new Error('The number is too large.');
      return [value];
    }
    throw new Error('Expected a number, x or a bracket.');
  }
  function power() {
    let result = atom();
    if (tokens[cursor] === '^') {
      cursor++;
      const exponentToken = tokens[cursor++];
      if (!/^\d+$/.test(exponentToken || '') || Number(exponentToken) > 6) throw new Error('Use a whole-number exponent from 0 to 6.');
      let expanded = [1];
      for (let i = 0; i < Number(exponentToken); i++) expanded = multiply(expanded, result);
      result = expanded;
    }
    return result;
  }
  function unary() {
    if (tokens[cursor] === '+') { cursor++; return unary(); }
    if (tokens[cursor] === '-') { cursor++; return multiply([-1], unary()); }
    return power();
  }
  function term() {
    let result = unary();
    while (cursor < tokens.length) {
      const token = tokens[cursor];
      if (token === '*') { cursor++; result = multiply(result, unary()); }
      else if (token === '/') {
        cursor++;
        const divisor = unary();
        if (divisor.length !== 1 || divisor[0] === 0) throw new Error('Divide only by a non-zero number.');
        result = result.map(value => value / divisor[0]);
      } else if (token === '(' || token === 'x' || /^(?:\d|\.)/.test(token)) result = multiply(result, unary());
      else break;
    }
    return result;
  }
  function expression() {
    let result = term();
    while (tokens[cursor] === '+' || tokens[cursor] === '-') {
      const operator = tokens[cursor++];
      result = add(result, term(), operator === '+' ? 1 : -1);
    }
    return result;
  }
  const result = expression();
  if (cursor !== tokens.length) throw new Error('Check the operators and parentheses.');
  return result;
}

function renderAlgebraPractice(lesson) {
  if (!lesson.algebraPractice?.length) return '';
  return `<section class="algebra-practice"><h3>Write an algebraic expression</h3>
    <p>Use x, numbers, brackets and +, −, *, / or ^. For example, enter <code>3(x+2)</code> or <code>x^2+5x+6</code>. Division must be by a non-zero number. Equivalent expanded or factorised expressions are accepted.</p>
    ${lesson.algebraPractice.map((task,index) => `<form class="algebra-task" data-algebra-index="${index}">
      <label for="algebra-answer-${index}">${mathText(task.prompt)}</label>
      <div class="algebra-controls"><input id="algebra-answer-${index}" type="text" autocomplete="off" required><button class="primary" type="submit">Check expression</button></div>
      <div class="feedback algebra-feedback" role="status" aria-live="polite"></div>
    </form>`).join('')}</section>`;
}

function initializeAlgebraPractice(lesson) {
  document.querySelectorAll('.algebra-task').forEach(form => {
    const task = lesson.algebraPractice[Number(form.dataset.algebraIndex)];
    const feedback = form.querySelector('.algebra-feedback');
    form.addEventListener('submit', event => {
      event.preventDefault();
      try {
        const result = parsePolynomial(form.querySelector('input').value);
        const expected = task.coefficients;
        const correct = Array.from({length:Math.max(result.length, expected.length)}, (_, i) => Math.abs((result[i] || 0) - (expected[i] || 0)) <= 1e-9 * Math.max(1, Math.abs(expected[i] || 0))).every(Boolean);
        feedback.className = 'feedback algebra-feedback ' + (correct ? 'good' : 'bad');
        feedback.innerHTML = correct ? 'Correct. ' + mathText(task.explanation) : 'That expression is not equivalent. Try again.';
      } catch (error) {
        feedback.className = 'feedback algebra-feedback bad';
        feedback.textContent = error.message;
      }
    });
  });
}
