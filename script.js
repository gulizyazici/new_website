/* =========================================================
   1. İLK EKRAN: SIVI AKINTI EFEKTİ (Sadece .hero-wrapper içinde)
      - Masaüstü: Mouse imlecini takip eder
      - Mobil (<= 900px): Scroll yaptıkça hızlı ve belirgin şekilde aşağı akar
   ========================================================= */
const heroWrapper = document.getElementById('heroWrapper');
const fluidCanvas = document.getElementById('fluidCanvas');
const fCtx = fluidCanvas.getContext('2d');

let fWidth = (fluidCanvas.width = heroWrapper.clientWidth);
let fHeight = (fluidCanvas.height = heroWrapper.clientHeight);

function isMobileViewport() {
  return window.innerWidth <= 900;
}

let mouseX = fWidth * 0.55;
let mouseY = fHeight * 0.45;
let smoothX = mouseX;
let smoothY = mouseY;
let isOverHero = true;

heroWrapper.addEventListener('mousemove', (e) => {
  if (isMobileViewport()) return;
  const rect = heroWrapper.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
  isOverHero = true;
});

heroWrapper.addEventListener('mouseleave', () => {
  if (isMobileViewport()) return;
  isOverHero = false;
});

// Mobilde scroll ilerlemesine göre kıpraşmayan, net ve hızlı hedef üretir
function updateMobileScrollTarget() {
  const rect = heroWrapper.getBoundingClientRect();
  const scrollable = Math.max(heroWrapper.offsetHeight - window.innerHeight * 0.15, 1);
  const progress = Math.max(0, Math.min(1, -rect.top / scrollable));

  // Yukarıdan aşağıya doğru güçlü ve pürüzsüz bir akış çizgisi
  mouseY = fHeight * 0.12 + progress * (fHeight * 0.82);
  mouseX = fWidth * 0.52 + Math.sin(progress * Math.PI * 1.1) * (fWidth * 0.16);
}

// Scroll anında gecikmeyi sıfıra yaklaştırmak için doğrudan yaklaştır
window.addEventListener(
  'scroll',
  () => {
    if (!isMobileViewport()) return;
    updateMobileScrollTarget();
    smoothX += (mouseX - smoothX) * 0.55;
    smoothY += (mouseY - smoothY) * 0.65;
  },
  { passive: true }
);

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

    // Kenarlarda kırılma olmaması için sabit, yumuşak dalga
    const wave = Math.sin(p.phase + offsetPhase) * (12 * progress + 3);
    const halfWidth = thickness * Math.pow(progress, 0.72) + wave * 0.25;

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

  if (isMobileViewport()) {
    updateMobileScrollTarget();
    // Hızlı tepki ve akıcı takip
    smoothX += (mouseX - smoothX) * 0.28;
    smoothY += (mouseY - smoothY) * 0.34;
  } else if (isOverHero) {
    smoothX += (mouseX - smoothX) * 0.08;
    smoothY += (mouseY - smoothY) * 0.08;
  }

  const chainFollow = isMobileViewport() ? 0.45 : 0.24;

  points[0].x = smoothX;
  points[0].y = smoothY;
  points[0].phase = fTime * 1.2;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    curr.x += (prev.x - curr.x) * chainFollow;
    curr.y += (prev.y - curr.y) * chainFollow;
    curr.phase = fTime * 1.2 + i * 0.32;
  }

  fCtx.globalCompositeOperation = 'screen';

  if (isMobileViewport()) {
    // Mobilde belirgin, doygun ve net görünür ışık akışı
    drawFluidRibbon(0, 175, 0.46, '51, 78, 157');
    drawFluidRibbon(2.1, 125, 0.58, '86, 122, 224');
  } else {
    drawFluidRibbon(0, 145, 0.26, '51, 78, 157');
    drawFluidRibbon(2.1, 95, 0.34, '72, 104, 198');
  }

  requestAnimationFrame(animateFluid);
}

animateFluid();


/* =========================================================
   2. İKİNCİ SAYFA: ÇOK KATMANLI DALLI BUDAKLI AĞ VE
      YOĞUN / DAĞINIK AKAN IŞIK HUZMELERİ
   ========================================================= */
const pathsSection = document.getElementById('pathsSection');
const pathsCanvas = document.getElementById('pathsCanvas');
const mergeTargetBtn = document.getElementById('mergeTargetBtn');
const pCtx = pathsCanvas.getContext('2d');

