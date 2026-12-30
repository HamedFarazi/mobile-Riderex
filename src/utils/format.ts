const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * Converts Persian/Arabic digits in a string to Latin digits (0-9).
 */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

/**
 * Converts Latin digits (0-9) in a string or number to Persian digits (۰-۹).
 */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

/**
 * Formats a numeric price into Toman with thousand separators and Persian digits.
 * Example: 1250000 -> "۱,۲۵۰,۰۰۰ تومان"
 */
export function formatToman(amount: number | string | null | undefined, withUnit = true): string {
  const numeric = typeof amount === 'string' ? Number(amount) : (amount ?? 0);
  if (!Number.isFinite(numeric)) {
    return withUnit ? '۰ تومان' : '۰';
  }

  const formatted = Math.round(numeric)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  const persian = toPersianDigits(formatted);
  return withUnit ? `${persian} تومان` : persian;
}
