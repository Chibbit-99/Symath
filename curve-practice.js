'use strict';

function renderCurvePractice(lesson) {
  if (!lesson.curvePractice?.length) return '';
  return `<section class="curve-practice"><h3>Plot points on an inverse-variation curve</h3>
    <p>Select three grid intersections or enter coordinates. The app checks the points; sketch the smooth curve separately.</p>
    ${lesson.curvePractice.map((task,index) => `<section class="curve-task" data-curve-index="${index}"><h4>${mathText(task.prompt)}</h4>
      <svg class="curve-grid" viewBox="0 0 360 360" role="img" aria-label="Grid from zero to six on both axes. Select three points or enter the coordinates below."></svg>
      <form class="curve-form"><div class="curve-fields">${[1,2,3].map(n => `<label>Point ${n}, x <input name="x${n}" type="number" min="0" max="6" step="1" required></label><label>Point ${n}, y <input name="y${n}" type="number" min="0" max="6" step="1" required></label>`).join('')}</div>
        <button type="submit" class="primary">Check points</button> <button type="reset" class="graph-reset">Clear points</button></form>
      <div class="feedback curve-feedback" role="status" aria-live="polite"></div>
    </section>`).join('')}</section>`;
}

function initializeCurvePractice(lesson) {
  const ns = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('.curve-task').forEach(container => {
    const task=lesson.curvePractice[Number(container.dataset.curveIndex)], svg=container.querySelector('svg'), form=container.querySelector('form'), feedback=container.querySelector('.curve-feedback');
    const fields=Array.from(form.querySelectorAll('input'));let points=[];
    const xy=(x,y)=>[30+x*50,330-y*50];
    function add(tag,attrs,text){const node=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);if(text!==undefined)node.textContent=text;svg.appendChild(node)}
    function draw(){svg.replaceChildren();add('rect',{x:0,y:0,width:360,height:360,fill:'transparent'});for(let n=0;n<=6;n++){
      const [px,py]=xy(n,n);add('line',{x1:px,y1:30,x2:px,y2:330,stroke:n===0?'#556079':'#e2dff2','stroke-width':n===0?2:1});add('line',{x1:30,y1:py,x2:330,y2:py,stroke:n===0?'#556079':'#e2dff2','stroke-width':n===0?2:1});
      add('text',{x:px,y:348,'text-anchor':'middle','font-size':12,fill:'#4c5363'},String(n));if(n>0)add('text',{x:20,y:py+4,'text-anchor':'end','font-size':12,fill:'#4c5363'},String(n));
    }points.forEach(([x,y])=>{const [cx,cy]=xy(x,y);add('circle',{cx,cy,r:6,fill:'#7258df'})})}
    function clearFeedback(){feedback.className='feedback curve-feedback';feedback.textContent=''}
    function sync(){fields.forEach((field,i)=>{field.value=points[Math.floor(i/2)]?.[i%2]??''})}
    svg.addEventListener('click',event=>{const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;const c=p.matrixTransform(svg.getScreenCTM().inverse());if(c.x<5||c.x>355||c.y<5||c.y>355)return;if(points.length===3)points=[];points.push([Math.max(0,Math.min(6,Math.round((c.x-30)/50))),Math.max(0,Math.min(6,Math.round((330-c.y)/50)))]);sync();clearFeedback();draw()});
    form.addEventListener('input',()=>{clearFeedback();points=[];for(let i=0;i<fields.length;i+=2){if(fields[i].value===''||fields[i+1].value==='')continue;const x=Number(fields[i].value),y=Number(fields[i+1].value);if(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<=6&&y>=0&&y<=6)points.push([x,y])}draw()});
    form.addEventListener('reset',()=>{points=[];clearFeedback();draw()});
    form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity()||points.length!==3)return;
      if(new Set(points.map(([x])=>x)).size!==3){feedback.className='feedback bad curve-feedback';feedback.textContent='Choose three different x-coordinates.';return}
      const correct=points.every(([x,y])=>x>0&&x*y===task.k);feedback.className='feedback '+(correct?'good':'bad')+' curve-feedback';feedback.innerHTML=correct?'Correct. '+mathText(task.explanation):'At least one point is not on the curve. Check each value of x and y and try again.';
    });
    draw();
  });
}
