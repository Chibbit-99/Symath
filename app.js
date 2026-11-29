'use strict';
const colors=[['#f0ebff','#8065df'],['#e3f7f2','#49ad96'],['#fff0e5','#e7a46a'],['#e9f1ff','#6c95e2'],['#ffeaf0','#e388a4']];
const app=document.getElementById('app');let courses=[],filter='All',page='home',course=null,lessonIndex=0,selected={};
let done={};try{done=JSON.parse(localStorage.getItem('mathsPathLessonsV2')||'{}')||{}}catch(e){done={}}
function save(){try{localStorage.setItem('mathsPathLessonsV2',JSON.stringify(done))}catch(e){}}
function esc(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
// Render only explicitly marked inline mathematics; ordinary text is always escaped.
function mathText(value){const text=String(value);let output='',last=0;const re=/\\\((.*?)\\\)/gs;for(const match of text.matchAll(re)){output+=esc(text.slice(last,match.index));try{output+=window.katex?katex.renderToString(match[1],{throwOnError:false,trust:false}):esc(match[0])}catch{output+=esc(match[0])}last=match.index+match[0].length}return output+esc(text.slice(last))}
let practiceDone={};try{practiceDone=JSON.parse(localStorage.getItem('mathsPathPracticeV1')||'{}')||{}}catch(e){practiceDone={}}
function savePractice(){try{localStorage.setItem('mathsPathPracticeV1',JSON.stringify(practiceDone))}catch(e){}}
function numeric(value){let v=normal(value).replace(/,/g,'');if(/^[-+]?\d+(?:\.\d+)?\/[-+]?\d+(?:\.\d+)?$/.test(v)){let [a,b]=v.split('/').map(Number);return b? a/b:NaN}return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v):NaN}
function count(c){return Object.keys(done).filter(k=>k.startsWith(c.id+':')&&done[k]).length}
function setNav(which){page=which;course=null;setActiveNav(which);document.getElementById('topTitle').textContent=which==='progress'?'My progress':which==='courses'?'All courses':'Dashboard';renderHome();if(which==='courses')document.getElementById('courses').scrollIntoView();else window.scrollTo(0,0)}
function renderHome(){let total=courses.reduce((n,c)=>n+c.count,0),completed=courses.reduce((n,c)=>n+count(c),0),list=courses.filter(c=>filter==='All'||c.category===filter);app.innerHTML=`<section class="hero"><div class="hero-copy"><span class="pill">✦ &nbsp; YOUR YEAR 9 MATHS JOURNEY</span><h1>${page==='progress'?'Look how far you’ve come.':'A little progress, every day.'}</h1><p>Build confidence one concept at a time. Pick up a lesson and make maths click.</p><button class="primary" id="continue">${completed?'Continue learning':'Start learning'}</button></div><div class="art" aria-hidden="true"><div class="orb"></div><div class="paper">x + y<span></span><span></span><span></span></div><div class="spark s1">✦</div><div class="spark s2">✳</div></div></section><div class="stats"><div class="stat"><div class="stat-icon">📚</div><div><strong>${courses.length}</strong><small>Courses to explore</small></div></div><div class="stat"><div class="stat-icon" style="background:#e5f7f1">✓</div><div><strong>${completed} / ${total}</strong><small>Lessons completed</small></div></div><div class="stat"><div class="stat-icon" style="background:#fff2e5">✦</div><div><strong>${total?Math.round(completed/total*100):0}%</strong><small>Overall progress</small></div></div></div><div class="section-head" id="courses"><div><h2>${page==='progress'?'Your learning progress':'Explore your courses'}</h2><p>Choose a topic and learn at your own pace.</p></div><div class="filters">${['All','Number','Algebra','Geometry','Statistics'].map(f=>`<button class="filter ${filter===f?'active':''}" data-filter="${f}">${f}</button>`).join('')}</div></div><div class="grid">${list.map(c=>{let i=courses.indexOf(c),col=colors[i%colors.length],n=count(c);return `<a class="card" data-course="${esc(c.id)}" href="${coursePath(c.id)}"><div class="card-top"><div class="course-icon" style="background:${col[0]};color:${col[1]}">${esc(c.icon)}</div><span class="tag">${esc(c.category)}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p><div class="card-bottom"><span>${n} of ${c.count} lessons complete</span><b>${n===c.count?'Completed':'Explore course'}</b></div><div class="progress"><span style="width:${100*n/c.count}%"></span></div></a>`}).join('')}</div><p class="notice">Based on the 2026 Normanhurst Boys’ High School Year 9 Mathematics Learning Program. Lessons are a study companion; use the school program and teacher resources for full exercises.</p>`;
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderHome();document.getElementById('courses').scrollIntoView()});document.getElementById('continue').onclick=()=>{
   const nextCourse = courses.find(item => count(item) < item.count) || courses[0];
   if (nextCourse) navigate(coursePath(nextCourse.id, 'resume'));
 };}
