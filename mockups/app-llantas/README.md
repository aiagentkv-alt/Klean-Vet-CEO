# Mockup — App móvil de repuestos neumáticos (Colombia)

Prototipo visual navegable (solo interfaz, sin backend) para una empresa colombiana de venta de llantas, válvulas y accesorios. Marca de ejemplo: **LlantaPro** (placeholder, reemplazable).

## Cómo verlo

Abrir `index.html` en cualquier navegador. Es un solo archivo HTML autocontenido (sin dependencias ni build):

- En escritorio se muestra dentro de un marco de teléfono (390×844).
- En un celular real ocupa la pantalla completa (mobile-first).

## Pantallas incluidas

1. **Home / Dashboard** — saludo personalizado, tarjeta "Tu próximo mantenimiento", accesos rápidos (Cotizar, Mis vehículos, Historial, Promociones) y banner de 15% de descuento exclusivo de la app.
2. **Mis Vehículos** — lista con placa, marca/modelo y semáforo de llantas; detalle con kilometraje editable, última rotación, técnico-mecánica, SOAT y estado de las 4 llantas (verde/amarillo/rojo).
3. **Recordatorios / Mantenimiento** — lista cronológica (rotación, técnico-mecánica, SOAT, presión por temporada) con botones "Agendar" y "Marcar como hecho" (actualiza el historial en vivo); historial de servicios realizados en sedes de la empresa.
4. **Cotizador** — selección de vehículo registrado o ingreso manual (marca/modelo/medida), resultados con badge "Precio app" y CTA "Continuar por WhatsApp".
5. **Perfil / Cuenta** — datos del usuario, historial de compras, puntos de fidelidad, y modo cuenta empresarial (toggle demo) con estado de cartera y pedidos recurrentes.

## Elementos transversales

- Botón flotante de WhatsApp visible en todas las pantallas (canal de cierre de venta).
- Notificación push simulada ("Tu llanta delantera derecha necesita rotación pronto") — aparece al abrir la app y se puede re-lanzar con la campanita.
- Paleta: azul oscuro `#12263f` (confianza/técnico) + naranja `#ff7a1a` para CTAs y alertas; semáforo verde/amarillo/rojo para estado de llantas.
- Copy en español colombiano, directo y sin tecnicismos.

## Fuera de alcance (versión futura)

Integración OBD/kilometraje automático, pasarela de pagos in-app y panel administrativo.
