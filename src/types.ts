export interface RustError {
  code: string;
  title: string;
  category: "borrow" | "lifetime" | "type" | "trait" | "move" | "async" | "macro" | "unsafe" | "pattern" | "import" | "syntax" | "misc";
  pattern: RegExp;
  explanation: string;
  fixes: string[];
  example?: { bad: string; good: string };
  docUrl: string;
  difficulty: "beginner" | "intermediate" | "advanced";
}

export interface ParsedError {
  code?: string;
  message: string;
  file?: string;
  line?: number;
  col?: number;
}

export interface FixResult {
  matched: boolean;
  parsed: ParsedError;
  error?: RustError;
  confidence: "exact" | "pattern" | "fallback";
}
