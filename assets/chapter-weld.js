(() => {
  const T = text => (window.T || (s => s))(text);
  const stage = document.querySelector('#weld-project .weld-workbench');
  if (!stage) return;

  const find = name => stage.querySelector('.weld-' + name);
  const line = find('line'), memory = find('memory'), probe = find('probe'), bloom = find('bloom');
  const rulers = find('rulers'), dimension = find('dimension'), value = find('value');
  const jointGroup = find('joints'), reveal = find('reveal'), caption = find('caption');
  const rotation = find('rotation'), angle = rotation.querySelector('input');
  const meshes = [find('turntable'), find('turntable-next')];
  const steps = find('steps'), play = find('play');
  const choices = [...steps.querySelectorAll('button')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const frameCount = 96, pointCount = 144, atlasColumns = 12, tileSize = 280;
  const periods = [6900, 4200, 5100, 6200];
  const clamp = n => Math.max(0, Math.min(1, n));
  const wrap = n => ((n % 1) + 1) % 1;
  const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
  const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  const coords = p => p[0].toFixed(2) + ' ' + p[1].toFixed(2);
  const pathData = (points, closed=false) => 'M' + points.map(coords).join('L') + (closed ? 'Z' : '');

  // Coordinates are registered to the original 212 × 300 drawing. Only the four
  // undisturbed straight runs are measured. The bends remain part of the route.
  const edges = [
    {to:[47,178.4]}, {to:[47,118.1]}, {to:[47,79.9], measure:'left riser'},
    {via:[47,72.5], to:[56.8,65.1]}, {to:[136.8,17.1], measure:'upper run'},
    {via:[145.4,11], to:[147.9,24.5]}, {to:[147.9,81.1], measure:'right riser'},
    {via:[147.9,93.4], to:[156.5,98.3]}, {via:[172.5,108.2], to:[160.2,115.6]},
    {to:[63,172.2], measure:'lower return'}, {to:[47,179.6]}, {to:[35.9,189.4]}
  ];
  const drawingTransform = find('draft').querySelector('image').transform.baseVal.consolidate().matrix;
  const drawingScale = Math.hypot(drawingTransform.a,drawingTransform.b);
  const toSheet = ([x,y]) => {
    const mapped = new DOMPoint(x,y).matrixTransform(drawingTransform);
    return [mapped.x,mapped.y];
  };
  const route = [toSheet([35.9,189.4])], offsets = [0], spans = [];
  let total = 0;
  for (const edge of edges) {
    const from = route.at(-1), to = toSheet(edge.to), start = total;
    const control = edge.via && toSheet(edge.via);
    const intervals = control ? 12 : 1;
    for (let i=1; i<=intervals; i++) {
      const t = i/intervals;
      const pt = control ? mix(mix(from,control,t),mix(control,to,t),t) : to;
      total += distance(route.at(-1),pt);
      offsets.push(total);
      route.push(pt);
    }
    if (edge.measure) spans.push({name:edge.measure, from, to, start, end:total, length:(total-start)/drawingScale});
  }
  const longest = spans.reduce((a,b) => a.length>b.length ? a : b);
  function pointOnRoute(t) {
    const target = clamp(t)*total;
    let i = 1;
    while (i<offsets.length-1 && offsets[i]<target) i++;
    return mix(route[i-1],route[i],(target-offsets[i-1])/(offsets[i]-offsets[i-1]));
  }
  const drawing = Array.from({length:pointCount},(_,i) => pointOnRoute(i/pointCount));
  const routePath = pathData(route,true);
  const landmarks = spans.flatMap(span => [span.from,span.to]);
  landmarks.forEach(pt => {
    const el = document.createElementNS('http://www.w3.org/2000/svg','circle');
    el.setAttribute('cx',pt[0]); el.setAttribute('cy',pt[1]); el.setAttribute('r','2.8');
    jointGroup.append(el);
  });
  const stops = [0,...spans.map(span => span.end/total),1];
  // Ease through each straight run and slow down at the next change of direction.
  function inspectionPosition(progress) {
    const right = stops.findIndex(stop => stop>progress);
    if (right<1) return clamp(progress);
    const start = stops[right-1], length = stops[right]-start;
    const t = (progress-start)/length;
    return start+length*(t-.67*Math.sin(t*Math.PI*2)/(Math.PI*2));
  }
  function pointOnContour(points,t) {
    const i = wrap(t)*points.length, j = Math.floor(i);
    return mix(points[j],points[(j+1)%points.length],i-j);
  }
  function section(points,start,end,count) {
    return Array.from({length:count},(_,i) => pointOnContour(points,start+(end-start)*i/(count-1)));
  }

  // Coarse samples of the actual first views remain usable if an atlas request fails.
  const unpack = values => values.trim().split(' ').map(pair => pair.split(',').map(Number));
  let flux = unpack('202,328 219,311 242,306 259,296 278,282 301,272 324,261 347,250 370,240 393,229 416,217 417,194 394,182 387,158 387,130 387,103 387,75 387,48 374,27 350,34 327,45 304,56 282,68 259,79 236,91 215,106 210,131 210,159 208,185 213,206 206,226 210,246 210,268 204,289 191,293 182,314');
  let mesh = unpack('190,335 215,325 233,317 256,309 285,299 315,289 345,279 377,268 409,255 428,233 420,211 391,198 384,184 383,151 382,119 381,85 381,53 369,28 348,26 321,43 294,62 267,83 241,104 220,126 210,149 209,179 207,208 204,236 196,255 200,277 194,301 178,313');
  let profiles = null, artRequested = false, artReady = false;
  async function loadArt() {
    if (artRequested) return;
    artRequested = true;
    try {
      const response = await fetch('assets/chapter-weld-outlines.bin');
      if (!response.ok) return;
      const packed = new Int16Array(await response.arrayBuffer());
      if (packed.length !== (frameCount+1)*pointCount*2) return;
      const curves = Array.from({length:frameCount+1},(_,frame) =>
        Array.from({length:pointCount},(_,point) => {
          const i = (frame*pointCount+point)*2;
          return [packed[i]/8,packed[i+1]/8];
        }));
      flux = curves[0];
      mesh = curves[1];
      const atlas = new Image();
      atlas.src = 'assets/chapter-weld-turntable.webp';
      await atlas.decode();
      profiles = curves.slice(1);
      meshes.forEach(image => image.setAttribute('href',atlas.src));
      find('mesh-proof').style.opacity = '0';
      artReady = true;
      render();
    } catch { /* The first real mesh view and source-image walkthrough stay available. */ }
  }

  let step = 0, elapsed = 0, visible = false, playing = true, autoAdvance = true;
  let fixedAngle = null, frame = 0, lastTime = null, lastView = -1;
  let trail = [], bridge = null;
  const canMove = () => !motion.matches && document.documentElement.dataset.motion !== 'paused';
  const label = text => { if (caption.textContent !== text) caption.textContent = text; };

  function measure(span, fraction) {
    rulers.style.opacity = span ? '1' : '0';
    if (!span) return;
    const {from,to} = span, length = distance(from,to);
    const end = mix(from,to,clamp(fraction));
    const normal = [-(to[1]-from[1])/length,(to[0]-from[0])/length];
    const beside = (pt,offset) => [pt[0]+normal[0]*offset,pt[1]+normal[1]*offset];
    const ticks = [from,end].map(p => pathData([beside(p,-10),beside(p,-19)]));
    dimension.setAttribute('d',pathData([beside(from,-15),beside(end,-15)])+ticks.join(''));
    const pos = beside(mix(from,end,.5),span.name.includes('riser') ? -39 : -25);
    value.setAttribute('x',pos[0]); value.setAttribute('y',pos[1]);
    value.setAttribute('text-anchor','middle');
    value.textContent = Math.round(span.length*clamp(fraction))+' px';
  }

  function meshAt(degrees) {
    if (!artReady) return mesh;
    const index = wrap(degrees/360)*frameCount, i = Math.floor(index), next = (i+1)%frameCount;
    if (lastView !== i) {
      [i,next].forEach((view,k) => {
        meshes[k].setAttribute('x',-(view%atlasColumns)*tileSize);
        meshes[k].setAttribute('y',-Math.floor(view/atlasColumns)*tileSize);
      });
      lastView = i;
    }
    meshes[1].style.opacity = String(index-i);
    return profiles[i].map((pt,j) => mix(pt,profiles[next][j],index-i));
  }

  function render() {
    const t = elapsed/periods[step], cycle = wrap(t);
    let points = drawing, head = cycle, tail = 0;
    jointGroup.style.opacity = step===1 ? '1' : '0';
    rotation.hidden = step!==3 || !artReady;
    if (step === 0) {
      head = inspectionPosition(.09+.91*cycle);
      tail = Math.max(0,head-.22);
      memory.setAttribute('d',pathData(section(points,0,head,100)));
      const position = head*total;
      const span = spans.filter(candidate => position>=candidate.start).at(-1);
      measure(span,(position-(span?.start || 0))/((span?.end || 1)-(span?.start || 0)));
      label(T('Follow the four straight runs between the fittings.'));
    } else if (step === 1) {
      // The reverse pass begins at the same valve and follows every bend.
      head = inspectionPosition(1-cycle); tail = Math.min(1,head+.25);
      memory.setAttribute('d',routePath);
      measure(longest,1);
      label(T('The lower return is the longest of the four runs at {n} image pixels.').replace('{n}',Math.round(longest.length)));
    } else if (step === 2) {
      points = flux;
      tail = t<1 ? Math.max(0,head-.22) : head-.22;
      const exposed = Math.min(1,t*1.12);
      reveal.setAttribute('d',pathData(points,true));
      reveal.setAttribute('stroke-dashoffset',1-exposed);
      memory.setAttribute('d',pathData(section(points,0,exposed,120)));
      measure(null);
      label(T('FLUX shades the traced pipe to give the 3D model depth cues.'));
    } else {
      const degrees = fixedAngle ?? wrap(elapsed/24000)*360;
      const rounded = Math.round(degrees)%360;
      angle.value = rounded;
      angle.setAttribute('aria-valuetext',rounded+' degrees');
      points = meshAt(degrees);
      tail = head-.24;
      memory.setAttribute('d',pathData(points,true));
      measure(null);
      label(T('Rotate the TripoSR mesh to compare its bends with the drawing.'));
    }
    let nextTrail = section(points,tail,head,60);
    if (bridge) {
      const blend = clamp(bridge.elapsed/520);
      const eased = blend*blend*(3-2*blend);
      nextTrail = nextTrail.map((pt,i) => mix(bridge.points[i],pt,eased));
      if (blend===1) bridge = null;
    }
    trail = nextTrail;
    line.setAttribute('d',pathData(trail));
    const tip = trail.at(-1);
    probe.setAttribute('transform','translate('+coords(tip)+')');
    const nearJoint = step<2 ? Math.min(...landmarks.map(point => distance(tip,point))) : 28;
    bloom.setAttribute('r',5.5+4*Math.exp(-((nearJoint/14)**2)));
  }

  function controls() {
    play.hidden = !canMove();
    play.dataset.playing = String(playing);
    play.textContent = T(playing ? 'Pause inspection' : 'Play inspection');
  }
  function select(index,manual=false) {
    if (manual) autoAdvance = index===0;
    bridge = canMove() && playing && trail.length ? {points:trail,elapsed:0} : null;
    step = index;
    elapsed = playing && canMove() ? 0 : [periods[0]*.91,periods[1]*.2,periods[2]*.99,0][index];
    fixedAngle = null;
    stage.dataset.step = index;
    choices.forEach((choice,i) => choice.setAttribute('aria-pressed',String(i===index)));
    caption.setAttribute('aria-live',manual ? 'polite' : 'off');
    render();
    if (index===3) loadArt();
  }

  function tick(time) {
    frame = 0;
    if (!lastTime || time-lastTime>=22) {
      const dt = lastTime ? Math.min(time-lastTime,85) : 0;
      lastTime = time;
      elapsed += dt;
      if (bridge) bridge.elapsed += dt;
      if (autoAdvance && step<3 && elapsed>=periods[step]) select(step+1);
      else render();
    }
    schedule();
  }
  function schedule() {
    if (playing && visible && canMove() && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = 0; lastTime = null;
    }
  }
  function syncMotion() {
    controls();
    if (!canMove()) bridge = null;
    render();
    schedule();
  }
  choices.forEach((choice,i) => choice.addEventListener('click',() => {
    select(i,true);
    schedule();
  }));
  play.addEventListener('click',() => {
    playing = !playing;
    controls();
    schedule();
  });
  angle.addEventListener('input',() => {
    fixedAngle = Number(angle.value);
    render();
  });
  steps.hidden = false;
  elapsed = canMove() ? 0 : periods[0]*.91;
  controls();
  render();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) loadArt();
      schedule();
    }, {threshold:.15});
    observer.observe(stage);
  } else {
    visible = true; loadArt(); schedule();
  }
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('portfolio:motion',syncMotion);
  document.addEventListener('portfolio:lang',() => {controls(); render();});
  motion.addEventListener('change',syncMotion);
})();
