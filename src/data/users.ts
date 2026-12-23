/**
 * Test data: ผู้ใช้สำหรับทดสอบ
 * รหัสผ่านเป็นค่า demo สาธารณะของ SauceDemo (แสดงอยู่บนหน้า login)
 * แต่ยังเปิดให้ override ผ่าน environment variable ได้ ไม่ hard-code ใน test
 */
const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

export interface Credentials {
  username: string;
  password: string;
}

export const users = {
  standard: { username: 'standard_user', password: PASSWORD },
  lockedOut: { username: 'locked_out_user', password: PASSWORD },
} satisfies Record<string, Credentials>;

/** Negative cases สำหรับ data-driven login test */
export const invalidLogins: Array<{ title: string; credentials: Credentials; expectedError: string }> = [
  {
    title: 'wrong password',
    credentials: { username: 'standard_user', password: 'wrong_password' },
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    title: 'unknown username',
    credentials: { username: 'unknown_user', password: PASSWORD },
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    title: 'locked out user',
    credentials: users.lockedOut,
    expectedError: 'Epic sadface: Sorry, this user has been locked out.',
  },
  {
    title: 'empty username',
    credentials: { username: '', password: PASSWORD },
    expectedError: 'Epic sadface: Username is required',
  },
  {
    title: 'empty password',
    credentials: { username: 'standard_user', password: '' },
    expectedError: 'Epic sadface: Password is required',
  },
];