const navPages = {
  '#/': ['home', 'navHome'],
  '#/courses': ['courses', 'navCourses'],
  '#/progress': ['progress', 'navProgress']
};
const loadedCourses = new Map();
let routeVersion = 0;

function setActiveNav(pageName, isTopLevel = true) {
  for (const [name, id] of Object.values(navPages)) {
    const link = document.getElementById(id);
    link.classList.toggle('active', name === pageName);
    if (name === pageName && isTopLevel) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function coursePath(id, section) {
  return '#/courses/' + encodeURIComponent(id) + (section ? '/' + encodeURIComponent(section) : '');
}

function navigate(hash) {
  if (location.hash === hash) renderRoute();
  else location.hash = hash;
}

async function fetchJson(path) {
  const response = await fetch(path, {cache: 'no-cache'});
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}

function showMissingPage() {
  document.getElementById('topTitle').textContent = 'Page unavailable';
  app.innerHTML = '<section class="lesson-body"><h2>Page not found</h2><p>This course or lesson link doesn’t match a page.</p><a class="back route-link" href="#/courses">Browse courses</a></section>';
  window.scrollTo(0, 0);
}

async function renderRoute() {
  const version = ++routeVersion;
  const hash = location.hash;
  const path = hash.replace(/\/+$/, '') || '#';
  const topPage = navPages[path === '#' ? '#/' : path];
  if (topPage) {
    setNav(topPage[0]);
    return;
  }

  setActiveNav('courses', false);
  const parts = path.match(/^#\/courses\/([\w-]+)(?:\/([\w-]+))?$/);
  const meta = parts && courses.find(item => item.id === parts[1]);
  if (!meta) {
    showMissingPage();
    return;
  }
  const section = parts[2];
  let topic = loadedCourses.get(meta.id);
  if (!topic) {
    app.innerHTML = '<p>Loading course…</p>';
    try {
      topic = await fetchJson(meta.file);
      loadedCourses.set(meta.id, topic);
    } catch {
      if (version !== routeVersion || hash !== location.hash) return;
      app.innerHTML = '<section class="lesson-body"><h2>Couldn’t load this course</h2><p>Check your connection and try again.</p><button class="primary" id="retry" type="button">Try again</button> <a class="back route-link" href="#/courses">Back to courses</a></section>';
      document.getElementById('retry').onclick = renderRoute;
      return;
    }
  }
  if (version !== routeVersion || hash !== location.hash) return;

  let index = 0;
  if (section === 'review') {
    index = topic.lessons.length - 1;
  } else if (section === 'resume') {
    index = Math.max(0, topic.lessons.findIndex(lesson => !done[topic.id + ':' + lesson.id]));
  } else if (section) {
    index = topic.lessons.findIndex(lesson => lesson.id === section);
  }

  if (index < 0) {
    showMissingPage();
    return;
  }
  course = topic;
  lessonIndex = index;
  if (section === 'review') {
    selected = {};
    document.getElementById('topTitle').textContent = 'Course review';
    renderReview();
  } else {
    const canonical = coursePath(course.id, course.lessons[index].id);
    if (hash !== canonical) history.replaceState(null, '', canonical);
    document.getElementById('topTitle').textContent = 'Lesson';
    renderLesson();
    window.scrollTo(0, 0);
  }
}

function renderGuidedExample(lesson) {
  if (!lesson.guidedExample) return '';
  const example = lesson.guidedExample;
  const steps = example.steps.map(step => '<li>' + mathText(step) + '</li>').join('');
  return '<h3>Worked example · ' + esc(example.title) + '</h3>'
    + '<div class="example guided-example"><ol>' + steps + '</ol></div>'
    + '<h3>Common mistake to watch for</h3><p>' + mathText(lesson.check) + '</p>';
}

function normal(s){return String(s).trim().toLowerCase().replace(/[−–]/g,'-').replace(/\s/g,'').replace(/°/g,'')}
function renderExtensions(lesson) {
  return (lesson.extensions || []).map((extension, index) => `
    <section class="extension" aria-labelledby="extension-title-${index}">
      <h3 id="extension-title-${index}">${esc(extension.title)}</h3>
      <p>${mathText(extension.text)}</p>
      ${diagramMarkup(extension.diagram)}
      <fieldset class="extension-question" data-extension="${index}">
        <legend>${mathText(extension.question.prompt)}</legend>
        <div class="choices">${extension.question.choices.map((choice, choiceIndex) => `
          <button class="choice" type="button" data-choice="${choiceIndex}">${mathText(choice)}</button>
        `).join('')}</div>
        <div class="feedback" role="status" aria-live="polite"></div>
      </fieldset>
    </section>`).join('');
}

function initializeExtensions(lesson) {
  document.querySelectorAll('.extension-question').forEach(fieldset => {
    const question = lesson.extensions[Number(fieldset.dataset.extension)].question;
    fieldset.querySelectorAll('[data-choice]').forEach(button => {
      button.addEventListener('click', () => {
        const correct = Number(button.dataset.choice) === question.answer;
        const result = fieldset.querySelector('.feedback');
        fieldset.querySelectorAll('[data-choice]').forEach(choice => choice.classList.remove('selected'));
        button.classList.add('selected');
        result.className = 'feedback ' + (correct ? 'good' : 'bad');
        result.innerHTML = correct
          ? 'Correct. ' + mathText(question.explanation)
          : 'Not quite. Try again after reviewing the example.';
      });
    });
  });
}

let activityDone = {};
try { activityDone = JSON.parse(localStorage.getItem('mathsActivityChecksV1') || '{}') || {}; } catch (error) { activityDone = {}; }

function renderActivities(lesson, lessonKey) {
  const completed = activityDone[lessonKey] || {};
  return (lesson.activities || []).map((activity, index) => {
    const question = activity.check;
    const isCorrect = Boolean(completed[question.id]);
    const source = activity.source && activity.source.url.startsWith('https://www.ato.gov.au/')
      ? `<p><a href="${esc(activity.source.url)}" target="_blank" rel="noopener noreferrer">${esc(activity.source.label)} (opens in a new tab)</a></p>` : '';
    return `<section class="extension">
      <h3>Worked example: ${esc(activity.title)}</h3>
      <p>${mathText(activity.prompt)}</p>
      <details class="model-solution"><summary>Show the worked solution</summary><p>${mathText(activity.solution)}</p>${source}</details>
      <fieldset class="activity-check" data-activity-index="${index}">
        <legend>${mathText(question.prompt)}</legend>
        <div class="choices">${question.choices.map((choice, i) => `<button class="choice ${isCorrect && i === question.answer ? 'selected' : ''}" type="button" data-activity-choice="${i}" ${isCorrect ? 'disabled' : ''}>${mathText(choice)}</button>`).join('')}</div>
        <div class="feedback ${isCorrect ? 'good' : ''}" role="status" aria-live="polite">${isCorrect ? 'Correct. ' + mathText(question.explanation) : ''}</div>
      </fieldset>
    </section>`;
  }).join('');
}

function initializeActivityChecks(lesson, lessonKey) {
  document.querySelectorAll('.activity-check').forEach(fieldset => {
    const question = lesson.activities[Number(fieldset.dataset.activityIndex)].check;
    fieldset.querySelectorAll('[data-activity-choice]').forEach(button => button.addEventListener('click', () => {
      const correct = Number(button.dataset.activityChoice) === question.answer;
      const feedback = fieldset.querySelector('.feedback');
      fieldset.querySelectorAll('[data-activity-choice]').forEach(choice => choice.classList.remove('selected'));
      button.classList.add('selected');
      feedback.className = 'feedback ' + (correct ? 'good' : 'bad');
      if (!correct) { feedback.textContent = 'Not quite. Review the worked solution and try again.'; return; }
      feedback.innerHTML = 'Correct. ' + mathText(question.explanation);
      fieldset.querySelectorAll('[data-activity-choice]').forEach(choice => choice.disabled = true);
      if (!activityDone[lessonKey]) activityDone[lessonKey] = {};
      activityDone[lessonKey][question.id] = true;
      try { localStorage.setItem('mathsActivityChecksV1', JSON.stringify(activityDone)); } catch (error) { /* Progress remains available during this visit. */ }
    }));
  });
}

// Extra checks use their own stable keys, so existing lesson progress stays intact.
let mixedDone = {};
try { mixedDone = JSON.parse(localStorage.getItem('mathsMixedPracticeV1') || '{}') || {}; } catch (error) { mixedDone = {}; }

function renderMixedPractice(lesson, lessonKey) {
  if (!lesson.mixedPractice?.length) return '';
  const completed = mixedDone[lessonKey] || {};
  return `<section class="mixed-practice"><h3>Mixed practice</h3>
    <p>Try these additional questions covering more of this lesson. Your correct answers are saved on this device.</p>
    ${lesson.mixedPractice.map((question, index) => {
      const isCorrect = Boolean(completed[question.id]);
      return `<fieldset class="mixed-question" data-question="${index}">
        <legend>${index + 1}. ${mathText(question.prompt)}</legend>
        <div class="choices">${question.choices.map((choice, choiceIndex) =>
          `<button type="button" class="choice ${isCorrect && choiceIndex === question.answer ? 'selected' : ''}" data-choice="${choiceIndex}" ${isCorrect ? 'disabled' : ''}>${mathText(choice)}</button>`
        ).join('')}</div>
        <div class="feedback ${isCorrect ? 'good' : ''}" role="status" aria-live="polite">${isCorrect ? 'Correct. ' + mathText(question.explanation) : ''}</div>
      </fieldset>`;
    }).join('')}</section>`;
}

function initializeMixedPractice(lesson, lessonKey) {
  document.querySelectorAll('.mixed-question').forEach(fieldset => {
    const question = lesson.mixedPractice[Number(fieldset.dataset.question)];
    fieldset.querySelectorAll('[data-choice]').forEach(button => {
      button.addEventListener('click', () => {
        const correct = Number(button.dataset.choice) === question.answer;
        const feedback = fieldset.querySelector('.feedback');
        fieldset.querySelectorAll('[data-choice]').forEach(choice => choice.classList.remove('selected'));
        button.classList.add('selected');
        feedback.className = 'feedback ' + (correct ? 'good' : 'bad');
        if (!correct) {
          feedback.textContent = 'Not quite. Try again.';
          return;
        }
        feedback.innerHTML = 'Correct. ' + mathText(question.explanation);
        fieldset.querySelectorAll('[data-choice]').forEach(choice => choice.disabled = true);
        if (!mixedDone[lessonKey]) mixedDone[lessonKey] = {};
        mixedDone[lessonKey][question.id] = true;
        try { localStorage.setItem('mathsMixedPracticeV1', JSON.stringify(mixedDone)); } catch (error) { /* Progress remains available during this visit. */ }
      });
    });
  });
}

function renderLesson(){
 const l=course.lessons[lessonIndex],key=course.id+':'+l.id,completed=!!done[key],answered=practiceDone[key]||{};
 app.innerHTML=`<div class="lesson"><a class="back route-link" id="back" href="#/courses">‹ &nbsp; Back to courses</a><div class="lesson-header"><span class="pill">${esc(course.category).toUpperCase()} · ${lessonIndex+1} OF ${course.lessons.length}</span><h1>${esc(course.title)}</h1><p>${esc(course.description)}</p></div><section class="lesson-body"><label for="lessonSelect"><strong>Choose a lesson</strong></label><select id="lessonSelect" style="display:block;width:100%;margin-top:10px;padding:12px;border:1px solid #ddd;border-radius:10px;font:inherit">${course.lessons.map((item,i)=>`<option value="${i}" ${i===lessonIndex?'selected':''}>${esc(item.title)}${done[course.id+':'+item.id]?' ✓':''}</option>`).join('')}</select><div class="eyebrow" style="margin:25px 0 8px">THE BIG IDEA</div><h2>${esc(l.title)}</h2><p>${mathText(l.explanation)}</p>${l.details?.[0]?`<p>${mathText(l.details[0])}</p>`:''}<div class="example math-formula">${mathText(l.formula||'')}</div>${diagramMarkup(l.diagram)}<h3>First worked example</h3><div class="example">${mathText(l.example)}</div>${l.details?.[1]?`<p>${mathText(l.details[1])}</p>`:''}${renderGuidedExample(l)}${renderExtensions(l)}${renderActivities(l,key)}</section><section class="quiz"><div class="eyebrow" style="margin-left:0">YOUR TURN</div><h2>Lesson practice</h2><p>Answer all ${l.practice.length} questions to complete this lesson. Enter a number or fraction; you can retry each question.</p><p id="practiceProgress" role="status">${Object.keys(answered).length} of ${l.practice.length} correct${completed?' · Lesson complete':''}</p>${l.practice.map((q,i)=>`<div class="question" id="question-${i}"><strong>${i+1}. ${mathText(q.prompt)}</strong><form class="practice-form" data-index="${i}"><label for="answer-${i}" class="notice">Your answer</label><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px"><input id="answer-${i}" inputmode="decimal" autocomplete="off" style="font:inherit;padding:10px;border:1px solid #d9dbe5;border-radius:9px;max-width:180px" required ${answered[i]?'disabled':''}><button class="primary" type="submit" ${answered[i]?'disabled':''}>${answered[i]?'Correct ✓':'Check answer'}</button></div></form><div class="feedback ${answered[i]?'good':''}" role="status">${answered[i]?'Correct. '+mathText(q.explanation):''}</div></div>`).join('')}${renderMixedPractice(l,key)}${renderCurvePractice(l)}${renderProofPractice(l)}${renderBoxPractice(l)}${renderTrigExplorer(l)}${renderGraphPractice(l)}${renderAlgebraPractice(l)}${renderStructuredPractice(l,key)}<div style="display:flex;gap:12px;margin-top:22px"><button class="back" id="prev" ${lessonIndex===0?'disabled':''}>Previous lesson</button><button class="primary" id="next">${lessonIndex===course.lessons.length-1?'Course review':'Next lesson'}</button></div></section></div>`;
 initializeDiagram(l.diagram);
 initializeExtensions(l);
 initializeActivityChecks(l, key);
 initializeMixedPractice(l, key);
 initializeCurvePractice(l);
 initializeProofPractice(l);
 initializeBoxPractice(l);
 initializeTrigExplorer(l);
 initializeGraphPractice(l);
 initializeAlgebraPractice(l);
 initializeStructuredPractice(l, key);
 document.getElementById('lessonSelect').onchange = event => {
   navigate(coursePath(course.id, course.lessons[Number(event.target.value)].id));
 };
 document.getElementById('prev').onclick = () => navigate(coursePath(course.id, course.lessons[lessonIndex - 1].id));
 document.getElementById('next').onclick = () => {
   const nextLesson = course.lessons[lessonIndex + 1];
   navigate(coursePath(course.id, nextLesson ? nextLesson.id : 'review'));
 };
 document.querySelectorAll('.practice-form').forEach(form=>form.onsubmit=e=>{e.preventDefault();const i=Number(form.dataset.index),q=l.practice[i],input=form.querySelector('input'),result=form.parentElement.querySelector('.feedback'),a=numeric(input.value),b=numeric(q.answer),correct=Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-8;result.className='feedback '+(correct?'good':'bad');if(!correct){result.textContent='Not quite. Try again.';return}result.innerHTML='Correct. '+mathText(q.explanation);input.disabled=true;const button=form.querySelector('button');button.disabled=true;button.textContent='Correct ✓';if(!practiceDone[key])practiceDone[key]={};practiceDone[key][i]=true;savePractice();let n=Object.keys(practiceDone[key]).length;if(n===l.practice.length){done[key]=true;save()}document.getElementById('practiceProgress').textContent=n+' of '+l.practice.length+' correct'+(done[key]?' · Lesson complete':'')});
}
function renderReview(){app.innerHTML=`<div class="lesson"><a class="back route-link" id="back" href="#/courses">‹ &nbsp; Back to courses</a><section class="lesson-header"><span class="pill">COURSE REVIEW</span><h1>${esc(course.title)}</h1><p>Check your understanding with these additional questions.</p></section><section class="quiz">${course.review.map((q,i)=>`<div class="question"><strong>${i+1}. ${mathText(q.question)}</strong><div class="choices">${q.choices.map((a,j)=>`<button class="choice ${selected[i]===j?'selected':''}" data-q="${i}" data-a="${j}">${mathText(a)}</button>`).join('')}</div>${selected[i]!==undefined?`<div class="feedback ${selected[i]===q.answer?'good':'bad'}">${selected[i]===q.answer?'Correct!':'Not quite.'} ${mathText(q.explanation)}</div>`:''}</div>`).join('')}<button class="back" id="lessons">Back to lesson</button></section></div>`;document.getElementById('lessons').onclick=()=>navigate(coursePath(course.id, course.lessons[lessonIndex].id));document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{selected[b.dataset.q]=+b.dataset.a;renderReview()});window.scrollTo(0,0)}
fetchJson('data/manifest.json').then(data => {
 courses = data;
 window.addEventListener('hashchange', renderRoute);
 renderRoute();
}).catch(() => {
 app.innerHTML = '<section class="lesson-body"><h2>Courses could not be loaded</h2><p>Reload the page and check your connection. The app needs to be served over HTTP to load its lesson files.</p><button class="primary" id="reload">Reload</button></section>';
 document.getElementById('reload').onclick = () => location.reload();
});
