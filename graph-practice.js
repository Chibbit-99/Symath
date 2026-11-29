'use strict';

// Each graph describes a line by ax + by = c. Integer-coordinate points
// provide a keyboard-accessible alternative to selecting on the grid.
function renderGraphPractice(lesson) {
  if (!lesson.graphPractice?.length) return '';
  return `<section class="graph-practice"><h3>Plot and check</h3>
    <p>Select two distinct grid intersections, or enter their coordinates below. The line through them will be checked.</p>
    ${lesson.graphPractice.map((task, index) => `
      <section class="graph-task" data-graph-index="${index}">
        <h4>${mathText(task.prompt)}</h4>
        <svg class="graph-grid" viewBox="0 0 360 360" role="img" aria-label="Coordinate grid from negative five to five. Select two points or use the coordinate fields below."></svg>
        <form class="graph-form">
          <div class="graph-fields">
            <label>Point 1, x <input name="x1" type="number" min="-5" max="5" step="1" required></label>
            <label>Point 1, y <input name="y1" type="number" min="-5" max="5" step="1" required></label>
            <label>Point 2, x <input name="x2" type="number" min="-5" max="5" step="1" required></label>
            <label>Point 2, y <input name="y2" type="number" min="-5" max="5" step="1" required></label>
          </div>
          <div class="graph-controls"><button class="primary" type="submit">Check line</button><button type="reset" class="graph-reset">Clear points</button></div>
        </form>
        <div class="feedback graph-feedback" role="status" aria-live="polite"></div>
      </section>`).join('')}
  </section>`;
}

function initializeGraphPractice(lesson) {
  const svgNS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('.graph-task').forEach(container => {
    const task = lesson.graphPractice[Number(container.dataset.graphIndex)];
    const svg = container.querySelector('svg');
    const form = container.querySelector('form');
    const feedback = container.querySelector('.graph-feedback');
    const fields = ['x1', 'y1', 'x2', 'y2'].map(name => form.elements.namedItem(name));
    const offset = 30, scale = 30;
    let points = [];

    function element(tag, attributes) {
      const node = document.createElementNS(svgNS, tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      svg.appendChild(node);
      return node;
    }
    function xy(x, y) { return [offset + (x + 5) * scale, offset + (5 - y) * scale]; }
    function draw() {
      svg.replaceChildren();
      for (let i = -5; i <= 5; i++) {
        const [a] = xy(i, 0), [, b] = xy(0, i);
        element('line', {x1:a, y1:30, x2:a, y2:330, stroke:i === 0 ? '#556079' : '#e2dff2', 'stroke-width':i === 0 ? 2 : 1});
        element('line', {x1:30, y1:b, x2:330, y2:b, stroke:i === 0 ? '#556079' : '#e2dff2', 'stroke-width':i === 0 ? 2 : 1});
        if (i !== 0) {
          const xLabel = element('text', {x:a, y:197, 'text-anchor':'middle', 'font-size':11, fill:'#4c5363'}); xLabel.textContent = i;
          const yLabel = element('text', {x:173, y:b+4, 'text-anchor':'end', 'font-size':11, fill:'#4c5363'}); yLabel.textContent = i;
        }
      }
      const origin = element('text', {x:173,y:197,'text-anchor':'end','font-size':11,fill:'#4c5363'}); origin.textContent = '0';
      if (points.length === 2) {
        const [x1,y1] = points[0], [x2,y2] = points[1];
        const dx = x2 - x1, dy = y2 - y1;
        if (dx || dy) {
          const candidates = [];
          if (dx) for (const x of [-5, 5]) {
            const y = y1 + (x - x1) * dy / dx;
            if (y >= -5 && y <= 5) candidates.push([x,y]);
          }
          if (dy) for (const y of [-5, 5]) {
            const x = x1 + (y - y1) * dx / dy;
            if (x >= -5 && x <= 5) candidates.push([x,y]);
          }
          const unique = candidates.filter((p,i) => candidates.findIndex(q => Math.abs(p[0]-q[0]) < 1e-8 && Math.abs(p[1]-q[1]) < 1e-8) === i);
          if (unique.length >= 2) {
            const [sx,sy] = xy(...unique[0]), [ex,ey] = xy(...unique[1]);
            element('line', {x1:sx,y1:sy,x2:ex,y2:ey,stroke:'#7258df','stroke-width':3});
          }
        }
      }
      points.forEach((point,index) => {
        const [x,y] = xy(...point);
        element('circle', {cx:x,cy:y,r:6,fill:index ? '#dc8a63' : '#7258df'});
      });
    }
    function syncFields() {
      fields.forEach((field, index) => {field.value = points[Math.floor(index / 2)]?.[index % 2] ?? '';});
    }
    function clearFeedback() { feedback.textContent = ''; feedback.className = 'feedback graph-feedback'; }
    svg.addEventListener('click', event => {
      const point = svg.createSVGPoint(); point.x = event.clientX; point.y = event.clientY;
      const coordinates = point.matrixTransform(svg.getScreenCTM().inverse());
      if (coordinates.x < 30 || coordinates.x > 330 || coordinates.y < 30 || coordinates.y > 330) return;
      const x = Math.round((coordinates.x - offset) / scale) - 5;
      const y = 5 - Math.round((coordinates.y - offset) / scale);
      if (points.length === 2) points = [];
      points.push([x,y]); syncFields(); clearFeedback(); draw();
    });
    form.addEventListener('input', () => {
      clearFeedback();
      points = [];
      for (let i = 0; i < 4; i += 2) {
        if (fields[i].value === '' || fields[i+1].value === '') continue;
        const x = Number(fields[i].value), y = Number(fields[i+1].value);
        if (Number.isInteger(x) && Number.isInteger(y) && Math.abs(x) <= 5 && Math.abs(y) <= 5) points.push([x,y]);
      }
      draw();
    });
    form.addEventListener('reset', () => { points = []; clearFeedback(); draw(); });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity() || points.length !== 2) return;
      const [first,second] = points;
      if (first[0] === second[0] && first[1] === second[1]) {
        feedback.className = 'feedback bad graph-feedback'; feedback.textContent = 'Choose two different points to define a line.'; return;
      }
      const correct = points.every(([x,y]) => task.a*x + task.b*y === task.c);
      feedback.className = 'feedback ' + (correct ? 'good' : 'bad') + ' graph-feedback';
      feedback.innerHTML = correct ? 'Correct. ' + mathText(task.explanation) : 'At least one point is not on the requested line. Check its coordinates and try again.';
    });
    draw();
  });
}
