/* ==========================================================================
   Vertika Connect — Rede de conexões (SVG animado)
   Gera nós (segmentos) e linhas curvas; "pulsos" viajam pelas linhas
   representando indicações entre empresas. Só anima quando está visível.
   ========================================================================== */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.querySelector('[data-network]');
  if (!svg) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gLines = svg.querySelector('[data-net-lines]');
  const gPulses = svg.querySelector('[data-net-pulses]');
  const gNodes = svg.querySelector('[data-net-nodes]');

  const C = { x: 300, y: 300 };
  const segments = ['Contabilidade', 'Marketing', 'Advocacia', 'Engenharia', 'Saúde', 'Tecnologia', 'Imobiliário', 'Energia', 'Gastronomia', 'Arquitetura'];

  // Nós: hub central + anel de segmentos + satélites pequenos
  const nodes = [{ x: C.x, y: C.y, r: 30, label: 'Vertika', hub: true }];
  segments.forEach((label, i) => {
    const a = (i / segments.length) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 ? 175 : 205;
    nodes.push({ x: C.x + Math.cos(a) * rad, y: C.y + Math.sin(a) * rad, r: 7, label, a });
  });
  const ringCount = segments.length;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const rad = 250 + (i % 3) * 14;
    nodes.push({ x: C.x + Math.cos(a) * rad, y: C.y + Math.sin(a) * rad, r: 3, label: '' });
  }

  // Ligações: hub ↔ anel, anel ↔ vizinhos/cruzadas, anel ↔ satélites
  const links = [];
  for (let i = 1; i <= ringCount; i++) {
    links.push([0, i]);
    links.push([i, (i % ringCount) + 1]);
    if (i % 3 === 0) links.push([i, ((i + 3) % ringCount) + 1]);
  }
  for (let s = ringCount + 1; s < nodes.length; s++) {
    // satélite liga ao nó do anel mais próximo
    let best = 1, bd = Infinity;
    for (let i = 1; i <= ringCount; i++) {
      const d = Math.hypot(nodes[s].x - nodes[i].x, nodes[s].y - nodes[i].y);
      if (d < bd) { bd = d; best = i; }
    }
    links.push([best, s]);
  }

  const el = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  // Linhas curvas (leve arco em direção ao centro)
  const paths = links.map(([a, b]) => {
    const A = nodes[a], B = nodes[b];
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const k = a === 0 ? 0 : 0.18;
    const cx = mx + (C.x - mx) * k, cy = my + (C.y - my) * k;
    const p = el('path', { d: `M${A.x.toFixed(1)} ${A.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${B.x.toFixed(1)} ${B.y.toFixed(1)}`, class: 'net-line' });
    gLines.appendChild(p);
    return p;
  });

  // Nós
  nodes.forEach((n) => {
    const g = el('g', { class: 'net-node' + (n.hub ? ' is-hub' : '') });
    if (n.hub) {
      g.appendChild(el('circle', { cx: n.x, cy: n.y, r: n.r + 14, fill: 'rgba(124,58,237,.12)' }));
    }
    g.appendChild(el('circle', { class: 'core', cx: n.x, cy: n.y, r: n.r }));
    if (n.label) {
      const t = el('text', { x: n.x, y: n.y, 'text-anchor': 'middle', 'dominant-baseline': 'middle' });
      if (n.hub) {
        t.setAttribute('style', 'font-weight:600;font-size:12px;fill:#fff');
      } else {
        const out = 22;
        t.setAttribute('x', (n.x + Math.cos(n.a) * out).toFixed(1));
        t.setAttribute('y', (n.y + Math.sin(n.a) * out).toFixed(1));
        const cos = Math.cos(n.a);
        t.setAttribute('text-anchor', cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle');
      }
      t.textContent = n.label;
      g.appendChild(t);
    }
    gNodes.appendChild(g);
  });

  // Entrada: linhas se desenham (GSAP, se disponível)
  const lengths = paths.map((p) => p.getTotalLength());
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    paths.forEach((p, i) => { p.style.strokeDasharray = lengths[i]; p.style.strokeDashoffset = lengths[i]; });
    gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 75%', once: true } })
      .to(paths, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.02 })
      .from(gNodes.children, { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.6, ease: 'back.out(2)', stagger: 0.025 }, 0.3);
  }

  if (reduceMotion) return;

  // Pulsos: viajam por linhas aleatórias (indicações circulando)
  const PULSES = 9;
  const pulses = [];
  for (let i = 0; i < PULSES; i++) {
    const c = el('circle', { r: 2.6, class: 'net-pulse', opacity: 0 });
    gPulses.appendChild(c);
    pulses.push({ c, path: 0, t: Math.random(), speed: 0.004 + Math.random() * 0.004, dir: 1 });
  }
  const pick = (p) => {
    p.path = Math.floor(Math.random() * paths.length);
    p.t = 0;
    p.dir = Math.random() > 0.5 ? 1 : -1;
    p.speed = 0.0035 + Math.random() * 0.0045;
  };
  pulses.forEach(pick);

  let running = false, raf = 0;
  const tick = () => {
    for (const p of pulses) {
      p.t += p.speed;
      if (p.t >= 1) pick(p);
      const len = lengths[p.path];
      const pos = paths[p.path].getPointAtLength((p.dir > 0 ? p.t : 1 - p.t) * len);
      p.c.setAttribute('cx', pos.x);
      p.c.setAttribute('cy', pos.y);
      p.c.setAttribute('opacity', Math.sin(p.t * Math.PI).toFixed(2));
    }
    raf = requestAnimationFrame(tick);
  };

  new IntersectionObserver((entries) => {
    const vis = entries[0].isIntersecting;
    if (vis && !running) { running = true; raf = requestAnimationFrame(tick); }
    if (!vis && running) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.1 }).observe(svg);
})();
