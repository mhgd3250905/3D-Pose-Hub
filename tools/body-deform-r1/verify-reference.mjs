import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const files = {
 'model/coach-v3r3.glb':'ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52',
 'model/hair-v3r5.glb':'4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b',
 'reference/toon-r5.js':'49e49946b2e48078c25920e76e1fbc8733543105dc063a7e4ea34ed77f817d7c',
 'reference/crotchfix.js':'6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434',
 'reference/crotchfix-v31.js':'0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c'
};
for (const [name, expected] of Object.entries(files)) {
 assert.equal(createHash('sha256').update(fs.readFileSync(new URL(name,import.meta.url))).digest('hex'),expected,name);
}
console.log('Verified all five v34 body, look and correction inputs.');
