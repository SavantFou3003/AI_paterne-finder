const textureInput = document.getElementById('texture-upload');
const textureGrid = document.getElementById('texture-grid');
const textureCount = document.getElementById('texture-count');
const useDemoBtn = document.getElementById('use-demo');
const resetTexturesBtn = document.getElementById('reset-textures');
const sizeInput = document.getElementById('size');
const varietyInput = document.getElementById('variety');
const structureInput = document.getElementById('structure');
const sizeLabel = document.getElementById('size-label');
const varietyLabel = document.getElementById('variety-label');
const structureLabel = document.getElementById('structure-label');
const seedInput = document.getElementById('seed');
const randomSeedBtn = document.getElementById('random-seed');
const generateBtn = document.getElementById('generate');
const downloadBtn = document.getElementById('download');
const patternCanvas = document.getElementById('pattern-canvas');
const heroCanvas = document.getElementById('hero-canvas');

let textures = [];

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function createCanvasTexture(name, accent, accent2) {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, 96, 96);
  gradient.addColorStop(0, accent);
  gradient.addColorStop(1, accent2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);

  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < 96; y += 8) {
    for (let x = 0; x < 96; x += 8) {
      const alpha = (Math.sin(x * 0.14 + y * 0.12) + 1) * 0.25;
      ctx.fillStyle = `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, y, 8, 8);
    }
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(3, 3, 90, 90);

  return { name, src: canvas.toDataURL('image/png') };
}

function setSeedLabels() {
  sizeLabel.textContent = `${sizeInput.value} x ${sizeInput.value}`;
  varietyLabel.textContent = Number(varietyInput.value).toFixed(2);
  structureLabel.textContent = Number(structureInput.value).toFixed(2);
}

function renderTextures(list) {
  textureGrid.innerHTML = '';
  list.forEach((texture) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'texture-tile';

    const img = document.createElement('img');
    img.src = texture.src;
    img.alt = texture.name;

    const title = document.createElement('div');
    title.className = 'texture-name';
    title.textContent = texture.name;

    const meta = document.createElement('div');
    meta.className = 'texture-meta';
    meta.textContent = '64×64 ou plus';

    wrapper.appendChild(img);
    wrapper.appendChild(title);
    wrapper.appendChild(meta);
    textureGrid.appendChild(wrapper);
  });
  textureCount.textContent = `${list.length} bloc(s) prêt(s)`;
}

function loadImageFromBlob(name, blobUrl) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve({ name, src: blobUrl });
    image.onerror = () => resolve(null);
    image.src = blobUrl;
  });
}

async function parseZip(file) {
  const zip = await JSZip.loadAsync(file);
  const entries = Object.keys(zip.files).filter((key) => /\.(png|jpg|jpeg)$/i.test(key));
  if (entries.length === 0) {
    throw new Error('Aucune image PNG ou JPEG trouvée dans le .zip');
  }

  const loaded = await Promise.all(entries.map(async (filename) => {
    const blob = await zip.files[filename].async('blob');
    const url = URL.createObjectURL(blob);
    return loadImageFromBlob(filename.split('/').pop(), url);
  }));

  return loaded.filter(Boolean);
}

function seededRng(seed) {
  let a = seed | 0;
  let b = (seed * 0x6c078965) | 0;
  let c = (seed ^ 0x14057b7e) | 0;
  let d = (seed + 0x1d872b41) | 0;
  return function () {
    const t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    const res = (t + d) | 0;
    return (res >>> 0) / 4294967296;
  };
}

function valueNoise(seed) {
  const rand = seededRng(seed);
  const cache = new Map();
  const hash = (x, y) => {
    const key = `${x},${y}`;
    if (!cache.has(key)) {
      cache.set(key, rand());
    }
    return cache.get(key);
  };

  const lerp = (a, b, t) => a + (b - a) * t;

  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;

    const v1 = hash(xi, yi);
    const v2 = hash(xi + 1, yi);
    const v3 = hash(xi, yi + 1);
    const v4 = hash(xi + 1, yi + 1);

    const i1 = lerp(v1, v2, xf);
    const i2 = lerp(v3, v4, xf);
    return lerp(i1, i2, yf);
  };
}

function paintPattern(targetCanvas, tiles, options) {
  const ctx = targetCanvas.getContext('2d');
  const { size, seed, variety, structure } = options;
  const tileSize = targetCanvas.width / size;
  const rng = seededRng(seed);
  const noise = valueNoise(seed * 13 + 7);

  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  const chosen = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let pickIndex = Math.floor(noise(x * 0.35, y * 0.35) * tiles.length);
      pickIndex = clamp(pickIndex, 0, tiles.length - 1);

      if (x > 0 && rng() < structure) {
        pickIndex = chosen[y * size + (x - 1)];
      }
      if (y > 0 && rng() < structure * 0.7) {
        pickIndex = chosen[(y - 1) * size + x];
      }

      if (rng() < variety) {
        const shake = Math.floor(rng() * tiles.length);
        pickIndex = clamp(Math.round((pickIndex + shake) / 2), 0, tiles.length - 1);
      }

      chosen.push(pickIndex);
      const img = tiles[pickIndex];
      ctx.drawImage(img, x * tileSize, y * tileSize, tileSize, tileSize);
    }
  }
}

function downloadCanvas(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function syncLabels() {
  setSeedLabels();
}

async function handleFiles(files) {
  if (!files || files.length === 0) return;
  try {
    const loaded = await parseZip(files[0]);
    textures = loaded;
    renderTextures(textures);
    generatePattern();
  } catch (err) {
    alert(err.message || 'Impossible de lire le pack.');
  }
}

function bindDragAndDrop() {
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
    document.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
    }, false);
  });

  document.addEventListener('drop', (event) => {
    if (event.dataTransfer?.files?.length) {
      handleFiles(event.dataTransfer.files);
    }
  });
}

function createDemoTextures() {
  return [
    createCanvasTexture('Andésite', '#7c8b99', '#5c6470'),
    createCanvasTexture('Brique lunaire', '#a7b3c6', '#d0d6e1'),
    createCanvasTexture('Terre sèche', '#8b7454', '#6e563b'),
    createCanvasTexture('Verre givré', '#8acddf', '#cde8f3'),
    createCanvasTexture('Prisme sombre', '#2e323d', '#1a1d24'),
  ];
}

function ensureImages(list) {
  return Promise.all(list.map((item) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.src = item.src;
    img.alt = item.name;
  }))).then((images) => images.map((img, idx) => Object.assign(img, { name: list[idx].name, src: list[idx].src })));
}

function renderHeroPreview() {
  if (textures.length === 0) return;
  ensureImages(textures.slice(0, 9)).then((images) => {
    const ctx = heroCanvas.getContext('2d');
    ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    paintPattern(heroCanvas, images, {
      size: 12,
      seed: 42,
      variety: 0.45,
      structure: 0.32,
    });
  });
}

async function generatePattern() {
  if (textures.length === 0) return;
  const seed = parseInt(seedInput.value, 10) || 1;
  const tiles = await ensureImages(textures);
  paintPattern(patternCanvas, tiles, {
    size: parseInt(sizeInput.value, 10),
    seed,
    variety: parseFloat(varietyInput.value),
    structure: parseFloat(structureInput.value),
  });
  renderHeroPreview();
}

function hydrateDemo() {
  const demo = createDemoTextures();
  textures = demo;
  renderTextures(textures);
  generatePattern();
}

function init() {
  bindDragAndDrop();
  hydrateDemo();
  syncLabels();
  renderHeroPreview();

  textureInput.addEventListener('change', (event) => handleFiles(event.target.files));
  useDemoBtn.addEventListener('click', hydrateDemo);
  resetTexturesBtn.addEventListener('click', hydrateDemo);
  generateBtn.addEventListener('click', generatePattern);
  downloadBtn.addEventListener('click', () => downloadCanvas(patternCanvas, 'pattern-ia.png'));
  randomSeedBtn.addEventListener('click', () => {
    seedInput.value = Math.floor(Math.random() * 100000);
    generatePattern();
  });

  [sizeInput, varietyInput, structureInput].forEach((input) => {
    input.addEventListener('input', () => {
      setSeedLabels();
      generatePattern();
    });
  });

  seedInput.addEventListener('change', generatePattern);
}

window.addEventListener('DOMContentLoaded', init);
