// Gộp mô hình 3D (assets-src/*.glb) thành game/models/*.glb gọn nhẹ.
// NODE deps: ../dua-sep/tools/node_modules (chép script sang đó để chạy, hoặc npm i @gltf-transform/{core,extensions,functions} meshoptimizer)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, quantize, resample, flatten, join, simplify } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
import path from 'path';

const SRC = new URL('../assets-src/', import.meta.url).pathname;
const OUT = new URL('../game/models/', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

// chỉ giữ các động tác cần dùng
const KEEP = ['_Idle', '_Sitting'];

let total = 0;
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.glb')).sort()) {
  const doc = await io.read(path.join(SRC, f));
  const root = doc.getRoot();
  for (const a of root.listAnimations()) {
    if (!KEEP.some(k => a.getName().endsWith(k))) a.dispose();
  }
  const ops = [dedup(), prune(), weld()];
  if (!root.listSkins().length) ops.push(flatten(), join());
  else ops.push(resample());
  ops.push(quantize());
  await doc.transform(...ops);
  const out = path.join(OUT, f);
  await io.write(out, doc);
  const kb = fs.statSync(out).size / 1024; total += kb;
  console.log(f.padEnd(26), kb.toFixed(0) + ' KB', root.listAnimations().map(a => a.getName().split('|').pop()).join(',') || '');
}
console.log('total', total.toFixed(0), 'KB');
