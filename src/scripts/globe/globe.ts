import { cables, stations } from './cables';
import { gridCenters, lookAt, project, readMask, smoothPath, toVector } from './geo';
import { brazilMask, landMask, landStep } from './land';

/** Segundos da abertura: partículas, continentes, cabos. Depois, só os pulsos. */
const INTRO = 3;
const START_LON = -38;
const TILT = 4;
const DEGREES_PER_SECOND = 3.2;
const SEEN_KEY = 'globo-visto';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => 1 - (1 - clamp(value)) ** 3;

/** Números repetíveis: a abertura é sempre igual, e os testes também. */
function randomizer(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

function buildDots() {
  const centers = gridCenters(landStep);
  const brazil = new Set(readMask(brazilMask));
  // O Brasil fica no fim da lista para ser desenhado por cima.
  const cells = readMask(landMask).sort(
    (a, b) => Number(brazil.has(a)) - Number(brazil.has(b)),
  );
  const random = randomizer(7);
  const size = cells.length * 3;
  const land = new Float32Array(size);
  const cloud = new Float32Array(size);
  const shell = new Float32Array(size);
  const delay = new Float32Array(cells.length);

  cells.forEach((cell, i) => {
    const home = toVector(centers[cell] ?? [0, 0]);
    const drift = home.map((value) => value + (random() - 0.5) * 1.5);
    const length = Math.hypot(...drift) || 1;
    // Nuvem dentro da esfera: nada é cortado pela borda do canvas.
    const away = 0.15 + random() * 0.85;
    drift.forEach((value, k) => {
      land[i * 3 + k] = home[k] ?? 0;
      shell[i * 3 + k] = value / length;
      cloud[i * 3 + k] = (value / length) * away;
    });
    delay[i] = random();
  });
  return { land, cloud, shell, delay, brazilFrom: cells.length - brazil.size };
}

function buildGrid(): Float32Array[] {
  const lines: Float32Array[] = [];
  const line = (count: number, at: (i: number) => [number, number]) =>
    new Float32Array(Array.from({ length: count }, (_, i) => toVector(at(i))).flat());
  for (let lon = 0; lon < 360; lon += 30) lines.push(line(41, (i) => [lon, -80 + i * 4]));
  for (let lat = -60; lat <= 60; lat += 30) lines.push(line(91, (i) => [i * 4, lat]));
  return lines;
}

/** Desenha o globo no canvas. O quadro depende só do relógio e do olhar. */
function createRenderer(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const style = getComputedStyle(canvas);
  const color = (name: string) => style.getPropertyValue(`--color-${name}`).trim();
  const palette = {
    surface: color('surface'),
    border: color('border'),
    line: color('border-strong'),
    accent: color('accent'),
    bright: color('accent-hover'),
    text: color('text'),
  };

  const dots = buildDots();
  const count = dots.delay.length;
  const posed = new Float32Array(count * 3);
  const dotView = new Float32Array(count * 3);
  const withView = (points: Float32Array) => ({
    points,
    view: new Float32Array(points.length),
  });
  const grid = buildGrid().map(withView);
  const paths = cables.map(({ route, brazil }) => ({
    ...withView(smoothPath(route)),
    brazil,
  }));
  const marks = withView(new Float32Array(stations.flatMap(({ at }) => toVector(at))));

  let radius = 0;
  let center = 0;

  function resize() {
    const size = canvas.clientWidth;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(size * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    center = size / 2;
    radius = size * 0.47;
  }

  /** Traça só o trecho visível, de `from` até `to` (em pontos da linha). */
  function trace(view: Float32Array, from: number, to: number) {
    context.beginPath();
    let drawing = false;
    for (let i = from; i <= to; i++) {
      const visible = (view[i * 3 + 2] ?? 0) > 0.02;
      if (visible) {
        const x = center + (view[i * 3] ?? 0) * radius;
        const y = center - (view[i * 3 + 1] ?? 0) * radius;
        if (drawing) context.lineTo(x, y);
        else context.moveTo(x, y);
      }
      drawing = visible;
    }
    context.stroke();
  }

  function disc(x: number, y: number, r: number) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
  }

  function poseDots(clock: number): Float32Array {
    if (clock >= 2) return dots.land;
    for (let i = 0; i < count; i++) {
      const wait = dots.delay[i] ?? 0;
      const gather = ease((clock - wait * 0.35) / 0.65);
      const settle = ease((clock - 1 - wait * 0.3) / 0.7);
      for (let k = i * 3; k < i * 3 + 3; k++) {
        const cloud = dots.cloud[k] ?? 0;
        const shell = cloud + ((dots.shell[k] ?? 0) - cloud) * gather;
        posed[k] = shell + ((dots.land[k] ?? 0) - shell) * settle;
      }
    }
    return posed;
  }

  function drawDots(clock: number) {
    const fade = ease(clock / 0.8);
    const size = Math.max(1.1, radius * 0.0092);
    // Três faixas de profundidade bastam para dar volume sem trocar de cor a cada ponto.
    const bands = [
      { from: 0.03, to: 0.35, alpha: 0.28 },
      { from: 0.35, to: 0.7, alpha: 0.48 },
      { from: 0.7, to: 9, alpha: 0.66 },
    ];
    for (const { from, to, alpha } of bands) {
      for (const isBrazil of [false, true]) {
        context.fillStyle = isBrazil ? palette.bright : palette.accent;
        context.globalAlpha = fade * (isBrazil ? Math.min(1, alpha * 1.5) : alpha);
        const first = isBrazil ? dots.brazilFrom : 0;
        const end = isBrazil ? count : dots.brazilFrom;
        context.beginPath();
        for (let i = first; i < end; i++) {
          const z = dotView[i * 3 + 2] ?? 0;
          if (z < from || z >= to) continue;
          const x = center + (dotView[i * 3] ?? 0) * radius;
          const y = center - (dotView[i * 3 + 1] ?? 0) * radius;
          context.rect(x - size / 2, y - size / 2, size, size);
        }
        context.fill();
      }
    }
  }

  function drawCables(clock: number) {
    paths.forEach(({ view, brazil }, index) => {
      const last = view.length / 3 - 1;
      // Os cabos do Brasil acendem primeiro.
      const grown = ease((clock - 2 - index * 0.045) / 0.5);
      if (grown === 0) return;
      context.strokeStyle = brazil ? palette.bright : palette.line;
      context.globalAlpha = brazil ? 0.75 : 0.7;
      context.lineWidth = brazil ? 1.3 : 1;
      trace(view, 0, Math.round(last * grown));

      if (clock < INTRO) return;
      // Um pulso em cada sentido, com cauda curta.
      const speed = 26 / last;
      for (const direction of [0, 1]) {
        const progress =
          ((clock - INTRO) * speed * 0.8 + index * 0.37 + direction * 0.5) % 1.25;
        if (progress > 1) continue;
        const head = Math.round((direction ? 1 - progress : progress) * last);
        const tail = direction ? Math.min(last, head + 6) : Math.max(0, head - 6);
        context.strokeStyle = palette.text;
        context.globalAlpha = brazil ? 0.9 : 0.55;
        context.lineWidth = brazil ? 1.8 : 1.4;
        trace(view, Math.min(head, tail), Math.max(head, tail));
      }
    });
  }

  function drawStations(clock: number) {
    stations.forEach(({ brazil }, i) => {
      const shown = ease((clock - 2 - i * 0.035) / 0.35);
      if (shown === 0 || (marks.view[i * 3 + 2] ?? 0) < 0.05) return;
      const x = center + (marks.view[i * 3] ?? 0) * radius;
      const y = center - (marks.view[i * 3 + 1] ?? 0) * radius;
      context.fillStyle = palette.text;
      context.globalAlpha = shown * (brazil ? 1 : 0.7);
      disc(x, y, brazil ? 2.6 : 1.7);
      context.fill();
      if (brazil) {
        const wave = (Math.max(0, clock - INTRO) / 3 + i * 0.5) % 1;
        context.strokeStyle = palette.bright;
        context.lineWidth = 1;
        context.globalAlpha = shown * 0.6 * (1 - wave);
        disc(x, y, 4 + wave * radius * 0.05);
        context.stroke();
      }
    });
  }

  function draw(clock: number, lookLon: number, lookLat: number) {
    const camera = lookAt(
      START_LON - clock * DEGREES_PER_SECOND + lookLon,
      TILT + lookLat,
    );
    project(poseDots(clock), camera, dotView);
    for (const { points, view } of [...grid, ...paths, marks])
      project(points, camera, view);

    context.globalAlpha = 1;
    context.clearRect(0, 0, center * 2, center * 2);

    const body = ease((clock - 0.5) / 1);
    context.globalAlpha = body * 0.55;
    context.fillStyle = palette.surface;
    disc(center, center, radius);
    context.fill();
    context.globalAlpha = body;
    context.strokeStyle = palette.border;
    context.lineWidth = 1;
    context.stroke();

    const gridAlpha = ease((clock - 1.1) / 0.9);
    if (gridAlpha > 0) {
      context.strokeStyle = palette.border;
      context.globalAlpha = gridAlpha * 0.7;
      for (const { view } of grid) trace(view, 0, view.length / 3 - 1);
    }
    drawDots(clock);
    drawCables(clock);
    drawStations(clock);
    context.globalAlpha = 1;
  }

  return { resize, draw };
}

/** A abertura completa roda uma vez por sessão. */
function firstVisit(): boolean {
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false;
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Sem armazenamento, a abertura só se repete.
  }
  return true;
}

