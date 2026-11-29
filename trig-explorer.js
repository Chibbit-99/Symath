'use strict';

function renderTrigExplorer(lesson) {
  if (!lesson.trigExplorer) return '';
  return `<section class="explorer"><h3>Explore the trigonometric graphs</h3>
    <p>Move the angle to compare sine, cosine and tangent. Tangent is undefined where cosine is zero.</p>
    <svg class="trig-graph" viewBox="0 0 500 260" role="img" aria-label="Graphs of sine, cosine and tangent in degrees from zero to 360, with dashed vertical asymptotes at 90 and 270 degrees."></svg>
    <div class="trig-legend"><span>● sin θ</span><span>● cos θ</span><span>● tan θ</span></div>
    <label for="trig-angle">Angle in degrees: <output id="trig-angle-output">45°</output></label>
    <input id="trig-angle" type="range" min="0" max="360" step="1" value="45">
    <div class="trig-values" aria-live="polite"></div>
  </section>`;
}

function initializeTrigExplorer(lesson) {
  if (!lesson.trigExplorer) return;
  const svg = document.querySelector('.trig-graph');
  const slider = document.getElementById('trig-angle');
  const output = document.getElementById('trig-angle-output');
  const values = document.querySelector('.trig-values');
  const ns = 'http://www.w3.org/2000/svg';
  const x = angle => 40 + angle * 1.2;
  const y = value => 130 - value * 30;
  const palette = {sin:'#6549cb', cos:'#b35724', tan:'#197b66'};
  function add(tag, attrs, label) {
    const element = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    if (label !== undefined) element.textContent = label;
    svg.appendChild(element);
    return element;
  }
  function draw() {
    const angle = Number(slider.value);
    svg.replaceChildren();
    for (const value of [-3,-2,-1,0,1,2,3]) {
      add('line', {x1:40,y1:y(value),x2:472,y2:y(value),stroke:value===0?'#596278':'#e4e2ef'});
      add('text', {x:32,y:y(value)+4,'text-anchor':'end','font-size':11,fill:'#4d5462'}, String(value));
    }
    for (const degree of [0,90,180,270,360]) {
      add('line',{x1:x(degree),y1:40,x2:x(degree),y2:220,stroke:degree===90||degree===270?'#aab0c0':'#e4e2ef','stroke-dasharray':degree===90||degree===270?'5 4':'none'});
      add('text',{x:x(degree),y:239,'text-anchor':'middle','font-size':11,fill:'#4d5462'},degree+'°');
    }
    for (const [name, fn] of [['sin', Math.sin],['cos', Math.cos],['tan', Math.tan]]) {
      let path = '', drawing = false;
      for (let degree = 0; degree <= 360; degree++) {
        const radians = degree * Math.PI / 180;
        const value = fn(radians);
        const valid = Number.isFinite(value) && Math.abs(value) <= 3 && (name !== 'tan' || Math.abs(Math.cos(radians)) > 1e-8);
        if (!valid) { drawing = false; continue; }
        path += (drawing ? ' L ' : ' M ') + x(degree).toFixed(2) + ' ' + y(value).toFixed(2);
        drawing = true;
      }
      add('path',{d:path,fill:'none',stroke:palette[name],'stroke-width':2.5});
    }
    add('line',{x1:x(angle),y1:40,x2:x(angle),y2:220,stroke:'#333','stroke-width':1.5});
    const radians=angle*Math.PI/180, sin=Math.sin(radians), cos=Math.cos(radians);
    const undefinedTan = Math.abs(cos) < 1e-10;
    const tan = undefinedTan ? null : Math.tan(radians);
    for (const [name,value] of [['sin',sin],['cos',cos],['tan',tan]]) {
      if (value !== null && Math.abs(value) <= 3) add('circle',{cx:x(angle),cy:y(value),r:4,fill:palette[name]});
    }
    const format = value => Math.abs(value)<0.0005 ? '0.000' : value.toFixed(3);
    output.textContent = angle+'°';
    values.textContent = 'sin θ = '+format(sin)+'; cos θ = '+format(cos)+'; tan θ = '+(undefinedTan?'undefined':format(tan));
  }
  slider.addEventListener('input',draw);
  draw();
}
