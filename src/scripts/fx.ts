/* 视觉特效层：自定义光标 / 磁吸 / 3D倾斜+聚光 / 粒子连线 / 标题解码 / 滚动进度。
   全部 vanilla、无第三方依赖；尊重 prefers-reduced-motion 与触屏降级；粒子延迟到空闲初始化。 */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
document.documentElement.classList.add('js');

/* ---------- 滚动进度条 ---------- */
const progress = document.getElementById('scroll-progress');
if (progress) {
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : '0%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- 自定义光标 ---------- */
if (finePointer && !reduced) {
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  document.body.append(dot, ring);
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  const hoverSel = 'a, button, .tilt, [data-magnetic]';
  document.addEventListener('pointerover', (e) => {
    if ((e.target as Element).closest?.(hoverSel)) ring.classList.add('is-active');
  });
  document.addEventListener('pointerout', (e) => {
    if ((e.target as Element).closest?.(hoverSel)) ring.classList.remove('is-active');
  });
  const tick = () => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- 磁吸按钮 ---------- */
if (finePointer && !reduced) {
  document.querySelectorAll<HTMLElement>('[data-magnetic], .btn-primary, .btn-ghost').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.setProperty('--tx', `${dx * 0.22}px`);
      el.style.setProperty('--ty', `${dy * 0.22}px`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--tx', '0px');
      el.style.setProperty('--ty', '0px');
    });
  });
}

