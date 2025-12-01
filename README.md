# Pattern Studio — Générateur de motifs Minecraft avec IA légère

Ce projet propose une interface web sobre et futuriste pour composer automatiquement des motifs à partir d'un pack de textures Minecraft. Il fonctionne entièrement côté navigateur grâce à un algorithme pseudo-aléatoire guidé par bruit et des curseurs de contrôle.

## Fonctionnalités
- Import d'un pack de textures (.zip contenant des PNG ou JPEG) via bouton ou glisser-déposer.
- Pack démo intégré pour tester rapidement le générateur.
- Curseurs pour la taille du motif, l'énergie créative (variété) et la structure (cohérence locale).
- Graine contrôlable ou aléatoire pour reproduire les motifs.
- Aperçu instantané et export en PNG depuis le canvas.
- Interface sombre, épurée et non néon.

## Utilisation
1. Ouvrez `index.html` dans votre navigateur (aucun backend requis).
2. Cliquez sur **Importer un pack** ou glissez un `.zip` de textures sur la page.
3. Ajustez les curseurs puis cliquez sur **Générer un motif**.
4. Téléchargez le résultat avec **Télécharger le PNG**.

## Notes techniques
- Le parsing du `.zip` se fait avec [JSZip](https://stuk.github.io/jszip/) côté client.
- Le champ de bruit et le RNG déterministes créent des patchworks équilibrés entre variété et cohérence.
- Les textures du pack démo sont générées à la volée en canvas pour rester légères.
