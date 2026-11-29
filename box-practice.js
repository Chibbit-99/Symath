'use strict';

function renderBoxPractice(lesson) {
  if (!lesson.boxPractice?.length) return '';
  return `<section class="box-practice"><h3>Build a box plot</h3>
    ${lesson.boxPractice.map((task, index) => `<section class="box-task" data-box-index="${index}">
      <p>${mathText(task.prompt)}</p>
      <form class="box-form"><div class="box-fields">
        ${['Minimum','Q1','Median','Q3','Maximum'].map((label, i) => `<label for="box-${index}-${i}">${label}<input id="box-${index}-${i}" type="number" min="${task.min}" max="${task.max}" step="0.5" required></label>`).join('')}
      </div><button class="primary" type="submit">Check box plot</button> <button type="reset" class="graph-reset">Clear</button></form>
      <svg class="box-graph" viewBox="0 0 480 150" role="img" aria-label="Box plot preview. Enter a five-number summary to draw the plot."></svg>
      <div class="feedback box-feedback" role="status" aria-live="polite"></div>
    </section>`).join('')}
  </section>`;
}

function initializeBoxPractice(lesson) {
  document.querySelectorAll('.box-task').forEach(container => {
    const task=lesson.boxPractice[Number(container.dataset.boxIndex)], form=container.querySelector('form'), svg=container.querySelector('svg'), feedback=container.querySelector('.box-feedback');
    const fields=Array.from(form.querySelectorAll('input')), ns='http://www.w3.org/2000/svg';
    function add(tag,attrs,text) {const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);if(text!==undefined)node.textContent=text;svg.appendChild(node);}
    const x=value=>40+(value-task.min)/(task.max-task.min)*400;
    function currentValues() {
      if (fields.some(field=>field.value==='' || !field.validity.valid)) return null;
      const values=fields.map(field=>Number(field.value));
      return values.every((value,i)=>i===0 || value>=values[i-1]) ? values : null;
    }
    function draw() {
      svg.replaceChildren();
      add('line',{x1:40,y1:115,x2:440,y2:115,stroke:'#505b70','stroke-width':2});
      for(let v=task.min;v<=task.max;v++){
        add('line',{x1:x(v),y1:111,x2:x(v),y2:119,stroke:'#505b70'});
        add('text',{x:x(v),y:135,'text-anchor':'middle','font-size':12,fill:'#505b70'},String(v));
      }
      const v=currentValues();
      if(!v)return;
      add('line',{x1:x(v[0]),y1:65,x2:x(v[1]),y2:65,stroke:'#7258df','stroke-width':3});
      add('line',{x1:x(v[3]),y1:65,x2:x(v[4]),y2:65,stroke:'#7258df','stroke-width':3});
      for(const endpoint of [v[0],v[4]])add('line',{x1:x(endpoint),y1:50,x2:x(endpoint),y2:80,stroke:'#7258df','stroke-width':3});
      add('rect',{x:x(v[1]),y:40,width:x(v[3])-x(v[1]),height:50,fill:'#e8e2ff',stroke:'#7258df','stroke-width':3});
      add('line',{x1:x(v[2]),y1:40,x2:x(v[2]),y2:90,stroke:'#7258df','stroke-width':3});
    }
    function clearFeedback(){feedback.className='feedback box-feedback';feedback.textContent='';}
    form.addEventListener('input',()=>{clearFeedback();draw()});
    form.addEventListener('reset',()=>{clearFeedback();setTimeout(draw,0)});
    form.addEventListener('submit',event=>{
      event.preventDefault();if(!form.reportValidity())return;
      const values=currentValues();
      if(!values){feedback.className='feedback bad box-feedback';feedback.textContent='Enter the five values in order from minimum to maximum.';return;}
      const correct=values.every((value,i)=>Math.abs(value-task.answer[i])<1e-9);
      feedback.className='feedback '+(correct?'good':'bad')+' box-feedback';
      feedback.innerHTML=correct?'Correct. '+mathText(task.explanation):'At least one value is incorrect. Check the ordered data and the quartile convention.';
    });
    draw();
  });
}
