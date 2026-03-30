import type { ParsedError, FixResult } from "./types.js";
import { findByCode, findByPattern } from "./errors.js";

const ERROR_CODE_RE = /\b(E\d{4})\b/;
const LOCATION_RE = /-->\s*([^\s:]+):(\d+):(\d+)/;
const ERROR_LINE_RE = /^error(\[E\d{4}\])?:\s*(.+)/m;

export function parseCompilerOutput(raw: string): ParsedError[] {
  const errors: ParsedError[] = [];
  const blocks = raw.split(/\n(?=error)/);

  for (const block of blocks) {
    const errMatch = block.match(ERROR_LINE_RE);
    if (!errMatch) continue;

    const codeMatch = block.match(ERROR_CODE_RE);
    const locMatch = block.match(LOCATION_RE);

    errors.push({
      code: codeMatch?.[1],
      message: errMatch[2]?.trim() ?? block.trim(),
      file: locMatch?.[1],
      line: locMatch?.[2] ? parseInt(locMatch[2], 10) : undefined,
      col: locMatch?.[3] ? parseInt(locMatch[3], 10) : undefined,
    });
  }

  if (errors.length === 0 && raw.trim().length > 0) {
    const codeMatch = raw.match(ERROR_CODE_RE);
    errors.push({
      code: codeMatch?.[1],
      message: raw.trim(),
    });
  }

  return errors;
}

export function lookupError(parsed: ParsedError): FixResult {
  if (parsed.code) {
    const byCode = findByCode(parsed.code);
    if (byCode) {
      return { matched: true, parsed, error: byCode, confidence: "exact" };
    }
  }

  const byPattern = findByPattern(parsed.message);
  if (byPattern) {
    return { matched: true, parsed, error: byPattern, confidence: "pattern" };
  }

  return { matched: false, parsed, confidence: "fallback" };
}

export function extractErrorCode(text: string): string | undefined {
  return text.match(ERROR_CODE_RE)?.[1];
}
