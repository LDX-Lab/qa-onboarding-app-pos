# LD POS — App demo para práctica de QA

Punto de venta / e-commerce simplificado, construido como ambiente de práctica para
análisis funcional y automatización de pruebas. Todo el estado vive en memoria del
navegador (Zustand + `localStorage`), con datos mock en JSON: no hay backend, base de
datos ni pasarela de pago real.

## Stack

- Next.js 14 (App Router) + React 18
- TypeScript
- Tailwind CSS
- Zustand (estado en memoria, persistido en `localStorage`)
- Datos mock en `data/*.json`

## Requisitos

- Node.js 18.17 o superior
- npm 9 o superior

## Instalación y ejecución local

```bash
npm install
```

```bash
npm run dev
```

La app queda en http://localhost:3000. No requiere variables de entorno ni
configuración adicional.

Build de producción:

```bash
npm run build
```

Servir el build localmente:

```bash
npm run start
```

## Rutas

| Ruta        | Descripción                                            |
| ----------- | ------------------------------------------------------ |
| `/`         | Catálogo con búsqueda por nombre y filtro de categoría |
| `/cart`     | Carrito: cantidades, subtotal, IVA 13% y total         |
| `/checkout` | Datos del cliente, método de pago, código de descuento |
| `/order`    | Confirmación con número de orden generado              |
| `/admin`    | Panel: órdenes registradas y edición de inventario     |
| `/login`    | Ingreso de cajero (simulado, sin autenticación real)    |

## Usuarios de prueba

Visibles también en la pantalla de login. La sesión solo identifica quién registra la
venta; no protege ninguna ruta (`/admin` es de acceso libre, por diseño del ejercicio).

| Correo                   | Rol     |
| ------------------------ | ------- |
| `cajero1@posdemo.local`  | cajero  |
| `cajero2@posdemo.local`  | cajero  |
| `admin@posdemo.local`    | admin   |

Contraseña para todos: `demo1234`

## Códigos de descuento

Los códigos y su estado se muestran en la pantalla de pago, y viven en
`data/discounts.json`.

| Código          | Beneficio          | Estado  |
| --------------- | ------------------ | ------- |
| `SAVE10`        | 10%                | vigente |
| `WELCOME5`      | 5%                 | vigente |
| `FIJO3000`      | ₡3.000 fijos       | vigente |
| `VERANO20`      | 20%                | vencido |
| `BLACKFRIDAY15` | 15%                | vencido |

## Reiniciar los datos

El estado persiste en `localStorage` bajo la llave `pos-demo-store`. Para volver al
inventario inicial y borrar órdenes: botón **Reiniciar datos de la demo** en `/admin`,
o borrar la llave desde las devtools del navegador.

## Despliegue en Netlify

El repositorio ya incluye `netlify.toml` con el plugin oficial de Next.js.

**Opción A — desde la UI de Netlify**

1. *Add new site → Import an existing project* y seleccionar el repositorio.
2. Netlify lee `netlify.toml`: build command `npm run build`, publish `.next`.
3. *Deploy site*. No hay variables de entorno que configurar.

**Opción B — Netlify CLI**

```bash
npx netlify-cli deploy --build --prod
```

El plugin `@netlify/plugin-nextjs` lo instala Netlify automáticamente durante el
build; no es necesario agregarlo como dependencia del proyecto.

## Nota para quien practica

La aplicación tiene defectos funcionales, de cálculo, de datos y de interfaz
introducidos a propósito. El ejercicio consiste en encontrarlos, documentarlos y
automatizar la regresión. Ver [TESTING.md](TESTING.md) para el inventario de
`data-testid` disponibles y los flujos sugeridos para automatizar.
