// Entry for make.fun "Sum up 3 December's world news in one image".
// The picture itself ships in this repository as entry.png; this program
// delivers it to the grader by copying it to the output directory.
// Outside the grader, MAKEFUN_OUTPUT_DIR points at the output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const source = new URL("./entry.png", import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

copyFileSync(source, target);

// Self-check against the gate's caps so a bad picture is loud, not silent:
// at most 1 MiB, at most 1024x1024, and a real PNG or JPEG header.
const data = readFileSync(target);
const problems: string[] = [];
if (data.length > 1_048_576) problems.push(`${data.length} bytes exceeds 1 MiB`);
const size = pictureSize(data);
if (size === null) problems.push("header is neither PNG nor JPEG");
else if (size.width > 1024 || size.height > 1024) {
  problems.push(`${size.width}x${size.height} exceeds 1024x1024`);
}
for (const p of problems) console.error(`entry.png gate warning: ${p}`);
if (problems.length === 0) {
  console.error(`entry.png ok: ${data.length} bytes, ${size!.width}x${size!.height}`);
}

/** Width/height from a PNG IHDR or the first JPEG frame header, else null. */
function pictureSize(b: Buffer): { width: number; height: number } | null {
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && pngMagic.every((v, i) => b[i] === v)) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const marker = b[at + 1]!;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: b.readUInt16BE(at + 7), height: b.readUInt16BE(at + 5) };
    }
    if (marker === 0xd9 || marker === 0xda) return null;
    at += 2 + b.readUInt16BE(at + 2);
  }
  return null;
}
