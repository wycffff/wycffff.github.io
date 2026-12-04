(() => {
  const T = text => (window.T || (s => s))(text);
  const film = document.querySelector('.silto-chapter .si-film');
  if (!film) return;
  const scene = film.closest('.deck-scene');
  const figure = film.closest('figure');
  const button = figure.querySelector('.si-playback');
  const trace = figure.querySelector('[data-scene-line]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => motion.matches || document.documentElement.dataset.motion === 'paused';
  const active = () => visible && !document.hidden && (!scene || scene.hasAttribute('data-active'));
  const stillFrames = [7.95, 13.1, 18.5, 23.3];
  let visible = !('IntersectionObserver' in window);
  let frameIndex = 0;
  let manuallyPaused = false;
  let autoplayBlocked = false;
  let requestedFrame = null;
  let media;

  // This short, local clip is seekable even on static hosts without byte ranges.
  function prepareMedia() {
    if (!media) {
      media = fetch(film.querySelector('source').src)
        .then(response => {
          if (!response.ok) throw new Error('Recording unavailable');
          return response.blob();
        })
        .then(blob => { film.src = URL.createObjectURL(blob); })
        .catch(() => { /* Keep the native source as a fallback. */ })
        .then(() => film.load());
    }
    return media;
  }

  // The deck transition takes its shape from the recorded Android pixels.
  // The visible waterline is always the one drawn by the app in the video.
  const sample = document.createElement('canvas');
  sample.width = 144;
  sample.height = 309;
  const context = sample.getContext('2d', { willReadFrequently: true });
  function sampleWaterline() {
    if (!active() || !context || film.readyState < 2) return;
    context.drawImage(film, 0, 0, sample.width, sample.height);
    const pixels = context.getImageData(0, 0, sample.width, sample.height).data;
    const strength = (x, y) => {
      const i = (y * sample.width + x) * 4;
      return Math.max(0, Math.max(pixels[i + 1], pixels[i + 2]) - pixels[i] - 8);
    };
    let best = 0;
    let centre = 151;
    for (let y = 3; y < 190; y++) {
      let coverage = 0;
      for (let x = 7; x < 138; x += 2) {
        if ((x < 56 || x > 88) && strength(x, y) > 0) coverage++;
      }
      if (coverage > best) { best = coverage; centre = y; }
    }
    const points = [];
    for (let x = 4; x <= 140; x += 2) {
      let mass = 0;
      let weighted = 0;
      for (let y = Math.max(0, centre - 6); y <= centre + 6; y++) {
        const color = strength(x, y);
        mass += color;
        weighted += color * y;
      }
      points.push((x === 4 ? 'M' : 'L') + x + ' ' + (mass ? weighted / mass : centre).toFixed(2));
    }
    trace.setAttribute('d', points.join(' '));
  }

  function label() {
    const action = still() ? 'Next view' : manuallyPaused || autoplayBlocked ? 'Play' : 'Pause';
    button.textContent = T(action);
    button.setAttribute('aria-label', still() ? 'Show the next still from the Silto recording' : action + ' Silto recording');
  }

  function sync() {
    label();
    if (!active() || still() || manuallyPaused || autoplayBlocked) {
      film.pause();
      return;
    }
    prepareMedia().then(() => {
      if (active() && !still() && !manuallyPaused && !autoplayBlocked) return film.play();
    }).catch(error => {
      if (error.name === 'AbortError') return;
      autoplayBlocked = true;
      label();
    });
  }

  function showFrame() {
    if (requestedFrame === null || film.readyState < 1) return;
    film.currentTime = Math.min(requestedFrame, film.duration - .1);
    requestedFrame = null;
  }

  button.addEventListener('click', () => {
    if (still()) {
      frameIndex = (frameIndex + 1) % stillFrames.length;
      requestedFrame = stillFrames[frameIndex];
      if (film.readyState < 1) prepareMedia().then(showFrame);
      else showFrame();
    } else {
      manuallyPaused = !(manuallyPaused || autoplayBlocked);
      autoplayBlocked = false;
      sync();
    }
  });

  film.addEventListener('loadedmetadata', showFrame);
  film.addEventListener('seeked', sampleWaterline);
  film.addEventListener('timeupdate', sampleWaterline);
  film.addEventListener('error', () => { button.hidden = true; });
  button.hidden = false;
  if (scene) new MutationObserver(sync).observe(scene, { attributes: true, attributeFilter: ['data-active'] });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('portfolio:motion', sync);
  document.addEventListener('portfolio:lang', label);
  motion.addEventListener('change', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(film);
  }
  sync();
})();
