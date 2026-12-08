# Spec — App funcional (cuentas, plan, carrito, reservas, llamada, contacto y admin)

## Qué hace

Conecta la landing con la lógica que ya existe (`auth/service`, `catalog/repo`,
`booking/service`), con el diseño de la landing (blanco/negro, Inter Tight, pill
oscuro). Recupera la funcionalidad del frontend anterior (commit `61e8ec0`) y la
reestiliza. El cliente se registra, arma su plan, lo agrega al carrito, reserva
(anticipo manual), agenda una llamada o escribe por WhatsApp/correo. El equipo
administra reservas, llamadas y catálogo en `/admin`.

## Nivel de riesgo

Crítico: auth, roles, reservas y datos personales. No cambia `firestore.rules`:
la autorización ya está ahí y probada (24 tests de reglas).

## Módulos que toca

- [ ] Backend (sin cambios en reglas ni colecciones)
- [x] Frontend (rutas, sistema de componentes, landing)
- [ ] Datos / ML / LLM

## Depende de

- 002-cuentas-y-roles, 003-catalogo, servicios de reservas y llamadas, 012-landing.

## Fuera de alcance

- Pago en línea, correos transaccionales, módulos extra de agencia (portafolio,
  reseñas, FAQ, aviso de privacidad con texto legal): pendientes de decisión del usuario.
- Formulario de contacto con datos guardados (se decidió WhatsApp/correo).

## Criterios de aceptación

1. La navegación muestra «Entrar» sin sesión; con sesión de cliente muestra Carrito, Reservas, Llamada y Cuenta; «Admin» solo si el rol es admin.
2. Login, registro y recuperación validan con zod antes de llamar a Firebase y muestran los errores por campo en español.
3. Tras login o registro se redirige a `next` solo si es una ruta interna (`safeNext`); sin `next` válido se entra a la app («Arma tu plan», `/plan`), no a la landing.
4. `/cuenta/*` sin sesión redirige a `/login?next=…`; `/admin` con rol client muestra «No tienes acceso».
5. El plan muestra el precio calculado con `resolvePlan`/`quotePrice` (total y anticipo 30 %), nunca un precio escrito en la UI.
6. Sin sesión, «Agregar al carrito» lleva a login con `next=/plan`.
7. El carrito exige teléfono en el perfil antes de reservar.
8. El contacto arma enlaces `wa.me` y `mailto` desde variables de entorno; sin variable configurada, el canal no se muestra.
9. Las CTAs de la landing («Reservar», «Arma tu plan», «Entrar») llevan a rutas reales; desaparece «muy pronto».
10. «Mis reservas» se actualiza en vivo: si el admin cambia el estado de una reserva, el cliente lo ve sin recargar la página.
11. Las fotos se ven en web y en el APK: los fondos de cada sección van empaquetados en la app y las fotos de lugares se piden con identificación de app.
12. En pantallas angostas (celular, < 760 px) el menú de la app se pliega en un botón «Menú» que despliega todas las opciones en columna; en pantallas anchas se ve completo.
