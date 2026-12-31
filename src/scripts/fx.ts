/* 视觉特效层：自定义光标 / 磁吸 / 3D倾斜+聚光 / 粒子连线 / 标题解码 / 滚动进度。
   全部 vanilla、无第三方依赖；尊重 prefers-reduced-motion 与触屏降级；粒子延迟到空闲初始化。 */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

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

/* ---------- 隧道背景（canvas，中心放射网格向纵深流动） ---------- */
const tunnel = document.getElementById('tunnel') as HTMLCanvasElement | null;
if (tunnel && !reduced) {
  const ctx = tunnel.getContext('2d');
  if (ctx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const neon = getComputedStyle(document.documentElement).getPropertyValue('--neon').trim() || '#22d3ee';
    let w = 0, h = 0;
    const resize = () => {
      w = tunnel.width = Math.floor(tunnel.clientWidth * dpr);
      h = tunnel.height = Math.floor(tunnel.clientHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);
    const RINGS = 26, SPOKES = 24;
    let t = 0;
    let running = true;
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) loop(); });
    const loop = () => {
      if (!running) return;
      t += 0.0035;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.46;
      const maxR = Math.hypot(w, h);
      ctx.lineWidth = 1 * dpr;
      // 放射辐条
      ctx.strokeStyle = neon;
      for (let s = 0; s < SPOKES; s++) {
        const a = (s / SPOKES) * Math.PI * 2;
        ctx.globalAlpha = 0.035;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
        ctx.stroke();
      }
      // 向纵深流动的同心环
      for (let i = 0; i < RINGS; i++) {
        const p = ((i / RINGS) + (t % 1)) % 1;
        const r = Math.pow(p, 2.2) * maxR;
        ctx.globalAlpha = Math.min(0.5, p * 0.5) * (1 - p * 0.3);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    };
    loop();
  }
}

/* ---------- Hero 立方体指针视差 ---------- */
if (finePointer && !reduced) {
  const orb = document.querySelector<HTMLElement>('[data-parallax]');
  if (orb) {
    const cube = orb.querySelector<HTMLElement>('.cube');
    window.addEventListener('pointermove', (e) => {
      const dx = (e.clientX / innerWidth - 0.5);
      const dy = (e.clientY / innerHeight - 0.5);
      orb.style.transform = `translate(${dx * 24}px, ${dy * 24}px)`;
      if (cube) cube.style.animationPlayState = 'running';
    }, { passive: true });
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