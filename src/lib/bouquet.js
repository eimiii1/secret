// Draws an animated bouquet on a canvas. No dependencies.
//
// Everything is laid out in "bouquet units": the ribbon knot is (0, 0), up is
// negative y, and the tallest flower sits around y = -1.4. `resize` works out
// how many pixels one unit is for the current screen.

const TAU = Math.PI * 2;

const clamp = (n) => Math.min(1, Math.max(0, n));
const progress = (t, start, duration) => clamp((t - start) / duration);
const easeOut = (n) => 1 - Math.pow(1 - n, 3);
const easeInOut = (n) => (n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2);
const easeOutBack = (n) => 1 + 2.2 * Math.pow(n - 1, 3) + 1.2 * Math.pow(n - 1, 2);

// Seeded so the arrangement is the same every time.
function createRandom(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let n = Math.imul(s ^ (s >>> 15), 1 | s);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

const LILIES = {
  deep: { edge: "#ffe4ee", blush: "#ee5f98", rib: "#c2185f", freckle: "#a10f4c" },
  soft: { edge: "#fff3f7", blush: "#f796bb", rib: "#de4a86", freckle: "#c22c6b" },
};

// Back to front. `open` is how far the lily opens: 1 is full bloom, and the
// small numbers stay as buds.
const HEADS = [
  { type: "soft", x: -0.17, y: -1.4, r: 0.29, open: 0.16 },
  { type: "deep", x: 0.24, y: -1.38, r: 0.29, open: 0.2 },
  { type: "deep", x: -0.68, y: -1.02, r: 0.29, open: 0.2 },
  { type: "soft", x: 0.69, y: -1.02, r: 0.29, open: 0.16 },
  { type: "deep", x: 0.02, y: -1.2, r: 0.29, open: 1 },
  { type: "soft", x: -0.38, y: -1.09, r: 0.29, open: 1 },
  { type: "soft", x: 0.42, y: -1.08, r: 0.29, open: 1 },
  { type: "deep", x: -0.52, y: -0.76, r: 0.28, open: 1 },
  { type: "deep", x: 0.53, y: -0.76, r: 0.28, open: 1 },
  { type: "soft", x: -0.22, y: -0.86, r: 0.3, open: 1 },
  { type: "soft", x: 0.25, y: -0.85, r: 0.3, open: 1 },
  { type: "deep", x: 0, y: -0.68, r: 0.34, open: 1 },
];

const SPRIGS = [
  { type: "eucalyptus", x: -0.66, y: -1.16 },
  { type: "eucalyptus", x: 0.68, y: -1.14 },
  { type: "breath", x: -0.36, y: -1.4 },
  { type: "breath", x: 0.4, y: -1.38 },
  { type: "eucalyptus", x: 0.03, y: -1.5 },
  { type: "breath", x: -0.76, y: -0.94 },
  { type: "breath", x: 0.78, y: -0.95 },
  { type: "eucalyptus", x: -0.82, y: -0.76 },
  { type: "eucalyptus", x: 0.82, y: -0.76 },
];

const FALLING_COLORS = [LILIES.deep, LILIES.soft].map((c) => [c.rib, c.blush, c.edge]);

const BOUQUET_TOP = 1.6;
const BOUQUET_BOTTOM = 0.45;
const FINISHED_AT = 6;

// One pointed lily petal, 1 unit long, growing up from the origin. `bend`
// curls the tip to one side.
function petalPath(width, bend) {
  const w = width / 2;
  const path = new Path2D();
  path.moveTo(0, 0);
  path.bezierCurveTo(-w * 0.45, -0.08, -w * 1.3, -0.3, -w * 0.98, -0.55);
  path.bezierCurveTo(-w * 0.78, -0.74, -w * 0.3 + bend * 0.4, -0.86, bend, -1);
  path.bezierCurveTo(w * 0.3 + bend * 0.4, -0.88, w * 0.82, -0.72, w * 0.98, -0.53);
  path.bezierCurveTo(w * 1.3, -0.3, w * 0.45, -0.08, 0, 0);
  return path;
}

function petalGradient(ctx, [base, middle, rim]) {
  const gradient = ctx.createLinearGradient(0, 0, 0, -1);
  gradient.addColorStop(0, base);
  gradient.addColorStop(0.5, middle);
  gradient.addColorStop(1, rim);
  return gradient;
}

function buildFlower(ctx, head, index, random) {
  const colors = LILIES[head.type];
  // Three narrow petals behind, three wide ones in front.
  const petals = [60, 180, -60, 0, 120, -120].map((degrees, i) => {
    const width = i < 3 ? 0.44 : 0.62;
    const bend = (random() - 0.5) * 0.2;
    return {
      angle: (degrees / 360) * TAU + (random() - 0.5) * 0.16,
      length: (i < 3 ? 1 : 0.96) * (0.95 + random() * 0.08),
      bend,
      path: petalPath(width, bend),
      delay: i < 3 ? 0 : 0.1,
      freckles: Array.from({ length: 20 }, () => {
        const along = 0.2 + random() * 0.38;
        return { x: (random() - 0.5) * width * 0.75 * Math.min(1, along * 2.2), y: -along, size: 0.009 + random() * 0.008 };
      }),
    };
  });
  const stamens = Array.from({ length: 6 }, (_, i) => ({
    angle: (i / 6) * TAU + 0.5 + (random() - 0.5) * 0.25,
    length: 0.4 + random() * 0.08,
  }));
  const distance = Math.hypot(head.x, head.y + 0.68);
  return {
    ...head,
    colors,
    petals,
    stamens,
    blush: petalGradient(ctx, [colors.rib, colors.blush, colors.blush]),
    budGreen: petalGradient(ctx, ["#a3c27c", "rgba(214, 226, 170, 0.45)", "rgba(255, 228, 238, 0)"]),
    tilt: head.x * 0.9 + (random() - 0.5) * 0.3,
    phase: random() * TAU,
    growAt: 0.1 + index * 0.05,
    // The front lily opens first and the rest follow outwards.
    bloomAt: 1.3 + distance * 2.2,
    sprite: null,
  };
}

function drawPetal(ctx, flower, petal, open) {
  const { colors } = flower;
  ctx.save();
  // Closed petals all point up as a bud, then swing out into a star.
  ctx.rotate(petal.angle * (0.05 + 0.95 * open));
  ctx.scale(petal.length * (0.5 + 0.5 * open), petal.length * (0.85 + 0.15 * open));

  ctx.save();
  ctx.scale(1.1, 1.03);
  ctx.fillStyle = "rgba(110, 10, 60, 0.14)";
  ctx.fill(petal.path);
  ctx.restore();

  ctx.fillStyle = colors.edge;
  ctx.fill(petal.path);

  // Pink in the middle, fading out to the pale edge
  ctx.fillStyle = flower.blush;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.globalAlpha *= 0.3;
    ctx.scale(0.94 - i * 0.13, 0.985 - i * 0.03);
    ctx.fill(petal.path);
    ctx.restore();
  }

  // Rib down the middle
  ctx.fillStyle = colors.rib;
  ctx.save();
  ctx.globalAlpha *= 0.6;
  ctx.beginPath();
  ctx.moveTo(-0.028, 0);
  ctx.quadraticCurveTo(-0.022, -0.55, petal.bend * 0.8, -0.93);
  ctx.quadraticCurveTo(0.022, -0.55, 0.028, 0);
  ctx.fill();
  ctx.restore();

  // Fine lines along the petal
  ctx.lineWidth = 0.007;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.beginPath();
  for (const side of [-0.17, -0.09, 0.09, 0.17]) {
    ctx.moveTo(side * 0.35, -0.14);
    ctx.quadraticCurveTo(side * 1.15, -0.5, side * 0.35 + petal.bend * 0.6, -0.86);
  }
  ctx.stroke();

  // Freckles are on the inside, so they only show as the petal opens.
  ctx.save();
  ctx.globalAlpha *= open;
  ctx.fillStyle = colors.freckle;
  ctx.beginPath();
  for (const { x, y, size } of petal.freckles) {
    ctx.moveTo(x + size, y);
    ctx.ellipse(x, y, size, size * 1.5, 0, 0, TAU);
  }
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 0.01;
  ctx.strokeStyle = "rgba(190, 40, 105, 0.28)";
  ctx.stroke(petal.path);

  // Buds are still green at the base
  if (open < 1) {
    ctx.globalAlpha *= 1 - open;
    ctx.fillStyle = flower.budGreen;
    ctx.fill(petal.path);
  }
  ctx.restore();
}

