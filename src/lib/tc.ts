/**
 * T.C. Kimlik Numarası doğrulaması (algoritma + biçim).
 * Yalnızca kimlik doğrulaması amacıyla kullanılmalı; profilde gösterilmez,
 * loglanmaz ve üçüncü taraflarla paylaşılmaz.
 */

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidTcKimlik(value: string): boolean {
  const tc = digitsOnly(value);
  if (tc.length !== 11) return false;
  if (tc.startsWith("0")) return false;

  const digits = tc.split("").map(Number);
  const oddSum = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  const evenSum = digits[1] + digits[3] + digits[5] + digits[7];

  const tenth = (oddSum * 7 - evenSum) % 10;
  if (tenth < 0 || tenth !== digits[9]) return false;

  const firstTenSum = digits.slice(0, 10).reduce((sum, digit) => sum + digit, 0);
  return firstTenSum % 10 === digits[10];
}

export function formatTcInput(value: string): string {
  return digitsOnly(value).slice(0, 11);
}
