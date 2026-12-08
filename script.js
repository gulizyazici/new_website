/* =========================================================
   1. ÜST BÖLÜM: SIVI AKINTI EFEKTİ (Sadece .hero-wrapper içinde)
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
   2. ALT BÖLÜM: YUKARIDAN GELİP "TRY IT NOW" BUTONUNDA BİRLEŞEN
      YOLLAR VE DAĞINIK / SÜREKLİ AKAN IŞIK HUZMELERİ
   ========================================================= */
const deepfakeSection = document.getElementById('deepfakeSection');
const mergeTargetBtn = document.getElementById('mergeTargetBtn');
const pathsCanvas = document.getElementById('pathsCanvas');
const pCtx = pathsCanvas.getContext('2d');

let pWidth = (pathsCanvas.width = deepfakeSection.clientWidth);
let pHeight = (pathsCanvas.height = deepfakeSection.clientHeight);

let branchPaths = [];
let lightPulses = [];

// "Try It Now" butonunun merkez koordinatını bölüm içinde bulur
function getButtonTargetPoint() {
  const sectionRect = deepfakeSection.getBoundingClientRect();
  const btnRect = mergeTargetBtn.getBoundingClientRect();

  return {
    x: btnRect.left - sectionRect.left + btnRect.width * 0.5,
    y: btnRect.top - sectionRect.top + btnRect.height * 0.5
  };
}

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
  const target = getButtonTargetPoint();

  // Yukarıdan çeşitli dallardan gelip "Try It Now" butonuna birleşen 10 yol
  const branchRatios = [0.03, 0.11, 0.20, 0.29, 0.38, 0.62, 0.71, 0.80, 0.89, 0.97];

  branchRatios.forEach((ratio, idx) => {
    const startX = pWidth * ratio;
    const startY = -12;

    // Dalların kıvrılarak ortaya ve butona yönelmesini sağlayan kontrol noktaları
    const pullToCenter1 = (0.5 - ratio) * 0.28;
    const pullToCenter2 = (0.5 - ratio) * 0.62;

    const p0 = { x: startX, y: startY };
    const p1 = {
      x: startX + pWidth * pullToCenter1,
      y: target.y * 0.34
    };
    const p2 = {
      x: startX + pWidth * pullToCenter2,
      y: target.y * 0.74
    };
    const p3 = {
      x: target.x,
      y: target.y
    };

    const samples = [];
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      samples.push(getCubicPoint(i / steps, p0, p1, p2, p3));
    }

    branchPaths.push({
      p0,
      p1,
      p2,
      p3,
      samples,
      opacity: 0.18 + (idx % 3) * 0.05
    });
  });

  // Işık huzmelerinin dağınık ve zamansız akması için asenkron kuyruklar
  lightPulses = [];
  branchPaths.forEach((_, pathIndex) => {
    const pulseCount = 2 + (pathIndex % 2);
    for (let k = 0; k < pulseCount; k++) {
      // Rastgele/dağınık başlangıç fazı ve bekleme süresi (hepsi aynı anda akmaz)
      const randomPhase = ((pathIndex * 37 + k * 53) % 100) / 100;
      lightPulses.push({
        pathIndex,
        progress: -randomPhase * 1.4,
        speed: 0.0018 + (((pathIndex * 7 + k * 13) % 9) * 0.00032),
        length: 0.11 + (((pathIndex * 5 + k * 11) % 6) * 0.022),
        width: 1.6 + ((pathIndex + k) % 2) * 0.9,
        gapDelay: 0.15 + (((pathIndex * 19 + k * 29) % 10) * 0.06)
      });
    }
  });
}

function drawBranchLines() {
  pCtx.save();
  branchPaths.forEach((pathObj) => {
    pCtx.beginPath();
    pCtx.moveTo(pathObj.p0.x, pathObj.p0.y);
    pCtx.bezierCurveTo(
      pathObj.p1.x, pathObj.p1.y,
      pathObj.p2.x, pathObj.p2.y,
      pathObj.p3.x, pathObj.p3.y
    );
    pCtx.strokeStyle = `rgba(51, 78, 157, ${pathObj.opacity})`;
    pCtx.lineWidth = 1.1;
    pCtx.stroke();
  });
  pCtx.restore();
}

function drawScatteredLightPulses() {
  pCtx.save();
  pCtx.globalCompositeOperation = 'screen';

  lightPulses.forEach((pulse) => {
    if (pulse.progress <= 0) return;

    const samples = branchPaths[pulse.pathIndex].samples;
    const total = samples.length - 1;

    const headT = Math.min(1, pulse.progress);
    const tailT = Math.max(0, pulse.progress - pulse.length);

    const startIdx = Math.floor(tailT * total);
    const endIdx = Math.floor(headT * total);

    if (endIdx <= startIdx) return;

    const headPt = samples[endIdx];
    const tailPt = samples[startIdx];

    // Butona yaklaşırken ışığın parlaklaşması ve odaklanması
    const proximityBoost = 0.7 + headT * 0.35;

    const grad = pCtx.createLinearGradient(tailPt.x, tailPt.y, headPt.x, headPt.y);
    grad.addColorStop(0, 'rgba(51, 78, 157, 0)');
    grad.addColorStop(0.5, `rgba(51, 78, 157, ${0.72 * proximityBoost})`);
    grad.addColorStop(1, `rgba(130, 180, 208, ${0.98 * proximityBoost})`);

    pCtx.beginPath();
    pCtx.moveTo(samples[startIdx].x, samples[startIdx].y);
    for (let i = startIdx + 1; i <= endIdx; i++) {
      pCtx.lineTo(samples[i].x, samples[i].y);
    }

    pCtx.strokeStyle = grad;
    pCtx.lineWidth = pulse.width;
    pCtx.lineCap = 'round';
    pCtx.shadowColor = 'rgba(51, 78, 157, 0.95)';
    pCtx.shadowBlur = 13;
    pCtx.stroke();
  });

  pCtx.restore();
}

function animatePaths() {
  pCtx.clearRect(0, 0, pWidth, pHeight);

  drawBranchLines();
  drawScatteredLightPulses();

  for (let i = 0; i < lightPulses.length; i++) {
    const pulse = lightPulses[i];
    pulse.progress += pulse.speed;

    // Yol bittiğinde farklı bir bekleme aralığıyla yeniden sıraya girer (dağınık akış)
    if (pulse.progress > 1 + pulse.length) {
      pulse.progress = -pulse.gapDelay - ((i * 0.17) % 0.65);
    }
  }

  requestAnimationFrame(animatePaths);
}

window.addEventListener('resize', () => {
  fWidth = (fluidCanvas.width = heroWrapper.clientWidth);
  fHeight = (fluidCanvas.height = heroWrapper.clientHeight);

  pWidth = (pathsCanvas.width = deepfakeSection.clientWidth);
  pHeight = (pathsCanvas.height = deepfakeSection.clientHeight);

  buildBranchPaths();
});

// Sayfa yüklendikten ve fontlar yerleştikten sonra buton pozisyonunu kesinleştir
window.addEventListener('load', buildBranchPaths);
buildBranchPaths();
animatePaths();