function drawStamens(ctx, flower, grown) {
  if (grown <= 0) return;
  // Pale green star in the throat
  ctx.fillStyle = "#dcebb4";
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const reach = (i % 2 ? 0.045 : 0.15) * grown;
    ctx.lineTo(Math.sin((i / 12) * TAU) * reach, -Math.cos((i / 12) * TAU) * reach);
  }
  ctx.fill();

  ctx.lineCap = "round";
  for (const { angle, length } of flower.stamens) {
    const reach = length * grown;
    // Stamens lean up a little, as if curving towards the viewer.
    const x = Math.sin(angle) * reach;
    const y = -Math.cos(angle) * reach * 0.85 - 0.08 * grown;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(x * 0.35, y * 0.75, x, y);
    ctx.strokeStyle = "rgba(120, 20, 65, 0.3)";
    ctx.lineWidth = 0.042;
    ctx.stroke();
    ctx.strokeStyle = "#f1f5cf";
    ctx.lineWidth = 0.024;
    ctx.stroke();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(y, x) + 1.25);
    ctx.fillStyle = "#7d3014";
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.082 * grown, 0.032 * grown, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#c8692b";
    ctx.beginPath();
    ctx.ellipse(-0.008, -0.009, 0.058 * grown, 0.013 * grown, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Pistil
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(0.01, -0.22 * grown, 0.07 * grown, -0.4 * grown);
  ctx.strokeStyle = "#cfe0a0";
  ctx.lineWidth = 0.036;
  ctx.stroke();
  ctx.fillStyle = "#a8407a";
  ctx.beginPath();
  ctx.arc(0.07 * grown, -0.41 * grown, 0.04 * grown, 0, TAU);
  ctx.fill();
}

