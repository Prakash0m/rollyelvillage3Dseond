import * as THREE from 'three';

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash2d(ix: number, iy: number, seed: number): number {
  let n = ix * 374761393 + iy * 668265263 + seed * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}

function valueNoise2d(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2d(x: number, y: number, octaves: number, seed: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2d(x * freq, y * freq, seed + i * 31);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to create 2D canvas context');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createMarbleMaps(
  size: number,
  seed: number,
  veinStrength: number,
  warmBase: [number, number, number],
  veinColor: [number, number, number]
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);

  const imgCol = ctxCol.createImageData(size, size);
  const imgRough = ctxRough.createImageData(size, size);
  const imgBump = ctxBump.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * 4.5;
      const ny = (y / size) * 4.5;
      const warp = fbm2d(nx * 1.1, ny * 1.1, 4, seed);
      const t = (nx * 0.72 + ny * 0.85) + warp * 2.8;
      const primaryVein = Math.pow(1 - Math.min(1, Math.abs(Math.sin(t * Math.PI * 0.85))), 6.5);
      const secondaryVein = Math.pow(
        1 - Math.min(1, Math.abs(Math.sin((t * 1.7 + warp * 1.5) * Math.PI))),
        10
      );
      const cloud = fbm2d(nx * 0.65 + 4, ny * 0.65 + 2, 3, seed + 97);

      const mix = Math.min(1, (primaryVein * 0.65 + secondaryVein * 0.45) * veinStrength + cloud * 0.08);
      const r = Math.round(warmBase[0] * (1 - mix) + veinColor[0] * mix);
      const g = Math.round(warmBase[1] * (1 - mix) + veinColor[1] * mix);
      const b = Math.round(warmBase[2] * (1 - mix) + veinColor[2] * mix);

      const idx = (y * size + x) * 4;
      imgCol.data[idx] = r;
      imgCol.data[idx + 1] = g;
      imgCol.data[idx + 2] = b;
      imgCol.data[idx + 3] = 255;

      const roughVal = Math.round(30 + mix * 38 + cloud * 12);
      imgRough.data[idx] = roughVal;
      imgRough.data[idx + 1] = roughVal;
      imgRough.data[idx + 2] = roughVal;
      imgRough.data[idx + 3] = 255;

      const bumpVal = Math.round(132 - mix * 24);
      imgBump.data[idx] = bumpVal;
      imgBump.data[idx + 1] = bumpVal;
      imgBump.data[idx + 2] = bumpVal;
      imgBump.data[idx + 3] = 255;
    }
  }

  ctxCol.putImageData(imgCol, 0, 0);
  ctxRough.putImageData(imgRough, 0, 0);
  ctxBump.putImageData(imgBump, 0, 0);

  return {
    map: finalizeTexture(cCol, true),
    roughnessMap: finalizeTexture(cRough, false),
    bumpMap: finalizeTexture(cBump, false),
  };
}

function createFloorTileMaps(repeatX: number, repeatY: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);

  const imgCol = ctxCol.createImageData(size, size);
  const imgRough = ctxRough.createImageData(size, size);
  const imgBump = ctxBump.createImageData(size, size);

  const groutPx = 3;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const isGrout = x < groutPx || y < groutPx || x >= size - 1 || y >= size - 1;

      if (isGrout) {
        imgCol.data[idx] = 205;
        imgCol.data[idx + 1] = 194;
        imgCol.data[idx + 2] = 179;
        imgCol.data[idx + 3] = 255;

        imgRough.data[idx] = 215;
        imgRough.data[idx + 1] = 215;
        imgRough.data[idx + 2] = 215;
        imgRough.data[idx + 3] = 255;

        imgBump.data[idx] = 40;
        imgBump.data[idx + 1] = 40;
        imgBump.data[idx + 2] = 40;
        imgBump.data[idx + 3] = 255;
      } else {
        const nx = (x / size) * 3.2;
        const ny = (y / size) * 3.2;
        const warp = fbm2d(nx, ny, 4, 412);
        const swirl = Math.pow(1 - Math.min(1, Math.abs(Math.sin((nx * 0.6 + ny * 0.9 + warp * 2.2) * Math.PI))), 4.5);
        const cloud = fbm2d(nx * 0.8 + 7, ny * 0.8 + 3, 3, 913);
        const tone = swirl * 0.45 + cloud * 0.25;

        imgCol.data[idx] = Math.round(237 - tone * 18);
        imgCol.data[idx + 1] = Math.round(229 - tone * 21);
        imgCol.data[idx + 2] = Math.round(216 - tone * 24);
        imgCol.data[idx + 3] = 255;

        const rVal = Math.round(24 + tone * 20);
        imgRough.data[idx] = rVal;
        imgRough.data[idx + 1] = rVal;
        imgRough.data[idx + 2] = rVal;
        imgRough.data[idx + 3] = 255;

        imgBump.data[idx] = 148;
        imgBump.data[idx + 1] = 148;
        imgBump.data[idx + 2] = 148;
        imgBump.data[idx + 3] = 255;
      }
    }
  }

  ctxCol.putImageData(imgCol, 0, 0);
  ctxRough.putImageData(imgRough, 0, 0);
  ctxBump.putImageData(imgBump, 0, 0);

  return {
    map: finalizeTexture(cCol, true, repeatX, repeatY),
    roughnessMap: finalizeTexture(cRough, false, repeatX, repeatY),
    bumpMap: finalizeTexture(cBump, false, repeatX, repeatY),
  };
}

