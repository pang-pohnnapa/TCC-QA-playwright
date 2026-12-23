# TCC QA Automation – Playwright UI Automation (SauceDemo)

UI automation สำหรับ https://www.saucedemo.com/ ด้วย **Playwright Test + TypeScript**
ครอบคลุม 3 scenario ตาม assignment: **Login, Shopping Cart, Checkout** (รวม 13 test cases)

---

## วิธีรัน

```bash
npm install
npx playwright install chromium   # ติดตั้ง browser ครั้งแรก

npm test                # รันทั้งหมด
npm run test:smoke      # รันเฉพาะ happy path (@smoke)
npm run test:headed     # เปิด browser ให้เห็นระหว่างรัน
npm run report          # เปิด HTML report
npm run typecheck       # ตรวจ TypeScript
```

เปลี่ยน environment ได้โดยไม่ต้องแก้โค้ด: `BASE_URL=https://staging.example.com npm test`

---

## โครงสร้างโปรเจกต์

```
├── playwright.config.ts        # baseURL, reporter, trace/screenshot/video เมื่อ fail
├── src/
│   ├── pages/                  # Page Object Model – 1 class ต่อ 1 หน้า
│   │   ├── BasePage.ts         #   ส่วนที่ทุกหน้าใช้ร่วมกัน (path, title, goto, urlPattern)
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── CartPage.ts
│   │   ├── CheckoutInfoPage.ts
│   │   ├── CheckoutOverviewPage.ts
│   │   └── CheckoutCompletePage.ts
│   ├── components/
│   │   └── Header.ts           # ไอคอนตะกร้า + badge (ใช้ร่วมหลายหน้า)
│   ├── fixtures/
│   │   └── test-fixtures.ts    # inject page objects + fixture "loggedIn"
│   ├── data/                   # Test data แยกจาก test logic
│   │   ├── users.ts            #   user ที่ใช้ได้ + negative login cases
│   │   ├── products.ts         #   ชื่อสินค้า
│   │   └── customers.ts        #   ข้อมูลผู้ซื้อ + negative form cases
│   └── utils/
│       └── price.ts            # parse ราคา + คำนวณแบบ cents (กัน floating point error)
└── tests/
    ├── login.spec.ts           # Scenario 1
    ├── cart.spec.ts            # Scenario 2
    └── checkout.spec.ts        # Scenario 3
```

---

## Test Cases

| ID | Scenario | สิ่งที่ตรวจ |
|---|---|---|
| TC-LOGIN-01 | Login ถูกต้อง | ไปหน้า `/inventory.html`, title = "Products", มีสินค้าแสดง, ไม่มี error |
| TC-LOGIN-02 ×5 | Login ไม่ถูกต้อง (data-driven) | รหัสผิด, user ไม่มีในระบบ, locked out, username ว่าง, password ว่าง → error message ตรงตามคาด และยังอยู่หน้า login |
| TC-CART-01 | เพิ่ม 3 รายการ แล้วลบ 1 | badge = 3, ชื่อ/จำนวนในตะกร้าถูก, ลบแล้วเหลือ 2 และรายการที่ลบหายไป, badge = 2 |
| TC-CART-02 | ลบจากหน้า Inventory | badge ลดลง, ปุ่มกลับเป็น "Add to cart", ตะกร้าเหลือเฉพาะรายการที่ไม่ได้ลบ |
| TC-CART-03 | ลบจนตะกร้าว่าง | ไม่มีรายการ, badge หายไป |
| TC-CHECKOUT-01 | Checkout ครบ flow | ชื่อสินค้า + ราคาตรงกับหน้า Inventory, **Item total = ผลรวมราคา**, **Tax = 8%**, **Total = Item total + Tax**, ข้อความ "Thank you for your order!", ตะกร้าว่างหลังสั่งซื้อ |
| TC-CHECKOUT-02 ×3 | Validate ฟอร์มผู้ซื้อ (data-driven) | ไม่กรอก First name / Last name / Postal code → error ตรงตามคาด |

---

