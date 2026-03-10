import { SchematicParser } from './core/schematic-parser.js';
import { MinecraftAssetsLoader } from './core/assets-loader.js';
import { VoxelMeshGenerator } from './core/voxel-mesh-generator.js';
import { exportObj } from './export/obj-exporter.js';
import { exportGltf } from './export/gltf-exporter.js';
import { exportUsd } from './export/usd-exporter.js';
import { ModelViewer } from './ui/viewer.js';

const parser = new SchematicParser();
const assetLoader = new MinecraftAssetsLoader();
const meshGenerator = new VoxelMeshGenerator();

const projectInput = document.getElementById('project-input');
const loadDemoBtn = document.getElementById('load-demo');
const projectList = document.getElementById('project-list');
const assetInput = document.getElementById('asset-input');
const loadVanillaBtn = document.getElementById('load-vanilla');
const assetList = document.getElementById('asset-list');
const statsList = document.getElementById('stats');
const warningsList = document.getElementById('warnings');
const progress = document.getElementById('progress');
const progressLabel = document.getElementById('progress-label');
const runConvert = document.getElementById('run-convert');
const toggleWireframe = document.getElementById('toggle-wireframe');
const toggleTexture = document.getElementById('toggle-texture');

const removeHidden = document.getElementById('remove-hidden');
const mergeGeometry = document.getElementById('merge-geometry');
const generateLod = document.getElementById('generate-lod');
const modelScale = document.getElementById('model-scale');
const textureResolution = document.getElementById('texture-resolution');
const exportFormat = document.getElementById('export-format');

let activeProject = null;
const viewer = new ModelViewer(document.getElementById('viewer'));

function addListItem(target, text) {
  const li = document.createElement('li');
  li.textContent = text;
  target.prepend(li);
}

function renderProject(parsed) {
  activeProject = parsed;
  addListItem(projectList, `${parsed.name} | ${parsed.format} | ${parsed.blocks.toLocaleString()} blocks | ${parsed.chunkCount} chunks`);
  statsList.innerHTML = '';
  addListItem(statsList, `Dimensions: ${parsed.dimensions.x} × ${parsed.dimensions.y} × ${parsed.dimensions.z}`);
  addListItem(statsList, `Palette size: ${parsed.palette.length} block types`);
  addListItem(statsList, `Chunk streaming units: ${parsed.chunkCount}`);
}

function saveExport(content, format) {
  const extension = format === 'gltf' ? 'gltf' : format;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `minecraft-build.${extension}`;
  link.click();
  URL.revokeObjectURL(url);
}

function parseProjectFile(file) {
  try {
    const parsed = parser.parse(file);
    renderProject(parsed);
    warningsList.innerHTML = '';
  } catch (error) {
    addListItem(warningsList, error.message);
  }
}

async function convertAndExport() {
  if (!activeProject) {
    addListItem(warningsList, 'No project loaded. Import a schematic or demo world first.');
    return;
  }

  const options = {
    removeHiddenFaces: removeHidden.checked,
    mergeGeometry: mergeGeometry.checked,
    generateLod: generateLod.checked,
    textureResolution: textureResolution.value,
  };

  warningsList.innerHTML = '';
  progress.value = 0;
  progressLabel.textContent = 'Preparing conversion...';

  const meshStats = await meshGenerator.generate(activeProject, assetLoader, options, (pct, label) => {
    progress.value = pct;
    progressLabel.textContent = label;
  });

  addListItem(statsList, `Generated vertices: ${meshStats.vertices.toLocaleString()}`);
  addListItem(statsList, `Generated faces: ${meshStats.faces.toLocaleString()}`);
  addListItem(statsList, `Draw calls: ${meshStats.drawCalls}`);
  addListItem(statsList, `Removed hidden faces: ${meshStats.hiddenFacesRemoved.toLocaleString()}`);

  if (meshStats.unknownBlocks.length > 0) {
    addListItem(warningsList, `Unsupported blocks mapped to placeholder: ${meshStats.unknownBlocks.join(', ')}`);
  }

  const format = exportFormat.value;
  let payload = '';
  if (format === 'obj') payload = exportObj(meshStats, modelScale.value);
  if (format === 'gltf' || format === 'glb') payload = exportGltf(meshStats, format);
  if (format === 'usd') payload = exportUsd(meshStats);

  saveExport(payload, format);
  progressLabel.textContent = `Export complete (${format.toUpperCase()})`;
}

projectInput.addEventListener('change', (event) => {
  if (event.target.files.length > 0) parseProjectFile(event.target.files[0]);
});

assetInput.addEventListener('change', (event) => {
  [...event.target.files].forEach((file) => {
    const pack = assetLoader.addPack(file);
    addListItem(assetList, `${pack.name} | ${pack.source} | namespaces: ${pack.namespaces.join(', ')}`);
  });
});

loadVanillaBtn.addEventListener('click', () => {
  const packs = assetLoader.loadDefaults();
  assetList.innerHTML = '';
  packs.forEach((pack) => addListItem(assetList, `${pack.name} | ${pack.source} | namespaces: ${pack.namespaces.join(', ')}`));
});

loadDemoBtn.addEventListener('click', () => {
  const demoFile = { name: 'cyber_city.litematic', size: 540000000 };
  parseProjectFile(demoFile);
});

runConvert.addEventListener('click', convertAndExport);
toggleWireframe.addEventListener('click', () => viewer.toggleWireframe());
toggleTexture.addEventListener('click', () => viewer.toggleTexture());

loadVanillaBtn.click();
