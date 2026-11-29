'use strict';

function renderProofPractice(lesson) {
  if (!lesson.proofPractice?.length) return '';
  return `<section class="proof-practice"><h3>Build a proof</h3>
    <p>Choose a justified step before moving to the next. These guided proofs check the choices shown.</p>
    ${lesson.proofPractice.map((proof,index) => `<section class="proof-task" data-proof-index="${index}">
      <h4>${mathText(proof.title)}</h4><p>${mathText(proof.prompt)}</p>
      <div class="proof-steps"></div><div class="proof-progress" role="status" aria-live="polite"></div>
      <button class="graph-reset proof-restart" type="button">Restart proof</button>
    </section>`).join('')}</section>`;
}

function initializeProofPractice(lesson) {
  document.querySelectorAll('.proof-task').forEach(container => {
    const proof = lesson.proofPractice[Number(container.dataset.proofIndex)];
    const steps = container.querySelector('.proof-steps');
    const progress = container.querySelector('.proof-progress');
    let completed = 0;
    function draw() {
      steps.innerHTML = proof.steps.slice(0, completed + 1).map((step,index) => {
        const done = index < completed;
        return `<fieldset class="proof-step" data-proof-step="${index}"><legend>${index+1}. ${mathText(step.prompt)}</legend>
          <div class="choices">${step.choices.map((choice,i) => `<button type="button" class="choice ${done && i===step.answer?'selected':''}" data-proof-choice="${i}" ${done?'disabled':''}>${mathText(choice)}</button>`).join('')}</div>
          <div class="feedback ${done?'good':''}" role="status" aria-live="polite">${done?'Correct. '+mathText(step.explanation):''}</div></fieldset>`;
      }).join('');
      progress.textContent = completed === proof.steps.length ? 'Proof complete.' : `${completed} of ${proof.steps.length} steps complete.`;
      const active = steps.querySelector(`[data-proof-step="${completed}"]`);
      if (!active) return;
      active.querySelectorAll('[data-proof-choice]').forEach(button => button.addEventListener('click', () => {
        if (Number(button.dataset.proofChoice) !== proof.steps[completed].answer) {
          const feedback=active.querySelector('.feedback');feedback.className='feedback bad';feedback.textContent='Not quite. Check the information given and try again.';return;
        }
        completed++; draw();
        const next=steps.querySelector(`[data-proof-step="${completed}"] legend`);
        if(next){next.setAttribute('tabindex','-1');next.focus({preventScroll:true});}
      }));
    }
    container.querySelector('.proof-restart').addEventListener('click',()=>{completed=0;draw()});
    draw();
  });
}