## เหตุผลในการออกแบบ (Design Decisions)

### 1. ใช้ Page Object Model (POM)
- **แยก "หน้าเว็บเป็นอย่างไร" ออกจาก "จะทดสอบอะไร"**: selector และ action อยู่ใน page object
  ส่วนไฟล์ test อ่านเหมือน test case (`addToCart`, `checkout`, `finish`)
- **แก้จุดเดียว**: ถ้า UI เปลี่ยน แก้แค่ page object ไม่ต้องไล่แก้ทุก test
- **BasePage** เก็บสิ่งที่ซ้ำกันทุกหน้า ส่วน **Header** แยกเป็น component เพราะอยู่หลายหน้า
  (ใช้ composition แทนการให้ทุกหน้า inherit กัน)
- ไม่ทำ framework ซับซ้อนเกินโจทย์ เช่น ไม่ทำ BDD/Cucumber หรือชั้น abstraction เพิ่ม

### 2. Selector ที่เสถียร
- ใช้ `data-test` attribute ที่ SauceDemo เตรียมไว้สำหรับทดสอบ โดยตั้ง `testIdAttribute: 'data-test'`
  ใน config แล้วเรียก `getByTestId()` ได้ทั้งโปรเจกต์
- ปุ่มใช้ `getByRole('button', { name })` ตามที่ผู้ใช้เห็นจริง
- **หาสินค้าจากชื่อ** (filter การ์ดที่มีชื่อตรงกัน) ไม่ใช้ index หรือ id ของปุ่ม
  เพราะลำดับสินค้าเปลี่ยนได้ และอยากเพิ่มสินค้าใหม่ได้โดยแค่เพิ่มชื่อใน `data/products.ts`

### 3. แยก Test Data และใช้ data-driven
- Negative case ของ login และฟอร์ม checkout อยู่ใน array ที่ `src/data/`
  **เพิ่ม case ใหม่ได้โดยไม่ต้องเขียน test ใหม่**
- รหัสผ่านอ่านจาก `SAUCE_PASSWORD` ได้ (ค่า default เป็น demo password สาธารณะ)
- **ไม่ hard-code ราคา**: อ่านราคาจากหน้า Inventory เป็นค่า expected แล้วนำไปเทียบที่หน้า Overview

### 4. การตรวจยอดเงิน
- คำนวณเป็น **cents (integer)** เพื่อกัน floating point error (เช่น `0.1 + 0.2 ≠ 0.3`)
- ตรวจ 3 ชั้น: Item total = ผลรวม, Tax = 8% (business rule ของระบบ), Total = Item total + Tax

### 5. Test อิสระต่อกัน
- Playwright ให้ browser context ใหม่ทุก test ทำให้ cookie และตะกร้าไม่ปนกัน **รันแบบ parallel ได้**
- Fixture `loggedIn` login ให้ก่อนสำหรับ Cart/Checkout ทำให้ test สั้นลงและไม่ต้องเขียน login ซ้ำ

### 6. Debug ง่ายเมื่อ fail
- เก็บ `trace`, `screenshot`, `video` เฉพาะตอน fail และมี HTML report
- ใช้ `test.step()` ใน checkout ให้ report แบ่งเป็นขั้นตอนอ่านง่าย
- ตอนรันบน CI มี retry 1 ครั้ง และ `forbidOnly` กันการ commit `test.only` ขึ้นไป

---

## สิ่งที่จะพัฒนาต่อ (ถ้ามีเวลาเพิ่ม)
- **Login ผ่าน storageState** (login ครั้งเดียวใน global setup แล้วใช้ session ซ้ำ) เพื่อลดเวลารันเมื่อจำนวน test เพิ่มขึ้น
- รันข้าม browser (Firefox/WebKit มีเขียนไว้ใน config แล้ว)
- ทดสอบ user พิเศษ เช่น `problem_user`, `performance_glitch_user`
- เพิ่ม sorting, visual regression และ accessibility check
- ต่อ CI (GitHub Actions / GitLab CI) ให้รันทุก PR และเก็บ report เป็น artifact
