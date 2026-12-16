/** Money as whole cents: S/ 36.66 is 3666. */
export type Cents = number;

/** The largest amount the ledger stores: S/ 20,000,000.00. */
export const MAX_CENTS = 2_000_000_000;

const SOLES = /^\d+(\.\d+)?$/;

/**
 * Parses soles typed by a partner ("36.66", "1,234.5") into cents.
 *
 * @param input - The soles, as typed or as a number.
 * @returns The cents, or null when it is not a plain non-negative amount up to {@link MAX_CENTS}.
 */
export function solesToCents(input: unknown): Cents | null {
  if (typeof input === "number") {
    return toCents(input);
  }

  if (typeof input !== "string") {
    return null;
  }

  const plain = input.trim().replace(/,/g, "");

  return SOLES.test(plain) ? toCents(Number(plain)) : null;
}

function toCents(soles: number): Cents | null {
  if (!Number.isFinite(soles) || soles < 0) {
    return null;
  }

  const cents = Math.round(soles * 100);

  return cents > MAX_CENTS ? null : cents;
}

/** Format cents for display: 123456 → "S/ 1,234.56". */
export function formatCents(c: Cents): string {
  const sign = c < 0 ? "-" : "";
  const abs = Math.abs(c);
  const soles = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const cents = (abs % 100).toString().padStart(2, "0");
  return `${sign}S/ ${soles}.${cents}`;
}

/**
 * Formats how much one amount is of another: 1750 of 35000 → "5%".
 *
 * @param part - The amount to express as a percentage.
 * @param whole - The positive amount it is compared to.
 * @returns The percentage with at most one decimal, none when it is exact.
 */
export function formatPercentOf(part: Cents, whole: Cents): string {
  return `${Math.round((part * 1000) / whole) / 10}%`;
}

/**
 * Split a total into `parts` near-equal integer amounts.
 * The last part absorbs the remainder, so the parts always add up to total.
 */
export function splitEvenly(total: Cents, parts: number): Cents[] {
  if (!Number.isInteger(total) || total < 0)
    throw new Error(
      `splitEvenly: total must be a non-negative integer, got ${total}`,
    );
  if (!Number.isInteger(parts) || parts < 1)
    throw new Error(
      `splitEvenly: parts must be a positive integer, got ${parts}`,
    );
  const base = Math.floor(total / parts);
  const remainder = total - base * parts;
  const result = new Array<Cents>(parts).fill(base);
  result[parts - 1] += remainder;
  return result;
}

/**
 * Keystroke-level guard for money fields: keeps only digits and ONE decimal
 * point, max 2 decimals. Letters never appear in the input at all.
 */
export function sanitizeMoneyInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.]/g, "");
  const [integer, ...decimals] = cleaned.split(".");
  if (decimals.length === 0) return integer;
  return `${integer}.${decimals.join("").slice(0, 2)}`;
}

/** Same idea for count fields: digits only. */
export function sanitizeIntInput(raw: string): string {
  return raw.replace(/\D/g, "");
}
