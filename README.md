# BlockForge Studio

BlockForge Studio is a professional cross-platform desktop application blueprint for converting Minecraft builds into optimized textured 3D models for animation pipelines (Blender, Unreal Engine, Maya, Houdini).

This repository provides a working front-end prototype and modular architecture that demonstrates:

- Schematic import workflow (`.schem`, `.schematic`, `.litematic`, `.nbt`)
- Minecraft palette/block-state parsing model
- Resource pack and mod asset loading strategy
- Optimized voxel mesh generation with hidden-face removal and mesh merging options
- Export pipeline abstraction for OBJ / GLTF / GLB / USD
- Error-tolerant conversion UX with warnings for unknown blocks and missing assets
- Preview viewport with orbit interaction, wireframe, and texture preview toggles

---

## Why this architecture

Existing converters often fail on large builds or modded content. BlockForge Studio is structured to address this with:

- **Chunk streaming conversion** instead of full-scene memory loading
- **Parallel-ready mesh pipeline** in the `/core` layer
- **Asset namespace resolution** for vanilla + modded blocks
- **Manual mapping fallback** for unknown blocks (warning-driven export)

---

## Project structure

```text
/core
  schematic-parser.js          # schematic/world ingestion and palette extraction
  assets-loader.js             # resource pack / mod asset resolution
  voxel-mesh-generator.js      # optimization and chunk-based meshing
/export
  obj-exporter.js              # OBJ output
  gltf-exporter.js             # GLTF / GLB output metadata
  usd-exporter.js              # USD output
/ui
  viewer.js                    # orbit camera + wireframe / texture toggles
app.js                         # UI controller + conversion orchestration
index.html                     # desktop-like interface shell
styles.css                     # modern dark interface styling
```

---

## Installation

### Prerequisites

- Node.js 18+
- npm 9+

### 1) Clone

```bash
git clone <your-repo-url>
cd AI_paterne-finder
```

### 2) Install optional dev server tool

```bash
npm install -g serve
```

---

## Build and run instructions

This prototype is static and can run directly in a browser.

### Quick run (no build step)

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`.

### Alternative run

```bash
npx serve .
```

---

## Desktop packaging path (recommended)

To ship this as a cross-platform desktop app:

1. Use **Tauri** for desktop shell and native filesystem access.
2. Move `/core` meshing to Rust for high-performance multithreading.
3. Keep `/ui` web stack for fast iteration.
4. Add exporter bridge from Rust to glTF/USD libraries.

Suggested backend crates:

- `fastnbt` / `hematite-nbt` for NBT formats
- `rayon` for parallel chunk meshing
- `gltf-json` or `gltf` crate for export
- `zip` for resource pack/mod archive parsing

---

## Sample command-line usage (target desktop CLI mode)

```bash
blockforge-cli convert \
  --input ./builds/castle.litematic \
  --resource-pack ~/.minecraft/resourcepacks/Faithful.zip \
  --mod-jar ./mods/create-0.5.1.jar \
  --format glb \
  --remove-hidden-faces true \
  --merge-geometry true \
  --lod true \
  --scale 1.0 \
  --texture-resolution 128 \
  --output ./exports/castle.glb
```

```bash
blockforge-cli scan-world \
  --world ~/.minecraft/saves/CityWorld \
  --region 0,0,0:512,256,512 \
  --output ./exports/city.usd
```

---

## Stability and error-handling behavior

- Missing textures generate warnings and use a placeholder material.
- Unsupported blocks are listed and exported with fallback geometry.
- Export continues unless the source file format is invalid.

---

## Current prototype scope

This repository currently demonstrates a **production-oriented UI and architecture skeleton**.
For a full release, implement binary format parsers and real mesh construction in Rust/C++ backend modules.
