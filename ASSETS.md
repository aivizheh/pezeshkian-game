# Artwork, audio and third-party notices

[English overview](README.md) · [راهنمای فارسی](README.fa.md)

**Jacket or Run — فرار از پزشکیان** is a fictional satire by Amirhossein Avizheh — AiVizheh. The [MIT License](LICENSE) covers the original source code, including tests, authoring scripts, asset generators and audio synthesis code.

**Original artwork © 2026 Amirhossein Avizheh — AiVizheh. All rights reserved.** The models, textures, screenshots and other original artwork are excluded from the code license. Contact the author for permission to reuse or redistribute them.

Third-party notices follow. Each third-party component below retains its own license.

## Project artwork

| Shipped material | Source and attribution |
| --- | --- |
| [Inspector](public/inspector.glb) | Original Blender caricature of Masoud Pezeshkian for the fictional inspector role. [Geometry](tools/inspector.py), [face](tools/portrait.py), [body](tools/winter_body.py), [materials and rig](tools/atelier.py) and [runtime animation](src/inspector.ts). The three private photographs guided the sculpt. They are excluded from the repository and the model materials. |
| [Kitchen objects](public/metalwork.glb) | [Blender metalwork script](tools/metalwork.py) for the tea service, samovar, stove fittings, dishes and pans. |
| [Alley figures](public/vigil.glb) | Original stationary sculpture of a mother and child, authored with the [vigil script](tools/vigil.py). |
| [Surface maps](public/surfaces) | Project-generated WebP wood, carpet, cloth, stone, frost and winter sky textures. [Textiles](tools/textiles.py), [loom](tools/loom.py), [winter maps](tools/snow_maps.py). |
| House and alley | Three.js geometry and procedural material details created for this project. [Interior](src/house.ts), [alley](src/alley.ts), [flag and wall writing](src/testimony.ts), [props](src/remnants.ts). |
| Music, cues and dialogue | Original browser synthesis in [synth.ts](src/synth.ts), [score.ts](src/score.ts) and [audio.ts](src/audio.ts). All dialogue is fictional and appears in Persian subtitles. There are no recorded or imitated voices. |
| [README screenshots](docs/screenshots) | Frames captured from the deployed browser game with Playwright. |

## Components shipped in the browser

| Component | Credit and license |
| --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) and its addons | Three.js authors · [MIT](public/licenses/three.txt) |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) decoder | Arseny Kapoulkine · [MIT](public/licenses/meshoptimizer.txt) |
| [Vazirmatn](https://github.com/rastikerdar/vazirmatn) variable font via Fontsource | The Vazirmatn Project Authors · [SIL Open Font License 1.1](public/licenses/vazirmatn.txt) |

Vite copies [the notices](public/licenses) into the published site. Keep these files with distributions. The root [lockfile](package-lock.json) and [tool lockfile](tools/package-lock.json) record dependency versions. Build and test dependencies are installed from npm.

## Optional asset authoring

The game uses the included GLBs and WebP files directly. Asset authors can work in a separate checkout using Blender 5.3 and the Python scripts under `tools/`. The texture scripts use Pillow, NumPy and OpenCV. Install the optional glTF tools with `npm ci --prefix tools`. The packers use glTF Transform, meshoptimizer and the Khronos glTF validator. Run them from the repository root after exporting the corresponding raw model. For example, to regenerate the kitchen objects:

```sh
blender --background --factory-startup --python-exit-code 1 --python tools/metalwork.py
node tools/pack-metalwork.mjs
```

Authoring may replace runtime files. Compare the result in the game and check its license, appearance and size before including it in a pull request.
