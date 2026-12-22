import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function longestInLine(bytes: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  const odd = new Int32Array(n);
  let left = 0;
  let right = -1;
  let best = 1;
  for (let i = 0; i < n; i++) {
    let radius = i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (
      i - radius >= 0 &&
      i + radius < n &&
      bytes[start + i - radius] === bytes[start + i + radius]
    ) radius++;
    odd[i] = radius;
    const length = radius * 2 - 1;
    if (length > best) best = length;
    if (i + radius - 1 > right) {
      left = i - radius + 1;
      right = i + radius - 1;
    }
  }
  const even = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let radius = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (
      i - radius - 1 >= 0 &&
      i + radius < n &&
      bytes[start + i - radius - 1] === bytes[start + i + radius]
    ) radius++;
    even[i] = radius;
    const length = radius * 2;
    if (length > best) best = length;
    if (i + radius - 1 > right) {
      left = i - radius;
      right = i + radius - 1;
    }
  }
  return best;
}

const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
names.sort();
mkdirSync(outputDir, { recursive: true });
for (const name of names) {
  const data = readFileSync(join(inputDir, name));
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] !== 10) continue;
    answers.push(String(longestInLine(data, lineStart, i)));
    lineStart = i + 1;
  }
  if (lineStart < data.length) {
    answers.push(String(longestInLine(data, lineStart, data.length)));
  }
  const outName = name.slice(0, -3) + ".out";
  writeFileSync(join(outputDir, outName), answers.length ? answers.join("\n") + "\n" : "");
}
