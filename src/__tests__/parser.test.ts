import { describe, it, expect } from "vitest";
import {
  parseCompilerOutput,
  lookupError,
  extractErrorCode,
} from "../parser.js";

describe("parseCompilerOutput", () => {
  it("parses a single error with code and location", () => {
    const input = `error[E0382]: use of moved value: \`s\`
 --> src/main.rs:5:20
  |
3 |     let s2 = s;
  |              - value moved here
5 |     println!("{}", s);
  |                    ^ value used here after move`;

    const parsed = parseCompilerOutput(input);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]!.code).toBe("E0382");
    expect(parsed[0]!.message).toContain("use of moved value");
    expect(parsed[0]!.file).toBe("src/main.rs");
    expect(parsed[0]!.line).toBe(5);
    expect(parsed[0]!.col).toBe(20);
  });

  it("parses multiple errors", () => {
    const input = `error[E0382]: use of moved value: \`x\`
 --> src/main.rs:10:5
error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable
 --> src/main.rs:15:5`;

    const parsed = parseCompilerOutput(input);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]!.code).toBe("E0382");
    expect(parsed[1]!.code).toBe("E0502");
  });

  it("parses error without code", () => {
    const input = `error: could not compile \`myproject\` due to previous error`;
    const parsed = parseCompilerOutput(input);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]!.message).toContain("could not compile");
  });

  it("handles raw error message (no error: prefix)", () => {
    const input = `use of moved value: \`s\``;
    const parsed = parseCompilerOutput(input);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]!.message).toContain("use of moved value");
  });

  it("returns empty for blank input", () => {
    expect(parseCompilerOutput("")).toHaveLength(0);
    expect(parseCompilerOutput("   ")).toHaveLength(0);
  });
});

describe("lookupError", () => {
  it("returns exact match for known code", () => {
    const result = lookupError({ code: "E0382", message: "use of moved value" });
    expect(result.matched).toBe(true);
    expect(result.confidence).toBe("exact");
    expect(result.error!.code).toBe("E0382");
  });

  it("returns pattern match when code is unknown but message matches", () => {
    const result = lookupError({
      code: undefined,
      message: "cannot borrow `v` as mutable because it is also borrowed as immutable",
    });
    expect(result.matched).toBe(true);
    expect(result.confidence).toBe("pattern");
    expect(result.error!.code).toBe("E0502");
  });

  it("returns fallback for unrecognized errors", () => {
    const result = lookupError({ code: "E9999", message: "totally unknown error" });
    expect(result.matched).toBe(false);
    expect(result.confidence).toBe("fallback");
    expect(result.error).toBeUndefined();
  });
});

describe("extractErrorCode", () => {
  it("extracts E0382 from text", () => {
    expect(extractErrorCode("error[E0382]: bla")).toBe("E0382");
  });

  it("extracts from inline mention", () => {
    expect(extractErrorCode("I'm getting E0597")).toBe("E0597");
  });

  it("returns undefined for no code", () => {
    expect(extractErrorCode("no code here")).toBeUndefined();
  });
});
