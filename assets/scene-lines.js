// Each drawing stays in its own coordinate system. The page controller samples
// the visible stroke to hand it over to the next scene in screen coordinates.
(() => {
  const T = text => (window.T || (s => s))(text);
  'use strict';
  const root = document.documentElement;
  const tau = Math.PI * 2;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const bell = (x, center, width) => Math.exp(-(((x - center) / width) ** 2));
  const point = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
  const mark = (el, p) => { el.setAttribute('cx', p.x); el.setAttribute('cy', p.y); };
  let page = '';
  let elapsed = 0;
  let previousFrame = 0;
  let frame = 0;
  let paused = false;
  let opening = Boolean(root.dataset.opening);

  const voice = [...document.querySelectorAll('.intro-signal path')];
  const voiceSvg = document.querySelector('.intro-signal svg');
  const strands = [[.79, 1.9, 1.18], [1.12, 3.6, .86], [.6, 5.1, 1.42], [1, 0, 1]];
  // The line says each word: a burst of voice, then the word surfaces above it.
  let words = [...document.querySelectorAll('.intro-scene .w')];
  const tempo = .6;
  const schedule = [
    {at: 1.02, len: .18, gain: .8}, {at: 1.3, len: .2, gain: .9},
    {at: 1.68, len: .2, gain: 1.05}, {at: 1.98, len: .42, gain: 1.25, syllables: 2},
    {at: 2.74, len: .12, gain: .55}, {at: 2.9, len: .12, gain: .55}, {at: 3.06, len: .14, gain: .6},
    {at: 3.22, len: .12, gain: .55}, {at: 3.42, len: .4, gain: 1.15, syllables: 2}
  ].map(w => ({...w, at: w.at * tempo, len: w.len * tempo}));
  // A shorter sentence keeps the opening beats and the long final name.
  const fitSpeech = () => words.length >= schedule.length ? schedule.slice() : [...schedule.slice(0, words.length - 1), schedule.at(-1)];
  let spoken = fitSpeech();
  document.addEventListener('portfolio:lang', () => {
    words = [...document.querySelectorAll('.intro-scene .w')];
    spoken = fitSpeech();
    if (!opening) words.forEach(w => w.setAttribute('data-said', ''));
    const i = selected;
    document.querySelector('.sample-in').textContent = T(examples[i].input);
    document.querySelector('.sample-out').textContent = T(examples[i].output);
  });
  const lineStart = .15, lineDrawn = .5, speechEnd = 3.95 * tempo, openingEnd = 4.05 * tempo;
  function endOpening() {
    opening = false;
    delete root.dataset.opening;
    try { sessionStorage.setItem('portfolio-greeted', '1'); } catch { /* Optional storage. */ }
  }
  // If the browser holds back animation frames, the greeting must not keep the page empty.
  if (opening) setTimeout(() => { if (opening && !document.hidden) { endOpening(); sync(); } }, 4000);
  let focus = .5, focusTarget = .5;
  function wordCenter(word) {
    const box = voiceSvg.getBoundingClientRect();
    const r = word.getBoundingClientRect();
    return box.width ? clamp((r.left + r.width / 2 - box.left) / box.width) : .5;
  }
  function speech(t) {
    let level = 0;
    spoken.forEach((w, i) => {
      const n = w.syllables || 1;
      for (let k = 0; k < n; k++) level += w.gain * bell(t, w.at + .07 + k * w.len / n, w.len / n * .55 + .03);
      if (opening && t >= w.at && !words[i].hasAttribute('data-said')) {
        words[i].setAttribute('data-said', '');
        focusTarget = wordCenter(words[i]);
      }
    });
    return level;
  }
  function greeting(time) {
    if (opening) {
      if (time > openingEnd || paused) {
        endOpening();
        focusTarget = .5;
      } else {
        const phase = time < lineStart ? 'blank' : 'voice';
        if (root.dataset.opening !== phase) root.dataset.opening = phase;
        if (phase === 'blank') words.forEach(w => w.removeAttribute('data-said'));
      }
    }
    if (root.dataset.opening === 'blank') return;
    const t = Math.max(0, time - lineStart);
    const progress = opening ? ease(t / lineDrawn) : 1;
    let level;
    if (opening || time < speechEnd) level = speech(time);
    else {
      // Afterwards the line keeps breathing, with a soft murmur now and then.
      const cycle = (time - speechEnd) % 6.4;
      level = .12 + .05 * Math.sin(time * 1.1) + .32 * bell(cycle, 2.4, .16) + .22 * bell(cycle, 2.75, .14);
      if (cycle < .05) focusTarget = .38 + .24 * Math.abs(Math.sin(time * 7.3));
    }
    if (time >= speechEnd - .3 && opening) focusTarget = .5;
    focus = mix(focus, focusTarget, .12);
    const settle = opening ? ease((t - .15) / .4) : 1;
    const amplitude = settle * (9 + 54 * level);
    const phase = 2.1 * time;
    voice.forEach((path, k) => {
      const [scale, offset, freq] = strands[k];
      let d = '';
      for (let j = 0; j <= 180; j++) {
        const u = .5 + (j / 180 - .5) * progress;
        const envelope = (.06 + .94 * bell(u, focus, .13 + .05 * level)) * Math.sin(Math.PI * u) ** .65;
        const wave = .62 * Math.sin(tau * 2.7 * freq * u * 2.2 - phase * 1.6 + offset)
          + .28 * Math.sin(tau * 5.15 * freq * u * 1.6 + 1.3 * phase + 1.7 * offset)
          + .1 * Math.sin(tau * 8.6 * freq * u - 2.2 * phase + .5 * offset);
        d += (j ? 'L' : 'M') + point(u * 1200, 70 + amplitude * scale * envelope * wave);
      }
      path.setAttribute('d', d);
    });
  }
  document.addEventListener('pointerdown', () => { if (opening && root.dataset.opening !== 'blank') { opening = false; delete root.dataset.opening; } });
  const skillSvg = document.querySelector('.skill-example svg');
  const skillInk = skillSvg.querySelector('.skill-ink');
  const highlight = skillSvg.querySelector('.skill-light');
  const skillCursor = skillSvg.querySelector('circle');
  const stories = [...document.querySelectorAll('[data-skill-story]')];
  const buttons = [...document.querySelectorAll('.skill-node')];
  const examples = [
    {input:'Pipe drawing', output:'Welds to review', path:'M0 123H76Q83 123 90 119L159 79Q168 74 176 78L229 109Q237 113 243 109L294 80V43L333 66V106L375 130L421 104Q426 101 433 105L463 123H600'},
    {input:'Spoken Finnish', output:'Chinese translation', path:'M0 107H99C135 107 141 104 156 99S181 118 196 109 217 70 232 85 245 163 261 137 273 36 291 56 309 173 330 155 352 67 368 79 389 129 409 113 440 105 465 107H600'},
    {input:'Interview response', output:'Saved report', path:'M0 113H98Q115 113 115 97V82Q115 70 127 70H183Q195 70 195 82V126Q195 138 208 138H267Q279 138 279 126V82Q279 70 292 70H348Q360 70 360 82V126Q360 138 373 138H434Q445 138 445 126V117Q445 113 454 113H600'},
    {input:'Flutter build', output:'Android app', path:'M0 109H219Q234 109 234 95V43Q234 31 246 31H308Q320 31 320 43V157Q320 170 308 170H246Q234 170 234 158V119Q234 109 246 109H600'}
  ];
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  skillSvg.append(probe);
  const models = examples.map(({path}) => {
    probe.setAttribute('d', path);
    const length = probe.getTotalLength();
    return Array.from({length: 201}, (_, i) => probe.getPointAtLength(length * i / 200));
  });
  probe.remove();
  let selected = 0;
  let previousModel = models[0];
  let currentModel = models[0];
  let switchedAt = -2;
  let skills = function (time) {
    const morph = paused ? 1 : ease((time - switchedAt) / .48);
    const position = paused ? .56 : clamp(((Math.max(0, time - switchedAt - .48) % 4.3) - .12) / 3.9);
    currentModel = models[selected].map((p, i) => ({x: mix(previousModel[i].x, p.x, morph), y: mix(previousModel[i].y, p.y, morph)}));
    const d = currentModel.map((p, i) => {
      const u = i / (currentModel.length - 1);
      const amplitude = selected === 1 ? 12 : 3.5;
      const y = p.y + amplitude * bell(u, position, .095) * Math.sin(tau * (u * 5 - time * .95)) * Math.sin(u * Math.PI);
      return (i ? 'L' : 'M') + point(p.x, y);
    }).join('');
    skillInk.setAttribute('d', d);
    highlight.setAttribute('d', d);
    highlight.style.strokeDashoffset = String(11 - position * 100);
    mark(skillCursor, skillInk.getPointAtLength(skillInk.getTotalLength() * position));
  }
  // All four areas stay readable; the line walks through them by itself.
  let heldUntil = -1;
  function selectSkill(i) {
    if (i === selected) return;
    previousModel = currentModel;
    selected = i;
    switchedAt = elapsed;
    document.querySelector('.sample-in').textContent = T(examples[i].input);
    document.querySelector('.sample-out').textContent = T(examples[i].output);
    stories.forEach((story, k) => story.toggleAttribute('data-active', i === k));
    skills(elapsed);
  }
  stories.forEach((story, i) => {
    story.toggleAttribute('data-active', i === 0);
    story.addEventListener('pointerenter', () => { selectSkill(i); heldUntil = elapsed + 6; });
  });
  const skillsDraw = skills;
  skills = time => {
    if (!paused && time > heldUntil && time - switchedAt > 4.3) selectSkill((selected + 1) % examples.length);
    skillsDraw(time);
  };

  const career = document.querySelector('.career-ink');
  const careerGuide = document.querySelector('.career-guide');
  const careerGlow = document.querySelector('.career-glow');
  careerGuide.setAttribute('d', career.getAttribute('d'));
  careerGlow.setAttribute('d', career.getAttribute('d'));
  const careerTip = document.querySelector('.career-tip');
  const dates = [...document.querySelectorAll('.career-trace li')];
  const careerBox = career.ownerSVGElement.viewBox.baseVal;
  const careerLength = career.getTotalLength();
  career.style.strokeDasharray = String(careerLength);
  function about(time) {
    const draw = paused ? 1 : ease((time + .50) / 5.2);
    const cycle = Math.max(0, time - 4.7) % 8.2 / 8.2;
    const position = paused ? .84 : draw < 1 ? draw : cycle;
    career.style.strokeDashoffset = String(careerLength * (1 - draw));
    career.dataset.drawn = String(draw);
    careerGlow.style.strokeDashoffset = String(7 - position * 100);
    const p = career.getPointAtLength(careerLength * position);
    mark(careerTip, p);
    const row = Math.min(dates.length - 1, Math.floor((p.y - careerBox.y) / careerBox.height * dates.length));
    dates.forEach((date, i) => date.toggleAttribute('data-lit', i === row));
  }

  const signature = document.querySelector('.invite-signature');
  const lead = signature.querySelector('.invite-lead');
  const tail = signature.querySelector('.invite-tail');
  const nib = signature.querySelector('.invite-tip');
  let inkLength = 0;
  const writing = [...signature.querySelectorAll('[data-write]')].map(path => {
    const length = path.getTotalLength();
    const start = inkLength;
    inkLength += length;
    path.style.strokeDasharray = length + ' ' + (length + 1);
    return {path, start, length};
  });
  let responseAt = -10;
  const email = document.querySelector('.contact-email');
  for (const event of ['pointerenter', 'focus']) {
    email.addEventListener(event, () => { responseAt = elapsed; });
  }
  function contact(time) {
    const written = paused ? 1 : ease((time - .10) / 2.35);
    const distance = written * inkLength;
    let pen = {x: 153, y: 94};
    for (const {path, start, length} of writing) {
      const fraction = clamp((distance - start) / length);
      path.style.strokeDashoffset = String((1 - fraction) * length);
      if (fraction > 0) pen = path.getPointAtLength(length * fraction);
    }
    const response = 1 + .85 * bell(time, responseAt + .55, .7);
    const rhythm = .3 + .7 * (bell(time % 4.8, .88, .25) + .75 * bell(time % 4.8, 1.43, .32));
    let entry = '';
    let exit = '';
    const released = paused ? 1 : ease((time - 2.28) / .65);
    for (let i = 0; i <= 88; i++) {
      const u = i / 88;
      const flutter = Math.sin(u * Math.PI) ** 1.4 * Math.sin(u * tau * 2.2 - time * 2.4);
      const y = 101 - 7 * ease((u - .62) / .38) + (2 + 3 * rhythm) * flutter;
      entry += (i ? 'L' : 'M') + point(u * 153, y);
      const q = u * released;
      const wave = Math.sin(q * Math.PI) ** 1.25 * (
        .74 * Math.sin(q * tau * 1.7 - time * 2.3) + .26 * Math.sin(q * tau * 3.35 + time * 1.5)
      );
      exit += (i ? 'L' : 'M') + point(523 + q * 177, 113 - 13 * ease(q / .29) + (4 + 8 * rhythm) * wave * response);
    }
    lead.setAttribute('d', entry);
    tail.setAttribute('d', exit);
    tail.style.opacity = released;
    if (released > 0) pen = tail.getPointAtLength(tail.getTotalLength());
    mark(nib, pen);
    nib.style.opacity = paused ? 0 : 1 - released;
    if (released > .97 && !tail.hasAttribute('data-scene-line')) {
      lead.removeAttribute('data-scene-line');
      tail.setAttribute('data-scene-line', '');
    }
  }

  const painters = {intro: greeting, skills, about, contact};
  function draw() {
    if (painters[page]) painters[page](Math.max(0, elapsed));
  }
  function tick(now) {
    frame = 0;
    if (paused || document.hidden || !painters[page]) return;
    if (!previousFrame || now - previousFrame >= 1000 / 30 - .5) {
      if (previousFrame) elapsed += Math.min(100, now - previousFrame) / 1000;
      previousFrame = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previousFrame = 0;
    if (document.hidden || !painters[page]) return;
    draw();
    if (!paused) frame = requestAnimationFrame(tick);
  }
  document.addEventListener('portfolio:page', ({detail}) => {
    page = detail.page;
    if (page !== 'intro') { opening = false; delete root.dataset.opening; }
    elapsed = -detail.duration / 1000;
    if (page === 'skills') { previousModel = models[selected]; switchedAt = elapsed - 1; }
    if (page === 'contact') {
      responseAt = -10;
      lead.setAttribute('data-scene-line', '');
      tail.removeAttribute('data-scene-line');
    }
    sync();
  });
  document.addEventListener('portfolio:motion', ({detail}) => {
    paused = detail.paused;
    if (paused) { opening = false; delete root.dataset.opening; }
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('portfolio:replay', () => {
    if (paused) return;
    if (page === 'intro') {
      opening = true;
      root.dataset.opening = 'blank';
    } else if (page === 'contact') {
      lead.setAttribute('data-scene-line', '');
      tail.removeAttribute('data-scene-line');
    } else return;
    elapsed = 0;
    sync();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' && opening) { opening = false; delete root.dataset.opening; }
  });
})();
