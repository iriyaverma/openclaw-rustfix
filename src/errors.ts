import type { RustError } from "./types.js";

export const RUST_ERRORS: RustError[] = [
  // ── Borrow Checker ────────────────────────────────────────────────
  {
    code: "E0382",
    title: "Use of moved value",
    category: "move",
    pattern: /E0382|use of moved value|value used here after move/,
    explanation: "You're trying to use a value after it has been moved to another variable or function. In Rust, most types are moved (not copied) by default — once moved, the original variable is no longer valid.",
    fixes: [
      "Clone the value before moving: `let b = a.clone();`",
      "Borrow instead of moving: pass `&a` instead of `a`",
      "Derive `Copy` on the type if it's small and stack-allocated: `#[derive(Clone, Copy)]`",
      "Restructure to avoid using the value after the move",
    ],
    example: {
      bad: 'let s = String::from("hello");\nlet s2 = s;\nprintln!("{}", s); // ERROR: s was moved',
      good: 'let s = String::from("hello");\nlet s2 = s.clone();\nprintln!("{}", s); // OK: s was cloned',
    },
    docUrl: "https://doc.rust-lang.org/error_codes/E0382.html",
    difficulty: "beginner",
  },
  {
    code: "E0502",
    title: "Cannot borrow as mutable because it is also borrowed as immutable",
    category: "borrow",
    pattern: /E0502|cannot borrow.*as mutable.*also borrowed as immutable/,
    explanation: "Rust's borrow rules say: you can have EITHER multiple immutable references OR one mutable reference, never both at the same time. You have an active immutable borrow while trying to mutably borrow.",
    fixes: [
      "Scope the immutable borrow so it ends before the mutable borrow starts",
      "Use a block `{ }` to limit the lifetime of the immutable borrow",
      "Clone the data you need from the immutable borrow first",
      "Consider using `Cell` or `RefCell` for interior mutability",
    ],
    example: {
      bad: "let mut v = vec![1, 2, 3];\nlet first = &v[0];\nv.push(4); // ERROR: v is mutably borrowed while first exists\nprintln!(\"{}\", first);",
      good: "let mut v = vec![1, 2, 3];\nlet first = v[0]; // Copy the value instead of borrowing\nv.push(4); // OK\nprintln!(\"{}\", first);",
    },
    docUrl: "https://doc.rust-lang.org/error_codes/E0502.html",
    difficulty: "intermediate",
  },
  {
    code: "E0505",
    title: "Cannot move out of borrowed content",
    category: "move",
    pattern: /E0505|cannot move out of.*because it is borrowed/,
    explanation: "You're trying to move a value while something else still holds a reference to it. The borrow must end before the value can be moved.",
    fixes: [
      "Ensure all borrows are dropped before moving the value",
      "Clone the value if you need both the borrow and the move",
      "Use scoping (curly braces) to end the borrow early",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0505.html",
    difficulty: "intermediate",
  },
  {
    code: "E0499",
    title: "Cannot borrow as mutable more than once",
    category: "borrow",
    pattern: /E0499|cannot borrow.*as mutable more than once/,
    explanation: "You have two mutable references to the same data at the same time. Rust only allows one &mut at a time to prevent data races.",
    fixes: [
      "Ensure the first mutable borrow is dropped before creating the second",
      "Use separate scopes for each mutable borrow",
      "Consider restructuring to avoid needing two mutable references",
      "Use `split_at_mut()` if borrowing different parts of a slice",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0499.html",
    difficulty: "intermediate",
  },
  {
    code: "E0597",
    title: "Value does not live long enough",
    category: "lifetime",
    pattern: /E0597|does not live long enough|borrowed value does not live long enough/,
    explanation: "A reference is outliving the data it points to. The value gets dropped (freed) while something still holds a reference to it.",
    fixes: [
      "Move the value to a longer-lived scope (declare it earlier)",
      "Clone the data instead of borrowing it",
      "Return an owned type instead of a reference",
      "Use `'static` lifetime if the data can live for the entire program",
    ],
    example: {
      bad: "fn bad() -> &str {\n    let s = String::from(\"hello\");\n    &s // ERROR: s is dropped at end of function\n}",
      good: "fn good() -> String {\n    let s = String::from(\"hello\");\n    s // Return owned String instead\n}",
    },
    docUrl: "https://doc.rust-lang.org/error_codes/E0597.html",
    difficulty: "intermediate",
  },

  // ── Lifetimes ─────────────────────────────────────────────────────
  {
    code: "E0106",
    title: "Missing lifetime specifier",
    category: "lifetime",
    pattern: /E0106|missing lifetime specifier/,
    explanation: "A function signature has references but Rust can't figure out how the lifetimes relate. You need to add explicit lifetime annotations.",
    fixes: [
      "Add lifetime parameters: `fn foo<'a>(s: &'a str) -> &'a str`",
      "If all references have the same lifetime, use a single `'a`",
      "Consider returning an owned type (String, Vec) instead of a reference",
      "Review the lifetime elision rules — sometimes adding a second parameter fixes it",
    ],
    example: {
      bad: "fn longest(x: &str, y: &str) -> &str { // ERROR: needs lifetime\n    if x.len() > y.len() { x } else { y }\n}",
      good: "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {\n    if x.len() > y.len() { x } else { y }\n}",
    },
    docUrl: "https://doc.rust-lang.org/error_codes/E0106.html",
    difficulty: "intermediate",
  },
  {
    code: "E0515",
    title: "Cannot return reference to local variable",
    category: "lifetime",
    pattern: /E0515|cannot return reference to local variable|returns a reference to data owned by the current function/,
    explanation: "You're returning a reference to something that will be destroyed when the function ends. The reference would dangle.",
    fixes: [
      "Return an owned type instead: `String` instead of `&str`, `Vec<T>` instead of `&[T]`",
      "Use `.to_owned()` or `.to_string()` to create an owned copy",
      "Pass the data in as a parameter with a lifetime, then return a reference to that",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0515.html",
    difficulty: "beginner",
  },

  // ── Traits ────────────────────────────────────────────────────────
  {
    code: "E0277",
    title: "Trait bound not satisfied",
    category: "trait",
    pattern: /E0277|the trait bound.*is not satisfied|doesn't implement.*trait|the trait.*is not implemented for/,
    explanation: "You're using a type in a context that requires a certain trait, but the type doesn't implement it. For example, trying to print a struct that doesn't implement `Display`.",
    fixes: [
      "Derive the trait: `#[derive(Debug, Clone, PartialEq)]`",
      "Implement the trait manually: `impl Display for MyType { ... }`",
      "Check if you need `Debug` (use `{:?}`) instead of `Display` (use `{}`)",
      "Add the trait bound to your generic: `fn foo<T: Display>(x: T)`",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0277.html",
    difficulty: "beginner",
  },
  {
    code: "E0599",
    title: "Method not found",
    category: "trait",
    pattern: /E0599|no method named.*found for|method not found in/,
    explanation: "You're calling a method that doesn't exist on this type. Either the method name is wrong, or you need to import a trait that provides it.",
    fixes: [
      "Check the method name for typos",
      "Import the trait that provides the method: `use std::io::Read;`",
      "Check if the method exists on a different type (e.g. `&str` vs `String`)",
      "Use `cargo doc --open` to see available methods for the type",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0599.html",
    difficulty: "beginner",
  },
  {
    code: "E0038",
    title: "Cannot make trait into an object",
    category: "trait",
    pattern: /E0038|cannot be made into an object|the trait.*cannot be made into an object/,
    explanation: "You're trying to use `dyn Trait` but the trait has methods that can't be dispatched dynamically (e.g. generic methods, methods that return `Self`).",
    fixes: [
      "Use generics instead of trait objects: `fn foo<T: MyTrait>(x: T)` instead of `fn foo(x: &dyn MyTrait)`",
      "Remove the generic methods from the trait or move them to a separate trait",
      "If the method returns `Self`, change it to return `Box<dyn MyTrait>`",
      "Add `where Self: Sized` to methods that shouldn't be available via trait objects",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0038.html",
    difficulty: "advanced",
  },

  // ── Types ─────────────────────────────────────────────────────────
  {
    code: "E0308",
    title: "Mismatched types",
    category: "type",
    pattern: /E0308|mismatched types|expected.*found/,
    explanation: "The type of a value doesn't match what was expected. This is one of the most common Rust errors.",
    fixes: [
      "Check the expected vs found types in the error message",
      "Convert between types: `.to_string()`, `.as_str()`, `.into()`, `as i32`",
      "Use `&` or `*` to adjust reference levels",
      "If returning from a function, make sure the return type matches",
      "For Option/Result, use `.unwrap()`, `?`, or pattern matching",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0308.html",
    difficulty: "beginner",
  },
  {
    code: "E0425",
    title: "Cannot find value in this scope",
    category: "import",
    pattern: /E0425|cannot find value.*in this scope/,
    explanation: "You're using a variable or function that hasn't been declared or imported in the current scope.",
    fixes: [
      "Check for typos in the variable/function name",
      "Import the item: `use std::collections::HashMap;`",
      "Make sure the variable is declared before use",
      "Check if the item is defined in a different module and needs a `pub` or `use`",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0425.html",
    difficulty: "beginner",
  },
  {
    code: "E0433",
    title: "Failed to resolve: use of undeclared crate or module",
    category: "import",
    pattern: /E0433|use of undeclared (crate|type|module)|failed to resolve/,
    explanation: "You're trying to use a crate or module that hasn't been added to Cargo.toml or isn't in scope.",
    fixes: [
      "Add the crate to Cargo.toml: `cargo add <crate_name>`",
      "Check for typos in the crate/module name",
      "Use the full path: `std::collections::HashMap` or add `use std::collections::HashMap;`",
      "Make sure `mod mymodule;` is declared in the parent module",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0433.html",
    difficulty: "beginner",
  },

  // ── Async ─────────────────────────────────────────────────────────
  {
    code: "E0728",
    title: "`await` is only allowed inside `async` functions",
    category: "async",
    pattern: /E0728|`await` is only allowed inside `async`|await.*only.*async/,
    explanation: "You're using `.await` in a function that isn't marked as `async`. The `.await` keyword can only be used inside `async fn` or `async` blocks.",
    fixes: [
      "Mark the function as `async fn`",
      "Wrap the code in an `async { }` block",
      "Use `block_on()` from your async runtime to run async code in a sync context",
      "If in `main()`, use `#[tokio::main]` or `#[async_std::main]`",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0728.html",
    difficulty: "beginner",
  },
  {
    code: "E0277-send",
    title: "Future cannot be sent between threads safely",
    category: "async",
    pattern: /future cannot be sent between threads safely|is not `Send`|within.*is not.*Send/,
    explanation: "Your async task holds a non-Send type (like `Rc`, `RefCell`, or a raw pointer) across an `.await` point. Tokio/async-std need futures to be `Send` to run on a multi-threaded runtime.",
    fixes: [
      "Use `Arc` instead of `Rc`, and `Mutex` instead of `RefCell`",
      "Ensure non-Send types are dropped before `.await` points",
      "Scope non-Send types in a block so they don't live across await: `{ let x = rc.borrow(); use(x); }; foo().await;`",
      "Use `tokio::task::spawn_local()` for non-Send futures on a LocalSet",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0277.html",
    difficulty: "advanced",
  },

  // ── Unsafe / Raw Pointers ─────────────────────────────────────────
  {
    code: "E0133",
    title: "Call to unsafe function requires unsafe block",
    category: "unsafe",
    pattern: /E0133|call to unsafe function.*requires unsafe|this operation is unsafe and requires an unsafe/,
    explanation: "You're calling an unsafe function or performing an unsafe operation outside of an `unsafe { }` block.",
    fixes: [
      "Wrap the call in `unsafe { ... }`",
      "Document why the unsafe code is actually safe with a `// SAFETY: ...` comment",
      "Consider if there's a safe alternative (e.g. `slice.get()` instead of raw pointer indexing)",
      "If inside a function, consider making the whole function `unsafe fn`",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0133.html",
    difficulty: "intermediate",
  },

  // ── Pattern Matching ──────────────────────────────────────────────
  {
    code: "E0004",
    title: "Non-exhaustive patterns",
    category: "pattern",
    pattern: /E0004|non-exhaustive patterns|ensure that all possible cases are being handled|patterns.*not covered/,
    explanation: "Your `match` expression doesn't cover all possible values of the type. Rust requires matches to be exhaustive.",
    fixes: [
      "Add the missing match arms shown in the error message",
      "Add a catch-all wildcard arm: `_ => { ... }`",
      "For enums, handle every variant or use `_ =>` for the rest",
      "If you only care about one case, use `if let` instead of `match`",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0004.html",
    difficulty: "beginner",
  },

  // ── Macro Errors ──────────────────────────────────────────────────
  {
    code: "E0658",
    title: "Use of unstable feature",
    category: "macro",
    pattern: /E0658|use of unstable|feature.*is.*unstable|use of unstable library feature/,
    explanation: "You're using a feature that's only available on Rust nightly, not stable.",
    fixes: [
      "Switch to nightly: `rustup default nightly`",
      "Add `#![feature(feature_name)]` to the crate root (nightly only)",
      "Find a stable alternative — check if the feature has been stabilized in a newer Rust version",
      "Update your Rust toolchain: `rustup update`",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0658.html",
    difficulty: "intermediate",
  },

  // ── Common Misc Errors ────────────────────────────────────────────
  {
    code: "E0599-iter",
    title: "No method `iter` / `into_iter` found",
    category: "trait",
    pattern: /no method named `(iter|into_iter|map|filter|collect)`/,
    explanation: "You're calling an iterator method on a type that doesn't implement Iterator or IntoIterator, or you forgot to call `.iter()` first.",
    fixes: [
      "Call `.iter()` or `.into_iter()` on collections before chaining iterator methods",
      "For arrays, use `.iter()` to borrow or `.into_iter()` to consume",
      "Check if you need `use std::iter::Iterator;` (usually auto-imported)",
      "For custom types, implement `IntoIterator`",
    ],
    docUrl: "https://doc.rust-lang.org/std/iter/trait.Iterator.html",
    difficulty: "beginner",
  },
  {
    code: "E0507",
    title: "Cannot move out of a shared reference",
    category: "move",
    pattern: /E0507|cannot move out of.*shared reference|cannot move out of.*behind a shared reference/,
    explanation: "You're trying to take ownership of data behind a `&` reference. Shared references don't allow moving data out.",
    fixes: [
      "Clone the data: `.clone()`",
      "Use `.to_owned()` for string/slice types",
      "If you own the data, use `&mut` reference instead",
      "Consider using `Option::take()` or `std::mem::replace()` if behind a mutable reference",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0507.html",
    difficulty: "intermediate",
  },
  {
    code: "E0309",
    title: "Type may not live long enough",
    category: "lifetime",
    pattern: /E0309|the parameter type.*may not live long enough|may not live long enough/,
    explanation: "A generic type parameter needs a lifetime bound to guarantee it lives long enough.",
    fixes: [
      "Add a lifetime bound: `T: 'a` or `T: 'static`",
      "Use `T: 'static` if the type must live for the entire program",
      "Add the bound to the where clause: `where T: 'a`",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0309.html",
    difficulty: "advanced",
  },
  {
    code: "E0061",
    title: "Wrong number of arguments",
    category: "type",
    pattern: /E0061|this function takes \d+ arguments? but \d+ arguments? (was|were) supplied/,
    explanation: "You passed the wrong number of arguments to a function.",
    fixes: [
      "Check the function signature for the correct number of parameters",
      "If using method syntax, remember `self` is implicit — don't pass it explicitly",
      "For closures, check the expected signature",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0061.html",
    difficulty: "beginner",
  },
  {
    code: "E0432",
    title: "Unresolved import",
    category: "import",
    pattern: /E0432|unresolved import/,
    explanation: "An `use` import path can't be resolved. The module or item doesn't exist at that path.",
    fixes: [
      "Check the import path for typos",
      "Make sure the crate is in Cargo.toml: `cargo add <crate>`",
      "Check if the item is `pub` (public) in its source module",
      "Use `cargo doc --open` to browse available items",
    ],
    docUrl: "https://doc.rust-lang.org/error_codes/E0432.html",
    difficulty: "beginner",
  },
];

export function findByCode(code: string): RustError | undefined {
  return RUST_ERRORS.find((e) => e.code === code);
}

export function findByPattern(text: string): RustError | undefined {
  for (const entry of RUST_ERRORS) {
    if (entry.pattern.test(text)) return entry;
  }
  return undefined;
}

export function findByCategory(category: string): RustError[] {
  return RUST_ERRORS.filter((e) => e.category === category);
}

export function listCategories(): string[] {
  return [...new Set(RUST_ERRORS.map((e) => e.category))];
}
