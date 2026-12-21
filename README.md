# Finance Dashboard

Aplicación web de gestión de finanzas personales, construida como proyecto de aprendizaje full-stack y pieza de portafolio.

> Proyecto de demostración con datos ficticios. No es un producto comercial, no incluye autenticación y no se conecta a entidades bancarias reales.

## Estado

MVP funcional en desarrollo. Incluye:

- Dashboard con totales del mes, tasa de ahorro, tendencia de 6 meses, gasto por categoría y actividad reciente.
- Gestión de transacciones: crear, editar, eliminar y filtrar por mes, tipo, cuenta y categoría.
- Lista de movimientos adaptada a móvil y tabla a partir de escritorio.
- Cuentas con saldo calculado a partir del saldo inicial y sus movimientos.
- Categorías de ingresos y gastos.
- Metas de ahorro con progreso, creación, edición y eliminación.
- API REST con validación y pruebas de integración.

Pendiente:

- Demo pública de solo lectura.
- Despliegue y documentación del entorno de producción.

## Stack

- React 19, TypeScript y Vite 8.
- Tailwind CSS v4 y componentes de shadcn/ui sobre Base UI.
- Lucide React para iconos y Recharts para las gráficas.
- React Router 8.
- Express 5 con TypeScript ESM (`NodeNext`).
- SQLite con `better-sqlite3` y SQL explícito, sin ORM.
- pnpm 12 y Node.js 24.

## Requisitos

- Node.js 24 o superior.
- pnpm 12 o superior.

## Puesta en marcha

```bash
pnpm install
pnpm seed
pnpm dev
```

- Cliente: <http://localhost:5173>
- API: <http://localhost:3001>
- Vite hace proxy de `/api` hacia el servidor.

`pnpm seed` borra y recrea los datos demo. Es destructivo para la base local: no lo ejecutes si quieres conservar datos.

## Scripts

| Comando             | Descripción                                     |
| ------------------- | ----------------------------------------------- |
| `pnpm dev`          | Levanta cliente y servidor en modo desarrollo   |
| `pnpm dev:client`   | Levanta solo el cliente                         |
| `pnpm dev:server`   | Levanta solo el servidor                        |
| `pnpm build:client` | Compila el cliente para producción              |
| `pnpm build:server` | Compila el servidor para producción             |
| `pnpm lint:client`  | Ejecuta ESLint sobre el cliente                 |
| `pnpm test`         | Ejecuta las pruebas de integración del servidor |
| `pnpm seed`         | Borra y recrea los datos demo                   |
| `pnpm start:server` | Ejecuta el servidor compilado                   |
| `pnpm format`       | Formatea el proyecto con Prettier               |
| `pnpm format:check` | Comprueba el formato sin modificar archivos     |

## Variables de entorno

La configuración se centraliza en `server/src/config.ts`; ningún otro archivo del servidor lee `process.env` directamente.

| Variable        | Valor por defecto        | Descripción                                                                                     |
| --------------- | ------------------------ | ----------------------------------------------------------------------------------------------- |
| `PORT`          | `3001`                   | Puerto de la API                                                                                |
| `NODE_ENV`      | `development`            | Entorno de ejecución                                                                            |
| `DATABASE_PATH` | `server/data/finance.db` | Ruta del archivo SQLite; si es relativa, se resuelve desde el directorio de trabajo del proceso |

Ejemplo:

```bash
PORT=4000 DATABASE_PATH=/tmp/finance-demo.db pnpm dev:server
```

## API

Base: `/api`.

Las respuestas exitosas usan `{ "data": ... }` y los errores usan `{ "error": { "code": "...", "message": "..." } }`.

| Método   | Ruta                         | Descripción                                              |
| -------- | ---------------------------- | -------------------------------------------------------- |
| `GET`    | `/api/health`                | Estado del servicio                                      |
| `GET`    | `/api/accounts`              | Cuentas con saldo calculado                              |
| `GET`    | `/api/categories`            | Categorías de ingresos y gastos                          |
| `GET`    | `/api/transactions`          | Transacciones filtrables                                 |
| `POST`   | `/api/transactions`          | Crea una transacción                                     |
| `PUT`    | `/api/transactions/:id`      | Actualiza una transacción                                |
| `DELETE` | `/api/transactions/:id`      | Elimina una transacción                                  |
| `GET`    | `/api/goals`                 | Metas de ahorro                                          |
| `POST`   | `/api/goals`                 | Crea una meta                                            |
| `PUT`    | `/api/goals/:id`             | Actualiza una meta                                       |
| `DELETE` | `/api/goals/:id`             | Elimina una meta                                         |
| `GET`    | `/api/summary?month=YYYY-MM` | Totales, tasa de ahorro, gasto por categoría y tendencia |

`GET /api/transactions` acepta los parámetros opcionales `month` (`YYYY-MM`), `type` (`income` o `expense`), `accountId` y `categoryId`.

`GET /api/summary` acepta `month` y usa el mes actual si se omite. Devuelve totales, tasa de ahorro, gasto por categoría y tendencia de los últimos 6 meses.

Los montos se guardan como enteros en pesos colombianos, sin centavos. Las fechas de negocio usan texto ISO `YYYY-MM-DD` en hora local.

## Base de datos

- Esquema: `server/sql/schema.sql`.
- Apertura y aplicación del esquema: `server/src/db.ts`.
- SQLite se abre con `journal_mode = WAL` y `foreign_keys = ON`.
- Ruta local por defecto: `server/data/finance.db` (ignorada por Git).
- Tablas: `accounts`, `categories`, `transactions`, `savings_goals`.
- Los montos son enteros positivos con un campo `type` (`income`/`expense`); el signo se calcula al sumar.
- Las cuentas y categorías con movimientos no se pueden borrar (`ON DELETE RESTRICT`).
- El esquema usa `CREATE TABLE IF NOT EXISTS`. Si cambia, hay que decidir entre una migración sencilla o resetear la base local.

## Estructura

```text
client/   Interfaz React, componentes, páginas y cliente de la API
server/   API Express, validación, rutas, acceso a SQLite y pruebas
```

Dentro del cliente:

- `src/App.tsx`: mapa de rutas.
- `src/pages/`: una página por ruta.
- `src/components/`: componentes de interfaz y formularios.
- `src/lib/api.ts`: tipos y llamadas a la API.
- `src/hooks/`: hooks de consulta y del mes seleccionado.

Dentro del servidor:

- `src/app.ts`: monta middlewares y routers; no abre el puerto.
- `src/server.ts`: abre el puerto y cierra la base en el apagado ordenado.
- `src/config.ts`: configuración por variables de entorno.
- `src/routes/`: routers de la API.
- `src/validation.ts`: validación de entradas.
- `test/`: pruebas de integración.

## Pruebas y verificación

```bash
pnpm test
pnpm lint:client
pnpm build:client
pnpm build:server
pnpm format:check
```

Las pruebas usan una base de datos temporal aislada y cubren los endpoints de transacciones y metas.

## Decisiones y alcance

- Un solo usuario, sin autenticación ni multiusuario.
- Datos ficticios generados por el seed.
- Interfaz en español, moneda COP y locale `es-CO`.
- Fechas de negocio en hora local para evitar desplazamientos de día.
- SQL explícito y consultas parametrizadas; sin ORM.
- Sin Next.js, Docker, pagos ni integraciones bancarias.
- La demo pública, cuando se despliegue, será de solo lectura para proteger los datos.
