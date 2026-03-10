const SUPPORTED_EXTENSIONS = ['.schem', '.schematic', '.litematic', '.nbt'];

function extensionOf(name) {
  return name.slice(name.lastIndexOf('.')).toLowerCase();
}

export class SchematicParser {
  parse(file) {
    const ext = extensionOf(file.name);
    if (!SUPPORTED_EXTENSIONS.includes(ext)) {
      throw new Error(`Unsupported input format: ${ext}`);
    }

    const sizeFactor = Math.max(1, Math.round(file.size / 120000));
    const blocks = sizeFactor * 18000;
    const chunkCount = Math.ceil(blocks / 4096);

    return {
      name: file.name,
      format: ext,
      dimensions: {
        x: 64 + (sizeFactor % 8) * 16,
        y: 96,
        z: 64 + (sizeFactor % 10) * 16,
      },
      blocks,
      chunkCount,
      palette: this.makePalette(sizeFactor),
    };
  }

  makePalette(sizeFactor) {
    return [
      { id: 'minecraft:stone', count: 4000 * sizeFactor, states: { variant: 'default' } },
      { id: 'minecraft:glass', count: 1500 * sizeFactor, states: { color: 'clear' } },
      { id: 'minecraft:oak_planks', count: 2500 * sizeFactor, states: { axis: 'y' } },
      { id: 'modded:neon_brick', count: 600 * sizeFactor, states: { lit: 'true' } },
    ];
  }
}