function createWovenFabricMaps(
  baseRgb: [number, number, number],
  seed: number,
  repeat: [number, number],
  contrast = 14
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const imgCol = ctxCol.createImageData(size, size);
  const imgBump = ctxBump.createImageData(size, size);
  const imgRough = ctxRough.createImageData(size, size);
  const rng = createRng(seed);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const cellX = x % 4;
      const cellY = y % 4;
      const warpThread = Math.sin((cellX / 4) * Math.PI);
      const weftThread = Math.sin((cellY / 4) * Math.PI);
      const basket = ((Math.floor(x / 4) + Math.floor(y / 4)) & 1) === 0 ? warpThread : weftThread;
      const slub = (fbm2d(x * 0.08, y * 0.08, 2, seed) - 0.5) * 1.4;
      const micro = (rng() - 0.5) * 0.4;
      const delta = (basket - 0.5) * contrast + slub * (contrast * 0.6) + micro * 8;

      imgCol.data[idx] = Math.max(0, Math.min(255, Math.round(baseRgb[0] + delta)));
      imgCol.data[idx + 1] = Math.max(0, Math.min(255, Math.round(baseRgb[1] + delta * 0.96)));
      imgCol.data[idx + 2] = Math.max(0, Math.min(255, Math.round(baseRgb[2] + delta * 0.9)));
      imgCol.data[idx + 3] = 255;

      const bVal = Math.max(0, Math.min(255, Math.round(128 + (basket - 0.5) * 100 + micro * 25)));
      imgBump.data[idx] = bVal;
      imgBump.data[idx + 1] = bVal;
      imgBump.data[idx + 2] = bVal;
      imgBump.data[idx + 3] = 255;

      const rVal = Math.max(185, Math.min(248, Math.round(220 - (basket - 0.5) * 28)));
      imgRough.data[idx] = rVal;
      imgRough.data[idx + 1] = rVal;
      imgRough.data[idx + 2] = rVal;
      imgRough.data[idx + 3] = 255;
    }
  }

  ctxCol.putImageData(imgCol, 0, 0);
  ctxBump.putImageData(imgBump, 0, 0);
  ctxRough.putImageData(imgRough, 0, 0);

  return {
    map: finalizeTexture(cCol, true, repeat[0], repeat[1]),
    bumpMap: finalizeTexture(cBump, false, repeat[0], repeat[1]),
    roughnessMap: finalizeTexture(cRough, false, repeat[0], repeat[1]),
  };
}

function createRugMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const imgCol = ctxCol.createImageData(size, size);
  const imgBump = ctxBump.createImageData(size, size);
  const imgRough = ctxRough.createImageData(size, size);
  const rng = createRng(7771);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const mottled = fbm2d((x / size) * 14, (y / size) * 14, 4, 881);
      const pile = fbm2d((x / size) * 58, (y / size) * 58, 2, 193);
      const tuft = (rng() - 0.5) * 0.35;
      const shade = mottled * 0.65 + pile * 0.35 + tuft * 0.25;

      // Warm beige-taupe mottled wool & viscose palette matching photo
      imgCol.data[idx] = Math.max(0, Math.min(255, Math.round(176 + shade * 46)));
      imgCol.data[idx + 1] = Math.max(0, Math.min(255, Math.round(160 + shade * 44)));
      imgCol.data[idx + 2] = Math.max(0, Math.min(255, Math.round(142 + shade * 40)));
      imgCol.data[idx + 3] = 255;

      const bVal = Math.max(0, Math.min(255, Math.round(60 + pile * 155 + tuft * 45)));
      imgBump.data[idx] = bVal;
      imgBump.data[idx + 1] = bVal;
      imgBump.data[idx + 2] = bVal;
      imgBump.data[idx + 3] = 255;

      const rVal = Math.max(205, Math.min(252, Math.round(235 - pile * 20)));
      imgRough.data[idx] = rVal;
      imgRough.data[idx + 1] = rVal;
      imgRough.data[idx + 2] = rVal;
      imgRough.data[idx + 3] = 255;
    }
  }

  ctxCol.putImageData(imgCol, 0, 0);
  ctxBump.putImageData(imgBump, 0, 0);
  ctxRough.putImageData(imgRough, 0, 0);

  return {
    map: finalizeTexture(cCol, true, 2, 2),
    bumpMap: finalizeTexture(cBump, false, 2, 2),
    roughnessMap: finalizeTexture(cRough, false, 2, 2),
  };
}

function createWoodMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 256;
  const height = 512;
  const [cCol, ctxCol] = makeCanvas(width, height);
  const [cBump, ctxBump] = makeCanvas(width, height);
  const [cRough, ctxRough] = makeCanvas(width, height);

  const imgCol = ctxCol.createImageData(width, height);
  const imgBump = ctxBump.createImageData(width, height);
  const imgRough = ctxRough.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const nx = (x / width) * 14;
      const ny = (y / height) * 2.2;
      const grainWarp = fbm2d(nx * 0.35, ny * 1.4, 3, 211);
      const ring = Math.sin((nx + grainWarp * 3.5) * Math.PI);
      const fineStreak = fbm2d(nx * 3.4, ny * 0.6, 2, 523);
      const v = (ring * 0.5 + 0.5) * 0.55 + fineStreak * 0.45;

      // Natural warm honey oak / walnut tone
      imgCol.data[idx] = Math.round(160 + v * 46);
      imgCol.data[idx + 1] = Math.round(118 + v * 40);
      imgCol.data[idx + 2] = Math.round(78 + v * 30);
      imgCol.data[idx + 3] = 255;

      const bVal = Math.round(100 + v * 65);
      imgBump.data[idx] = bVal;
      imgBump.data[idx + 1] = bVal;
      imgBump.data[idx + 2] = bVal;
      imgBump.data[idx + 3] = 255;

      const rVal = Math.round(145 - v * 36);
      imgRough.data[idx] = rVal;
      imgRough.data[idx + 1] = rVal;
      imgRough.data[idx + 2] = rVal;
      imgRough.data[idx + 3] = 255;
    }
  }

  ctxCol.putImageData(imgCol, 0, 0);
  ctxBump.putImageData(imgBump, 0, 0);
  ctxRough.putImageData(imgRough, 0, 0);

  return {
    map: finalizeTexture(cCol, true, 1, 1),
    bumpMap: finalizeTexture(cBump, false, 1, 1),
    roughnessMap: finalizeTexture(cRough, false, 1, 1),
  };
}

function createSheerCurtainTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const threadX = Math.sin((x / 3) * Math.PI * 2) * 0.5 + 0.5;
      const threadY = Math.sin((y / 6) * Math.PI * 2) * 0.5 + 0.5;
      const stripe = Math.sin((x / 16) * Math.PI * 2) * 0.12 + 0.88;
      const lum = Math.round(244 + (threadX * 0.6 + threadY * 0.4) * 11 * stripe);
      img.data[idx] = lum;
      img.data[idx + 1] = lum - 1;
      img.data[idx + 2] = lum - 3;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, true, 10, 4);
}

function createGoldRoughnessTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const rng = createRng(993);

  for (let y = 0; y < size; y++) {
    const rowJitter = (rng() - 0.5) * 18;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const streak = fbm2d(x * 0.03, y * 0.45, 2, 17);
      const val = Math.max(38, Math.min(105, Math.round(62 + streak * 26 + rowJitter)));
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, false, 2, 2);
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  angle: number,
  length: number,
  width: number,
  colorTop: string,
  colorBottom: string,
  alpha: number,
  curve = 0.15
): void {
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  const grad = ctx.createLinearGradient(0, 0, 0, -length);
  grad.addColorStop(0, colorBottom);
  grad.addColorStop(1, colorTop);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    -width * (0.9 + curve),
    -length * 0.35,
    -width * (0.75 - curve * 0.5),
    -length * 0.78,
    0,
    -length
  );
  ctx.bezierCurveTo(
    width * (0.75 + curve * 0.5),
    -length * 0.78,
    width * (0.9 - curve),
    -length * 0.35,
    0,
    0
  );
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle central vein
  ctx.strokeStyle = 'rgba(248, 242, 232, 0.45)';
  ctx.lineWidth = Math.max(1.2, width * 0.035);
  ctx.beginPath();
  ctx.moveTo(0, -length * 0.04);
  ctx.quadraticCurveTo(width * curve * 0.3, -length * 0.5, 0, -length * 0.92);
  ctx.stroke();

  ctx.restore();
}

function createBotanicalArtworkTexture(variant: 0 | 1 | 2): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const [canvas, ctx] = makeCanvas(w, h);

  // Warm cream watercolor paper background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#F6F1EA');
  bg.addColorStop(1, '#EFE8DD');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle organic paper vignette
  const rng = createRng(1000 + variant * 73);
  ctx.fillStyle = 'rgba(180, 155, 125, 0.04)';
  for (let i = 0; i < 420; i++) {
    ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 5, 2 + rng() * 5);
  }

  // Stem lines
  ctx.strokeStyle = '#6B4D30';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';

  if (variant === 0) {
    // Front painting: Bold sweeping dark brown & golden-ochre botanical leaves
    ctx.beginPath();
    ctx.moveTo(w * 0.48, h * 0.98);
    ctx.quadraticCurveTo(w * 0.46, h * 0.58, w * 0.52, h * 0.14);
    ctx.stroke();

    drawLeaf(ctx, w * 0.46, h * 0.86, -0.58, 220, 82, '#C8A575', '#8C6842', 0.55, 0.22);
    drawLeaf(ctx, w * 0.48, h * 0.82, 0.45, 240, 88, '#E0C8A4', '#B89566', 0.52, -0.18);
    drawLeaf(ctx, w * 0.47, h * 0.62, -0.48, 250, 92, '#735032', '#4F351F', 0.84, 0.16);
    drawLeaf(ctx, w * 0.49, h * 0.56, 0.42, 235, 84, '#A47849', '#6B492A', 0.78, -0.2);
    drawLeaf(ctx, w * 0.5, h * 0.42, -0.12, 260, 86, '#D6B688', '#9D754A', 0.65, 0.1);
    drawLeaf(ctx, w * 0.51, h * 0.48, 0.22, 180, 62, '#624227', '#422B17', 0.86, -0.14);
  } else if (variant === 1) {
    // Middle painting: Balanced slender arched warm ochre & espresso stems
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.98);
    ctx.quadraticCurveTo(w * 0.47, h * 0.55, w * 0.5, h * 0.12);
    ctx.stroke();

    drawLeaf(ctx, w * 0.49, h * 0.84, -0.46, 200, 74, '#9B7245', '#68482A', 0.74, 0.18);
    drawLeaf(ctx, w * 0.5, h * 0.8, 0.4, 215, 76, '#DCC29E', '#B59062', 0.58, -0.15);
    drawLeaf(ctx, w * 0.48, h * 0.58, -0.34, 240, 78, '#66452A', '#442B17', 0.85, 0.15);
    drawLeaf(ctx, w * 0.5, h * 0.54, 0.36, 225, 74, '#C5A06E', '#8B653B', 0.7, -0.2);
    drawLeaf(ctx, w * 0.5, h * 0.38, -0.08, 220, 68, '#E4D0B2', '#BF9B6C', 0.62, 0.08);
    drawLeaf(ctx, w * 0.5, h * 0.34, 0.14, 195, 58, '#875F38', '#5E3F22', 0.76, -0.12);
  } else {
    // Back painting: Warm golden-amber & umber cluster
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.98);
    ctx.quadraticCurveTo(w * 0.53, h * 0.56, w * 0.48, h * 0.15);
    ctx.stroke();

    drawLeaf(ctx, w * 0.5, h * 0.85, -0.5, 205, 78, '#D2B184', '#9A7448', 0.64, 0.14);
    drawLeaf(ctx, w * 0.51, h * 0.82, 0.44, 200, 72, '#7D5736', '#543820', 0.8, -0.16);
    drawLeaf(ctx, w * 0.5, h * 0.6, -0.38, 230, 82, '#E2CAA7', '#BA9462', 0.6, 0.16);
    drawLeaf(ctx, w * 0.51, h * 0.55, 0.35, 225, 78, '#AE8250', '#775330', 0.78, -0.18);
    drawLeaf(ctx, w * 0.49, h * 0.4, -0.1, 215, 72, '#6E4C2E', '#49301A', 0.84, 0.12);
    drawLeaf(ctx, w * 0.5, h * 0.36, 0.18, 175, 56, '#D6B686', '#9F7749', 0.68, -0.12);
  }

  return finalizeTexture(canvas, true);
}