function drawFlower(ctx, flower, bloom) {
  for (const petal of flower.petals) {
    drawPetal(ctx, flower, petal, easeInOut(progress(bloom, petal.delay, 0.85)));
  }
  drawStamens(ctx, flower, easeOut(progress(bloom, 0.6, 0.4)));
}

function buildSprig(sprig, index, random) {
  return {
    ...sprig,
    phase: random() * TAU,
    growAt: 0.4 + index * 0.09,
    buds: Array.from({ length: 24 }, (_, i) => ({
      along: i === 0 ? 1 : 0.6 + random() * 0.4,
      side: i === 0 ? 0 : (random() - 0.5) * 0.3,
      size: 0.009 + random() * 0.011,
    })),
  };
}

// Points on the curve from the ribbon knot up to a flower.
function stemPoint(x, y, n) {
  const cx = x * 0.32;
  const cy = y * 0.6;
  return [2 * (1 - n) * n * cx + n * n * x, 2 * (1 - n) * n * cy + n * n * y];
}

function drawStem(ctx, x, y, grown, width, color) {
  // The first third of the growth is the part below the knot.
  const below = clamp(grown / 0.3);
  const above = clamp((grown - 0.3) / 0.7);
  const footX = -x * 0.28;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(footX, 0.42);
  ctx.lineTo(footX * (1 - below), 0.42 * (1 - below));
  for (let i = 1; above > 0 && i <= 16; i++) {
    ctx.lineTo(...stemPoint(x, y, (i / 16) * above));
  }
  ctx.stroke();
  return above;
}

