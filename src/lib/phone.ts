/** Normaliza teléfono/WhatsApp chileno a dígitos (ej. 56954200362). */
export function normalizeChilePhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("56")) {
    // ok
  } else if (digits.startsWith("9") && digits.length === 9) {
    digits = `56${digits}`;
  } else if (digits.startsWith("09") && digits.length === 10) {
    digits = `56${digits.slice(1)}`;
  }
  return digits;
}

/** Valida móvil chileno: 569 + 8 dígitos. */
export function isValidChileMobile(raw: string): boolean {
  const digits = normalizeChilePhone(raw);
  return /^569\d{8}$/.test(digits);
}

/** Formato visual: +56 9 5420 0362 */
export function formatChilePhoneDisplay(raw: string): string {
  const digits = normalizeChilePhone(raw);
  if (!/^569\d{8}$/.test(digits)) return raw.trim();
  const rest = digits.slice(3); // 8 dígitos después del 9
  return `+56 9 ${rest.slice(0, 4)} ${rest.slice(4)}`;
}

export const DEFAULT_CONTACT_PHONE = "+56 9 5420 0362";
export const DEFAULT_CONTACT_WHATSAPP = "56954200362";
