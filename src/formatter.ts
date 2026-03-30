import type { FixResult, RustError } from "./types.js";

export function formatFixResult(result: FixResult): string {
  if (!result.matched || !result.error) {
    return formatFallback(result);
  }

  const e = result.error;
  const lines: string[] = [];

  lines.push(`## ${e.code}: ${e.title}`);
  lines.push("");
  lines.push(`**Category:** ${e.category} · **Difficulty:** ${e.difficulty}`);
  lines.push("");

  if (result.parsed.file) {
    const loc = [result.parsed.file, result.parsed.line, result.parsed.col]
      .filter(Boolean)
      .join(":");
    lines.push(`**Location:** \`${loc}\``);
    lines.push("");
  }

  lines.push("### What went wrong");
  lines.push(e.explanation);
  lines.push("");

  lines.push("### How to fix it");
  for (const fix of e.fixes) {
    lines.push(`- ${fix}`);
  }
  lines.push("");

  if (e.example) {
    lines.push("### Example");
    lines.push("");
    lines.push("**Before (broken):**");
    lines.push("```rust");
    lines.push(e.example.bad);
    lines.push("```");
    lines.push("");
    lines.push("**After (fixed):**");
    lines.push("```rust");
    lines.push(e.example.good);
    lines.push("```");
    lines.push("");
  }

  lines.push(`**Docs:** ${e.docUrl}`);

  return lines.join("\n");
}

function formatFallback(result: FixResult): string {
  const lines: string[] = [];
  lines.push("## Rust Compiler Error");
  lines.push("");
  lines.push(`> ${result.parsed.message}`);
  lines.push("");

  if (result.parsed.code) {
    lines.push(`**Error code:** ${result.parsed.code}`);
    lines.push(`**Docs:** https://doc.rust-lang.org/error_codes/${result.parsed.code}.html`);
    lines.push("");
  }

  lines.push("I don't have a specific entry for this error yet, but here are general tips:");
  lines.push("");
  lines.push("- Read the full error message — `rustc` errors are very descriptive");
  lines.push("- Look at the `help:` suggestions in the compiler output");
  lines.push("- Check the error code docs linked above");
  lines.push("- Run `rustc --explain " + (result.parsed.code ?? "EXXXX") + "` for a detailed explanation");
  lines.push("- Search https://users.rust-lang.org or Stack Overflow for the error message");

  return lines.join("\n");
}

export function formatErrorList(errors: RustError[]): string {
  if (errors.length === 0) return "No errors found for this category.";

  const lines: string[] = [];
  lines.push(`| Code | Title | Difficulty |`);
  lines.push(`|------|-------|------------|`);
  for (const e of errors) {
    lines.push(`| ${e.code} | ${e.title} | ${e.difficulty} |`);
  }
  return lines.join("\n");
}

export function formatMultipleResults(results: FixResult[]): string {
  if (results.length === 0) return "No errors found in the input.";
  if (results.length === 1) return formatFixResult(results[0]!);

  const parts = results.map(
    (r, i) => `---\n### Error ${i + 1}\n${formatFixResult(r)}`
  );
  return `Found **${results.length} errors** in the compiler output:\n\n${parts.join("\n\n")}`;
}