function drawSprig(ctx, sprig, grown) {
  const isLeafy = sprig.type === "eucalyptus";
  const above = drawStem(ctx, sprig.x, sprig.y, grown, isLeafy ? 0.012 : 0.007, isLeafy ? "#7f9a80" : "#93a988");
  const angle = Math.atan2(sprig.x, -sprig.y);

  if (isLeafy) {
    for (let i = 0; i < 9; i++) {
      const along = 0.44 + i * 0.07;
      const open = easeOutBack(progress(above, along * 0.8, 0.2));
      if (open <= 0) continue;
      // Leaves any lower than this would stick out from behind the paper.
      if (stemPoint(sprig.x, sprig.y, along)[1] > -0.56) continue;
      const [px, py] = stemPoint(sprig.x, sprig.y, Math.min(along, above));
      const size = (0.1 - i * 0.006) * open;
      for (const side of i === 8 ? [0] : [-1, 1]) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle * 1.2 + side * 1.0);
        ctx.fillStyle = i % 2 ? "#93af94" : "#a9c1a6";
        ctx.beginPath();
        ctx.ellipse(0, -size * 0.75, size * 0.48, size * 0.78, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.lineWidth = 0.004;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -size * 1.3);
        ctx.stroke();
        ctx.restore();
      }
    }
    return;
  }

  for (const bud of sprig.buds) {
    const open = easeOutBack(progress(above, bud.along * 0.75, 0.25));
    if (open <= 0) continue;
    const [px, py] = stemPoint(sprig.x, sprig.y, Math.min(bud.along, above));
    const [fromX, fromY] = stemPoint(sprig.x, sprig.y, Math.min(bud.along, above) - 0.14);
    const bx = px + Math.cos(angle) * bud.side * open;
    const by = py + Math.sin(angle) * bud.side * open;
    ctx.strokeStyle = "#a5b89a";
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.fillStyle = "#e9b7c6";
    ctx.beginPath();
    ctx.arc(bx, by + bud.size * 0.25, bud.size * open * 1.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(bx, by, bud.size * open, 0, TAU);
    ctx.fill();
  }
}

function fillPaper(ctx, light, dark, fromX, toX) {
  const gradient = ctx.createLinearGradient(fromX, -0.5, toX, 0);
  gradient.addColorStop(0, light);
  gradient.addColorStop(1, dark);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = "rgba(150, 90, 100, 0.28)";
  ctx.lineWidth = 0.005;
  ctx.stroke();
}

function drawBackPaper(ctx, wrap) {
  if (wrap <= 0) return;
  ctx.save();
  ctx.scale(wrap, 0.4 + 0.6 * wrap);
  ctx.globalAlpha = clamp(wrap * 2);
  ctx.beginPath();
  ctx.moveTo(0, 0.02);
  ctx.lineTo(-0.76, -0.72);
  ctx.quadraticCurveTo(-0.66, -0.9, -0.5, -0.98);
  ctx.quadraticCurveTo(0, -1.16, 0.5, -0.98);
  ctx.quadraticCurveTo(0.66, -0.9, 0.76, -0.72);
  ctx.closePath();
  fillPaper(ctx, "#f8dcd9", "#e8bfc0", -0.6, 0.5);
  ctx.restore();
}

