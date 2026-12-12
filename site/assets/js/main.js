/* ==========================================================================
   Vertika Connect — interações principais
   GSAP + ScrollTrigger · Lenis · Swiper · Vanilla Tilt · tsParticles · Lucide
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- CONFIG: edite aqui ---------- */
  const CONFIG = {
    whatsapp: '5500000000000', // SUBSTITUIR: DDI + DDD + número, só dígitos (ex.: 5541999998888)
    whatsappMsg: 'Olá! Quero conhecer a Vertika Connect.',
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);

  /* ---------- Ícones ---------- */
  window.VertikaIcons && VertikaIcons.render();

  /* ---------- Links de WhatsApp ---------- */
  const waUrl = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  $$('[data-whatsapp-link]').forEach((a) => {
    a.href = waUrl(CONFIG.whatsappMsg);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Ano no rodapé ---------- */
  $$('[data-year]').forEach((n) => (n.textContent = new Date().getFullYear()));

  /* ---------- Lenis (scroll suave) ---------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    if (hasGSAP) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // Âncoras internas com offset do header
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { offset: id === '#topo' ? 0 : -72 });
      else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Header: fundo ao rolar + esconde ao descer ---------- */
  const header = $('[data-header]');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    header.classList.toggle('is-hidden', y > 600 && y > lastY && !header.classList.contains('menu-open'));
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  const menuBtn = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  function closeMenu() {
    if (!menu || menu.classList.contains('hidden')) return;
    menu.classList.add('hidden');
    header.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.innerHTML = '<i data-lucide="menu" class="h-5 w-5"></i>';
    window.VertikaIcons && VertikaIcons.render(menuBtn);
  }
  menuBtn && menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('hidden') === false;
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}" class="h-5 w-5"></i>`;
    window.VertikaIcons && VertikaIcons.render(menuBtn);
  });

  /* ---------- Animações GSAP ---------- */
  if (hasGSAP && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // Hero: linhas do título sobem, depois o resto
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    heroTl
      .from('[data-hero-line]', { yPercent: 110, duration: 1.3, stagger: 0.12 })
      .from('[data-hero-item]', { opacity: 0, y: 20, duration: 1, stagger: 0.1 }, 0.35)
      .from('.hero-card', { opacity: 0, y: 40, scale: 0.94, duration: 1.2, stagger: 0.15 }, 0.5);

    // Caminhos tracejados do hero
    $$('[data-hero-path]').forEach((p) => {
      gsap.to(p, { strokeDashoffset: -200, duration: 12, repeat: -1, ease: 'none' });
    });

    // Cards flutuando + parallax ao rolar
    $$('[data-float]').forEach((card, i) => {
      gsap.to(card, { y: i % 2 ? 12 : -12, duration: 3 + i * 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.6 });
      gsap.to(card, { yPercent: -30 - i * 15, ease: 'none', scrollTrigger: { trigger: '#topo', start: 'top top', end: 'bottom top', scrub: true } });
    });

    // Reveal genérico
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
    });

    // Timeline "Como funciona": linha de progresso + nó ativo
    const tl = $('[data-timeline]');
    if (tl) {
      gsap.to('[data-timeline-progress]', {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
      });
      $$('[data-step]').forEach((step) => {
        ScrollTrigger.create({ trigger: step, start: 'top 60%', onEnter: () => step.classList.add('is-active'), onLeaveBack: () => step.classList.remove('is-active') });
      });
    }

    // Barras de destinação
    $$('.alloc-bar > span').forEach((bar, i) => {
      gsap.to(bar, { scaleX: 1, duration: 1.4, ease: 'expo.out', delay: i * 0.1, scrollTrigger: { trigger: bar, start: 'top 90%', once: true } });
    });
  } else {
    $$('[data-step]').forEach((s) => s.classList.add('is-active'));
  }

  /* ---------- Contadores animados ---------- */
  const fmt = new Intl.NumberFormat('pt-BR');
  const counters = $$('[data-count]');
  const runCounter = (el) => {
    const end = +el.dataset.count;
    const suffix = el.dataset.suffix ? ' ' + el.dataset.suffix : '';
    if (reduceMotion || !hasGSAP) { el.textContent = fmt.format(end) + suffix; return; }
    const obj = { v: 0 };
    gsap.to(obj, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt.format(Math.round(obj.v)) + suffix) });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  } else counters.forEach(runCounter);

  /* ---------- Swiper ---------- */
  if (window.Swiper) {
    // Duplica slides quando há poucos itens (o loop infinito precisa de "sobra")
    const ensureSlides = (el, min) => {
      const wrap = $('.swiper-wrapper', el);
      const orig = $$('.swiper-slide', wrap);
      if (!orig.length) return;
      while ($$('.swiper-slide', wrap).length < min) orig.forEach((s) => { const c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); wrap.appendChild(c); });
    };
    // Logos: carrossel infinito, movimento contínuo
    const logos = $('[data-logos]');
    if (logos) {
      ensureSlides(logos, 20);
      new Swiper(logos, {
        slidesPerView: 'auto', loop: true, speed: reduceMotion ? 0 : 6000, allowTouchMove: false,
        autoplay: reduceMotion ? false : { delay: 0, disableOnInteraction: false },
      });
    }

    // Empresas em destaque + filtro por segmento
    const compEl = $('[data-companies]');
    if (compEl) {
      const allSlides = $$('.swiper-slide', compEl).map((s) => s.cloneNode(true));
      const companies = new Swiper(compEl, {
        slidesPerView: 1.12, spaceBetween: 16, grabCursor: true, watchSlidesProgress: true,
        navigation: { prevEl: '[data-companies-prev]', nextEl: '[data-companies-next]' },
        breakpoints: { 640: { slidesPerView: 2.1, spaceBetween: 20 }, 1024: { slidesPerView: 3.2, spaceBetween: 24 }, 1280: { slidesPerView: 4, spaceBetween: 24 } },
      });
      const empty = $('[data-companies-empty]');
      $$('[data-filter]').forEach((chip) => {
        chip.addEventListener('click', () => {
          $$('[data-filter]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
          const f = chip.dataset.filter;
          const list = allSlides.filter((s) => f === 'todos' || s.dataset.segment === f).map((s) => s.cloneNode(true));
          companies.removeAllSlides();
          companies.appendSlide(list);
          companies.slideTo(0, 0);
          empty.classList.toggle('hidden', list.length > 0);
          window.VertikaIcons && VertikaIcons.render(compEl);
          initTilt(compEl);
          if (hasGSAP && !reduceMotion) gsap.from($$('.swiper-slide', compEl), { opacity: 0, y: 24, duration: 0.7, stagger: 0.06, ease: 'expo.out' });
        });
      });
    }

    // Depoimentos
    const testi = $('[data-testimonials]');
    if (testi) {
      ensureSlides(testi, 8);
      new Swiper(testi, {
        slidesPerView: 1.05, centeredSlides: true, spaceBetween: 16, loop: true, grabCursor: true, speed: 800,
        autoplay: reduceMotion ? false : { delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true },
        pagination: { el: '.swiper-pagination', clickable: true },
        breakpoints: { 768: { slidesPerView: 1.6, spaceBetween: 24 }, 1280: { slidesPerView: 2.2, spaceBetween: 32 } },
      });
    }
  }

  /* ---------- Vanilla Tilt (profundidade 3D) ---------- */
  function initTilt(root = document) {
    if (!window.VanillaTilt || isTouch || reduceMotion) return;
    $$('[data-tilt]', root).forEach((el) => {
      if (el.vanillaTilt) return;
      const soft = el.hasAttribute('data-tilt-soft');
      VanillaTilt.init(el, { max: soft ? 4 : 9, speed: 800, perspective: 1200, glare: !soft, 'max-glare': 0.12, scale: soft ? 1 : 1.02, gyroscope: false });
    });
  }
  initTilt();

  /* ---------- Vídeo institucional (carrega o YouTube só ao clicar) ---------- */
  $$('[data-video]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.video;
      if (!id) { btn.querySelector('.mt-1').textContent = 'Vídeo em breve'; return; }
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = 'Vídeo institucional da Vertika Connect';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.className = 'aspect-video w-full rounded-3xl border border-white/10';
      btn.replaceWith(iframe);
    });
  });

  /* ---------- Cartão de membro ao vivo + envio pelo WhatsApp ---------- */
  const form = $('[data-signup]');
  if (form) {
    const card = {
      name: $('[data-card-name]'), company: $('[data-card-company]'),
      segment: $('[data-card-segment]'),
    };
    const defaults = { name: 'Seu nome', company: 'Sua empresa', segment: 'Segmento' };
    $$('[data-bind]', form).forEach((input) => {
      const key = input.dataset.bind;
      const update = () => {
        const v = input.value.trim();
        card[key].textContent = v || defaults[key];
        if (hasGSAP && !reduceMotion) gsap.fromTo(card[key], { opacity: 0.4 }, { opacity: 1, duration: 0.4 });
      };
      input.addEventListener('input', update);
      input.addEventListener('change', update);
    });

    // Máscara simples de telefone
    const tel = $('#f-whats');
    tel && tel.addEventListener('input', () => {
      const d = tel.value.replace(/\D/g, '').slice(0, 11);
      tel.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('[data-form-msg]');
      const missing = $$('[required]', form).filter((f) => !f.value.trim());
      $$('.field', form).forEach((f) => f.classList.remove('!border-red-400/70'));
      if (missing.length) {
        missing.forEach((f) => f.classList.add('!border-red-400/70'));
        missing[0].focus();
        msg.textContent = 'Preencha os campos destacados para continuar.';
        return;
      }
      const d = Object.fromEntries(new FormData(form));
      const text = [
        'Olá! Quero fazer parte da Vertika Connect.',
        `Nome: ${d.nome}`, `Empresa: ${d.empresa}`, `Segmento: ${d.segmento}`,
        `WhatsApp: ${d.whatsapp}`, 'Plano: Membro Vertika (R$ 30/mês)',
      ].join('\n');
      msg.textContent = 'Abrindo o WhatsApp para concluir seu cadastro…';
      window.open(waUrl(text), '_blank', 'noopener');
    });
  }

  /* ---------- tsParticles: carregado sob demanda, depois da página pronta ---------- */
  const particlesHost = $('#particles');
  const loadParticles = () => {
    if (!particlesHost || reduceMotion) return;
    const s = document.createElement('script');
    s.src = 'assets/vendor/tsparticles.slim.bundle.min.js';
    s.async = true;
    s.onload = async () => {
      if (!window.tsParticles) return;
      await loadSlim(tsParticles);
      tsParticles.load({
        id: 'particles',
        options: {
          fullScreen: { enable: false },
          fpsLimit: 60,
          detectRetina: true,
          pauseOnOutsideViewport: true,
          particles: {
            number: { value: isMobile ? 34 : 80, density: { enable: true, width: 1200, height: 800 } },
            color: { value: ['#2563EB', '#7C3AED', '#F8FAFC'] },
            opacity: { value: { min: 0.25, max: 0.7 } },
            size: { value: { min: 1, max: 2.6 } },
            links: { enable: true, distance: isMobile ? 110 : 150, color: '#5B6BF0', opacity: 0.22, width: 1 },
            move: { enable: true, speed: 0.45, outModes: { default: 'bounce' } },
          },
          interactivity: {
            events: { onHover: { enable: !isTouch, mode: 'grab' }, resize: { enable: true } },
            modes: { grab: { distance: 170, links: { opacity: 0.55 } } },
          },
        },
      });
    };
    document.head.appendChild(s);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(loadParticles, { timeout: 1500 });
  else window.addEventListener('load', () => setTimeout(loadParticles, 300));

  // Recalcula posições quando fontes/imagens terminam de carregar
  window.addEventListener('load', () => hasGSAP && ScrollTrigger.refresh());
})();
