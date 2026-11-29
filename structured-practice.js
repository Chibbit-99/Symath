'use strict';

let structuredDone = {};
try { structuredDone = JSON.parse(localStorage.getItem('mathsStructuredPracticeV1') || '{}') || {}; } catch (error) { structuredDone = {}; }

function renderStructuredPractice(lesson, lessonKey) {
  if (!lesson.structuredPractice?.length) return '';
  const saved = structuredDone[lessonKey] || {};
  return `<section class="structured-practice"><h3>Enter the complete answer</h3>
    <p>Use numbers or fractions, such as −3/2. For two solutions, enter one in each box in either order. Coordinate pairs are ordered.</p>
    ${lesson.structuredPractice.map((task,index) => {
      const previous=Array.isArray(saved[task.id]) ? saved[task.id] : null;
      const disabled=previous?'disabled':'';
      const inputs=task.answers.map((answer,i) => {
        const label=task.kind==='pair' ? (i===0?'x-coordinate':'y-coordinate') : task.kind==='set' ? `Solution ${i+1}` : task.kind==='inequality' ? 'Boundary value' : 'Answer';
        return `<label>${label}<input type="text" inputmode="text" autocomplete="off" name="answer-${i}" value="${esc(previous?.[i] || '')}" required ${disabled}></label>`;
      }).join('');
      const select=task.kind==='inequality'?`<label>Relation to x<select name="relation" required ${disabled}>
        <option value="">Choose</option>${[['<','<'],['<=','≤'],['>','>'],['>=','≥']].map(([value,label]) => `<option value="${esc(value)}" ${previous?.[task.answers.length]===value?'selected':''}>${label}</option>`).join('')}
        </select></label>`:'';
      return `<form class="structured-task" data-structured-index="${index}"><strong>${mathText(task.prompt)}</strong>
        <div class="structured-fields">${select}${inputs}</div>
        <button class="primary" type="submit" ${disabled}>${previous?'Correct ✓':'Check answer'}</button>
        <div class="feedback structured-feedback ${previous?'good':''}" role="status" aria-live="polite">${previous?'Correct. '+mathText(task.explanation):''}</div>
      </form>`;
    }).join('')}</section>`;
}

function initializeStructuredPractice(lesson, lessonKey) {
  document.querySelectorAll('.structured-task').forEach(form => {
    const task=lesson.structuredPractice[Number(form.dataset.structuredIndex)];
    const feedback=form.querySelector('.structured-feedback');
    form.addEventListener('submit',event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const raw=task.answers.map((_,i)=>form.elements.namedItem(`answer-${i}`).value.trim());
      const actual=raw.map(numeric),expected=task.answers.map(numeric);
      if (actual.some(value=>!Number.isFinite(value))) {
        feedback.className='feedback structured-feedback bad';feedback.textContent='Enter a number or fraction in each box, with a non-zero denominator.';return;
      }
      const close=(a,b)=>Math.abs(a-b)<1e-8;
      const actualValues=task.kind==='set'?[...actual].sort((a,b)=>a-b):actual;
      const expectedValues=task.kind==='set'?[...expected].sort((a,b)=>a-b):expected;
      const relation=task.kind==='inequality'?form.elements.namedItem('relation').value:null;
      const correct=actualValues.every((value,i)=>close(value,expectedValues[i])) && (task.kind!=='inequality'||relation===task.relation);
      feedback.className='feedback structured-feedback '+(correct?'good':'bad');
      if(!correct){feedback.textContent='Not quite. Check all parts of your answer and try again.';return;}
      feedback.innerHTML='Correct. '+mathText(task.explanation);
      form.querySelectorAll('input,select,button').forEach(field=>field.disabled=true);
      form.querySelector('button').textContent='Correct ✓';
      if(!structuredDone[lessonKey]) structuredDone[lessonKey]={};
      structuredDone[lessonKey][task.id]=relation?[...raw,relation]:raw;
      try {localStorage.setItem('mathsStructuredPracticeV1',JSON.stringify(structuredDone));} catch(error) { /* Retain progress for this visit. */ }
    });
  });
}
