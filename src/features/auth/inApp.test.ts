import { isInApp } from './inApp';

describe('isInApp', () => {
  it('C015-5 detecta la app por su user agent', () => {
    expect(isInApp('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36 PlanyApp/1.0')).toBe(true);
  });

  it('C015-5 un navegador normal no es la app', () => {
    expect(isInApp('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131 Safari/537.36')).toBe(false);
    expect(isInApp(undefined)).toBe(false);
  });
});