/* ---------- 3D 倾斜 + 聚光 ---------- */
if (finePointer && !reduced) {
  document.querySelectorAll<HTMLElement>('.tilt, .spot').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', `${px * 100}%`);
      el.style.setProperty('--my', `${py * 100}%`);
      if (el.classList.contains('tilt')) {
        el.style.setProperty('--ry', `${(px - 0.5) * 10}deg`);
        el.style.setProperty('--rx', `${(0.5 - py) * 10}deg`);
      }
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------- 标题解码（scramble） ---------- */
if (!reduced) {
  const CHARS = '01<>/#*+=△▲◇◆░▒';
  const scramble = (el: HTMLElement) => {
    const final = el.dataset.scramble || el.textContent || '';
    const len = final.length;
    let frame = 0;
    const total = 26;
    const step = () => {
      frame++;
      const settled = Math.floor((frame / total) * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        out += i < settled ? final[i] : CHARS[Math.floor(Math.random() * CHARS.length)];
      }
      el.textContent = out;
      if (frame < total) requestAnimationFrame(step);
      else el.textContent = final;
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        scramble(en.target as HTMLElement);
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => io.observe(el));
}

/* ---------- 招牌：粒子成字（光点飞来拼成标题，鼠标冲散再聚回，静止停帧、划过唤醒） ---------- */
const heroCanvas = document.getElementById('hero-fx') as HTMLCanvasElement | null;
const heroTitle = document.getElementById('hero-title') as HTMLElement | null;
if (heroCanvas && heroTitle && !reduced) {
  const x = heroCanvas.getContext('2d');
  if (x) {
    heroTitle.classList.add('ghost');
    const css = getComputedStyle(document.documentElement);
    const neon = css.getPropertyValue('--neon').trim() || '#22d3ee';
    const neon2 = css.getPropertyValue('--neon2').trim() || '#a78bfa';
    const ink = css.getPropertyValue('--ink').trim() || '#e9edf7';
    const bg = css.getPropertyValue('--bg').trim() || '#070b14';
    const FF = getComputedStyle(heroTitle).fontFamily;
    let W = 0, H = 0, D = 1, mob = false;
    let P: { x: number; y: number; vx: number; vy: number; tx: number; ty: number; h: number }[] = [];
    let mx = -9999, my = -9999, t0 = performance.now(), run = true, idle = false;
    const build = () => {
      D = Math.min(window.devicePixelRatio || 1, 1.5);
      W = heroCanvas.clientWidth; H = heroCanvas.clientHeight;
      heroCanvas.width = W * D; heroCanvas.height = H * D;
      x.setTransform(D, 0, 0, D, 0, 0);
      mob = W < 760;
      const r = heroTitle.getBoundingClientRect(), h = heroCanvas.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(heroTitle).fontSize);
      const o = document.createElement('canvas'), q = o.getContext('2d')!;
      o.width = W; o.height = H;
      q.font = `900 ${fs}px ${FF}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff';
      q.fillText(heroTitle.textContent || '', r.left - h.left + r.width / 2, r.top - h.top + r.height / 2);
      const d = q.getImageData(0, 0, W, H).data, st = mob ? 3 : 4, T: number[] = [];
      for (let yy = 0; yy < H; yy += st) for (let ii = 0; ii < W; ii += st) if (d[(yy * W + ii) * 4 + 3] > 128) T.push(ii, yy);
      const old = P; P = [];
      for (let k = 0; k < T.length / 2; k++) {
        const p = old[k] || { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, h: Math.random(), tx: 0, ty: 0 };
        p.tx = T[k * 2]; p.ty = T[k * 2 + 1]; P.push(p);
      }
      x.fillStyle = bg; x.fillRect(0, 0, W, H);
      t0 = performance.now(); idle = false;
    };
    const wake = () => { if (idle && run) { idle = false; requestAnimationFrame(f); } };
    build();
    let rt: number; window.addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(() => { build(); wake(); }, 150); });
    heroCanvas.parentElement?.addEventListener('pointermove', (e) => {
      const h = heroCanvas.getBoundingClientRect(); mx = e.clientX - h.left; my = e.clientY - h.top; wake();
    }, { passive: true });
    heroCanvas.parentElement?.addEventListener('pointerleave', () => { mx = my = -9999; });
    new IntersectionObserver((es) => { run = es[0].isIntersecting; if (run && !idle) requestAnimationFrame(f); }).observe(heroCanvas);
    const R2 = mob ? 6000 : 14000, sz = mob ? 1.8 : 2.2;
    function f(now: number) {
      if (!run || !x) return;
      const t = Math.max(0, (now - t0) / 1000);
      let pull = Math.min(1, Math.max(0, (t - 0.25) / 1.5)); pull = pull * pull * (3 - 2 * pull);
      x.globalAlpha = 0.28; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      const wh: typeof P = [], c1: typeof P = [], c2: typeof P = [];
      let mv = 0;
      for (const p of P) {
        p.vx += (p.tx - p.x) * 0.012 * pull; p.vy += (p.ty - p.y) * 0.012 * pull;
        if (pull < 1) { p.vx += (Math.random() - 0.5) * 0.6 * (1 - pull); p.vy += (Math.random() - 0.5) * 0.6 * (1 - pull); }
        const ex = p.x - mx, ey = p.y - my, dd = ex * ex + ey * ey;
        if (dd < R2) { const fz = (R2 - dd) / R2 * 3.2, l = Math.sqrt(dd) || 1; p.vx += ex / l * fz; p.vy += ey / l * fz; }
        p.vx *= 0.86; p.vy *= 0.86; p.x += p.vx; p.y += p.vy;
        const sp = Math.abs(p.vx) + Math.abs(p.vy); if (sp > mv) mv = sp;
        (sp > 0.35 ? (p.h < 0.5 ? c1 : c2) : wh).push(p);
      }
      const dr = (arr: typeof P, col: string, a = 1) => { x.globalAlpha = a; x.fillStyle = col; for (const p of arr) x.fillRect(p.x, p.y, sz, sz); x.globalAlpha = 1; };
      dr(wh, ink, 0.92); dr(c1, neon); dr(c2, neon2);
      if (pull >= 1 && mv < 0.02) { x.fillStyle = bg; x.fillRect(0, 0, W, H); dr(P, ink, 0.92); idle = true; return; }
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
}

/* ---------- 编排式入场 + 滚动逐条触发 ---------- */
window.setTimeout(() => {
  document.querySelectorAll('[data-entrance]').forEach((el, i) => {
    (el as HTMLElement).style.transitionDelay = `${i * 120}ms`;
    el.classList.add('in');
  });
}, 300);
{
  const groups = document.querySelectorAll('[data-reveal-group]');
  groups.forEach((g) => {
    g.querySelectorAll('[data-reveal]').forEach((el, i) => {
      (el as HTMLElement).style.transitionDelay = `${Math.min(i, 8) * 70}ms`;
    });
  });
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}

/* ---------- HUD 实时读数（滚动% / 指针坐标 / 时钟） ---------- */
{
  const hud = document.getElementById('hud');
  if (hud && finePointer) {
    const s = hud.querySelector('[data-hud-scroll]');
    const c = hud.querySelector('[data-hud-coord]');
    const k = hud.querySelector('[data-hud-clock]');
    const pad = (n: number, w = 3) => String(n).padStart(w, '0');
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (s) s.textContent = `SCROLL ${pad(max > 0 ? Math.round(scrollY / max * 100) : 0)}%`;
      if (k) k.textContent = new Date().toTimeString().slice(0, 8);
    };
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('pointermove', (e) => { if (c) c.textContent = `X ${pad(e.clientX, 4)} Y ${pad(e.clientY, 4)}`; }, { passive: true });
    setInterval(upd, 1000); upd();
  }
}

/* ---------- 粒子连线星空（canvas，空闲初始化、隐藏暂停） ---------- */
const canvas = document.getElementById('fx-canvas') as HTMLCanvasElement | null;
if (canvas && !reduced) {
  const start = () => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, pts: { x: number; y: number; vx: number; vy: number }[] = [];
    const neon = getComputedStyle(document.documentElement).getPropertyValue('--neon').trim() || '#22d3ee';
    const resize = () => {
      w = canvas.width = Math.floor(innerWidth * dpr);
      h = canvas.height = Math.floor(innerHeight * dpr);
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      const n = Math.min(80, Math.floor((innerWidth * innerHeight) / 22000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22 * dpr,
        vy: (Math.random() - 0.5) * 0.22 * dpr,
      }));
    };
    resize();
    window.addEventListener('resize', resize);
    let running = true;
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) loop(); });
    const LINK = 130 * dpr;
    const loop = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      ctx.strokeStyle = neon;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.hypot(dx, dy);
          if (d < LINK) {
            ctx.globalAlpha = (1 - d / LINK) * 0.16;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = neon;
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.2 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    };
    loop();
  };
  if ('requestIdleCallback' in window) (window as any).requestIdleCallback(start, { timeout: 2500 });
  else window.addEventListener('load', () => setTimeout(start, 300));
}