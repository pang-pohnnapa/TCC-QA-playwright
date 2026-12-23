/**
 * Test data: สินค้า
 * เก็บเฉพาะ "ชื่อ" ไว้เป็นตัวระบุสินค้า ส่วนราคาอ่านจากหน้าเว็บจริงตอนรัน
 * (ไม่ hard-code ราคา เพื่อไม่ให้ test พังเมื่อข้อมูลราคาเปลี่ยน)
 */
export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  redTShirt: 'Test.allTheThings() T-Shirt (Red)',
} as const;

export type ProductName = (typeof products)[keyof typeof products];
