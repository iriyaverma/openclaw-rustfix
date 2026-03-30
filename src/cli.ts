import type { Command } from "commander";
import { RUST_ERRORS, listCategories, findByCategory, findByCode } from "./errors.js";
import { formatErrorList } from "./formatter.js";

export function registerRustFixCli({ program }: { program: Command }): void {
  const cmd = program
    .command("rustfix")
    .description("Look up Rust compiler errors and solutions");

  cmd
    .command("errors")
    .description("List all known Rust errors or filter by category")
    .option("-c, --category <category>", "Filter by category")
    .action((opts: { category?: string }) => {
      const errors = opts.category ? findByCategory(opts.category) : RUST_ERRORS;
      console.log(formatErrorList(errors));
    });

  cmd
    .command("lookup")
    .description("Look up a specific error code")
    .argument("<code>", "Rust error code (e.g. E0382)")
    .action((code: string) => {
      const err = findByCode(code);
      if (!err) {
        console.log(`Unknown error code: ${code}`);
        console.log(`Try: rustc --explain ${code}`);
        return;
      }
      console.log(`${err.code}: ${err.title}`);
      console.log(`Category: ${err.category} | Difficulty: ${err.difficulty}`);
      console.log(`\n${err.explanation}`);
      console.log(`\nFixes:`);
      err.fixes.forEach((f) => console.log(`  • ${f}`));
      if (err.example) {
        console.log(`\nBad:\n${err.example.bad}`);
        console.log(`\nGood:\n${err.example.good}`);
      }
      console.log(`\nDocs: ${err.docUrl}`);
    });

  cmd
    .command("categories")
    .description("List all error categories")
    .action(() => {
      const cats = listCategories();
      console.log("Available categories:");
      cats.forEach((c) => {
        const count = findByCategory(c).length;
        console.log(`  ${c} (${count} errors)`);
      });
    });
}
