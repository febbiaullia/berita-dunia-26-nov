// News-image entry for Thursday 26 November 2026 (Node 22, stdlib only).
// The poster beside this file is the entry; the program copies it to
// /output/entry.png. Outside the grader, MAKEFUN_OUTPUT_DIR stands in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });

const source = new URL('./entry.png', import.meta.url);
const target = join(outDir, 'entry.png');
copyFileSync(source, target);

// The gate only takes a whole PNG of at most 1 MiB and at most
// 1024x1024, so verify the copy kept its signature, dimensions, and
// size before reporting success.
const bytes = statSync(target).size;
const data = readFileSync(target);
const head = data.subarray(0, 8);
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!head.equals(pngSignature)) {
  throw new Error('entry.png is not a PNG');
}
// IHDR chunk: length (8-11), "IHDR" (12-15), then width and height as
// big-endian uint32 at bytes 16-19 and 20-23.
if (data.length < 24 || data.toString('ascii', 12, 16) !== 'IHDR') {
  throw new Error('entry.png has no IHDR chunk');
}
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, the gate takes 1024x1024`);
}
if (bytes > 1048576) {
  throw new Error(`entry.png is ${bytes} bytes, over the 1 MiB limit`);
}
console.log(`wrote ${target} (${bytes} bytes)`);
