import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {resolve} from 'node:path';
const dir=resolve(process.argv[2]??'public','models');
for (const name of ['boombox','ingenuity']) {
  const b=read(resolve(dir,name+'.glb'));
  assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);
  assert.equal(b.readUInt32LE(8),b.length);
  const j=b.readUInt32LE(12);const gltf=JSON.parse(b.toString('utf8',20,20+j));
  assert.ok(gltf.meshes.length && gltf.materials.length && gltf.images.length);
  assert.ok(gltf.buffers.every(v=>!v.uri) && gltf.images.every(im=>!im.uri && gltf.bufferViews[im.bufferView]));
  for(const v of gltf.bufferViews)assert.ok((v.byteOffset??0)+v.byteLength<=b.length-28-j);
  console.log(name,gltf.meshes.length+' meshes',gltf.images.length+' embedded textures',b.length+' bytes');
}
assert.match(read(resolve(dir,'studio.hdr')).toString('ascii',0,80),/#\?(RADIANCE|RGBE)/);
assert.equal(read(resolve(dir,'poster.jpg')).readUInt16BE(0),0xffd8);
assert.match(read(resolve(dir,'credits.html'),'utf8'),/KhronosGroup/);