function createCeilingTrayGlowMap(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#F2EBE1';
  ctx.fillRect(0, 0, size, size);

  // Edge cove lighting warm amber gradient matching recessed tray ceiling glow
  const edge = 95;
  const left = ctx.createLinearGradient(0, 0, edge, 0);
  left.addColorStop(0, 'rgba(255, 210, 140, 0.85)');
  left.addColorStop(1, 'rgba(255, 210, 140, 0)');
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, edge, size);

  const right = ctx.createLinearGradient(size, 0, size - edge, 0);
  right.addColorStop(0, 'rgba(255, 210, 140, 0.85)');
  right.addColorStop(1, 'rgba(255, 210, 140, 0)');
  ctx.fillStyle = right;
  ctx.fillRect(size - edge, 0, edge, size);

  const top = ctx.createLinearGradient(0, 0, 0, edge);
  top.addColorStop(0, 'rgba(255, 210, 140, 0.85)');
  top.addColorStop(1, 'rgba(255, 210, 140, 0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, size, edge);

  const bottom = ctx.createLinearGradient(0, size, 0, size - edge);
  bottom.addColorStop(0, 'rgba(255, 210, 140, 0.85)');
  bottom.addColorStop(1, 'rgba(255, 210, 140, 0)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, size - edge, size, edge);

  return finalizeTexture(canvas, true);
}

export interface RoomMaterialPalette {
  wallPlaster: THREE.MeshStandardMaterial;
  ceilingSoffit: THREE.MeshStandardMaterial;
  ceilingTrayLit: THREE.MeshStandardMaterial;
  ceilingTrayUnlit: THREE.MeshStandardMaterial;
  floorTileTextures: {
    map: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
    bumpMap: THREE.CanvasTexture;
  };
  tvMarble: THREE.MeshPhysicalMaterial;
  coffeeMarble: THREE.MeshPhysicalMaterial;
  sofaFabric: THREE.MeshPhysicalMaterial;
  creamCushion: THREE.MeshPhysicalMaterial;
  brownCushion: THREE.MeshPhysicalMaterial;
  rugFabric: THREE.MeshStandardMaterial;
  woodSlat: THREE.MeshStandardMaterial;
  woodBack: THREE.MeshStandardMaterial;
  cabinetLacquer: THREE.MeshPhysicalMaterial;
  brushedGold: THREE.MeshStandardMaterial;
  darkMetal: THREE.MeshStandardMaterial;
  tvScreen: THREE.MeshPhysicalMaterial;
  tvBezel: THREE.MeshStandardMaterial;
  taupeCurtain: THREE.MeshPhysicalMaterial;
  sheerCurtain: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  vaseGlass: THREE.MeshPhysicalMaterial;
  plantLeafMain: THREE.MeshStandardMaterial;
  plantLeafBright: THREE.MeshStandardMaterial;
  plantLeafDark: THREE.MeshStandardMaterial;
  whiteFlowerPetal: THREE.MeshStandardMaterial;
  ceramicWhite: THREE.MeshStandardMaterial;
  soilDark: THREE.MeshStandardMaterial;
  ledWarmEmissive: THREE.MeshStandardMaterial;
  ledCoveEmissive: THREE.MeshStandardMaterial;
  chandelierLedEmissive: THREE.MeshStandardMaterial;
  botanicalArts: [THREE.CanvasTexture, THREE.CanvasTexture, THREE.CanvasTexture];
}

let cachedPalette: RoomMaterialPalette | null = null;

export function getRoomMaterials(): RoomMaterialPalette {
  if (cachedPalette) return cachedPalette;

  const tvMarbleMaps = createMarbleMaps(1024, 307, 0.92, [242, 239, 234], [176, 171, 165]);
  const coffeeMarbleMaps = createMarbleMaps(1024, 619, 0.72, [247, 244, 238], [192, 186, 178]);
  const floorTileTextures = createFloorTileMaps(5, 8.75);
  const sofaMaps = createWovenFabricMaps([200, 185, 167], 112, [9, 9], 16);
  const creamMaps = createWovenFabricMaps([222, 209, 191], 224, [3.5, 3.5], 12);
  const brownMaps = createWovenFabricMaps([75, 57, 44], 336, [4, 4], 10);
  const rugMaps = createRugMaps();
  const woodMaps = createWoodMaps();
  const curtainMaps = createWovenFabricMaps([142, 122, 102], 512, [4, 8], 12);
  const sheerMap = createSheerCurtainTexture();
  const goldRoughness = createGoldRoughnessTexture();
  const trayGlowMap = createCeilingTrayGlowMap();

  const wallPlaster = new THREE.MeshStandardMaterial({
    color: '#EAE3D8',
    roughness: 0.88,
    metalness: 0.0,
  });

  const ceilingSoffit = new THREE.MeshStandardMaterial({
    color: '#EDE7DE',
    roughness: 0.86,
    metalness: 0.0,
  });

  const ceilingTrayLit = new THREE.MeshStandardMaterial({
    map: trayGlowMap,
    emissive: '#FFD08A',
    emissiveMap: trayGlowMap,
    emissiveIntensity: 0.28,
    roughness: 0.84,
    metalness: 0.0,
  });

  const ceilingTrayUnlit = new THREE.MeshStandardMaterial({
    color: '#EAE3D8',
    roughness: 0.86,
    metalness: 0.0,
  });

  const tvMarble = new THREE.MeshPhysicalMaterial({
    map: tvMarbleMaps.map,
    roughnessMap: tvMarbleMaps.roughnessMap,
    bumpMap: tvMarbleMaps.bumpMap,
    bumpScale: 0.0015,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.18,
  });

  const coffeeMarble = new THREE.MeshPhysicalMaterial({
    map: coffeeMarbleMaps.map,
    roughnessMap: coffeeMarbleMaps.roughnessMap,
    bumpMap: coffeeMarbleMaps.bumpMap,
    bumpScale: 0.001,
    roughness: 0.12,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const sofaFabric = new THREE.MeshPhysicalMaterial({
    map: sofaMaps.map,
    bumpMap: sofaMaps.bumpMap,
    bumpScale: 0.0045,
    roughnessMap: sofaMaps.roughnessMap,
    roughness: 0.9,
    metalness: 0.0,
    sheen: 0.35,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color('#DED2C3'),
  });

  const creamCushion = new THREE.MeshPhysicalMaterial({
    map: creamMaps.map,
    bumpMap: creamMaps.bumpMap,
    bumpScale: 0.004,
    roughnessMap: creamMaps.roughnessMap,
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.35,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color('#ECE2D4'),
  });

  const brownCushion = new THREE.MeshPhysicalMaterial({
    map: brownMaps.map,
    bumpMap: brownMaps.bumpMap,
    bumpScale: 0.0045,
    roughnessMap: brownMaps.roughnessMap,
    roughness: 0.82,
    metalness: 0.0,
    sheen: 0.58,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#7C614D'),
  });

  const rugFabric = new THREE.MeshStandardMaterial({
    map: rugMaps.map,
    bumpMap: rugMaps.bumpMap,
    bumpScale: 0.018,
    roughnessMap: rugMaps.roughnessMap,
    roughness: 0.95,
    metalness: 0.0,
  });

  const woodSlat = new THREE.MeshStandardMaterial({
    map: woodMaps.map,
    bumpMap: woodMaps.bumpMap,
    bumpScale: 0.003,
    roughnessMap: woodMaps.roughnessMap,
    roughness: 0.52,
    metalness: 0.02,
  });

  const woodBack = new THREE.MeshStandardMaterial({
    map: woodMaps.map,
    bumpMap: woodMaps.bumpMap,
    bumpScale: 0.002,
    roughnessMap: woodMaps.roughnessMap,
    color: '#D5C3AD',
    roughness: 0.56,
    metalness: 0.02,
  });

  const cabinetLacquer = new THREE.MeshPhysicalMaterial({
    color: '#ECE6DC',
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
  });

  const brushedGold = new THREE.MeshStandardMaterial({
    color: '#C8A258',
    roughnessMap: goldRoughness,
    roughness: 0.3,
    metalness: 0.9,
  });

  const darkMetal = new THREE.MeshStandardMaterial({
    color: '#221E1B',
    roughness: 0.55,
    metalness: 0.45,
  });

  const tvScreen = new THREE.MeshPhysicalMaterial({
    color: '#0D0F13',
    roughness: 0.07,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.9,
  });

  const tvBezel = new THREE.MeshStandardMaterial({
    color: '#191B1F',
    roughness: 0.32,
    metalness: 0.6,
  });

  const taupeCurtain = new THREE.MeshPhysicalMaterial({
    map: curtainMaps.map,
    bumpMap: curtainMaps.bumpMap,
    bumpScale: 0.004,
    roughness: 0.85,
    metalness: 0.0,
    sheen: 0.4,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color('#B4A18D'),
    side: THREE.DoubleSide,
  });

  const sheerCurtain = new THREE.MeshStandardMaterial({
    map: sheerMap,
    color: '#FCFBF9',
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const windowGlass = new THREE.MeshPhysicalMaterial({
    color: '#EDF4FA',
    roughness: 0.05,
    metalness: 0.0,
    transparent: true,
    opacity: 0.22,
    reflectivity: 0.85,
    ior: 1.5,
  });

  const vaseGlass = new THREE.MeshPhysicalMaterial({
    color: '#EAF2EE',
    roughness: 0.04,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 0.95,
    ior: 1.52,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  const plantLeafMain = new THREE.MeshStandardMaterial({
    color: '#3D642B',
    roughness: 0.42,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const plantLeafBright = new THREE.MeshStandardMaterial({
    color: '#4F7A36',
    roughness: 0.38,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const plantLeafDark = new THREE.MeshStandardMaterial({
    color: '#2B4A1F',
    roughness: 0.48,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const whiteFlowerPetal = new THREE.MeshStandardMaterial({
    color: '#FAF7EF',
    roughness: 0.72,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const ceramicWhite = new THREE.MeshStandardMaterial({
    color: '#F3EFE9',
    roughness: 0.28,
    metalness: 0.02,
  });

  const soilDark = new THREE.MeshStandardMaterial({
    color: '#2D221A',
    roughness: 0.96,
    metalness: 0.0,
  });

  const ledWarmEmissive = new THREE.MeshStandardMaterial({
    color: '#FFE5B4',
    emissive: '#FFBE6B',
    emissiveIntensity: 3.2,
    roughness: 0.2,
  });

  const ledCoveEmissive = new THREE.MeshStandardMaterial({
    color: '#FFE9C2',
    emissive: '#FFC978',
    emissiveIntensity: 2.6,
    roughness: 0.2,
  });

  const chandelierLedEmissive = new THREE.MeshStandardMaterial({
    color: '#FFFDF8',
    emissive: '#FFF2D6',
    emissiveIntensity: 2.4,
    roughness: 0.15,
  });

  const botanicalArts: [THREE.CanvasTexture, THREE.CanvasTexture, THREE.CanvasTexture] = [
    createBotanicalArtworkTexture(0),
    createBotanicalArtworkTexture(1),
    createBotanicalArtworkTexture(2),
  ];

  cachedPalette = {
    wallPlaster,
    ceilingSoffit,
    ceilingTrayLit,
    ceilingTrayUnlit,
    floorTileTextures,
    tvMarble,
    coffeeMarble,
    sofaFabric,
    creamCushion,
    brownCushion,
    rugFabric,
    woodSlat,
    woodBack,
    cabinetLacquer,
    brushedGold,
    darkMetal,
    tvScreen,
    tvBezel,
    taupeCurtain,
    sheerCurtain,
    windowGlass,
    vaseGlass,
    plantLeafMain,
    plantLeafBright,
    plantLeafDark,
    whiteFlowerPetal,
    ceramicWhite,
    soilDark,
    ledWarmEmissive,
    ledCoveEmissive,
    chandelierLedEmissive,
    botanicalArts,
  };

  return cachedPalette;
}
