/* ============================================================
   Detection scene for the hero: a flat, top-down traffic scene
   with tracked boxes, IDs and trails, drawn the way a detector
   overlay draws them. Simulated, and labelled that way on the page.
   ============================================================ */
(function visionScene() {
  const canvas = document.getElementById('vision-canvas');
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONO = '11px "JetBrains Mono", ui-monospace, Menlo, monospace';
  const CLASS = {
    car:   { color: '#4ade80', w: 46, h: 22, body: '#8d949c' },
    truck: { color: '#fbbf24', w: 74, h: 26, body: '#a39a8c' },
    van:   { color: '#60a5fa', w: 56, h: 24, body: '#7f8a98' },
  };
  const LANES = [0.30, 0.50, 0.70]; // lane centres as a fraction of height
  const SPEEDS = [62, 80, 100];      // pixels per second per lane

  let W = 0, H = 0, sc = 1, dpr = 1, running = false, last = 0, clock = 0, nextId = 11;
  let vehicles = [];

  function seedRandom(seed) {
    let s = seed;
    return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  }
  const rand = seedRandom(7);

  function spawn(lane, x) {
    const kinds = ['car', 'car', 'car', 'van', 'truck'];
    const kind = kinds[Math.floor(rand() * kinds.length)];
    return { lane, kind, x, id: nextId++, conf: 0.88 + rand() * 0.1, trail: [] };
  }

  function layout() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(Math.round(rect.width), 200);
    H = Math.round(W * 0.625);
    sc = Math.max(0.62, Math.min(1, W / 480));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vehicles = [];
    LANES.forEach((_, lane) => {
      let x = rand() * 80 - 40;
      while (x < W + 60) {
        vehicles.push(spawn(lane, x));
        x += (150 + rand() * 120) * sc;
      }
    });
  }

  function drawRoad() {
    ctx.fillStyle = '#1b1e22';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#23272c';
    ctx.fillRect(0, H * 0.18, W, H * 0.64);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(0, H * 0.18); ctx.lineTo(W, H * 0.18);
    ctx.moveTo(0, H * 0.82); ctx.lineTo(W, H * 0.82);
    ctx.stroke();
    ctx.setLineDash([14, 14]);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    [0.40, 0.60].forEach(f => { ctx.moveTo(0, H * f); ctx.lineTo(W, H * f); });
    ctx.stroke();
    ctx.setLineDash([]);
    // counting line
    const lx = W * 0.62;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(lx, H * 0.18); ctx.lineTo(lx, H * 0.82); ctx.stroke();
  }

  function drawVehicle(v) {
    const base = CLASS[v.kind];
    const spec = { color: base.color, body: base.body, w: base.w * sc, h: base.h * sc };
    const y = H * LANES[v.lane];
    const x = v.x;
    ctx.fillStyle = spec.body;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x - spec.w / 2, y - spec.h / 2, spec.w, spec.h, 4) : ctx.rect(x - spec.w / 2, y - spec.h / 2, spec.w, spec.h);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(x + spec.w * 0.05, y - spec.h / 2 + 3, spec.w * 0.28, spec.h - 6); // windscreen

    // trail
    if (v.trail.length > 1) {
      ctx.strokeStyle = spec.color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      v.trail.forEach((p, i) => (i ? ctx.lineTo(p, y) : ctx.moveTo(p, y)));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // box and label
    const bx = x - spec.w / 2 - 4, by = y - spec.h / 2 - 4, bw = spec.w + 8, bh = spec.h + 8;
    ctx.strokeStyle = spec.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, bw, bh);
    const label = `${v.kind} ${v.conf.toFixed(2)} #${v.id}`;
    ctx.font = MONO;
    const tw = ctx.measureText(label).width + 8;
    const ly = by - 15 < 0 ? by + bh : by - 15;
    ctx.fillStyle = spec.color;
    ctx.fillRect(bx, ly, tw, 15);
    ctx.fillStyle = '#0b0b0b';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + 4, ly + 8);
  }

  function drawHud() {
    ctx.font = MONO;
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('CAM 03  RTSP  20 FPS', 12, 10);
    const s = Math.floor(clock) % 60, m = Math.floor(clock / 60) % 60;
    const t = `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    ctx.textAlign = 'right';
    ctx.fillText(t, W - 12, 10);
    ctx.textAlign = 'left';
    const count = vehicles.filter(v => v.x > W * 0.62).length;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`past line: ${count}`, 12, H - 10);
  }

  function draw() {
    drawRoad();
    vehicles.forEach(drawVehicle);
    drawHud();
  }

  function step(dt) {
    clock += dt;
    vehicles.forEach(v => {
      v.x += SPEEDS[v.lane] * sc * dt;
      v.trail.push(v.x);
      if (v.trail.length > 28) v.trail.shift();
    });
    vehicles = vehicles.filter(v => v.x < W + 90);
    LANES.forEach((_, lane) => {
      const inLane = vehicles.filter(v => v.lane === lane);
      const minX = inLane.length ? Math.min(...inLane.map(v => v.x)) : W;
      if (minX > (150 + rand() * 90) * sc) vehicles.push(spawn(lane, -50));
    });
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    if (dt >= 1 / 30) { // about 30 draws per second
      last = now;
      step(dt);
      draw();
    }
    requestAnimationFrame(frame);
  }

  function start() { if (running || reduce) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  function stop() { running = false; }

  layout();
  for (let i = 0; i < 30; i++) step(0.05); // warm up so trails exist
  draw();

  if (reduce) return;

  const io = new IntersectionObserver(entries => entries.forEach(e => (e.isIntersecting ? start() : stop())));
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); draw(); }, 150);
  });
})();
