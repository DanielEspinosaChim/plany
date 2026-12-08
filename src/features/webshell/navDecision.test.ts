import { navDecision } from './navDecision';

const ORIGIN = 'https://plany.bioviva.world';

describe('navDecision', () => {
  it('C015-2 carga dentro las páginas del propio sitio', () => {
    expect(navDecision(`${ORIGIN}/plan`, ORIGIN)).toBe('load');
    expect(navDecision(`${ORIGIN}/`, ORIGIN)).toBe('load');
  });

  it('C015-2 abre fuera otros dominios https, mailto, tel y WhatsApp', () => {
    expect(navDecision('https://wa.me/529990000000', ORIGIN)).toBe('external');
    expect(navDecision('mailto:hola@plany.mx', ORIGIN)).toBe('external');
    expect(navDecision('tel:+529990000000', ORIGIN)).toBe('external');
    expect(navDecision('whatsapp://send?phone=52999', ORIGIN)).toBe('external');
  });

  it('C015-2 bloquea esquemas peligrosos y http', () => {
    for (const u of ['javascript:alert(1)', 'data:text/html,x', 'file:///sdcard/x', 'http://plany.bioviva.world/plan', 'intent://x', 'no es url'])
      expect(navDecision(u, ORIGIN)).toBe('block');
  });

  it('C015-2 un dominio parecido no cuenta como propio', () => {
    expect(navDecision('https://plany.bioviva.world.evil.com/', ORIGIN)).toBe('external');
  });
});
