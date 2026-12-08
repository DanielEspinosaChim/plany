import { contactLinks } from './contactLinks';

describe('contactLinks', () => {
  it('C013-8 arma wa.me solo con dígitos y mensaje codificado', () => {
    const l = contactLinks({ whatsapp: '+52 (999) 123-4567', email: undefined }, 'Hola & adiós');
    expect(l.whatsapp).toBe('https://wa.me/529991234567?text=Hola%20%26%20adi%C3%B3s');
    expect(l.email).toBeNull();
  });

  it('C013-8 arma mailto con asunto codificado', () => {
    const l = contactLinks({ whatsapp: undefined, email: 'hola@ejemplo.mx' }, 'Quiero info');
    expect(l.email).toBe('mailto:hola@ejemplo.mx?subject=Quiero%20info');
    expect(l.whatsapp).toBeNull();
  });

  it('C013-8 sin variables o con valores inválidos no muestra canales', () => {
    expect(contactLinks({ whatsapp: '', email: 'no-es-correo' })).toEqual({ whatsapp: null, email: null });
    expect(contactLinks({ whatsapp: '123', email: 'a@b.mx?bcc=x@y.mx' })).toEqual({ whatsapp: null, email: null });
  });
});
