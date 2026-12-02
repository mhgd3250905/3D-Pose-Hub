# Runtime dependencies

The package carries the unmodified Zstandard decoder distributed in Three.js r170. Its SHA-256 is `5cbf818e842628a4464e748594a6deae18ceddda3c2f541e7b3a0ff5fc7611e2`. The solver topology, helper tracks and R6 surface table share this copy. It includes the decoder WebAssembly payload. [Three.js r170 decoder](https://github.com/mrdoob/three.js/blob/r170/examples/jsm/libs/zstddec.module.js)

The zstddec wrapper is by Don McCurdy. Its original combined notice covers the MIT-licensed wrapper and the BSD-licensed Zstandard decoder. [Bundled notice](ZSTDDEC-LICENSE.txt) · [Upstream notice](https://github.com/donmccurdy/zstddec/blob/ff24d680cc36af645d1e06d027f861e16ff79bf0/LICENSE)

The separately included Zstandard BSD notice comes from Meta's upstream project. [Bundled notice](ZSTANDARD-LICENSE.txt) · [Upstream notice](https://github.com/facebook/zstd/blob/e50cdb0d407f5db512ed377fbee6c9ba473fea8e/LICENSE)

The host supplies Three.js 0.170.0, its GLTFLoader and its MeshoptDecoder ES module. Three.js and its loader use the MIT license. The MeshoptDecoder shipped in Three.js r170 identifies its source as meshoptimizer 0.18, by Arseny Kapoulkine, under the MIT license. [Bundled Three.js license](THREE-LICENSE.txt) · [Three.js r170 license](https://github.com/mrdoob/three.js/blob/r170/LICENSE) · [Bundled meshoptimizer license](MESHOPTIMIZER-LICENSE.md) · [meshoptimizer v0.18 license](https://github.com/zeux/meshoptimizer/blob/v0.18/LICENSE.md)

