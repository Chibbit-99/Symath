'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const katex = require('../vendor/katex/katex.min.js');
const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
let count = 0;
for (const meta of manifest) {
  const course = JSON.parse(fs.readFileSync(meta.file, 'utf8'));
  assert.equal(course.lessons.length, meta.count, meta.id);
  assert.match(meta.id, /^[\w-]+$/);
  assert.equal(new Set(course.lessons.map(lesson => lesson.id)).size, course.lessons.length, meta.id);
  for (const lesson of course.lessons) {
    assert.match(lesson.id, /^[\w-]+$/);
    assert.ok(!['review', 'resume'].includes(lesson.id), lesson.title);
    assert.ok(lesson.guidedExample.title && lesson.guidedExample.steps.length >= 2 && lesson.check, lesson.title);
    assert.ok(lesson.practice.length >= 20, lesson.title);
    assert.equal(lesson.details.length, 2, lesson.title);
    assert.equal(new Set(lesson.practice.map(question => question.prompt)).size, lesson.practice.length, lesson.title);
    assert.ok(lesson.extensions && lesson.extensions.length > 0, lesson.title + ': missing extension');
    for (const extension of lesson.extensions) {
      const question = extension.question;
      assert.ok(extension.title && extension.text && question.prompt && question.explanation, lesson.title);
      assert.ok(question.choices.length >= 2 && Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.choices.length, lesson.title);
    }
    const activityChecks = (lesson.activities || []).map(activity => activity.check);
    assert.equal(new Set(activityChecks.map(check => check.id)).size, activityChecks.length, lesson.title);
    for (const check of activityChecks) {
      assert.ok(check.id && check.prompt && check.explanation && check.choices.length >= 2, lesson.title);
      assert.ok(Number.isInteger(check.answer) && check.answer >= 0 && check.answer < check.choices.length, lesson.title);
    }
    const structured = lesson.structuredPractice || [];
    assert.equal(new Set(structured.map(task => task.id)).size, structured.length, lesson.title);
    for (const task of structured) {
      assert.ok(task.id && task.prompt && task.explanation, lesson.title);
      assert.ok(['number','inequality','set','pair'].includes(task.kind), lesson.title);
      assert.equal(task.answers.length, ['set','pair'].includes(task.kind) ? 2 : 1, lesson.title);
      assert.ok(task.answers.every(value => /^-?\d+(?:\/\d+)?$/.test(value) && Number(value.split('/')[1] || 1) !== 0), lesson.title);
      if (task.kind === 'inequality') assert.ok(['<','<=','>','>='].includes(task.relation), lesson.title);
    }
    for (const proof of lesson.proofPractice || []) {
      assert.ok(proof.id && proof.title && proof.prompt && proof.steps.length > 0, lesson.title);
      for (const step of proof.steps) {
        assert.ok(step.prompt && step.explanation && step.choices.length >= 2, lesson.title);
        assert.ok(Number.isInteger(step.answer) && step.answer >= 0 && step.answer < step.choices.length, lesson.title);
      }
    }
    for (const task of lesson.curvePractice || []) {
      assert.ok(task.id && task.prompt && task.explanation && Number.isInteger(task.k) && task.k !== 0, lesson.title);
    }
    for (const task of lesson.boxPractice || []) {
      assert.ok(task.id && task.prompt && task.explanation && task.min < task.max, lesson.title);
      assert.equal(task.answer.length, 5, lesson.title);
      assert.ok(task.answer.every((v, i) => Number.isFinite(v) && v >= task.min && v <= task.max && (i === 0 || v >= task.answer[i-1])), lesson.title);
    }
    const algebra = lesson.algebraPractice || [];
    assert.equal(new Set(algebra.map(a => a.id)).size, algebra.length, lesson.title);
    for (const item of algebra) {
      assert.ok(item.id && item.prompt && item.explanation && item.coefficients.length > 0 && item.coefficients.every(Number.isFinite), lesson.title);
    }
    const graphs = lesson.graphPractice || [];
    assert.equal(new Set(graphs.map(g => g.id)).size, graphs.length, lesson.title);
    for (const graph of graphs) {
      assert.ok(graph.id && graph.prompt && graph.explanation, lesson.title);
      assert.ok([graph.a, graph.b, graph.c].every(Number.isFinite) && (graph.a !== 0 || graph.b !== 0), lesson.title);
    }
    const mixedQuestions = lesson.mixedPractice || [];
    assert.equal(new Set(mixedQuestions.map(q => q.id)).size, mixedQuestions.length, lesson.title);
    for (const q of mixedQuestions) {
      assert.ok(q.id && q.prompt && q.explanation && q.choices.length >= 2, lesson.title);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length, lesson.title);
    }
    for (const q of lesson.practice) {
      assert.ok(q.prompt && q.explanation && Number.isFinite(Number(q.answer)), lesson.title);
    }
    for (const text of [lesson.formula, lesson.example, ...lesson.details, ...lesson.guidedExample.steps, lesson.check, ...lesson.extensions.flatMap(e => [e.text, e.question.prompt, e.question.explanation, ...e.question.choices]), ...(lesson.activities || []).flatMap(a => [a.prompt, a.solution, a.check.prompt, a.check.explanation, ...a.check.choices]), ...mixedQuestions.flatMap(q => [q.prompt, q.explanation, ...q.choices]), ...graphs.flatMap(g => [g.prompt, g.explanation]), ...(lesson.boxPractice || []).flatMap(b => [b.prompt, b.explanation]), ...(lesson.curvePractice || []).flatMap(b => [b.prompt, b.explanation]), ...structured.flatMap(t => [t.prompt, t.explanation]), ...(lesson.proofPractice || []).flatMap(p => [p.prompt, ...p.steps.flatMap(s => [s.prompt, s.explanation, ...s.choices])]), ...algebra.flatMap(a => [a.prompt, a.explanation]), ...lesson.practice.flatMap(q => [q.prompt, q.explanation])]) {
      for (const match of text.matchAll(/\\\((.*?)\\\)/gs)) {
        katex.renderToString(match[1], { throwOnError: true, trust: false });
        count++;
      }
    }
  }
}
console.log(`Validated ${manifest.length} topics and ${count} LaTeX expressions.`);
