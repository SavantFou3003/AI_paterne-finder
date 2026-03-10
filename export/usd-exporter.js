export function exportUsd(meshStats) {
  return `#usda 1.0\ndef Xform \"MinecraftBuild\"\n{\n  custom int vertices = ${meshStats.vertices}\n  custom int faces = ${meshStats.faces}\n  custom int drawCalls = ${meshStats.drawCalls}\n}\n`;
}
