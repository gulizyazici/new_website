/* =========================================================
   1. İLK EKRAN: SIVI AKINTI EFEKTİ (Sadece .hero-wrapper içinde)
   ========================================================= */
const heroWrapper = document.getElementById('heroWrapper');
const fluidCanvas = document.getElementById('fluidCanvas');
const fCtx = fluidCanvas.getContext('2d');

let fWidth = (fluidCanvas.width = heroWrapper.clientWidth);
let fHeight = (fluidCanvas.height = heroWrapper.clientHeight);

let mouseX = fWidth * 0.55;
let mouseY = fHeight * 0.45;
let smoothX = mouseX;
let smoothY = mouseY;
let isOverHero = true;

heroWrapper.addEventListener('mousemove', (e) => {
  const rect = heroWrapper.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
  isOverHero = true;
});

heroWrapper.addEventListener('mouseleave', () => {
  isOverHero = false;
});

const pointCount = 28;
const points = Array.from({ length: pointCount }, (_, i) => ({
  x: smoothX - i * 14,
  y: smoothY,
  phase: i * 0.35
}));

function drawFluidRibbon(offsetPhase, thickness, alpha, colorRgb) {
  if (points.length < 3) return;

  const leftSide = [];
  const rightSide = [];

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const progress = 1 - i / (points.length - 1);

    const prev = points[Math.max(i - 1, 0)];
    const next = points[Math.min(i + 1, points.length - 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;

    const nx = -dy / len;
    const ny = dx / len;

    const wave = Math.sin(p.phase + offsetPhase) * (18 * progress + 6);
    const halfWidth = thickness * Math.pow(progress, 0.75) + wave * 0.35;

    const cx = p.x + nx * wave;
    const cy = p.y + ny * wave;

    leftSide.push({
      x: cx + nx * halfWidth,
      y: cy + ny * halfWidth
    });
    rightSide.push({
      x: cx - nx * halfWidth,
      y: cy - ny * halfWidth
    });
  }

  fCtx.save();
  fCtx.beginPath();

  fCtx.moveTo(leftSide[0].x, leftSide[0].y);
  for (let i = 1; i < leftSide.length - 1; i++) {
    const xc = (leftSide[i].x + leftSide[i + 1].x) * 0.5;
    const yc = (leftSide[i].y + leftSide[i + 1].y) * 0.5;
    fCtx.quadraticCurveTo(leftSide[i].x, leftSide[i].y, xc, yc);
  }

  const lastLeft = leftSide[leftSide.length - 1];
  const lastRight = rightSide[rightSide.length - 1];
  fCtx.quadraticCurveTo(
    (lastLeft.x + lastRight.x) * 0.5,
    (lastLeft.y + lastRight.y) * 0.5,
    lastRight.x,
    lastRight.y
  );

  for (let i = rightSide.length - 2; i >= 1; i--) {
    const xc = (rightSide[i].x + rightSide[i + 1].x) * 0.5;
    const yc = (rightSide[i].y + rightSide[i + 1].y) * 0.5;
    fCtx.quadraticCurveTo(rightSide[i].x, rightSide[i].y, xc, yc);
  }

  fCtx.closePath();
  fCtx.fillStyle = `rgba(${colorRgb}, ${alpha})`;
  fCtx.fill();
  fCtx.restore();
}

let fTime = 0;

function animateFluid() {
  fTime += 0.035;
  fCtx.clearRect(0, 0, fWidth, fHeight);

  if (isOverHero) {
    smoothX += (mouseX - smoothX) * 0.08;
    smoothY += (mouseY - smoothY) * 0.08;
  }

  points[0].x = smoothX;
  points[0].y = smoothY;
  points[0].phase = fTime * 1.4;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const driftY = Math.sin(fTime + i * 0.45) * 1.4;
    curr.x += (prev.x - curr.x) * 0.24;
    curr.y += (prev.y + driftY - curr.y) * 0.24;
    curr.phase = fTime * 1.4 + i * 0.35;
  }

  fCtx.globalCompositeOperation = 'screen';
  drawFluidRibbon(0, 145, 0.26, '51, 78, 157');
  drawFluidRibbon(2.1, 95, 0.34, '72, 104, 198');

  requestAnimationFrame(animateFluid);
}

