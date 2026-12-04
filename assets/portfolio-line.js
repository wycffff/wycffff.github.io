(() => {
  'use strict';
  const T = text => (window.T || (s => s))(text);
  const root = document.documentElement;
  const scenes = [...document.querySelectorAll('.deck-scene')];
  const main = document.querySelector('.deck-main');
  const footer = document.querySelector('.deck-foot');
  const back = footer.querySelector('#previous-page');
  const forward = footer.querySelector('#next-page');
  const motionButton = footer.querySelector('#motion-toggle');
  const replayButton = footer.querySelector('#replay-page');
  const nav = [...document.querySelectorAll('.folio-head [data-nav]')];
  const rail = [...footer.querySelectorAll('.page-rail a')];
  const travel = document.querySelector('.travel-wire');
  const movingLine = travel.querySelector('path');
  const osMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const lineSelector = '[data-scene-line], .si-water g path:last-child, .weld-line, [data-research-line], [data-research-base]';
  let index = 0;
  let still = false;
  let transfer = null;
  let dialog = null;
  let manualPause = false;
  try { manualPause = sessionStorage.getItem('portfolio-motion') === 'paused'; } catch { /* Optional storage. */ }
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => {const t = clamp(n); return t*t*(3-2*t)};
  const mix = (a,b,t) => a+(b-a)*t;
  const tau = Math.PI*2;
  const transitionDuration = 1150;
  function enterScene(scene, duration) {
    root.dataset.page = scene.id;
    document.dispatchEvent(new CustomEvent('portfolio:page', {detail: {page: scene.id, duration}}));
  }
  document.addEventListener('portfolio:lang', () => {syncMotion(); updateControls();});
  function syncMotion() {
    still=osMotion.matches || manualPause;
    root.dataset.motion=still?'paused':'playing';
    motionButton.hidden=osMotion.matches;
    motionButton.title=T(manualPause?'Resume motion':'Pause motion');
    motionButton.setAttribute('aria-label',motionButton.title);
    motionButton.setAttribute('aria-pressed',String(still));
    if(still && transfer) finishTransfer();
    document.dispatchEvent(new CustomEvent('portfolio:motion',{detail:{paused:still}}));
    updateReplay(scenes[index]);
  }
  motionButton.addEventListener('click',()=>{
    manualPause=!manualPause;
    try{sessionStorage.setItem('portfolio-motion',manualPause?'paused':'playing')}catch{}
    syncMotion();
  });
  osMotion.addEventListener('change',syncMotion);

  function sampleLine(scene) {
    const path=scene.querySelector('[data-scene-line]') || scene.querySelector(lineSelector);
    if(!path) return null;
    const matrix=path.getScreenCTM();
    const length=path.getTotalLength() * (path.dataset.drawn === undefined ? 1 : Number(path.dataset.drawn));
    if(!matrix || length<=0) return null;
    return Array.from({length:145},(_,i)=>path.getPointAtLength(length*i/144).matrixTransform(matrix));
  }
  function finishTransfer() {
    if(!transfer) return;
    cancelAnimationFrame(transfer.frame);
    transfer.effects.forEach(effect=>effect.cancel());
    transfer.from.removeAttribute('data-leaving');
    transfer.from.classList.remove('wire-transfer');
    scenes[index].classList.remove('wire-transfer');
    travel.classList.remove('is-visible');
    transfer=null;
  }
  const smooth = n => {const t=clamp(n); return t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2};
  let arrivals=[];
  function revealContent(scene,direction,delay) {
    arrivals.forEach(a=>a.cancel());
    const parts=scene.querySelectorAll(':is(.si-copy,.weld-copy,.research-copy,.scene-copy)>*:not(.skill-example),.skill-story,.career-trace li,.contact-composition>*:not(h2)');
    arrivals=[...parts].slice(0,14).map((el,i)=>el.animate(
      [{opacity:0,transform:'translateY('+(direction*16)+'px)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'blur(0)'}],
      {duration:760,delay:delay+i*55,easing:'cubic-bezier(.16,.84,.3,1)',fill:'backwards'}));
  }
  function animateChange(from,to,first,last,direction) {
    const width=root.clientWidth;
    const height=window.innerHeight;
    travel.setAttribute('viewBox','0 0 '+width+' '+height);
    travel.classList.add('is-visible');
    from.classList.add('wire-transfer');
    to.classList.add('wire-transfer');
    // One line, one motion: the old page dissolves while its line flows
    // point by point into the shape it takes on the next page.
    const options={duration:transitionDuration,fill:'both'};
    const effects=[
      from.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(6px)'}],{...options,duration:transitionDuration*.5,easing:'cubic-bezier(.4,0,.7,.2)'}),
      to.animate([{opacity:0},{opacity:0,offset:.3},{opacity:1}],{...options,easing:'ease-out'})
    ];
    revealContent(to,direction,transitionDuration*.32);
    const started=performance.now();
    movingLine.style.stroke='#a9c2ff';
    transfer={from,effects,frame:0};
    const lead=direction>0?0:1;
    function paint(now) {
      const t=clamp((now-started)/transitionDuration);
      // During the hand-off a live signal can move. Land on the geometry visible in this frame.
      if(t>.7) last=sampleLine(to) || last;
      const n=first.length-1;
      const coords=first.map((point,i)=>{
        const u=i/n;
        const lag=Math.abs(u-lead)*.32;
        const k=smooth((t-lag)/(1-.32));
        const lift=Math.sin(Math.PI*k)*Math.sin(u*tau*1.5+t*4)*10;
        const x=mix(point.x,last[i].x,k);
        const y=mix(point.y,last[i].y,k)+lift;
        return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
      });
      movingLine.setAttribute('d',coords.join(''));
      if(t<1) transfer.frame=requestAnimationFrame(paint);
      else finishTransfer();
    }
    paint(started);
  }
  function updateControls() {
    const here=scenes[index];
    updateReplay(here);
    const current=here.dataset.title;
    footer.querySelector('.page-no').textContent=String(index+1).padStart(2,'0');
    footer.querySelector('.page-count strong').textContent=current;
    back.disabled=index===0;
    forward.disabled=index===scenes.length-1;
    back.title=back.disabled?T('Previous page'):T('Previous · ')+scenes[index-1].dataset.title;
    forward.title=forward.disabled?T('Next page'):T('Next · ')+scenes[index+1].dataset.title;
    back.setAttribute('aria-label',back.title);forward.setAttribute('aria-label',forward.title);
    rail.forEach((a,i)=>i===index?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    nav.forEach(a=>{
      const active=a.dataset.nav===here.id || (a.dataset.nav==='work' && index>=1 && index<=4);
      if(active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function updateReplay(scene) {
    replayButton.hidden = still || !['intro','contact'].includes(scene.id);
    const label = T(scene.id==='contact' ? 'Replay lettering' : 'Replay intro');
    replayButton.setAttribute('aria-label', label);
    replayButton.title = label;
    replayButton.querySelector('span').textContent = label;
  }
  replayButton.addEventListener('click', () => {
    finishTransfer();
    document.dispatchEvent(new CustomEvent('portfolio:replay'));
  });
  function show(next,{historyMode='push',animate=true}={}) {
    if(next<0 || next>=scenes.length || next===index) return;
    if(dialog?.open) dialog.close();
    finishTransfer();
    const oldIndex=index, from=scenes[oldIndex], to=scenes[next];
    const useMotion=animate && !still && typeof from.animate==='function';
    const first=useMotion?sampleLine(from):null;
    const focusInside=from.contains(document.activeElement);
    from.removeAttribute('data-active');
    from.setAttribute('data-leaving','');
    from.setAttribute('aria-hidden','true');
    from.inert=true;
    index=next;
    to.setAttribute('data-active','');
    to.removeAttribute('aria-hidden');
    to.inert=false;
    to.scrollTop=0;
    enterScene(to, useMotion && first ? transitionDuration : 0);
    const last=useMotion?sampleLine(to):null;
    if(first && last) animateChange(from,to,first,last,Math.sign(next-oldIndex));
    else from.removeAttribute('data-leaving');
    if(historyMode==='push') history.pushState(null,'','#'+to.id);
    updateControls();
    if(focusInside) main.focus({preventScroll:true});
  }
  function indexFromHash(hash) {
    const alias={'#work':'#silto','#main':'#intro','#name':'#intro'};
    const value=(alias[hash] || hash || '#intro').slice(1);
    const direct=scenes.findIndex(s=>s.id===value);
    if(direct>=0) return direct;
    const containing=document.getElementById(value)?.closest('.deck-scene');
    return containing?scenes.indexOf(containing):0;
  }
  scenes.forEach((scene,i)=>{if(i){scene.inert=true;scene.setAttribute('aria-hidden','true')}});
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || a.classList.contains('skip')) return;
    event.preventDefault();
    show(indexFromHash(a.hash));
  });
  document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus()});
  back.addEventListener('click',()=>show(index-1));
  forward.addEventListener('click',()=>show(index+1));
  window.addEventListener('hashchange',()=>show(indexFromHash(location.hash),{historyMode:'none'}));
  window.addEventListener('popstate',()=>show(indexFromHash(location.hash),{historyMode:'none'}));
  window.addEventListener('resize',()=>{if(transfer) finishTransfer()});
  document.addEventListener('keydown',event=>{
    if(dialog?.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest('input,textarea,select,video,[contenteditable="true"]')) return;
    const delta={ArrowRight:1,ArrowLeft:-1,PageDown:1,PageUp:-1,ArrowDown:1,ArrowUp:-1}[event.key];
    if(delta) {event.preventDefault();if(!event.repeat) show(index+delta)}
    else if(event.key==='Home'||event.key==='End') {event.preventDefault();show(event.key==='Home'?0:scenes.length-1)}
  });
  // Trackpad momentum belongs to the current gesture. Wait for a quiet
  // interval before accepting a second turn.
  let wheelTime=0, wheelDistance=0, wheelUsed=false;
  function canScrollInside(direction) {
    const scene=scenes[index];
    return direction>0 ? scene.scrollHeight-scene.clientHeight-scene.scrollTop>3 : scene.scrollTop>3;
  }
  window.addEventListener('wheel',event=>{
    if(dialog?.open || event.ctrlKey || event.target.closest('input,select,textarea,video')) return;
    const amount=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;
    if(!amount) return;
    const now=performance.now();
    const dir=Math.sign(amount);
    if(now-wheelTime>155 || Math.sign(wheelDistance)!==dir) {wheelDistance=0;wheelUsed=false}
    wheelTime=now;
    if(Math.abs(event.deltaY)>=Math.abs(event.deltaX) && canScrollInside(dir)) return;
    event.preventDefault();
    if(wheelUsed || transfer) return;
    wheelDistance+=amount*(event.deltaMode===1?16:event.deltaMode===2?500:1);
    if(Math.abs(wheelDistance)>=32) {wheelUsed=true;show(index+dir)}
  },{passive:false});
  let touch=null;
  main.addEventListener('touchstart',event=>{
    touch=null;
    if(dialog?.open || event.touches.length!==1 || event.target.closest('input,button,summary,video,a')) return;
    const finger=event.touches[0];
    touch={x:finger.clientX,y:finger.clientY,top:scenes[index].scrollTop};
  },{passive:true});
  main.addEventListener('touchcancel',()=>{touch=null},{passive:true});
  main.addEventListener('touchend',event=>{
    if(!touch || dialog?.open) return;
    const finger=event.changedTouches[0];
    const dx=touch.x-finger.clientX, dy=touch.y-finger.clientY;
    const horizontal=Math.abs(dx)>Math.abs(dy)*1.12;
    const distance=horizontal?dx:dy;
    const inside=Math.abs(scenes[index].scrollTop-touch.top)>4 || canScrollInside(Math.sign(dy));
    touch=null;
    if(Math.abs(distance)>45 && (horizontal || !inside)) show(index+Math.sign(distance));
  },{passive:true});

  // Notes stay native, readable details without JS. In the deck they open on
  // top of the current page; closing returns the same nodes and keyboard focus.
  document.querySelectorAll('.project-scene details').forEach(details=>{
    const summary=details.querySelector('summary');
    if(!summary || typeof HTMLDialogElement==='undefined') return;
    summary.setAttribute('aria-haspopup','dialog');
    summary.addEventListener('click',event=>{
      event.preventDefault();
      if(dialog?.open) return;
      const elements=[...details.childNodes].filter(n=>n!==summary);
      dialog=document.createElement('dialog');
      dialog.className='scene-dialog';
      const bar=document.createElement('div');bar.className='dialog-bar';
      const title=document.createElement('strong');title.id='active-note-title';
      title.textContent=summary.textContent.trim();
      dialog.setAttribute('aria-labelledby',title.id);
      const close=document.createElement('button');close.type='button';close.textContent=T('Close');
      bar.append(title,close);
      const content=document.createElement('div');content.className='dialog-content';
      content.append(...elements);dialog.append(bar,content);document.body.append(dialog);
      const opened=dialog;
      close.addEventListener('click',()=>opened.close());
      opened.addEventListener('click',e=>{
        if(e.target!==opened) return;
        const r=opened.getBoundingClientRect();
        if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) opened.close();
      });
      opened.addEventListener('close',()=>{
        content.querySelectorAll('video').forEach(video=>video.pause());
        details.append(...elements);opened.remove();
        if(dialog===opened) dialog=null;
        if(!details.closest('[inert]')) summary.focus({preventScroll:true});
      },{once:true});
      opened.showModal();close.focus({preventScroll:true});
    });
  });
  syncMotion();
  const initial=indexFromHash(location.hash);
  if(initial) show(initial,{historyMode:'none',animate:false});
  else enterScene(scenes[0],0);
  updateControls();
})();

