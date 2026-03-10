export class MinecraftAssetsLoader {
  constructor() {
    this.packs = [];
  }

  addPack(file) {
    const pack = {
      name: file.name,
      source: this.inferSource(file.name),
      namespaces: this.inferNamespaces(file.name),
    };
    this.packs.push(pack);
    return pack;
  }

  loadDefaults() {
    this.packs.push(
      { name: 'Vanilla-1.20.4.zip', source: 'resourcepack', namespaces: ['minecraft'] },
      { name: 'TechBlocks-2.1.jar', source: 'mod-jar', namespaces: ['techblocks'] },
    );
    return this.packs;
  }

  resolveBlock(blockId) {
    const namespace = blockId.split(':')[0];
    const supported = this.packs.some((pack) => pack.namespaces.includes(namespace));

    return {
      blockId,
      modelPath: `assets/${namespace}/models/block/${blockId.split(':')[1]}.json`,
      texturePath: `assets/${namespace}/textures/block/${blockId.split(':')[1]}.png`,
      supported,
    };
  }

  inferSource(name) {
    if (name.endsWith('.jar')) return 'mod-jar';
    if (name.endsWith('.zip')) return 'resourcepack';
    return 'assets-folder';
  }

  inferNamespaces(name) {
    if (/vanilla|minecraft/i.test(name)) return ['minecraft'];
    if (/tech|mod/i.test(name)) return ['techblocks', 'modded'];
    return ['minecraft'];
  }
}
