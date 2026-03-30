import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { Type } from "@sinclair/typebox";
import { registerRustFixCli } from "./src/cli.js";

export default definePluginEntry({
  id: "rustfix",
  name: "RustFix",
  description:
    "Paste Rust compiler errors and get plain-English explanations with fixes — covers borrow checker, lifetimes, traits, types, macros, async, and more.",
  register(api) {
    api.registerCli(
      ({ program }) => registerRustFixCli({ program }),
      { commands: ["rustfix"] },
    );

    if (api.registrationMode === "cli-metadata") return;

    // ── Tool: rust_fix ──────────────────────────────────────────────
    api.registerTool(
      "rust_fix",
      {
        description:
          "Paste raw Rust compiler output and get plain-English explanations and fixes for every error found.",
        parameters: Type.Object({
          error_output: Type.String({
            description: "Raw Rust compiler error output (from cargo build, rustc, etc.)",
          }),
        }),
      },
      async ({ error_output }) => {
        const { parseCompilerOutput, lookupError } = await import("./src/parser.js");
        const { formatMultipleResults } = await import("./src/formatter.js");

        const parsed = parseCompilerOutput(error_output);
        const results = parsed.map(lookupError);
        return formatMultipleResults(results);
      },
    );

    // ── Tool: rust_explain ──────────────────────────────────────────
    api.registerTool(
      "rust_explain",
      {
        description:
          "Look up a specific Rust error code (e.g. E0382) and get a detailed explanation with fixes and examples.",
        parameters: Type.Object({
          code: Type.String({
            description: "Rust error code, e.g. E0382",
          }),
        }),
      },
      async ({ code }) => {
        const { findByCode } = await import("./src/errors.js");
        const { formatFixResult } = await import("./src/formatter.js");

        const normalised = code.toUpperCase().replace(/^E?(\d+)$/, "E$1");
        const err = findByCode(normalised);

        if (!err) {
          return [
            `No entry found for error code **${normalised}**.`,
            "",
            `Try running \`rustc --explain ${normalised}\` locally for the official explanation.`,
            `Or check: https://doc.rust-lang.org/error_codes/${normalised}.html`,
          ].join("\n");
        }

        return formatFixResult({
          matched: true,
          parsed: { code: normalised, message: err.title },
          error: err,
          confidence: "exact",
        });
      },
    );

    // ── Tool: rust_errors ───────────────────────────────────────────
    api.registerTool(
      "rust_errors",
      {
        description:
          "List known Rust compiler errors, optionally filtered by category (borrow, lifetime, type, trait, move, async, macro, unsafe, pattern, import, syntax, misc).",
        parameters: Type.Object({
          category: Type.Optional(
            Type.String({
              description:
                "Filter by category: borrow, lifetime, type, trait, move, async, macro, unsafe, pattern, import, syntax, misc",
            }),
          ),
        }),
      },
      async ({ category }) => {
        const { RUST_ERRORS, findByCategory, listCategories } = await import("./src/errors.js");
        const { formatErrorList } = await import("./src/formatter.js");

        if (!category) {
          const cats = listCategories();
          const lines = ["**Available categories:**", ""];
          for (const c of cats) {
            const count = findByCategory(c).length;
            lines.push(`- **${c}** (${count} errors)`);
          }
          lines.push("", `Total: ${RUST_ERRORS.length} errors in database.`);
          lines.push("", "Pass a category name to see the errors in that category.");
          return lines.join("\n");
        }

        const errors = findByCategory(category);
        if (errors.length === 0) {
          return `No errors in category "${category}". Available: ${listCategories().join(", ")}`;
        }
        return `**Errors in category "${category}":**\n\n${formatErrorList(errors)}`;
      },
    );

    // ── Hook: auto-detect Rust errors in tool output ────────────────
    api.registerHook("after_tool_call", async (_toolName, _params, result) => {
      if (typeof result !== "string") return result;

      const rustErrorPattern = /error\[E\d{4}\]/;
      if (!rustErrorPattern.test(result)) return result;

      const { parseCompilerOutput, lookupError } = await import("./src/parser.js");
      const { formatMultipleResults } = await import("./src/formatter.js");

      const parsed = parseCompilerOutput(result);
      if (parsed.length === 0) return result;

      const results = parsed.map(lookupError);
      const explanations = formatMultipleResults(results);

      return `${result}\n\n---\n**🦀 RustFix auto-detected ${parsed.length} error(s):**\n\n${explanations}`;
    });
  },
});
