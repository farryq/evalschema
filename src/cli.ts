import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createDemoJsonl, formatMarkdown, formatText, validateJsonl } from "./validator.js";

const VERSION = "0.1.0";

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(`evalschema v${VERSION} — JSONL eval dataset validator

Usage:
  evalschema <evals.jsonl> [--require prompt,expected] [--unique-id id] [--enum difficulty=easy,medium,hard] [--format text|json|markdown] [--ci]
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
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--enum" && args[i + 1]) {
      const [k, vals] = args[i + 1].split("=");
      if (k && vals) enums[k.trim()] = vals.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }

  let raw = "";
  let source = "demo.jsonl";
  if (args.includes("--demo")) {
    raw = createDemoJsonl();
    if (Object.keys(enums).length === 0) enums.difficulty = ["easy", "medium", "hard"];
  } else {
    const valued = new Set(["--require", "--unique-id", "--enum", "--format"]);
    const file = args.find((a, i) => !a.startsWith("-") && !valued.has(args[i - 1] ?? ""));
    if (!file) {
      console.error("Error: provide <evals.jsonl> or --demo");
      process.exit(2);
    }
    source = file;
    raw = readFileSync(resolve(file), "utf8");
  }

  const report = validateJsonl(raw, { required, uniqueId, enums, source });
  if (format === "json") console.log(JSON.stringify(report, null, 2));
  else if (format === "markdown") console.log(formatMarkdown(report));
  else console.log(formatText(report));

  if (args.includes("--ci") && !report.valid) process.exit(1);
}

main();
