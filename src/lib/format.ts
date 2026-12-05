/**
 * Formats integer sum amount into Uzbek soums display: "450 000 сум".
 */
export function formatUzs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const spaced = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${spaced} сум`;
}

/**
 * Formats duration in minutes to readable label.
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hours} ч` : `${hours} ч ${mins} мин`;
}

/**
 * Normalizes and masks input into Uzbek mobile format: +998 XX XXX XX XX.
 */
export function formatUzPhoneInput(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (!digits) return "+998 ";
  if (digits.startsWith("998")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("8") && digits.length >= 10) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 9);

  const p1 = digits.slice(0, 2);
  const p2 = digits.slice(2, 5);
  const p3 = digits.slice(5, 7);
  const p4 = digits.slice(7, 9);

  let result = "+998";
  if (p1) result += ` ${p1}`;
  if (p2) result += ` ${p2}`;
  if (p3) result += ` ${p3}`;
  if (p4) result += ` ${p4}`;
  if (digits.length === 0) result += " ";
  return result;
}

/**
 * Validates strict Uzbekistan phone format (+998 followed by 9 digits).
 */
export function isValidUzPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return /^998\d{9}$/.test(digits);
}

/**
 * Normalizes text for fast database Q&A matching.
 */
export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
