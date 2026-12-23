# YOUR BRIDGE HOME — Operaciones manuales v1

Esta propuesta es aditiva y se entrega en una rama de revisión. No se aplica automáticamente a Supabase ni se publica en GitHub Pages hasta una autorización posterior.

## Qué añade
- RPC de creación de solicitudes que devuelve únicamente el identificador y el código de seguimiento. También rellena los campos heredados `tracking` y `nombre` que siguen siendo NOT NULL en la tabla actual.
- RPC de adjuntar PDF que valida ID, código de seguimiento y ruta del archivo.
- RPC de consulta de seguimiento que devuelve solo código, servicio, estado, estado del pago y si hay un PDF; no expone nombre, teléfono ni detalles privados.
- Estado de pago separado del estado del servicio: `pending`, `reported`, `verified`, `rejected`. Solo el administrador lo cambia desde el panel; marcar como verificado registra usuario y fecha.
- Notificación interna al administrador cuando entra una solicitud, reutilizando `ybh_notifications` y el trigger Push ya existente.
- Formulario especializado para reservas de alojamiento y solicitudes de alquiler, reutilizando `solicitudes` y guardando fechas/personas/tipo dentro de `detalles`.

## Requisitos para notificación Push
La suscripción Push de administración debe activarse desde el navegador mientras el administrador ha iniciado sesión. La tabla `push_subscriptions` estaba vacía en la inspección; por tanto, el trigger puede crear la notificación interna, pero no llegará como Push hasta registrar ese dispositivo. No se añaden secretos ni tokens.

## Aplicación
1. Revisar y aprobar este PR.
2. Aplicar manualmente la migración SQL incluida a Supabase `lwgeillycitljubenzhv`.
3. Desplegar la versión de la página después de comprobar el resultado de la migración.
4. Iniciar sesión como administrador y activar notificaciones en el dispositivo.

## No incluido en esta fase
- Pasarela de pago, cobro automático o confirmación basada en capturas.
- Reservas hoteleras automáticas con proveedores externos.
- Bot de Telegram o correo transaccional.
- Cambios de tasas, márgenes, precios, tablas históricas o contenido editorial.
- Modificaciones de políticas RLS existentes.
