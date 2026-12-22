import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

function longestPalindromeLength(s: string): number {
  const n = s.length;
  if (n === 0) return 0;
  let best = 1;

  // Manacher, odd radii: d1[i] = radius count of odd palindromes centered at i.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;

  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
    d1[i] = k--;
    if (i + k > r) {
      l = i - k;
      r = i + k;
    }
    const len = 2 * d1[i] - 1;
    if (len > best) best = len;
  }

  // Manacher, even radii: d2[i] = radius of even palindromes centered between i-1 and i.
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;

  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] === s[i + k]) k++;
    d2[i] = k--;
    if (i + k > r) {
      l = i - k - 1;
      r = i + k;
    }
    const len = 2 * d2[i];
    if (len > best) best = len;
  }
  return best;
}

function solve(content: string): string {
  if (content === "") return "";
  const lines = content.split("\n");
  // A trailing newline does not create an extra empty test line.
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();

  const out: string[] = [];
  for (const raw of lines) {
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    out.push(String(longestPalindromeLength(line)));
  }
  return out.join("\n") + "\n";
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
  const files = readdirSync(inputDir).filter((f) => f.endsWith(".in")).sort();
  for (const file of files) {
    const id = file.slice(0, -3);
    const content = readFileSync(join(inputDir, file), "utf8");
    writeFileSync(join(outputDir, id + ".out"), solve(content));
  }
}

main();
