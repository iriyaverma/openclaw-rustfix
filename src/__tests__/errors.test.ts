import { describe, it, expect } from "vitest";
import {
  RUST_ERRORS,
  findByCode,
  findByPattern,
  findByCategory,
  listCategories,
} from "../errors.js";

describe("RUST_ERRORS database", () => {
  it("has at least 20 entries", () => {
    expect(RUST_ERRORS.length).toBeGreaterThanOrEqual(20);
  });

  it("every entry has required fields", () => {
    for (const e of RUST_ERRORS) {
      expect(e.code).toBeTruthy();
      expect(e.title).toBeTruthy();
      expect(e.category).toBeTruthy();
      expect(e.pattern).toBeInstanceOf(RegExp);
      expect(e.explanation.length).toBeGreaterThan(10);
      expect(e.fixes.length).toBeGreaterThan(0);
      expect(e.docUrl).toMatch(/^https?:\/\//);
      expect(["beginner", "intermediate", "advanced"]).toContain(e.difficulty);
    }
  });

  it("has no duplicate error codes", () => {
    const codes = RUST_ERRORS.map((e) => e.code);
    const unique = new Set(codes);
    expect(unique.size).toBe(codes.length);
  });
});

describe("findByCode", () => {
  it("finds E0382 (use of moved value)", () => {
    const result = findByCode("E0382");
    expect(result).toBeDefined();
    expect(result!.title).toContain("moved value");
  });

  it("finds E0502 (borrow conflict)", () => {
    const result = findByCode("E0502");
    expect(result).toBeDefined();
    expect(result!.category).toBe("borrow");
  });

  it("returns undefined for unknown codes", () => {
    expect(findByCode("E9999")).toBeUndefined();
  });
});

describe("findByPattern", () => {
  it("matches 'use of moved value' text", () => {
    const result = findByPattern("use of moved value: `x`");
    expect(result).toBeDefined();
    expect(result!.code).toBe("E0382");
  });

  it("matches 'cannot borrow as mutable' text", () => {
    const result = findByPattern(
      "cannot borrow `v` as mutable because it is also borrowed as immutable"
    );
    expect(result).toBeDefined();
    expect(result!.code).toBe("E0502");
  });

  it("matches 'mismatched types' text", () => {
    const result = findByPattern("mismatched types");
    expect(result).toBeDefined();
    expect(result!.code).toBe("E0308");
  });

  it("matches lifetime specifier text", () => {
    const result = findByPattern("missing lifetime specifier");
    expect(result).toBeDefined();
    expect(result!.code).toBe("E0106");
  });

  it("matches 'does not live long enough' text", () => {
    const result = findByPattern("borrowed value does not live long enough");
    expect(result).toBeDefined();
    expect(result!.code).toBe("E0597");
  });

  it("matches trait bound text", () => {
    const result = findByPattern(
      "the trait bound `MyStruct: std::fmt::Display` is not satisfied"
    );
    expect(result).toBeDefined();
    expect(result!.code).toBe("E0277");
  });

  it("returns undefined for unrecognized text", () => {
    expect(findByPattern("some random text")).toBeUndefined();
  });
});

describe("findByCategory", () => {
  it("finds borrow errors", () => {
    const results = findByCategory("borrow");
    expect(results.length).toBeGreaterThan(0);
    results.forEach((e) => expect(e.category).toBe("borrow"));
  });

  it("finds lifetime errors", () => {
    const results = findByCategory("lifetime");
    expect(results.length).toBeGreaterThan(0);
  });

  it("returns empty for non-existent category", () => {
    expect(findByCategory("nonexistent")).toHaveLength(0);
  });
});

describe("listCategories", () => {
  it("returns unique categories", () => {
    const cats = listCategories();
    expect(cats.length).toBeGreaterThan(5);
    expect(new Set(cats).size).toBe(cats.length);
  });

  it("includes common categories", () => {
    const cats = listCategories();
    expect(cats).toContain("borrow");
    expect(cats).toContain("lifetime");
    expect(cats).toContain("type");
    expect(cats).toContain("trait");
    expect(cats).toContain("move");
    expect(cats).toContain("async");
  });
});
