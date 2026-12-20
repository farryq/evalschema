import { describe, expect, it } from "vitest";
import { validateJsonl } from "../src/index.js";

describe("evalschema v0.2.0", () => {
  it("flags strings exceeding --max-len threshold", () => {
    const r = validateJsonl(JSON.stringify({ id: "1", prompt: "abcdef", expected: "ok" }), {
      required: ["prompt", "expected"],
      maxLens: { prompt: 4 },
    });
    expect(r.valid).toBe(false);
    expect(r.issues.some((i) => i.code === "EVS-TOO-LONG")).toBe(true);
  });
});
