import { loginSchema, profileSchema, registerSchema, validate } from './schemas';

describe('schemas de auth', () => {
  it('C002-3 registro inválido marca cada campo', () => {
    const r = validate(registerSchema, {
      displayName: 'A',
      email: 'ana@',
      phone: '123',
      password: 'abc',
    });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors.email).toBe('Correo inválido');
    expect(r.errors.phone).toBe('Teléfono de 10 dígitos');
    expect(r.errors.password).toBe('Mínimo 8 caracteres');
    expect(r.errors.displayName).toBe('Escribe tu nombre');
  });

  it('C002-3 registro válido pasa y recorta el nombre', () => {
    const r = validate(registerSchema, {
      displayName: '  Ana López ',
      email: 'ana@mail.com',
      phone: '9991234567',
      password: 'secreta123',
    });
    expect(r.ok && r.data.displayName).toBe('Ana López');
  });

  it('login exige contraseña y perfil exige teléfono de 10 dígitos', () => {
    expect(validate(loginSchema, { email: 'a@b.co', password: '' }).ok).toBe(false);
    expect(validate(profileSchema, { displayName: 'Ana', phone: '99912345678' }).ok).toBe(false);
  });
});
