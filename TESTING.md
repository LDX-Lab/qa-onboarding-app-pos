# Guía de testing — LD POS

Este documento describe cómo está instrumentada la aplicación para automatización, qué
falta instrumentar y qué flujos conviene automatizar primero.

El proyecto **no incluye** proyecto de pruebas: armarlo es parte del ejercicio. Puede
usarse Playwright, Cypress, WebdriverIO o la herramienta que el equipo prefiera.

## Convención de selectores

- Atributo: `data-testid`
- Formato: `kebab-case`
- Elementos por producto/orden: sufijo con el identificador → `product-card-p-004`,
  `add-to-cart-btn-p-004`
- Los ids de producto son estables y vienen de `data/products.json` (`p-001` … `p-012`)

## `data-testid` ya disponibles

### Encabezado (todas las pantallas)

| testid              | Elemento                                |
| ------------------- | --------------------------------------- |
| `app-logo`          | Logo / enlace al catálogo               |
| `nav-catalog-link`  | Enlace Catálogo                         |
| `nav-cart-link`     | Enlace Carrito                          |
| `nav-admin-link`    | Enlace Admin                            |
| `cart-badge`        | Contador de unidades en el carrito      |
| `session-user`      | Nombre y rol del cajero en sesión       |
| `logout-btn`        | Botón Salir                             |

### Catálogo (`/`)

| testid                     | Elemento                          |
| -------------------------- | --------------------------------- |
| `search-input`             | Buscador por nombre               |
| `product-grid`             | Contenedor de resultados          |
| `catalog-empty-message`    | Mensaje de búsqueda sin resultados|
| `product-card-{id}`        | Tarjeta de producto               |
| `product-name-{id}`        | Nombre del producto               |
| `product-price-{id}`       | Precio formateado                 |
| `product-stock-{id}`       | Stock mostrado                    |
| `add-to-cart-btn-{id}`     | Botón Agregar al carrito          |

### Carrito (`/cart`)

| testid                    | Elemento                        |
| ------------------------- | ------------------------------- |
| `cart-page`               | Contenedor de la pantalla       |
| `cart-empty-message`      | Mensaje de carrito vacío        |
| `cart-item-{id}`          | Línea del carrito               |
| `remove-item-btn-{id}`    | Botón Quitar                    |
| `cart-subtotal`           | Subtotal                        |
| `cart-tax`                | IVA                             |
| `cart-total`              | Total                           |
| `checkout-btn`            | Continuar al pago               |
| `clear-cart-btn`          | Vaciar carrito                  |

### Pago (`/checkout`)

| testid                   | Elemento                          |
| ------------------------ | --------------------------------- |
| `checkout-form`          | Formulario completo               |
| `customer-name-input`    | Nombre del cliente                |
| `customer-email-input`   | Correo del cliente                |
| `customer-phone-input`   | Teléfono del cliente              |
| `form-error-name`        | Error de validación de nombre     |
| `form-error-email`       | Error de validación de correo     |
| `form-error-phone`       | Error de validación de teléfono   |
| `checkout-subtotal`      | Subtotal del resumen              |
| `checkout-tax`           | IVA del resumen                   |
| `checkout-total`         | Total del resumen                 |
| `place-order-btn`        | Finalizar compra                  |

### Confirmación (`/order`)

| testid                | Elemento                     |
| --------------------- | ---------------------------- |
| `order-confirmation`  | Contenedor de confirmación   |
| `order-number`        | Número de orden generado     |
| `order-subtotal`      | Subtotal de la orden         |
| `order-tax`           | IVA de la orden              |
| `order-total`         | Total de la orden            |
| `new-sale-btn`        | Iniciar nueva venta          |

### Admin (`/admin`) y Login (`/login`)

| testid                 | Elemento                          |
| ---------------------- | --------------------------------- |
| `admin-orders-empty`   | Mensaje de "sin órdenes"          |
| `reset-demo-btn`       | Reiniciar datos de la demo        |
| `login-form`           | Formulario de ingreso             |
| `login-submit-btn`     | Botón Ingresar                    |

## Elementos SIN instrumentar (parte del ejercicio)

Varios controles clave quedaron deliberadamente sin `data-testid`. Instrumentarlos es
tarea del QA: hay que ubicar el componente, agregar el atributo respetando la
convención y evitar romper el estilo existente. Nombres sugeridos:

| Pantalla    | Elemento actual                                  | testid sugerido                  |
| ----------- | ------------------------------------------------ | -------------------------------- |
| Catálogo    | Botones de filtro por categoría                  | `category-filter-{slug}`         |
| Catálogo    | Imagen del producto                              | `product-image-{id}`             |
| Carrito     | Botón `−` de cantidad                            | `qty-decrease-btn-{id}`          |
| Carrito     | Campo numérico de cantidad                       | `qty-input-{id}`                 |
| Carrito     | Botón `+` de cantidad                            | `qty-increase-btn-{id}`          |
| Carrito     | Total por línea                                  | `cart-line-total-{id}`           |
| Carrito     | Fila de descuento aplicado                       | `cart-discount`                  |
| Pago        | Campo de código de descuento                     | `discount-code-input`            |
| Pago        | Botón Aplicar                                    | `apply-discount-btn`             |
| Pago        | Mensaje de resultado del código                   | `discount-message`               |
| Pago        | Fila de descuento del resumen                    | `checkout-discount`              |
| Pago        | Radios de método de pago                         | `payment-method-{efectivo\|tarjeta}` |
| Pago        | Aviso de terminal simulada                       | `card-simulation-note`           |
| Global      | Banner de notificación / botón cerrar            | `notice-bar`, `notice-close-btn` |
| Login       | Campos de correo y contraseña                    | `login-email-input`, `login-password-input` |
| Admin       | Tabla de órdenes y sus filas                     | `admin-orders-table`, `admin-order-row-{number}` |
| Admin       | Total por orden                                  | `admin-order-total-{number}`     |
| Admin       | Tabla de inventario y sus filas                  | `admin-inventory-table`, `admin-product-row-{id}` |
| Admin       | Campo y botón de actualización de stock          | `admin-stock-input-{id}`, `admin-save-stock-btn-{id}` |

Mientras no estén instrumentados, esos elementos solo se pueden alcanzar por texto,
rol/`aria-label` o estructura del DOM: sirve para comparar la fragilidad de cada
estrategia de localización.

## Datos y estado para automatización

- El estado persiste en `localStorage`, llave `pos-demo-store`. Conviene limpiarla
  antes de cada caso para partir de un estado conocido.
- El inventario inicial está en `data/products.json`; hay productos con stock alto (40),
  bajo (1, 2, 3) y en cero (`p-008`), útiles para casos de borde.
- El número de orden sigue el formato `ORD-AAAAMMDD-NNNN`, con secuencia incremental
  por sesión de navegador.
- Agregar al carrito hace una espera simulada de ~140 ms ("consulta de inventario"):
  las aserciones posteriores deben esperar el cambio, no asumirlo inmediato.

## Flujos E2E sugeridos

1. **Venta feliz completa** — buscar un producto, agregarlo, verificar el contador del
   carrito, llegar al pago, completar datos válidos, finalizar y validar que se muestre
   un número de orden con el formato esperado.
2. **Cálculo de subtotal, IVA y total** — armar un carrito con varias líneas y
   cantidades distintas, y verificar contra un cálculo esperado propio (no contra lo
   que muestra la app) en carrito, pago y confirmación.
3. **Códigos de descuento** — aplicar cada código del catálogo y verificar
   aceptación/rechazo según su estado, el monto rebajado y el total resultante.
4. **Validación de stock** — intentar llevar al carrito más unidades que las
   disponibles, tanto desde el catálogo como modificando la cantidad en el carrito, y
   verificar que el sistema lo impida.
5. **Validaciones del formulario de pago** — enviar el formulario vacío y con datos
   inválidos (correo sin dominio, teléfono corto) y verificar los mensajes de error.
6. **Buscador y filtro de categoría** — combinar término de búsqueda con categoría,
   incluyendo un caso sin resultados y uno con acentos/mayúsculas.
7. **Panel de administración** — registrar una venta, verificar que aparezca en la
   lista de órdenes con su total, editar el stock de un producto y confirmar que el
   catálogo refleje el nuevo valor.
8. **Ciclo de vida del carrito** — confirmar una orden y luego navegar hacia atrás o
   recargar, verificando el estado del carrito y que no se pueda registrar dos veces la
   misma venta.

## Checklist de entrega esperada del QA

- [ ] Matriz o inventario de casos de prueba (manuales y candidatos a automatizar)
- [ ] Reporte de los defectos encontrados con pasos, resultado esperado vs. actual y severidad
- [ ] `data-testid` faltantes agregados en un cambio aparte, con su documentación
- [ ] Suite automatizada de los flujos priorizados, ejecutable en local
- [ ] Notas de qué quedó fuera de alcance y por qué