animateFluid();


/* =========================================================
   2. İKİNCİ SAYFA: YUKARIDAN GELİP TRY IT NOW BUTONUNA
      BİRLEŞEN YOLLAR VE DAĞINIK AKAN IŞIK HUZMELERİ
   ========================================================= */
const pathsSection = document.getElementById('pathsSection');
const pathsCanvas = document.getElementById('pathsCanvas');
const mergeTargetBtn = document.getElementById('mergeTargetBtn');
const pCtx = pathsCanvas.getContext('2d');

let pWidth = (pathsCanvas.width = pathsSection.clientWidth);
let pHeight = (pathsCanvas.height = pathsSection.clientHeight);

let branchPaths = [];
let lightBeams = [];

function getCubicPoint(t, p0, p1, p2, p3) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
  };
}

function buildBranchPaths() {
  branchPaths = [];

  // Hedef: Try It Now butonunun tam orta noktası
  const secRect = pathsSection.getBoundingClientRect();
  const btnRect = mergeTargetBtn.getBoundingClientRect();

  const mergeX = btnRect.left - secRect.left + btnRect.width * 0.5;
  const mergeY = btnRect.top - secRect.top + btnRect.height * 0.5;

  // Yukarıdan çeşitli dallardan gelip Try It Now butonuna birleşen yollar
  const branchConfigs = [
    { startX: pWidth * 0.03, startY: -15, mid1X: pWidth * 0.14, mid1Y: mergeY * 0.28, mid2X: pWidth * 0.30, mid2Y: mergeY * 0.78 },
    { startX: pWidth * 0.13, startY: -15, mid1X: pWidth * 0.21, mid1Y: mergeY * 0.34, mid2X: pWidth * 0.35, mid2Y: mergeY * 0.82 },
    { startX: pWidth * 0.24, startY: -15, mid1X: pWidth * 0.29, mid1Y: mergeY * 0.38, mid2X: pWidth * 0.40, mid2Y: mergeY * 0.86 },
    { startX: pWidth * 0.35, startY: -15, mid1X: pWidth * 0.37, mid1Y: mergeY * 0.42, mid2X: pWidth * 0.44, mid2Y: mergeY * 0.88 },
    { startX: pWidth * 0.45, startY: -15, mid1X: pWidth * 0.46, mid1Y: mergeY * 0.45, mid2X: pWidth * 0.48, mid2Y: mergeY * 0.90 },
    { startX: pWidth * 0.55, startY: -15, mid1X: pWidth * 0.54, mid1Y: mergeY * 0.45, mid2X: pWidth * 0.52, mid2Y: mergeY * 0.90 },
    { startX: pWidth * 0.65, startY: -15, mid1X: pWidth * 0.63, mid1Y: mergeY * 0.42, mid2X: pWidth * 0.56, mid2Y: mergeY * 0.88 },
    { startX: pWidth * 0.76, startY: -15, mid1X: pWidth * 0.71, mid1Y: mergeY * 0.38, mid2X: pWidth * 0.60, mid2Y: mergeY * 0.86 },
    { startX: pWidth * 0.87, startY: -15, mid1X: pWidth * 0.79, mid1Y: mergeY * 0.34, mid2X: pWidth * 0.65, mid2Y: mergeY * 0.82 },
    { startX: pWidth * 0.97, startY: -15, mid1X: pWidth * 0.86, mid1Y: mergeY * 0.28, mid2X: pWidth * 0.70, mid2Y: mergeY * 0.78 }
  ];

  branchConfigs.forEach((cfg) => {
    const p0 = { x: cfg.startX, y: cfg.startY };
    const p1 = { x: cfg.mid1X, y: cfg.mid1Y };
    const p2 = { x: cfg.mid2X, y: cfg.mid2Y };
    const p3 = { x: mergeX, y: mergeY };

    const samples = [];
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      samples.push(getCubicPoint(i / steps, p0, p1, p2, p3));
    }

    branchPaths.push({ p0, p1, p2, p3, samples });
  });

  // Işık huzmeleri: Hepsi aynı anda değil, farklı başlangıç konumlarında, hızlarda ve uzunluklarda dağınık akar
  lightBeams = [];
  const staggeredOffsets = [0.08, 0.63, 0.29, 0.84, 0.17, 0.72, 0.41, 0.93, 0.52, 0.12, 0.79, 0.36];

  staggeredOffsets.forEach((startProgress, idx) => {
    const pathIndex = idx % branchPaths.length;
    lightBeams.push({
      pathIndex,
      progress: startProgress,
      speed: 0.0018 + ((idx * 7) % 9) * 0.00038,
      length: 0.10 + ((idx * 5) % 6) * 0.025,
      lineWidth: idx % 2 === 0 ? 2.2 : 1.7,
      waitDelay: ((idx * 19) % 45) * 0.01 // Yeniden başlamadan önce farklı bekleme payı
    });
  });
}

