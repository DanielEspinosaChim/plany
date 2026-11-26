import { formatMXN } from './money';

describe('formatMXN', () => {
  it('C003-10 formato es-MX con sufijo MXN', () => {
    expect(formatMXN(12000)).toBe('$12,000 MXN');
    expect(formatMXN(3000)).toBe('$3,000 MXN');
    expect(formatMXN(0)).toBe('$0 MXN');
    expect(formatMXN(1234567.6)).toBe('$1,234,568 MXN');
  });
});
