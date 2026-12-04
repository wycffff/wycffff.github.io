(() => {
  'use strict';
  const T = text => (window.T || (s => s))(text);
  const reduces = matchMedia('(prefers-reduced-motion: reduce)');

  function playback(figure, draw) {
    const button = figure.querySelector('[data-research-play]');
    let elapsed = 0, last = 0, request = 0, visible = false, paused = false;
    const reduced = () => reduces.matches || document.documentElement.dataset.motion === 'paused';
    const blocked = () => reduced() || paused || !visible || document.hidden || Boolean(document.querySelector('dialog[open]'));
    function frame(now) {
      request = 0;
      if (blocked()) return;
      if (!last || now - last >= 32) {
        if (last) elapsed += Math.min(now - last, 120);
        last = now;
        draw(elapsed, false);
      }
      request = requestAnimationFrame(frame);
    }
    function sync() {
      button.disabled = reduced();
      button.textContent = T(paused ? 'Play' : 'Pause');
      button.toggleAttribute('data-paused', paused);
      button.setAttribute('aria-label',T(paused ? 'Play' : 'Pause'));
      if (request) cancelAnimationFrame(request);
      request = 0; last = 0;
      if (!blocked()) request = requestAnimationFrame(frame);
      else if (reduced()) draw(elapsed, true);
    }
    button.addEventListener('click', () => {paused = !paused; sync()});
    const observer = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync()});
    observer.observe(figure);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('portfolio:motion', sync);
    document.addEventListener('portfolio:lang', sync);
    document.addEventListener('toggle', e => {if (e.target.matches('dialog')) sync()}, true);
    document.addEventListener('close', e => {if (e.target.matches('dialog')) sync()}, true);
    reduces.addEventListener('change', sync);
    figure.setAttribute('data-research-ready', '');
    draw(0, true); sync();
    return (at, hold = false) => {
      elapsed = at;
      if (hold) paused = true;
      draw(elapsed, true); sync();
    };
  }

  function interview(figure) {
    const line = figure.querySelector('[data-interview-line]');
    const views = [...figure.querySelectorAll('[data-interview-view]')];
    const steps = [...figure.querySelectorAll('[data-interview-step]')];
    const spoken = figure.querySelector('[data-interview-spoken]');
    const answer = figure.querySelector('[data-interview-answer]');
    const report = figure.querySelector('[data-interview-report]');
    const sentences = () => ['“We had about 40,000 euros and 12 people.”', '“Eight months.”'].map(T);
    const duration = 5000;
    let active = -1;
    let words = [];
    let lastCount = -1;
    document.addEventListener('portfolio:lang', () => {active = -1});
    function enter(index) {
      views.forEach((v, i) => {v.hidden = index !== i});
      steps.forEach((s, i) => s.setAttribute('aria-pressed',String(index === i)));
      answer.hidden = index === 2;
      report.hidden = index !== 2;
      if (index !== 2) {
        words = sentences()[index].split(' ').map((word,i) => {
          const span = document.createElement('span');
          span.textContent = (i ? ' ' : '') + word;
          return span;
        });
        spoken.replaceChildren(...words);
      }
      lastCount = -1; active = index;
    }
    function draw(time, staticFrame) {
      const index = Math.floor(time/duration) % 3;
      const progress = (time%duration)/duration;
      if (index !== active) enter(index);
      if (index < 2) {
        const count = staticFrame ? words.length : Math.min(words.length,1+Math.floor(progress*(words.length+2)*1.25));
        if (count !== lastCount) {
          words.forEach((word,i) => {word.className = i<count ? 'spoken-word' : 'upcoming-word'});
          lastCount = count;
        }
      }
      // Speech pulses travel beneath the question; in the report the line settles beneath each extracted field.
      const center = index === 2 ? (.16 + Math.floor(progress*3)/3) : .13 + .73*progress;
      const amp = index === 2 ? 3.8 : 10 + 3*Math.sin(time/140);
      let d = 'M0 24';
      for (let x=4; x<=640; x+=4) {
        const u=x/640;
        const envelope=Math.exp(-((u-center)**2)/(index===2?.0017:.005));
        const wave = Math.sin(2*Math.PI*13*u-time/155) + .38*Math.sin(2*Math.PI*21*u+time/127);
        const y=24+amp*envelope*wave*Math.sin(Math.PI*u);
        d+='L'+x+' '+y.toFixed(2);
      }
      line.setAttribute('d',d);
    }
    const seek = playback(figure, draw);
    steps.forEach((step,i) => step.addEventListener('click',() => seek(i*duration)));
  }

  // R38 movement-feedback replay, road 28, seconds 193–203. Each row samples
  // sixteen saved brightness inputs and sixteen descending-neuron outputs.
  const decisions = [
    {"steering":0.199,"vision":[0.467,0.822,0.431,0.574,0.555,0.646,0.474,0.388,0.834,0.489,0.793,0.674,0.618,0.806,0.795,0.584],"neural":[8.703,-0.142,-0.118,-0.212,-0.197,-0.185,2.284,0.133,-0.495,-0.141,-0.362,-0.196,-0.183,-0.218,-0.807,0.019],"onRoad":true},
    {"steering":0.199,"vision":[0.471,0.81,0.443,0.59,0.521,0.657,0.511,0.42,0.824,0.516,0.805,0.672,0.622,0.823,0.806,0.599],"neural":[8.496,-0.146,-0.131,-0.22,-0.205,-0.193,2.288,0.168,-0.51,-0.16,-0.358,-0.203,-0.201,-0.225,-0.99,0.051],"onRoad":true},
    {"steering":-0.048,"vision":[0.471,0.803,0.447,0.59,0.456,0.673,0.501,0.51,0.823,0.503,0.798,0.669,0.626,0.825,0.798,0.603],"neural":[8.209,-0.146,-0.138,-0.223,-0.207,-0.196,2.251,0.173,-0.507,-0.162,-0.355,-0.206,-0.199,-0.223,-0.955,0.027],"onRoad":true},
    {"steering":0.15,"vision":[0.471,0.803,0.447,0.59,0.472,0.617,0.528,0.493,0.823,0.492,0.814,0.669,0.626,0.82,0.816,0.606],"neural":[8.202,-0.144,-0.136,-0.223,-0.206,-0.195,2.268,0.175,-0.525,-0.158,-0.361,-0.205,-0.199,-0.217,-0.95,0.023],"onRoad":true},
    {"steering":0.069,"vision":[0.471,0.795,0.451,0.601,0.436,0.592,0.518,0.453,0.821,0.495,0.823,0.669,0.63,0.83,0.826,0.61],"neural":[7.985,-0.145,-0.141,-0.222,-0.207,-0.196,2.175,0.2,-0.525,-0.166,-0.356,-0.206,-0.206,-0.226,-1.112,0.047],"onRoad":true},
    {"steering":-0.045,"vision":[0.471,0.799,0.453,0.605,0.478,0.595,0.546,0.449,0.818,0.499,0.822,0.666,0.634,0.824,0.824,0.614],"neural":[7.808,-0.142,-0.142,-0.222,-0.206,-0.195,2.164,0.206,-0.532,-0.165,-0.351,-0.204,-0.203,-0.222,-1.113,0.042],"onRoad":true},
    {"steering":-0.012,"vision":[0.471,0.799,0.451,0.598,0.436,0.616,0.521,0.417,0.821,0.519,0.819,0.672,0.63,0.818,0.821,0.61],"neural":[7.807,-0.149,-0.151,-0.227,-0.212,-0.201,2.16,0.196,-0.534,-0.175,-0.35,-0.21,-0.211,-0.226,-1.15,0.051],"onRoad":true},
    {"steering":-0.476,"vision":[0.471,0.81,0.443,0.593,0.438,0.62,0.534,0.574,0.824,0.446,0.808,0.672,0.622,0.819,0.81,0.599],"neural":[7.749,-0.149,-0.159,-0.224,-0.207,-0.196,2.146,0.214,-0.53,-0.179,-0.343,-0.206,-0.209,-0.222,-1.216,0.041],"onRoad":true},
    {"steering":-0.598,"vision":[0.459,0.826,0.421,0.575,0.515,0.84,0.524,0.53,0.834,0.55,0.788,0.67,0.61,0.801,0.789,0.572],"neural":[8.272,-0.14,-0.146,-0.207,-0.19,-0.177,2.15,0.158,-0.489,-0.144,-0.343,-0.19,-0.18,-0.215,-1.016,-0.032],"onRoad":true},
    {"steering":-0.603,"vision":[0.443,0.838,0.402,0.563,0.621,0.606,0.531,0.518,0.823,0.543,0.736,0.652,0.574,0.752,0.737,0.537],"neural":[8.7,-0.142,-0.133,-0.2,-0.183,-0.169,1.986,0.114,-0.444,-0.132,-0.329,-0.184,-0.167,-0.21,-0.866,-0.034],"onRoad":false},
    {"steering":-0.647,"vision":[0.42,0.823,0.392,0.575,0.553,0.576,0.54,0.504,0.788,0.536,0.704,0.616,0.539,0.709,0.705,0.508],"neural":[8.689,-0.136,-0.134,-0.189,-0.169,-0.153,1.608,0.124,-0.389,-0.122,-0.301,-0.17,-0.153,-0.212,-0.918,-0.022],"onRoad":false}
  ];

  function thesis(figure) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = figure.querySelector('.thesis-diagram');
    const chart = figure.querySelector('[data-thesis-line]');
    const cursor = figure.querySelector('[data-thesis-cursor]');
    const marker = figure.querySelector('[data-steer-marker]');
    const slider = figure.querySelector('[data-road-scrub]');
    const clock = figure.querySelector('[data-road-clock]');
    const camera = figure.querySelector('[data-road-start]');
    const status = figure.querySelector('[data-road-status]');
    const command = figure.querySelector('[data-road-command]');
    const value = figure.querySelector('[data-road-value]');
    const Y = 146;
    const make = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      parent.append(el);
      return el;
    };
    // 2 · Sixteen of the eye's sample cells, laid out as a small hex patch.
    const eyeGroup = figure.querySelector('[data-eye]');
    const eye = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = 480 + c * 27 + (r % 2) * 13.5, y = Y - 40 + r * 27;
      const pts = Array.from({length: 6}, (_, k) => {
        const a = Math.PI / 6 + k * Math.PI / 3;
        return (x + 13.5 * Math.cos(a)).toFixed(1) + ',' + (y + 13.5 * Math.sin(a)).toFixed(1);
      }).join(' ');
      eye.push(make('polygon', {points: pts}, eyeGroup));
    }
    // 3 · A sketch of the connectome: neurons in two lobes, wired to neighbours,
    // with sixteen descending outputs on the right edge.
    const brainGroup = figure.querySelector('[data-brain]');
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const nodes = [];
    while (nodes.length < 58) {
      const x = 660 + rand() * 190, y = Y - 78 + rand() * 156;
      const lobe = ((x - 715) / 62) ** 2 + ((y - Y) / 74) ** 2 < 1 || ((x - 800) / 56) ** 2 + ((y - Y + 6) / 66) ** 2 < 1;
      if (lobe) nodes.push({x, y});
    }
    const outputs = Array.from({length: 16}, (_, i) => ({x: 872, y: Y - 60 + i * 8, out: i}));
    const all = nodes.concat(outputs);
    const edges = make('g', {class: 'brain-edges'}, brainGroup);
    all.forEach((n, i) => {
      const near = all.map((m, j) => ({j, d: Math.hypot(m.x - n.x, m.y - n.y)})).filter(o => o.j > i).sort((p, q) => p.d - q.d).slice(0, n.out === undefined ? 2 : 1);
      near.forEach(({j}) => make('line', {x1: n.x.toFixed(1), y1: n.y.toFixed(1), x2: all[j].x.toFixed(1), y2: all[j].y.toFixed(1)}, edges));
    });
    all.forEach(n => { n.el = make('circle', {cx: n.x.toFixed(1), cy: n.y.toFixed(1), r: n.out === undefined ? 3 : 2.4, class: n.out === undefined ? 'neuron' : 'neuron out'}, brainGroup); });
    let row = decisions[0], previous = -1, length = 1, steer = row.steering, steerShown = steer;
    function trace(rowData, s) {
      // The line carries the data: brightness samples before the eye,
      // descending-neuron outputs after the brain, the command on the way back.
      let d = 'M380 ' + Y + 'H384';
      rowData.vision.forEach((v, i) => { d += 'L' + (386 + i * 4.6).toFixed(1) + ' ' + (Y - (v - .62) * 70).toFixed(1); });
      d += 'L462 ' + Y + 'H590';
      rowData.neural.forEach((v, i) => { d += 'L' + (592 + i * 4).toFixed(1) + ' ' + (Y - Math.sign(v) * Math.log1p(Math.abs(v)) * 11).toFixed(1); });
      d += 'L658 ' + Y + 'H930Q960 ' + Y + ' 960 ' + (Y + 30) + 'V360Q960 390 930 390';
      const mx = 710 + s * 140;
      d += 'H' + (mx + 26).toFixed(1) + 'Q' + mx.toFixed(1) + ' 372 ' + (mx - 26).toFixed(1) + ' 390';
      d += 'H220Q190 390 190 360V280';
      return d;
    }
    function show(index) {
      row = decisions[index];
      const second = 193 + index;
      camera.style.backgroundPositionX = (index / 10 * 100) + '%';
      camera.toggleAttribute('data-offroad', !row.onRoad);
      figure.toggleAttribute('data-offroad', !row.onRoad);
      status.textContent = T(row.onRoad ? 'On road' : 'Off road');
      command.textContent = T(row.steering >= 0 ? 'Right' : 'Left');
      value.value = (row.steering >= 0 ? '+' : '−') + Math.abs(row.steering).toFixed(2);
      slider.value = second;
      clock.value = second + ' s';
      eye.forEach((cell, i) => cell.style.fillOpacity = Math.max(.08, (row.vision[i] - .36) / .5).toFixed(2));
      outputs.forEach((o, i) => o.level = Math.min(1, Math.log1p(Math.abs(row.neural[i])) / 1.6));
      steer = row.steering;
      previous = index;
    }
    function draw(elapsed, hold) {
      const index = Math.floor(elapsed / 1000) % decisions.length;
      if (index !== previous) show(index);
      steerShown = hold ? steer : steerShown + (steer - steerShown) * .18;
      chart.setAttribute('d', trace(row, steerShown));
      length = chart.getTotalLength();
      marker.setAttribute('cx', (710 + steerShown * 140).toFixed(1));
      marker.setAttribute("cy", "381");
      const p = chart.getPointAtLength(length * ((elapsed % 1000) / 1000));
      cursor.setAttribute('cx', p.x);
      cursor.setAttribute('cy', p.y);
      all.forEach(n => {
        const near = Math.exp(-(((n.x - p.x) ** 2 + (n.y - p.y) ** 2) / 1800));
        const base = n.out === undefined ? .28 : .25 + .75 * (n.level || 0);
        n.el.style.opacity = Math.min(1, base + near * .9).toFixed(2);
      });
    }
    const seek = playback(figure, draw);
    slider.addEventListener('input', () => seek((Number(slider.value) - 193) * 1000, true));
  }

  const interviewFigure = document.querySelector('[data-interview-demo]');
  const thesisFigure = document.querySelector('[data-thesis-demo]');
  if (interviewFigure) interview(interviewFigure);
  if (thesisFigure) thesis(thesisFigure);
})();