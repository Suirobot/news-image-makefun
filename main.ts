// Entry for make.fun "Sum up 3 December's world news in one image".
// The picture itself ships in this repository as entry.png; this program
// delivers it to the grader by copying it to the output directory.
// Outside the grader, MAKEFUN_OUTPUT_DIR points at the output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, statSync } from "node:fs";
import { join } from "node:path";

const source = new URL("./entry.png", import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

copyFileSync(source, target);

const bytes = statSync(target).size;
if (bytes > 1_048_576) {
  console.error(`entry.png is ${bytes} bytes, over the 1 MiB gate cap`);
}
