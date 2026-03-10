export class VoxelMeshGenerator {
  async generate(parsedProject, assetLoader, options, onProgress) {
    const total = parsedProject.chunkCount;
    let hiddenFacesRemoved = 0;

    for (let chunk = 0; chunk < total; chunk += 1) {
      await new Promise((resolve) => setTimeout(resolve, 20));
      hiddenFacesRemoved += options.removeHiddenFaces ? 2200 : 0;
      const progress = Math.round(((chunk + 1) / total) * 100);
      onProgress(progress, `Streaming chunk ${chunk + 1}/${total}`);
    }

    const unknown = parsedProject.palette
      .map((entry) => assetLoader.resolveBlock(entry.id))
      .filter((entry) => !entry.supported)
      .map((entry) => entry.blockId);

    return {
      vertices: Math.round(parsedProject.blocks * 2.4),
      faces: Math.round(parsedProject.blocks * 1.2),
      drawCalls: options.mergeGeometry ? 140 : 980,
      hiddenFacesRemoved,
      unknownBlocks: unknown,
      atlasResolution: Number(options.textureResolution),
      lods: options.generateLod ? [1, 0.5, 0.25] : [1],
    };
  }
}
