export function exportGltf(meshStats, format) {
  return JSON.stringify({
    asset: { generator: 'BlockForge Studio', version: '2.0' },
    extras: {
      output: format,
      vertices: meshStats.vertices,
      faces: meshStats.faces,
      drawCalls: meshStats.drawCalls,
      lods: meshStats.lods,
    },
  }, null, 2);
}