function drawStaticPaths() {
  pCtx.save();
  branchPaths.forEach((pathObj) => {
    pCtx.beginPath();
    pCtx.moveTo(pathObj.p0.x, pathObj.p0.y);
    pCtx.bezierCurveTo(
      pathObj.p1.x, pathObj.p1.y,
      pathObj.p2.x, pathObj.p2.y,
      pathObj.p3.x, pathObj.p3.y
    );
    pCtx.strokeStyle = 'rgba(51, 78, 157, 0.22)';
    pCtx.lineWidth = 1.1;
    pCtx.stroke();
  });
  pCtx.restore();
}

function drawLightBeams() {
  pCtx.save();
  pCtx.globalCompositeOperation = 'screen';

  lightBeams.forEach((beam) => {
    // Bekleme aralığındaysa henüz çizme (dağınık ritim için)
    if (beam.progress < 0) return;

    const pathObj = branchPaths[beam.pathIndex];
    const samples = pathObj.samples;
    const total = samples.length - 1;

    const headT = Math.min(1, beam.progress);
    const tailT = Math.max(0, headT - beam.length);

    const startIdx = Math.floor(tailT * total);
    const endIdx = Math.floor(headT * total);

    if (endIdx <= startIdx) return;

    const headPt = samples[endIdx];
    const tailPt = samples[startIdx];

    const grad = pCtx.createLinearGradient(tailPt.x, tailPt.y, headPt.x, headPt.y);
    grad.addColorStop(0, 'rgba(51, 78, 157, 0)');
    grad.addColorStop(0.55, 'rgba(51, 78, 157, 0.75)');
    grad.addColorStop(1, 'rgba(130, 180, 208, 0.95)');

    pCtx.beginPath();
    pCtx.moveTo(samples[startIdx].x, samples[startIdx].y);
    for (let i = startIdx + 1; i <= endIdx; i++) {
      pCtx.lineTo(samples[i].x, samples[i].y);
    }

    pCtx.strokeStyle = grad;
    pCtx.lineWidth = beam.lineWidth;
    pCtx.lineCap = 'round';
    pCtx.shadowColor = 'rgba(51, 78, 157, 0.85)';
    pCtx.shadowBlur = 12;
    pCtx.stroke();
  });

  pCtx.restore();
}

function animatePaths() {
  pCtx.clearRect(0, 0, pWidth, pHeight);

  drawStaticPaths();
  drawLightBeams();

  for (let i = 0; i < lightBeams.length; i++) {
    const b = lightBeams[i];
    b.progress += b.speed;

    if (b.progress > 1 + b.length) {
      b.progress = -b.waitDelay;
    }
  }

  requestAnimationFrame(animatePaths);
}

window.addEventListener('resize', () => {
  fWidth = (fluidCanvas.width = heroWrapper.clientWidth);
  fHeight = (fluidCanvas.height = heroWrapper.clientHeight);

  pWidth = (pathsCanvas.width = pathsSection.clientWidth);
  pHeight = (pathsCanvas.height = pathsSection.clientHeight);

  buildBranchPaths();
});

// Sayfa düzeni oturunca yolların hedefini Try It Now butonuna tam hizala
window.addEventListener('load', buildBranchPaths);
buildBranchPaths();
animatePaths();