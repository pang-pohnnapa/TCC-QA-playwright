/** Test data: ข้อมูลผู้ซื้อสำหรับหน้า Checkout */
export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const customers = {
  default: { firstName: 'Pohnnapa', lastName: 'Tester', postalCode: '10110' },
} satisfies Record<string, Customer>;

/** Negative cases สำหรับการ validate ฟอร์มผู้ซื้อ */
export const invalidCustomers: Array<{ title: string; customer: Customer; expectedError: string }> = [
  {
    title: 'missing first name',
    customer: { firstName: '', lastName: 'Tester', postalCode: '10110' },
    expectedError: 'Error: First Name is required',
  },
  {
    title: 'missing last name',
    customer: { firstName: 'Pohnnapa', lastName: '', postalCode: '10110' },
    expectedError: 'Error: Last Name is required',
  },
  {
    title: 'missing postal code',
    customer: { firstName: 'Pohnnapa', lastName: 'Tester', postalCode: '' },
    expectedError: 'Error: Postal Code is required',
  },
];
