export function exportObj(meshStats, scale) {
  return `# BlockForge OBJ export\n# vertices ${meshStats.vertices}\n# faces ${meshStats.faces}\n# scale ${scale}\no minecraft_build\n`;
}
