/**
 * Helper สำหรับจัดการราคา
 * ใช้คำนวณเป็น "สตางค์/เซนต์" (integer) เพื่อเลี่ยงปัญหา floating point เช่น 0.1 + 0.2
 */

/** แปลงข้อความอย่าง "$29.99", "Item total: $39.98", "Tax: $3.20" ให้เป็นตัวเลข 29.99 */
export function parsePrice(text: string): number {
  const match = text.match(/\$\s*([\d,]+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`Cannot parse price from text: "${text}"`);
  }
  return Number(match[1].replace(/,/g, ''));
}

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/** รวมราคาแบบไม่มี floating point error */
export function sumPrices(prices: number[]): number {
  return prices.reduce((total, price) => total + toCents(price), 0) / 100;
}