export function mountGlobe(root: HTMLElement): void {
  const canvas = root.querySelector('canvas');
  const toggle = root.querySelector('button');
  if (!canvas || !toggle) return;

  const context = canvas.getContext('2d');
  if (!context) {
    const image = new Image();
    image.src = root.dataset['fallback'] ?? '';
    // A descrição já está no elemento em volta.
    image.alt = '';
    canvas.replaceWith(image);
    return;
  }

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Telas de toque recebem metade dos quadros: a rotação é lenta e poupa bateria.
  const minimumGap = hover ? 0 : 1 / 31;
  const renderer = createRenderer(canvas, context);

  let clock = !calm && firstVisit() ? 0 : INTRO + 0.6;
  let playing = !calm;
  let onScreen = true;
  let frame = 0;
  let previous = 0;
  const look = { lon: 0, lat: 0, toLon: 0, toLat: 0 };

  const draw = () => {
    renderer.draw(clock, look.lon, look.lat);
  };

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const gap = (now - previous) / 1000;
    if (gap < minimumGap) return;
    previous = now;
    // Depois de uma pausa longa, continua de onde parou em vez de saltar.
    const step = Math.min(gap, 0.1);
    clock += step;
    const follow = 1 - Math.exp(-step * 4);
    look.lon += (look.toLon - look.lon) * follow;
    look.lat += (look.toLat - look.lat) * follow;
    draw();
  }

  function update() {
    const shouldRun = playing && onScreen && !document.hidden;
    if (shouldRun && frame === 0) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function label(button: HTMLButtonElement) {
    button.textContent = playing ? 'pausar' : 'animar';
    button.setAttribute('aria-label', `${button.textContent} o globo`);
  }

  toggle.addEventListener('click', () => {
    playing = !playing;
    label(toggle);
    update();
  });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    update();
  }).observe(canvas);
  new ResizeObserver(() => {
    renderer.resize();
    draw();
  }).observe(canvas);
  if (hover) {
    window.addEventListener(
      'pointermove',
      ({ clientX, clientY }) => {
        look.toLon = (0.5 - clientX / window.innerWidth) * 14;
        look.toLat = (clientY / window.innerHeight - 0.5) * 10;
      },
      { passive: true },
    );
  }

  label(toggle);
  toggle.classList.remove('invisible');
  update();
}

const root = document.querySelector<HTMLElement>('[data-globe]');
if (root) mountGlobe(root);
