/** Converts a price label such as "Rs. 1,500" into a number (1500). */
export function parsePrice(text: string): number {
  const digits = text.replace(/\D/g, "");
  if (!digits) throw new Error(`Cannot parse price from "${text}"`);
  return Number(digits);
}