let pWidth = (pathsCanvas.width = pathsSection.clientWidth);
let pHeight = (pathsCanvas.height = pathsSection.clientHeight);

let networkSegments = [];
let networkNodes = [];
let fullRoutes = [];
let lightBeams = [];

function sampleCubicSegment(p0, p1, p2, p3, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;

    pts.push({
      x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
      y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
    });
  }
  return pts;
}

function createBranchSegment(fromNode, toNode, curveBias = 0) {
  const dy = toNode.y - fromNode.y;
  const p1 = {
    x: fromNode.x + curveBias,
    y: fromNode.y + dy * 0.42
  };
  const p2 = {
    x: toNode.x - curveBias * 0.55,
    y: fromNode.y + dy * 0.68
  };
  return {
    from: fromNode,
    to: toNode,
    p1,
    p2,
    samples: sampleCubicSegment(fromNode, p1, p2, toNode, 45)
  };
}

function buildTreeNetwork() {
  networkSegments = [];
  networkNodes = [];
  fullRoutes = [];

  const secRect = pathsSection.getBoundingClientRect();
  const btnRect = mergeTargetBtn.getBoundingClientRect();

  // En alt hedef düğüm: Try It Now butonunun merkezi
  const rootTarget = {
    x: btnRect.left - secRect.left + btnRect.width * 0.5,
    y: btnRect.top - secRect.top + btnRect.height * 0.5
  };

  // KATMAN 4 (Ana Gövde Düğümleri - Butonun hemen üstünde 4 kalın ana gövde)
  const trunkNodes = [
    { x: pWidth * 0.30, y: rootTarget.y * 0.78 },
    { x: pWidth * 0.43, y: rootTarget.y * 0.74 },
    { x: pWidth * 0.57, y: rootTarget.y * 0.74 },
    { x: pWidth * 0.70, y: rootTarget.y * 0.78 }
  ];

  // KATMAN 3 (Alt-Orta Dallar - 8 ara düğüm)
  const lowerMidNodes = [
    { x: pWidth * 0.14, y: rootTarget.y * 0.56 },
    { x: pWidth * 0.25, y: rootTarget.y * 0.60 },
    { x: pWidth * 0.35, y: rootTarget.y * 0.54 },
    { x: pWidth * 0.45, y: rootTarget.y * 0.58 },
    { x: pWidth * 0.55, y: rootTarget.y * 0.58 },
    { x: pWidth * 0.65, y: rootTarget.y * 0.54 },
    { x: pWidth * 0.75, y: rootTarget.y * 0.60 },
    { x: pWidth * 0.86, y: rootTarget.y * 0.56 }
  ];

  // KATMAN 2 (Üst-Orta Kılcal Düğümler - 14 düğüm)
  const upperMidNodes = [
    { x: pWidth * 0.06, y: rootTarget.y * 0.32 },
    { x: pWidth * 0.13, y: rootTarget.y * 0.36 },
    { x: pWidth * 0.20, y: rootTarget.y * 0.30 },
    { x: pWidth * 0.27, y: rootTarget.y * 0.38 },
    { x: pWidth * 0.33, y: rootTarget.y * 0.31 },
    { x: pWidth * 0.40, y: rootTarget.y * 0.36 },
    { x: pWidth * 0.47, y: rootTarget.y * 0.33 },
    { x: pWidth * 0.53, y: rootTarget.y * 0.33 },
    { x: pWidth * 0.60, y: rootTarget.y * 0.36 },
    { x: pWidth * 0.67, y: rootTarget.y * 0.31 },
    { x: pWidth * 0.73, y: rootTarget.y * 0.38 },
    { x: pWidth * 0.80, y: rootTarget.y * 0.30 },
    { x: pWidth * 0.87, y: rootTarget.y * 0.36 },
    { x: pWidth * 0.94, y: rootTarget.y * 0.32 }
  ];

  // KATMAN 1 (En Üst ve Yanlardan Giren 28 İnce Uç Dal)
  const topLeaves = [
    { x: -12, y: rootTarget.y * 0.14, upperIdx: 0, bias: 20 },
    { x: pWidth * 0.03, y: -12, upperIdx: 0, bias: 14 },
    { x: pWidth * 0.08, y: -12, upperIdx: 0, bias: -12 },
    { x: pWidth * 0.11, y: -12, upperIdx: 1, bias: 12 },
    { x: pWidth * 0.16, y: -12, upperIdx: 1, bias: -15 },
    { x: pWidth * 0.18, y: -12, upperIdx: 2, bias: 14 },
    { x: pWidth * 0.23, y: -12, upperIdx: 2, bias: -14 },
    { x: pWidth * 0.25, y: -12, upperIdx: 3, bias: 12 },
    { x: pWidth * 0.30, y: -12, upperIdx: 3, bias: -12 },
    { x: pWidth * 0.31, y: -12, upperIdx: 4, bias: 14 },
    { x: pWidth * 0.36, y: -12, upperIdx: 4, bias: -14 },
    { x: pWidth * 0.38, y: -12, upperIdx: 5, bias: 12 },
    { x: pWidth * 0.43, y: -12, upperIdx: 5, bias: -12 },
    { x: pWidth * 0.45, y: -12, upperIdx: 6, bias: 10 },
    { x: pWidth * 0.49, y: -12, upperIdx: 6, bias: -10 },
    { x: pWidth * 0.51, y: -12, upperIdx: 7, bias: 10 },
    { x: pWidth * 0.55, y: -12, upperIdx: 7, bias: -10 },
    { x: pWidth * 0.57, y: -12, upperIdx: 8, bias: 12 },
    { x: pWidth * 0.62, y: -12, upperIdx: 8, bias: -12 },
    { x: pWidth * 0.64, y: -12, upperIdx: 9, bias: 14 },
    { x: pWidth * 0.69, y: -12, upperIdx: 9, bias: -14 },
    { x: pWidth * 0.70, y: -12, upperIdx: 10, bias: 12 },
    { x: pWidth * 0.75, y: -12, upperIdx: 10, bias: -12 },
    { x: pWidth * 0.77, y: -12, upperIdx: 11, bias: 14 },
    { x: pWidth * 0.82, y: -12, upperIdx: 11, bias: -14 },
    { x: pWidth * 0.84, y: -12, upperIdx: 12, bias: 15 },
    { x: pWidth * 0.89, y: -12, upperIdx: 12, bias: -12 },
    { x: pWidth * 0.92, y: -12, upperIdx: 13, bias: 12 },
    { x: pWidth * 0.97, y: -12, upperIdx: 13, bias: -14 },
    { x: pWidth + 12, y: rootTarget.y * 0.14, upperIdx: 13, bias: -20 }
  ];

  // Katman 2 -> Katman 3 çapraz ağ bağlantıları
  const upperToLowerMap = [
    [0],
    [0, 1],
    [1],
    [1, 2],
    [2],
    [2, 3],
    [3, 4],
    [3, 4],
    [4, 5],
    [5],
    [5, 6],
    [6],
    [6, 7],
    [7]
  ];

  // Katman 3 -> Katman 4 (Ana gövdeler) çapraz ağ bağlantıları
  const lowerToTrunkMap = [
    [0],
    [0, 1],
    [0, 1],
    [1, 2],
    [1, 2],
    [2, 3],
    [2, 3],
    [3]
  ];

  // 1) Ana gövde segmentleri (Trunk -> Try It Now)
  const trunkSegments = trunkNodes.map((tNode, idx) => {
    const bias = idx === 0 ? 32 : idx === 3 ? -32 : idx === 1 ? 12 : -12;
    const seg = createBranchSegment(tNode, rootTarget, bias);
    seg.weight = 1.65;
    networkSegments.push(seg);
    return seg;
  });

  // 2) Alt-orta -> Ana gövde segmentleri
  const lowerToTrunkSegs = {};
  lowerToTrunkMap.forEach((trunks, lIdx) => {
    trunks.forEach((tIdx) => {
      const key = `${lIdx}-${tIdx}`;
      const bias = (trunkNodes[tIdx].x - lowerMidNodes[lIdx].x) * 0.22;
      const seg = createBranchSegment(lowerMidNodes[lIdx], trunkNodes[tIdx], bias);
      seg.weight = 1.3;
      networkSegments.push(seg);
      lowerToTrunkSegs[key] = seg;
    });
  });

  // 3) Üst-orta -> Alt-orta segmentleri
  const upperToLowerSegs = {};
  upperToLowerMap.forEach((lowers, uIdx) => {
    lowers.forEach((lIdx) => {
      const key = `${uIdx}-${lIdx}`;
      const bias = (lowerMidNodes[lIdx].x - upperMidNodes[uIdx].x) * 0.25;
      const seg = createBranchSegment(upperMidNodes[uIdx], lowerMidNodes[lIdx], bias);
      seg.weight = 1.05;
      networkSegments.push(seg);
      upperToLowerSegs[key] = seg;
    });
  });

  // 4) En üst kılcal uç dallar + tüm 4 katmanlı tam rotaların birleştirilmesi
  topLeaves.forEach((leaf) => {
    const uIdx = leaf.upperIdx;
    const leafSeg = createBranchSegment({ x: leaf.x, y: leaf.y }, upperMidNodes[uIdx], leaf.bias);
    leafSeg.weight = 0.8;
    networkSegments.push(leafSeg);

    upperToLowerMap[uIdx].forEach((lIdx) => {
      const u2lSeg = upperToLowerSegs[`${uIdx}-${lIdx}`];
      lowerToTrunkMap[lIdx].forEach((tIdx) => {
        const l2tSeg = lowerToTrunkSegs[`${lIdx}-${tIdx}`];
        const t2rSeg = trunkSegments[tIdx];

        const combinedSamples = [
          ...leafSeg.samples,
          ...u2lSeg.samples.slice(1),
          ...l2tSeg.samples.slice(1),
          ...t2rSeg.samples.slice(1)
        ];

        fullRoutes.push(combinedSamples);
      });
    });
  });

  // Düğüm noktalarını kaydet
  networkNodes = [
    ...upperMidNodes.map((n) => ({ ...n, radius: 1.8 })),
    ...lowerMidNodes.map((n) => ({ ...n, radius: 2.3 })),
    ...trunkNodes.map((n) => ({ ...n, radius: 2.8 }))
  ];

  // Işık huzmelerini çoğalt (34 bağımsız, dağınık akan ışık huzmesi)
  lightBeams = [];
  const totalBeams = 34;
  for (let i = 0; i < totalBeams; i++) {
    const routeIndex = (i * 7 + Math.floor(i / 3)) % fullRoutes.length;
    lightBeams.push({
      routeIndex,
      progress: ((i * 0.29) % 1) - ((i % 5) * 0.14),
      speed: 0.0016 + ((i * 11) % 9) * 0.00034,
      length: 0.075 + ((i * 5) % 6) * 0.018,
      lineWidth: i % 3 === 0 ? 2.2 : 1.6,
      waitDelay: ((i * 13) % 42) * 0.01
    });
  }
}

