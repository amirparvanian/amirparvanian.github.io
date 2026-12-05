(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const experience = document.querySelector('.experience');
  const scenes = [...document.querySelectorAll('.render-scene')];
  const journeyItems = [...document.querySelectorAll('.journey-nav li')];
  const journeyCurrent = document.getElementById('journeyCurrent');
  const stageMeter = document.getElementById('stageMeter');
  const pageProgress = document.getElementById('pageProgress');
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sceneCount = scenes.length;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const range = (value, start, end) => smooth((value - start) / Math.max(.001, end - start));

  // Load only the current scene and nearby scenes. This keeps decoded-image memory low on phones.
  function ensureSceneLoaded(index) {
    if (index < 0 || index >= sceneCount) return;
    scenes[index].querySelectorAll('img[data-src]').forEach(image => {
      image.src = image.dataset.src;
      image.removeAttribute('data-src');
    });
  }
  function releaseDistantScenes(active) {
    scenes.forEach((scene, index) => {
      if (Math.abs(index - active) <= 2) return;
      scene.querySelectorAll('img[src]').forEach(image => {
        const source = image.getAttribute('src');
        if (source) image.dataset.src = source;
        image.removeAttribute('src');
      });
    });
  }
  ensureSceneLoaded(0);
  ensureSceneLoaded(1);
  body.classList.add('js-ready');

  function setCamera(scene, progress) {
    // Portrait phones show the complete 16:9 render; camera scaling would crop it again.
    if (innerWidth <= 820) {
      scene.style.setProperty('--camera-scale', '1');
      scene.style.setProperty('--camera-x', '0%');
      scene.style.setProperty('--camera-y', '0%');
      return;
    }
    const baseScale = 1.025;
    const movement = reduceMotion ? 0 : progress;
    scene.style.setProperty('--camera-scale', (baseScale + movement * .055).toFixed(4));
    scene.style.setProperty('--camera-x', `${(-movement * .8).toFixed(3)}%`);
    scene.style.setProperty('--camera-y', `${(Math.sin(movement * Math.PI) * -.28).toFixed(3)}%`);
  }

  function setFinishEffect(scene, progress) {
    const finish = scene.querySelector('.finish-layer');
    const effect = scene.dataset.effect;
    const reveal = range(progress, .18, .88);
    setCamera(scene, progress);
    if (!finish) return;

    if (effect === 'full-wipe') {
      finish.style.clipPath = `inset(0 ${(100 - reveal * 100).toFixed(2)}% 0 0)`;
    } else if (effect === 'floor-wipe') {
      if (innerWidth <= 820) {
        finish.style.clipPath = `inset(0 ${(100 - reveal * 100).toFixed(2)}% 0 0)`;
      } else {
        const edge = reveal * 128;
        const upper = Math.max(0, edge - 32);
        finish.style.clipPath = `polygon(0 100%, ${edge.toFixed(2)}% 100%, ${upper.toFixed(2)}% 55%, 0 55%)`;
      }
    } else if (effect === 'wall-paint') {
      if (innerWidth <= 820) {
        finish.style.clipPath = `inset(0 ${(100 - reveal * 100).toFixed(2)}% 0 0)`;
      } else {
        const edge = 29 + reveal * 44;
        finish.style.clipPath = `polygon(29% 0, ${edge.toFixed(2)}% 0, ${edge.toFixed(2)}% 74%, 29% 74%)`;
      }
      const roller = scene.querySelector('.wall-roller');
      if (roller) {
        const visible = range(progress, .12, .22) * (1 - range(progress, .91, .99));
        const mobile = innerWidth <= 820;
        const toolWidth = Math.min(innerWidth * (mobile ? .47 : .29), mobile ? 270 : 360);
        const edgeX = innerWidth * ((mobile ? .10 : .29) + reveal * (mobile ? .67 : .44));
        const pass = .5 + .5 * Math.sin(reveal * Math.PI * 3.25);
        const contactY = innerHeight * ((mobile ? .14 : .15) + pass * (mobile ? .24 : .36));
        const x = edgeX - toolWidth * .24;
        const y = contactY - toolWidth * .17;
        const rotation = -7 + Math.sin(reveal * Math.PI * 6.5) * 2.2;
        roller.style.opacity = String(visible);
        roller.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rotation.toFixed(1)}deg)`;
      }
    }

    const bloom = scene.querySelector('.light-bloom');
    if (bloom) bloom.style.opacity = String(range(progress, .72, .96) * .9);
  }

  let latestScroll = scrollY || 0;
  let ticking = false;
  let activeIndex = 0;

  function experienceProgress() {
    const rect = experience.getBoundingClientRect();
    const distance = Math.max(1, experience.offsetHeight - innerHeight);
    return clamp(-rect.top / distance);
  }

  function render() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    pageProgress.style.width = `${clamp(latestScroll / maxScroll) * 100}%`;
    header.classList.toggle('compact', latestScroll > 24);

    const progress = experienceProgress();
    const raw = progress * sceneCount;
    const current = Math.min(sceneCount - 1, Math.floor(raw));
    const local = clamp(raw - current);
    const crossfade = current < sceneCount - 1 ? range(local, .78, 1) : 0;
    activeIndex = crossfade > .5 && current < sceneCount - 1 ? current + 1 : current;

    ensureSceneLoaded(current - 1);
    ensureSceneLoaded(current);
    ensureSceneLoaded(current + 1);
    ensureSceneLoaded(current + 2);
    releaseDistantScenes(current);

    scenes.forEach((scene, index) => {
      setFinishEffect(scene, clamp(raw - index));
      scene.classList.remove('active', 'next');
      scene.style.opacity = '0';
      scene.style.visibility = 'hidden';
      scene.style.transform = 'none';
      scene.style.filter = 'none';
      scene.querySelector('.scene-copy').style.pointerEvents = 'none';
    });

    const currentScene = scenes[current];
    currentScene.classList.add('active');
    currentScene.style.visibility = 'visible';
    currentScene.style.opacity = String(1 - crossfade);
    const staticMobileScene = reduceMotion || innerWidth <= 820;
    currentScene.style.transform = staticMobileScene ? 'none' : `scale(${1 + crossfade * .045}) translate3d(${crossfade * -1.2}%,0,0)`;
    if (innerWidth > 820 && !reduceMotion) currentScene.style.filter = `blur(${crossfade * 2}px)`;
    currentScene.querySelector('.scene-copy').style.pointerEvents = crossfade < .5 ? 'auto' : 'none';

    if (current < sceneCount - 1) {
      const nextScene = scenes[current + 1];
      nextScene.classList.add('next');
      nextScene.style.visibility = 'visible';
      nextScene.style.opacity = String(crossfade);
      nextScene.style.transform = staticMobileScene ? 'none' : `scale(${.965 + crossfade * .035}) translate3d(${(1 - crossfade) * 1.4}%,0,0)`;
      nextScene.querySelector('.scene-copy').style.pointerEvents = crossfade > .5 ? 'auto' : 'none';
    }

    journeyCurrent.textContent = String(activeIndex + 1).padStart(2, '0');
    journeyItems.forEach((item, index) => item.classList.toggle('active', index === activeIndex));
    root.style.setProperty('--accent', scenes[activeIndex].dataset.accent || '#dfb86d');
    stageMeter.style.width = `${progress * 100}%`;
    ticking = false;
  }

  function requestRender() {
    latestScroll = scrollY || pageYOffset;
    if (!ticking) { requestAnimationFrame(render); ticking = true; }
  }
  addEventListener('scroll', requestRender, { passive: true });
  addEventListener('resize', requestRender, { passive: true });
  addEventListener('orientationchange', () => setTimeout(requestRender, 150), { passive: true });

  journeyItems.forEach(item => item.querySelector('button').addEventListener('click', () => {
    const index = Number(item.dataset.jump || 0);
    const distance = experience.offsetHeight - innerHeight;
    scrollTo({ top: experience.offsetTop + distance * (index / sceneCount) + 2, behavior: reduceMotion ? 'auto' : 'smooth' });
  }));

  const langButtons = document.querySelectorAll('[data-set-lang]');
  function setLanguage(language) {
    const lang = language === 'en' ? 'en' : 'it';
    body.dataset.language = lang;
    document.documentElement.lang = lang;
    document.title = lang === 'it' ? 'Amir Parvanian | Ristrutturazioni a Torino' : 'Amir Parvanian | Renovation in Turin';
    langButtons.forEach(button => { const selected = button.dataset.setLang === lang; button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected)); });
    document.querySelectorAll('[data-placeholder-it]').forEach(field => { field.placeholder = field.dataset[`placeholder${lang === 'it' ? 'It' : 'En'}`]; });
    document.querySelectorAll('option[data-it]').forEach(option => { option.textContent = option.dataset[lang]; });
    try { localStorage.setItem('ap-language', lang); } catch (_) {}
  }
  langButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.setLang)));
  try { const stored = localStorage.getItem('ap-language'); if (stored) setLanguage(stored); } catch (_) {}

  function closeMenu() { menuToggle.setAttribute('aria-expanded', 'false'); mobileMenu.classList.remove('open'); body.classList.remove('menu-open'); }
  menuToggle.addEventListener('click', () => { const open = menuToggle.getAttribute('aria-expanded') !== 'true'; menuToggle.setAttribute('aria-expanded', String(open)); mobileMenu.classList.toggle('open', open); body.classList.toggle('menu-open', open); });
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  const quoteForm = document.getElementById('quoteForm');
  quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(quoteForm);
    const lang = body.dataset.language || 'it';
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const service = String(data.get('service') || '').trim();
    const message = String(data.get('message') || '').trim();
    const text = lang === 'it' ? `Buongiorno Amir, sono ${name}.\n\nVorrei richiedere informazioni per: ${service}.\n\nDettagli: ${message}\n\nIl mio numero: ${phone}` : `Hello Amir, my name is ${name}.\n\nI would like information about: ${service}.\n\nDetails: ${message}\n\nMy phone number: ${phone}`;
    open(`https://wa.me/393516419842?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });

  document.getElementById('year').textContent = new Date().getFullYear();
  requestRender();
})();
