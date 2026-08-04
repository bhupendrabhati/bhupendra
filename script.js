/* ============================================================
   Bhupendra Bhati — Portfolio JS
   Vanilla JS only. No libraries.
   ============================================================ */

(function(){
  'use strict';

  /* ---------- Utility ---------- */
  const $  = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

  /* ============================================================
     1) HERO ORBIT SYSTEM — badges orbit BB
        Uses ONLY hero-orbit-container dimensions.
        Rects cached, positions via transform (no layout thrash),
        honours prefers-reduced-motion.
     ============================================================ */
  const heroContainer = $('#heroOrbitContainer');
  const heroBadges = $$('.orbit-badge', heroContainer);
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let heroSize = { w: 0, h: 0 };
  function measureHero(){
    if (!heroContainer) return;
    const rect = heroContainer.getBoundingClientRect();
    heroSize.w = rect.width;
    heroSize.h = rect.height;
  }

  function placeHeroOrbit(time){
    if (!heroContainer || !heroSize.w) return;
    const { w, h } = heroSize;
    const radius = Math.min(w, h) * (window.innerWidth < 600 ? 0.46 : 0.44);
    const count = heroBadges.length;
    const baseAngle = reduceMotion ? -Math.PI / 2 : time * 0.0002; // slow rotation

    heroBadges.forEach((b, i) => {
      const angle = baseAngle + (i * (Math.PI * 2 / count));
      const dx = (radius * Math.cos(angle)).toFixed(2);
      const dy = (radius * Math.sin(angle)).toFixed(2);
      b.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    });
  }

  const heroRunning = { current: true };
  function heroOrbitLoop(time){
    if (heroRunning.current) placeHeroOrbit(time);
    requestAnimationFrame(heroOrbitLoop);
  }
  measureHero();
  if (reduceMotion){ placeHeroOrbit(0); }
  else requestAnimationFrame(heroOrbitLoop);

  /* ============================================================
     2) JOURNEY ORBIT SYSTEM — company cards orbit "My Journey"
        Uses ONLY journey-orbit-container dimensions.
     ============================================================ */
  const journeyContainer = $('#journeyOrbitContainer');
  const journeyCards = $$('.journey-card', journeyContainer);

  let journeySize = { w: 0, h: 0 };
  function measureJourney(){
    if (!journeyContainer) return;
    const rect = journeyContainer.getBoundingClientRect();
    journeySize.w = rect.width;
    journeySize.h = rect.height;
  }

  function placeJourneyOrbit(time){
    if (!journeyContainer) return;
    // On small screens the journey section switches to a CSS grid layout
    if (window.innerWidth < 600) return;
    if (!journeySize.w) return;
    const { w, h } = journeySize;
    const radius = Math.min(w, h) * 0.38;
    const count = journeyCards.length;
    const baseAngle = -Math.PI / 2 + (reduceMotion ? 0 : time * 0.00015);

    journeyCards.forEach((c, i) => {
      const angle = baseAngle + (i * (Math.PI * 2 / count));
      const dx = (radius * Math.cos(angle)).toFixed(2);
      const dy = (radius * Math.sin(angle)).toFixed(2);
      c.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    });
  }

  const journeyRunning = { current: true };
  function journeyOrbitLoop(time){
    if (journeyRunning.current) placeJourneyOrbit(time);
    requestAnimationFrame(journeyOrbitLoop);
  }
  measureJourney();
  if (reduceMotion){ placeJourneyOrbit(0); }
  else requestAnimationFrame(journeyOrbitLoop);

  /* ---------- Pause orbit loops when off-screen ---------- */
  const orbitIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.target === heroContainer)     heroRunning.current     = e.isIntersecting;
      if (e.target === journeyContainer)  journeyRunning.current  = e.isIntersecting;
    });
  });
  if (heroContainer)    orbitIO.observe(heroContainer);
  if (journeyContainer) orbitIO.observe(journeyContainer);

  /* ============================================================
     3) RESIZE HANDLER — re-measure cached orbit rects
     ============================================================ */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      measureHero();
      measureJourney();
      placeHeroOrbit(performance.now());
      placeJourneyOrbit(performance.now());
    }, 180);
  });

  /* ============================================================
     3b) COMPANY DETAIL POPUP — hover a journey card to view the
         full responsibilities in a centered modal card
     ============================================================ */
  const companyModal = $('#companyModal');
  const cmLogo = $('.cm-logo', companyModal);
  const cmName = $('.cm-name', companyModal);
  const cmRole = $('.cm-role', companyModal);
  const cmDuration = $('.cm-duration', companyModal);
  const cmList = $('.cm-list', companyModal);

  function showCompanyModal(card){
    if (!companyModal || !cmList) return;
    const logo = card.querySelector('.jc-logo');
    const full = card.querySelector('.jc-full');
    if (!full) return;
    const h4 = full.querySelector('h4');
    const role = full.querySelector('.jc-full-role');
    const duration = full.querySelector('.jc-full-duration');
    if (h4) cmName.textContent = h4.textContent;
    if (role) cmRole.textContent = role.textContent;
    if (duration) cmDuration.textContent = duration.textContent;
    if (logo) cmLogo.textContent = logo.textContent;
    cmList.innerHTML = '';
    full.querySelectorAll('li').forEach(li => {
      const item = document.createElement('li');
      item.textContent = li.textContent;
      cmList.appendChild(item);
    });
    companyModal.classList.add('open');
    companyModal.setAttribute('aria-hidden', 'false');
  }

  function hideCompanyModal(){
    if (!companyModal) return;
    companyModal.classList.remove('open');
    companyModal.setAttribute('aria-hidden', 'true');
  }

  journeyCards.forEach(card => {
    card.addEventListener('mouseenter', () => showCompanyModal(card));
    card.addEventListener('mouseleave', hideCompanyModal);
  });

  /* ============================================================
     4) SCROLL REVEAL (IntersectionObserver)
     ============================================================ */
  const revealEls = $$('.reveal-up, .reveal-left, .reveal-right, .reveal-zoom, .reveal-blur');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting){
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ============================================================
     5) ANIMATED COUNTERS
     ============================================================ */
  const counters = $$('.stat-num');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting){
        animateCount(e.target);
        cio.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => cio.observe(c));

  function animateCount(el){
    const target = parseInt(el.dataset.target, 10) || 0;
    const duration = 1600;
    const start = performance.now();
    function step(now){
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target) + (target >= 10 ? '+' : '');
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target + '+';
    }
    requestAnimationFrame(step);
  }

  /* ============================================================
     5.1) TYPED TEXT EFFECT
     ============================================================ */
  class TypedText {
    constructor(el, phrases, options = {}) {
      this.el = typeof el === 'string' ? $(el) : el;
      if (!this.el) return;
      this.phrases = phrases;
      this.typeSpeed = options.typeSpeed || 90;
      this.deleteSpeed = options.deleteSpeed || 45;
      this.pauseTime = options.pauseTime || 1800;
      this.phrase = 0;
      this.char = 0;
      this.deleting = false;
      this.type();
    }
    type() {
      const text = this.phrases[this.phrase];
      if (this.deleting) {
        this.char--;
        this.el.textContent = text.substring(0, this.char);
        if (this.char === 0) {
          this.deleting = false;
          this.phrase = (this.phrase + 1) % this.phrases.length;
          setTimeout(() => this.type(), 500);
          return;
        }
        setTimeout(() => this.type(), this.deleteSpeed);
      } else {
        this.char++;
        this.el.textContent = text.substring(0, this.char);
        if (this.char === text.length) {
          this.deleting = true;
          setTimeout(() => this.type(), this.pauseTime);
          return;
        }
        setTimeout(() => this.type(), this.typeSpeed);
      }
    }
  }

  new TypedText('#typed-text', [
    'Cloud DevOps Engineer',
    'AWS Community Builder 2026',
    'AWS New Voices Speaker',
    'Kubernetes Expert',
    'Infrastructure as Code Specialist',
    'CI/CD Automation Architect'
  ], { typeSpeed: 80, deleteSpeed: 40, pauseTime: 2000 });

  /* ============================================================
     6) NAV TOGGLE (mobile)
     ============================================================ */
  const nav = $('.nav-glass');
  const navToggle = $('.nav-toggle');
  if (navToggle){
    function setNavOpen(open){
      nav.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    navToggle.addEventListener('click', () => setNavOpen(!nav.classList.contains('nav-open')));
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => setNavOpen(false)));
  }

  /* ============================================================
     7) AI ASSISTANT PANEL
     ============================================================ */
  const aiFab = $('#aiFab');
  const aiPanel = $('#aiPanel');
  const aiClose = $('#aiClose');
  if (aiFab && aiPanel){
    function openAIPanel(open){
      aiPanel.classList.toggle('open', open);
      aiPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open){
        const first = aiPanel.querySelector('input, textarea');
        if (first) setTimeout(() => first.focus(), 50);
      } else if (document.activeElement && aiPanel.contains(document.activeElement)){
        aiFab.focus();
      }
    }
    aiFab.addEventListener('click', () => openAIPanel(!aiPanel.classList.contains('open')));
    if (aiClose) aiClose.addEventListener('click', () => openAIPanel(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && aiPanel.classList.contains('open')) openAIPanel(false);
      if (e.key === 'Tab' && aiPanel.classList.contains('open')){
        const focusables = aiPanel.querySelectorAll('input, textarea, button, [href]');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first){
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last){
          e.preventDefault(); first.focus();
        }
      }
    });
  }

  /* ============================================================
     8) FORM SUBMISSIONS (EmailJS)
     ============================================================ */
  function sendEmailJS(form, statusEl, btn){
    if (!window.emailjs){
      statusEl.textContent = 'Email service unavailable. Please email directly.';
      statusEl.classList.add('error');
      return;
    }
    const original = btn.innerHTML;
    btn.innerHTML = '<span>Sending…</span>';
    btn.disabled = true;

    const params = {
      name:    form.name.value.trim(),
      email:   form.email.value.trim(),
      phone:   (form.phone && form.phone.value.trim()) || '',
      message: form.message.value.trim()
    };

    window.emailjs.send(
      "service_6la11sp",
      "template_stab53f",
      params,
      { publicKey: "FHZ-nuNfbFo73T34Q" }
    ).then(() => {
      statusEl.textContent = '✓ Message sent. I’ll get back to you soon.';
      statusEl.classList.remove('error');
      form.reset();
    }).catch(() => {
      statusEl.textContent = '✕ Failed to send. Please email directly.';
      statusEl.classList.add('error');
    }).finally(() => {
      btn.innerHTML = original;
      btn.disabled = false;
    });
  }

  const contactForm = $('#contactForm');
  if (contactForm){
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = $('#contactStatus');
      const btn = $('#contactSubmit');
      if (!contactForm.checkValidity()){
        status.textContent = 'Please fill all required fields.';
        status.classList.add('error');
        contactForm.reportValidity();
        return;
      }
      sendEmailJS(contactForm, status, btn);
    });
  }

  const aiForm = $('#aiForm');
  if (aiForm){
    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = $('#aiStatus');
      const btn = aiForm.querySelector('button[type="submit"]');
      if (!aiForm.checkValidity()){
        status.textContent = 'Please fill required fields.';
        status.classList.add('error');
        aiForm.reportValidity();
        return;
      }
      sendEmailJS(aiForm, status, btn);
    });
  }

  /* ============================================================
     9) SMOOTH ANCHOR OFFSET (for fixed nav)
     ============================================================ */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1){
        const target = $(id);
        if (target){
          e.preventDefault();
          const y = target.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    });
  });

  /* ============================================================
     10) ACTIVE NAV HIGHLIGHTING (scrollspy)
     ============================================================ */
  const navLinks = $$('.nav-links a');
  const spySections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spyIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  spySections.forEach(s => spyIO.observe(s));

})();