function drawTreeBranches() {
  pCtx.save();

  // Dalları çiz
  networkSegments.forEach((seg) => {
    pCtx.beginPath();
    pCtx.moveTo(seg.from.x, seg.from.y);
    pCtx.bezierCurveTo(seg.p1.x, seg.p1.y, seg.p2.x, seg.p2.y, seg.to.x, seg.to.y);
    pCtx.strokeStyle = 'rgba(51, 78, 157, 0.28)';
    pCtx.lineWidth = seg.weight;
    pCtx.stroke();
  });

  // Düğüm noktalarını çiz
  networkNodes.forEach((node) => {
    pCtx.beginPath();
    pCtx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    pCtx.fillStyle = 'rgba(130, 180, 208, 0.45)';
    pCtx.fill();

    pCtx.beginPath();
    pCtx.arc(node.x, node.y, node.radius * 2.5, 0, Math.PI * 2);
    pCtx.fillStyle = 'rgba(51, 78, 157, 0.16)';
    pCtx.fill();
  });

  pCtx.restore();
}

function drawNetworkBeams() {
  pCtx.save();
  pCtx.globalCompositeOperation = 'screen';

  lightBeams.forEach((beam) => {
    if (beam.progress < 0) return;

    const samples = fullRoutes[beam.routeIndex];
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
    grad.addColorStop(0.55, 'rgba(51, 78, 157, 0.82)');
    grad.addColorStop(1, 'rgba(160, 205, 235, 0.98)');

    pCtx.beginPath();
    pCtx.moveTo(samples[startIdx].x, samples[startIdx].y);
    for (let i = startIdx + 1; i <= endIdx; i++) {
      pCtx.lineTo(samples[i].x, samples[i].y);
    }

    pCtx.strokeStyle = grad;
    pCtx.lineWidth = beam.lineWidth;
    pCtx.lineCap = 'round';
    pCtx.shadowColor = 'rgba(51, 78, 157, 0.95)';
    pCtx.shadowBlur = 12;
    pCtx.stroke();
  });

  pCtx.restore();
}

function animatePaths() {
  pCtx.clearRect(0, 0, pWidth, pHeight);

  drawTreeBranches();
  drawNetworkBeams();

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

  buildTreeNetwork();
});

window.addEventListener('load', buildTreeNetwork);
buildTreeNetwork();
animatePaths();