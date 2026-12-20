import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createDemoJsonl, formatMarkdown, formatText, validateJsonl } from "./validator.js";

const VERSION = "0.2.0";

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(`evalschema v${VERSION} — JSONL eval dataset validator

Usage:
  evalschema <evals.jsonl> [--require prompt,expected] [--unique-id id] [--enum k=a,b] [--max-len prompt=4000] [--out file] [--format text|json|markdown] [--ci]
  evalschema --demo [--format text|json|markdown] [--ci]`);
    return;
  }
  if (args.includes("-v") || args.includes("--version")) {
    console.log(VERSION);
    return;
  }

  const getFlag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const required = (getFlag("--require") ?? "prompt,expected").split(",").map((s) => s.trim()).filter(Boolean);
  const uniqueId = getFlag("--unique-id") ?? "id";
  const format = args.includes("--markdown") ? "markdown" : getFlag("--format") ?? "text";
  const enums: Record<string, string[]> = {};
  const maxLens: Record<string, number> = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--enum" && args[i + 1]) {
      const [k, vals] = args[i + 1].split("=");
      if (k && vals) enums[k.trim()] = vals.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (args[i] === "--max-len" && args[i + 1]) {
      const [k, lim] = args[i + 1].split("=");
      const n = Number(lim);
      if (k && Number.isFinite(n) && n > 0) maxLens[k.trim()] = n;
    }
  }
  const outFile = getFlag("--out");

  let raw = "";
  let source = "demo.jsonl";
  if (args.includes("--demo")) {
    raw = createDemoJsonl();
    if (Object.keys(enums).length === 0) enums.difficulty = ["easy", "medium", "hard"];
  } else {
    const valued = new Set(["--require", "--unique-id", "--enum", "--max-len", "--out", "--format"]);
    const file = args.find((a, i) => !a.startsWith("-") && !valued.has(args[i - 1] ?? ""));
    if (!file) {
      console.error("Error: provide <evals.jsonl> or --demo");
      process.exit(2);
    }
    source = file;
    raw = readFileSync(resolve(file), "utf8");
  }

  const report = validateJsonl(raw, { required, uniqueId, enums, maxLens, source });
  const output = format === "json" ? JSON.stringify(report, null, 2) : format === "markdown" ? formatMarkdown(report) : formatText(report);
  if (outFile) writeFileSync(resolve(outFile), output + "\n", "utf8");
  else console.log(output);

  if (args.includes("--ci") && !report.valid) process.exit(1);
}

main();
