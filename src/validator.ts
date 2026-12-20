export interface Issue {
  line: number;
  code: string;
  field?: string;
  message: string;
}

export interface ValidationReport {
  source: string;
  summary: {
    rows: number;
    validRows: number;
    invalidRows: number;
    issues: number;
  };
  valid: boolean;
  issues: Issue[];
}

export interface ValidateOptions {
  required?: string[];
  uniqueId?: string;
  enums?: Record<string, string[]>;
  maxLens?: Record<string, number>;
  source?: string;
}

export function validateJsonl(raw: string, options: ValidateOptions = {}): ValidationReport {
  const required = options.required ?? [];
  const uniqueId = options.uniqueId;
  const enums = options.enums ?? {};
  const maxLens = options.maxLens ?? {};
  const source = options.source ?? "evals.jsonl";

  const lines = raw.split(/\r?\n/);
  const issues: Issue[] = [];
  const seenIds = new Set<string>();
  let rows = 0;
  let invalidRows = 0;

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const lineNo = idx + 1;
    rows++;
    let rowOk = true;

    let obj: Record<string, unknown>;
    try {
      const parsed = JSON.parse(trimmed);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        issues.push({ line: lineNo, code: "EVS-NOT-OBJECT", message: "Row must be a JSON object." });
        invalidRows++;
        return;
      }
      obj = parsed as Record<string, unknown>;
    } catch (err) {
      issues.push({ line: lineNo, code: "EVS-BAD-JSON", message: `Invalid JSON: ${(err as Error).message}` });
      invalidRows++;
      return;
    }

    for (const field of required) {
      const val = obj[field];
      if (val === undefined || val === null || (typeof val === "string" && val.trim().length === 0)) {
        rowOk = false;
        issues.push({ line: lineNo, code: "EVS-MISSING-REQUIRED", field, message: `Missing or empty required field "${field}".` });
      }
    }

    if (uniqueId && obj[uniqueId] !== undefined && obj[uniqueId] !== null) {
      const idStr = String(obj[uniqueId]);
      if (seenIds.has(idStr)) {
        rowOk = false;
        issues.push({ line: lineNo, code: "EVS-DUPLICATE-ID", field: uniqueId, message: `Duplicate "${uniqueId}" value "${idStr}".` });
      } else {
        seenIds.add(idStr);
      }
    }

    for (const [field, allowed] of Object.entries(enums)) {
      if (obj[field] === undefined || obj[field] === null) continue;
      const valStr = String(obj[field]);
      if (!allowed.includes(valStr)) {
        rowOk = false;
        issues.push({
          line: lineNo,
          code: "EVS-INVALID-ENUM",
          field,
          message: `Field "${field}" value "${valStr}" is not in allowed set [${allowed.join(", ")}].`,
        });
      }
    }

    for (const [field, limit] of Object.entries(maxLens)) {
      if (typeof obj[field] === "string" && (obj[field] as string).length > limit) {
        rowOk = false;
        issues.push({
          line: lineNo,
          code: "EVS-TOO-LONG",
          field,
          message: `Field "${field}" length ${(obj[field] as string).length} exceeds max ${limit} chars.`,
        });
      }
    }

    if (!rowOk) invalidRows++;
  });

  return {
    source,
    summary: {
      rows,
      validRows: rows - invalidRows,
      invalidRows,
      issues: issues.length,
    },
    valid: issues.length === 0,
    issues,
  };
}

export function createDemoJsonl(): string {
  return [
    JSON.stringify({ id: "e1", prompt: "What is 2+2?", expected: "4", difficulty: "easy" }),
    JSON.stringify({ id: "e1", prompt: "Duplicate ID row", expected: "ok", difficulty: "hard" }),
    JSON.stringify({ id: "e3", prompt: "   ", expected: "answer", difficulty: "medium" }),
    JSON.stringify({ id: "e4", prompt: "Bad enum value", expected: "yes", difficulty: "impossible" }),
    `{not valid json`,
  ].join("\n");
}

export function formatText(r: ValidationReport): string {
  const s = r.summary;
  const lines = [
    `evalschema: ${r.source} — ${r.valid ? "VALID" : "INVALID"}`,
    `Rows: ${s.rows} | Valid: ${s.validRows} | Invalid: ${s.invalidRows} | Issues: ${s.issues}`,
  ];
  for (const iss of r.issues) {
    lines.push(`  [L${iss.line}] ${iss.code}${iss.field ? ` (${iss.field})` : ""}: ${iss.message}`);
  }
  return lines.join("\n");
}

export function formatMarkdown(r: ValidationReport): string {
  const s = r.summary;
  const lines = [
    `## evalschema Report: \`${r.source}\``,
    "",
    `| Status | Rows | Valid | Invalid | Issues |`,
    `| :---: | ---: | ---: | ---: | ---: |`,
    `| ${r.valid ? "VALID" : "INVALID"} | ${s.rows} | ${s.validRows} | ${s.invalidRows} | ${s.issues} |`,
  ];
  if (r.issues.length > 0) {
    lines.push("", "| Line | Code | Field | Message |", "| ---: | :--- | :--- | :--- |");
    for (const iss of r.issues) {
      lines.push(`| ${iss.line} | \`${iss.code}\` | \`${iss.field ?? "-"}\` | ${iss.message.replace(/\|/g, "\\|")} |`);
    }
  }
  return lines.join("\n");
}
