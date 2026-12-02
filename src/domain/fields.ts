import { validationCopy } from '../config/copy';
import type { ParsedField } from './types';

export function parseField(raw: string, kind: 'strike' | 'cents'): ParsedField {
  const trimmed = raw.trim();
  if (trimmed === '') return { value: null, error: null };
  const t = kind === 'strike'
    ? trimmed.replace(/^\$\s*/, '')
    : trimmed.replace(/\s*c$/i, '');
  // Accept ordinary decimal amounts and properly grouped thousands, not hex,
  // exponent notation, misplaced commas or misplaced currency/unit symbols.
  const decimal = /^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/;
  const n = Number(t.replace(/,/g, ''));
  if (!decimal.test(t) || !Number.isFinite(n)) {
    return { value: null, error: kind === 'strike' ? validationCopy.strikeNumber : validationCopy.centsNumber };
  }
  if (kind === 'strike') {
    if (n <= 0) return { value: null, error: validationCopy.strike };
    return { value: n, error: null };
  }
  if (n < 0 || n > 100) return { value: null, error: validationCopy.cents };
  return { value: n, error: null };
}
