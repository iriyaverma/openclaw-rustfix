import { describe, it, expect } from "vitest";
import {
  formatFixResult,
  formatErrorList,
  formatMultipleResults,
} from "../formatter.js";
import { findByCode } from "../errors.js";
import type { FixResult, RustError } from "../types.js";

describe("formatFixResult", () => {
  it("formats a matched result with all sections", () => {
    const err = findByCode("E0382")!;
    const result: FixResult = {
      matched: true,
      parsed: { code: "E0382", message: "use of moved value", file: "src/main.rs", line: 5, col: 20 },
      error: err,
      confidence: "exact",
    };

    const text = formatFixResult(result);
    expect(text).toContain("E0382");
    expect(text).toContain("Use of moved value");
    expect(text).toContain("What went wrong");
    expect(text).toContain("How to fix it");
    expect(text).toContain("Clone the value");
    expect(text).toContain("src/main.rs");
    expect(text).toContain("Example");
    expect(text).toContain("rust-lang.org");
  });

  it("formats a fallback result with tips", () => {
    const result: FixResult = {
      matched: false,
      parsed: { code: "E9999", message: "mysterious error" },
      confidence: "fallback",
    };

    const text = formatFixResult(result);
    expect(text).toContain("Rust Compiler Error");
    expect(text).toContain("mysterious error");
    expect(text).toContain("rustc --explain");
    expect(text).toContain("E9999");
  });

  it("formats without location when not present", () => {
    const err = findByCode("E0308")!;
    const result: FixResult = {
      matched: true,
      parsed: { code: "E0308", message: "mismatched types" },
      error: err,
      confidence: "exact",
    };

    const text = formatFixResult(result);
    expect(text).not.toContain("Location:");
  });
});

describe("formatErrorList", () => {
  it("formats a table of errors", () => {
    const errors: RustError[] = [findByCode("E0382")!, findByCode("E0502")!];
    const text = formatErrorList(errors);
    expect(text).toContain("E0382");
    expect(text).toContain("E0502");
    expect(text).toContain("Code");
    expect(text).toContain("Title");
  });

  it("returns message for empty list", () => {
    expect(formatErrorList([])).toContain("No errors found");
  });
});

describe("formatMultipleResults", () => {
  it("formats single result without numbering", () => {
    const err = findByCode("E0382")!;
    const results: FixResult[] = [
      {
        matched: true,
        parsed: { code: "E0382", message: "moved" },
        error: err,
        confidence: "exact",
      },
    ];
    const text = formatMultipleResults(results);
    expect(text).toContain("E0382");
    expect(text).not.toContain("Error 1");
  });

  it("formats multiple results with count", () => {
    const results: FixResult[] = [
      { matched: true, parsed: { code: "E0382", message: "moved" }, error: findByCode("E0382")!, confidence: "exact" },
      { matched: true, parsed: { code: "E0502", message: "borrow" }, error: findByCode("E0502")!, confidence: "exact" },
    ];
    const text = formatMultipleResults(results);
    expect(text).toContain("2 errors");
    expect(text).toContain("Error 1");
    expect(text).toContain("Error 2");
  });

  it("returns message for no results", () => {
    expect(formatMultipleResults([])).toContain("No errors");
  });
});
