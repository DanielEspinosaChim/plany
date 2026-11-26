# Checklist de seguridad transversal

Referencia fija que se usa para auditar **cualquier** módulo del proyecto
antes de mergear. No es específico de una feature — aplica a todas.

Nota del stack: no hay servidor propio; la autorización real vive en
**Firestore Security Rules** (`firestore.rules`). La UI que oculta botones
no cuenta como control de acceso.

## Los 11 puntos

1. **Validación de inputs**: todo input de usuario se valida en tipo,
   formato y longitud antes de usarse — en el cliente (UX) **y** en
   `firestore.rules` (tipos, campos permitidos, rangos de precio/fecha).
2. **Control de acceso**: cada lectura/escritura verifica autenticación Y
   autorización en las reglas: un cliente solo lee/escribe sus documentos
   (`request.auth.uid == userId`); el catálogo solo lo escribe `admin`;
   nadie puede asignarse `role` a sí mismo.
3. **Aislamiento multi-tenant**: No aplica (un solo negocio). Aplica en su
   lugar el aislamiento **entre clientes**: un cliente nunca lee ni
   modifica carrito, reservas, llamadas o perfil de otro.
4. **Manejo de secrets**: ninguna credencial, token o llave está
   hardcodeada ni se sube al repositorio (`.env*` en `.gitignore`). La
   config web de Firebase es pública por diseño pero igual va por
   `EXPO_PUBLIC_*`; nunca se incluye una service account en la app.
5. **Protección contra inyecciones**: SQL, NoSQL, comandos de sistema —
   nunca se concatenan inputs directamente en queries o comandos; IDs de
   documento generados por Firestore o validados.
6. **Protección XSS/CSRF**: en web no se usa `dangerouslySetInnerHTML` con
   contenido del admin/usuario; URLs de imágenes validadas (`https://`).
7. **Rate limiting**: login, registro y recuperación usan los límites de
   Firebase Auth; activar App Check antes de producción. Escrituras de
   cliente acotadas por reglas (p. ej. máximo de items en carrito).
8. **Logging seguro**: nunca se registran contraseñas, tokens, ni datos
   personales sensibles en texto plano en los logs (`console.log` de
   `user` completo prohibido).
9. **Manejo de errores**: los mensajes de error al cliente no filtran
   stack traces, rutas internas, ni versiones de librerías; errores de
   Firebase se traducen a mensajes en español.
10. **Dependencias**: sin vulnerabilidades conocidas (CVEs) sin mitigar o
    justificar (`npm audit` en CI).
11. **Subida de archivos** (si aplica): en el MVP las imágenes entran por
    URL. Si se agrega Firebase Storage: tipo real, tamaño máximo y reglas
    de Storage solo-admin.

## Datos personales (LFPDPPP)

El proyecto recaba nombre, correo y teléfono de clientes. Antes de
producción: aviso de privacidad visible en registro. La obligación y el
contenido deben verificarse con asesoría legal (Ley Federal de Protección
de Datos Personales en Posesión de los Particulares). <!-- REVISAR -->

## Puntos adicionales si el proyecto usa LLMs o modelos de ML

No aplica.

## Formato de auditoría

```
Módulo: [nombre]
Fecha: [fecha]

1. Validación de inputs — [OK / P0 / P1 / P2 / No aplica] — [detalle si hay hallazgo]
2. Control de acceso — [...]
...
11. Subida de archivos — [...]

Resultado final: APROBADO / APROBADO CON OBSERVACIONES / RECHAZADO
```

- **P0**: crítico, bloquea el merge.
- **P1**: importante, debe resolverse pronto pero no bloquea si hay plan.
- **P2**: menor, mejora recomendada.
