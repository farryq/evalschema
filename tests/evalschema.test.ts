import { describe, expect, it } from "vitest";
import { createDemoJsonl, formatMarkdown, formatText, validateJsonl } from "../src/index.js";

describe("evalschema", () => {
  it("catches bad JSON, missing required fields, duplicate IDs, and invalid enums", () => {
    const report = validateJsonl(createDemoJsonl(), {
      required: ["prompt", "expected"],
      uniqueId: "id",
      enums: { difficulty: ["easy", "medium", "hard"] },
    });
    const codes = report.issues.map((i) => i.code);
    expect(report.valid).toBe(false);
    expect(report.summary.rows).toBe(5);
    expect(report.summary.validRows).toBe(1);
    expect(codes).toContain("EVS-DUPLICATE-ID");
    expect(codes).toContain("EVS-MISSING-REQUIRED");
    expect(codes).toContain("EVS-INVALID-ENUM");
    expect(codes).toContain("EVS-BAD-JSON");
    expect(formatText(report)).toContain("INVALID");
    expect(formatMarkdown(report)).toContain("| Line | Code | Field | Message |");
  });
});
