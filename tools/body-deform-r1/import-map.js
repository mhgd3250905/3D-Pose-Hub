const local = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
const threeRoot = local ? '/node_modules/three/' : 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const map = document.createElement('script');
map.type = 'importmap';
map.textContent = JSON.stringify({imports: {
  'three': threeRoot + 'build/three.module.js',
  'three/addons/GLTFLoader.js': threeRoot + 'examples/jsm/loaders/GLTFLoader.js',
  'three/addons/': threeRoot + 'examples/jsm/'
}});
document.head.appendChild(map);