function drawFrontPaper(ctx, wrap) {
  if (wrap <= 0) return;
  ctx.save();
  ctx.scale(wrap, 0.4 + 0.6 * wrap);
  ctx.globalAlpha = clamp(wrap * 2);

  // Skirt below the ribbon
  ctx.beginPath();
  ctx.moveTo(-0.07, -0.02);
  ctx.quadraticCurveTo(-0.13, 0.16, -0.25, 0.33);
  ctx.quadraticCurveTo(-0.16, 0.39, -0.08, 0.34);
  ctx.quadraticCurveTo(0, 0.41, 0.09, 0.34);
  ctx.quadraticCurveTo(0.17, 0.39, 0.25, 0.32);
  ctx.quadraticCurveTo(0.13, 0.16, 0.07, -0.02);
  ctx.closePath();
  fillPaper(ctx, "#fff7f3", "#efcfcc", -0.2, 0.25);

  // Right flap, then the left one folded over it
  ctx.beginPath();
  ctx.moveTo(0.07, 0);
  ctx.lineTo(0.76, -0.7);
  ctx.quadraticCurveTo(0.42, -0.5, 0, -0.34);
  ctx.lineTo(-0.07, 0);
  ctx.closePath();
  fillPaper(ctx, "#f3d3d0", "#fbe8e4", 0, 0.6);

  ctx.shadowColor = "rgba(120, 50, 70, 0.25)";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(-0.07, 0);
  ctx.lineTo(-0.76, -0.7);
  ctx.quadraticCurveTo(-0.3, -0.5, 0.2, -0.29);
  ctx.quadraticCurveTo(0.12, -0.12, 0.07, 0);
  ctx.closePath();
  fillPaper(ctx, "#fffaf7", "#f4d9d5", -0.5, 0.2);
  ctx.shadowColor = "transparent";

  // Creases gathering at the ribbon
  ctx.strokeStyle = "rgba(160, 90, 105, 0.2)";
  ctx.lineWidth = 0.006;
  ctx.beginPath();
  for (const [x, y] of [[-0.42, -0.45], [-0.22, -0.4], [-0.02, -0.32], [0.38, -0.42], [-0.12, 0.28], [0.02, 0.3], [0.13, 0.27]]) {
    ctx.moveTo(x * 0.1, y * 0.08);
    ctx.quadraticCurveTo(x * 0.4, y * 0.55, x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawRibbon(ctx, tied, time) {
  if (tied <= 0) return;
  const flutter = Math.sin(time * 1.3) * 0.012;
  ctx.save();
  ctx.scale(tied, tied);
  ctx.lineJoin = "round";
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    // Tail
    ctx.fillStyle = "#c32650";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0.05, 0.16, 0.15 + flutter * side, 0.34);
    ctx.lineTo(0.175 + flutter * side, 0.285);
    ctx.lineTo(0.225 + flutter * side, 0.3);
    ctx.quadraticCurveTo(0.12, 0.14, 0.03, 0);
    ctx.closePath();
    ctx.fill();
    // Loop
    const gradient = ctx.createLinearGradient(0, 0, 0.26, -0.05);
    gradient.addColorStop(0, "#a81b43");
    gradient.addColorStop(0.45, "#ee5277");
    gradient.addColorStop(1, "#d42e5c");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(0.08, -0.13, 0.27, -0.16, 0.27, -0.04);
    ctx.bezierCurveTo(0.27, 0.08, 0.1, 0.07, 0, 0);
    ctx.fill();
    ctx.fillStyle = "#98173b";
    ctx.beginPath();
    ctx.moveTo(0.07, -0.015);
    ctx.bezierCurveTo(0.12, -0.075, 0.215, -0.085, 0.215, -0.035);
    ctx.bezierCurveTo(0.215, 0.02, 0.12, 0.02, 0.07, -0.015);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#e23f68";
  ctx.beginPath();
  ctx.roundRect(-0.045, -0.045, 0.09, 0.085, 0.028);
  ctx.fill();
  ctx.restore();
}

export function createBouquet(canvas, { still = false } = {}) {
  const ctx = canvas.getContext("2d");
  const random = createRandom(18);
  const flowers = HEADS.map((head, i) => buildFlower(ctx, head, i, random));
  const sprigs = SPRIGS.map((sprig, i) => buildSprig(sprig, i, random));
  const petalShape = petalPath(0.62, 0.1);
  const petalFills = FALLING_COLORS.map((colors) => petalGradient(ctx, colors));

  let width = 0;
  let height = 0;
  let ratio = 1;
  let unit = 1;
  let knotX = 0;
  let knotY = 0;
  let frame = 0;
  let clock = 0;
  let lastFrame = null;
  let leaving = false;
  let petals = [];

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    // Leave room for the title above and the button below.
    const top = Math.min(190, Math.max(100, height * 0.25));
    const bottom = 90;
    const space = height - top - bottom;
    unit = Math.min(width / 1.8, space / (BOUQUET_TOP + BOUQUET_BOTTOM));
    knotX = width / 2;
    knotY = top + (space - unit * (BOUQUET_TOP + BOUQUET_BOTTOM)) / 2 + unit * BOUQUET_TOP;
    flowers.forEach((flower) => (flower.sprite = null));
    if (still) draw(FINISHED_AT, 0);
  }

  // Once a flower is fully open it never changes, so keep a picture of it.
  function flowerSprite(flower) {
    if (!flower.sprite) {
      const size = Math.ceil(flower.r * unit * ratio * 2.4);
      const sprite = document.createElement("canvas");
      sprite.width = size;
      sprite.height = size;
      const spriteCtx = sprite.getContext("2d");
      spriteCtx.translate(size / 2, size / 2);
      spriteCtx.scale(size / 2.4, size / 2.4);
      drawFlower(spriteCtx, flower, flower.open);
      flower.sprite = sprite;
    }
    return flower.sprite;
  }

  function addPetal(fromBouquet) {
    petals.push({
      x: fromBouquet ? knotX + (Math.random() - 0.5) * unit * 1.3 : Math.random() * width,
      y: fromBouquet ? knotY - Math.random() * unit * 1.3 : -30,
      vx: fromBouquet ? (Math.random() - 0.5) * 420 : 0,
      vy: fromBouquet ? -120 - Math.random() * 420 : 28 + Math.random() * 34,
      size: 13 + Math.random() * 15,
      angle: Math.random() * TAU,
      spin: (Math.random() - 0.5) * (fromBouquet ? 5 : 1.4),
      phase: Math.random() * TAU,
      fill: petalFills[Math.floor(Math.random() * petalFills.length)],
    });
  }

  function drawPetals(time, delta) {
    for (const petal of petals) {
      if (leaving) petal.vy += 260 * delta;
      petal.x += (petal.vx + Math.sin(time * 1.1 + petal.phase) * 26) * delta;
      petal.y += petal.vy * delta;
      petal.angle += petal.spin * delta;
      ctx.save();
      ctx.translate(petal.x, petal.y);
      ctx.rotate(petal.angle);
      // Squashing one side makes it look like it is tumbling.
      ctx.scale(petal.size * (0.35 + 0.65 * Math.abs(Math.cos(time * 1.2 + petal.phase))), petal.size);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = petal.fill;
      ctx.fill(petalShape);
      ctx.restore();
    }
    petals = petals.filter((petal) => petal.y < height + 40);
  }

  function draw(time, delta) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const wrap = easeInOut(progress(time, 3, 1.4));
    ctx.save();
    ctx.translate(knotX, knotY);
    ctx.scale(unit, unit);

    drawBackPaper(ctx, wrap);

    for (const sprig of sprigs) {
      ctx.save();
      ctx.rotate(Math.sin(time * 0.9 + sprig.phase) * 0.016);
      drawSprig(ctx, sprig, easeInOut(progress(time, sprig.growAt, 2.2)));
      ctx.restore();
    }

    const sway = (flower) => Math.sin(time * 0.8 + flower.phase) * 0.009;
    const grown = (flower) => easeInOut(progress(time, flower.growAt, 1.9));
    for (const flower of flowers) {
      ctx.save();
      ctx.rotate(sway(flower));
      drawStem(ctx, flower.x, flower.y, grown(flower), 0.018, "#6f9169");
      ctx.restore();
    }

    for (const flower of flowers) {
      const above = clamp((grown(flower) - 0.3) / 0.7);
      if (above <= 0) continue;
      const bloom = Math.min(progress(time, flower.bloomAt, 2.3), flower.open);
      const [x, y] = stemPoint(flower.x, flower.y, above);
      ctx.save();
      ctx.rotate(sway(flower));
      ctx.translate(x, y);
      ctx.rotate(flower.tilt);
      const size = flower.r * above * (0.45 + 0.55 * easeOut(bloom));
      ctx.scale(size, size * 0.93);
      if (bloom === flower.open) ctx.drawImage(flowerSprite(flower), -1.2, -1.2, 2.4, 2.4);
      else drawFlower(ctx, flower, bloom);
      ctx.restore();
    }

    drawFrontPaper(ctx, wrap);
    drawRibbon(ctx, easeOutBack(progress(time, 4.1, 0.8)), time);
    ctx.restore();

    drawPetals(time, delta);
  }

  function tick(now) {
    // Counting frame by frame lets the animation pause and carry on.
    const passed = lastFrame === null ? 0 : (now - lastFrame) / 1000;
    lastFrame = now;
    clock += Math.min(passed, 0.5);
    const time = clock;
    const delta = Math.min(passed, 0.05);
    if (!leaving && time > 2.5 && petals.length < 22 && Math.random() < delta * 2.5) addPetal(false);
    draw(time, delta);
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = null;
  }

  function resume() {
    if (!still && !frame) frame = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  resume();

  return {
    pause,
    resume,
    // Scatter petals off the bouquet on the way out.
    scatter() {
      if (still || leaving) return;
      leaving = true;
      resume();
      for (let i = 0; i < 70; i++) addPetal(true);
    },
    destroy() {
      pause();
      window.removeEventListener("resize", resize);
    },
  };
}
