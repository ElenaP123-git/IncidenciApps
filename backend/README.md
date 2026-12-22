# Backend · IncidenciApps

API REST de IncidenciApps, hecha con Node.js, Express y PostgreSQL.

> Sprint 3: inicio de sesión con JWT y bcrypt, roles, tipos de incidencia y comentarios. Todas las rutas y permisos están en `docs/api.md`.

## Requisitos

- Node.js 20 o superior (el script `dev` usa `node --watch`)
- PostgreSQL en marcha, con la base de datos creada (ver el README de la raíz o la carpeta `database/`)

## Instalación y arranque

Desde la carpeta `backend/`:

```bash
npm install
```

Copia la plantilla de variables de entorno y rellénala con tus credenciales:

```bash
# Linux / macOS / Git Bash
cp .env.example .env

# PowerShell
Copy-Item .env.example .env
```

Arranca la API:

```bash
# Desarrollo: se reinicia al guardar cambios
npm run dev

# Normal
npm start
```

Si todo va bien, en la terminal aparece:

```
API escuchando en http://localhost:3000
Conexión a PostgreSQL correcta
```

## Variables de entorno

Se definen en el fichero `.env`, que **no se sube a GitHub**. La plantilla es `.env.example`.

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto en el que escucha la API | `3000` |
| `DB_HOST` | Servidor de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `DB_USER` | Usuario de la base de datos | `postgres` |
| `DB_PASSWORD` | Contraseña del usuario | (tu contraseña) |
| `DB_NAME` | Nombre de la base de datos | `incidenciapps` |
| `DATABASE_URL` | Solo en producción: sustituye a las `DB_*` | `postgres://...` |
| `JWT_SECRET` | Clave para firmar los tokens. Larga y aleatoria; la API no arranca sin ella | (genera una con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `FRONTEND_URL` | Origen del frontend permitido por CORS | `http://127.0.0.1:5500` |

## Estructura

El código está organizado por capas, y cada una tiene una única responsabilidad:

```
backend/
├── app.js               Crea Express, registra las rutas y el manejador de errores
├── db.js                Conexión a PostgreSQL (lee las credenciales del .env)
├── middlewares/auth.js  verificarToken (401) y soloRol (403)
├── routes/              Asocia método HTTP + URL con una función del controlador
├── controllers/         Lee la petición, llama al servicio y responde con el código HTTP
├── services/            Reglas de negocio
├── repositories/        Consultas a la base de datos
├── utils/errores.js     Clase ErrorApi para errores con código HTTP
├── .env                 Credenciales reales (NO se sube)
├── .env.example         Plantilla de variables, sin valores secretos
└── package.json
```

Recorrido de una petición:

```
Cliente → routes → controllers → services → repositories → PostgreSQL
```

| Capa | Qué hace | Qué no hace |
|---|---|---|
| routes | Asocia método y URL con un controlador | Lógica ni SQL |
| controllers | Lee `params` y `body`, llama al servicio y responde | Reglas de negocio ni SQL |
| services | Aplica las reglas de negocio y decide | Conocer `req`/`res` ni escribir SQL |
| repositories | Habla con la base de datos | Decidir si algo está permitido |

## Acceso a la base de datos

Se usa el paquete `pg` con un `Pool` exportado desde `db.js`. Las consultas son **siempre preparadas**, con parámetros `$1, $2...`, nunca concatenando texto:

```js
const { rows } = await pool.query('SELECT * FROM incidencia WHERE id = $1', [id]);
```

## Rutas disponibles

Resumen; el detalle de cuerpos, permisos y reglas está en `docs/api.md`.

| Ruta | Acceso |
|---|---|
| `GET /api/estado` | Público |
| `POST /api/auth/registro`, `POST /api/auth/login` | Público |
| `GET /api/auth/yo` | Con sesión |
| `/api/incidencias` (CRUD), `GET /api/usuarios/:id/incidencias` | Con sesión, según rol |
| `/api/tipos-incidencia` (CRUD) | Leer: todos · Modificar: administrador |
| `/api/incidencias/:id/comentarios`, `/api/comentarios/:id` | Con sesión, según rol |

## Gestión de errores

Todos los errores usan el mismo formato:

```json
{ "error": "mensaje" }
```

| Código | Cuándo |
|---|---|
| 401 | Sin sesión, token falso o caducado |
| 403 | Con sesión pero sin permiso para esa acción |
| 409 | Conflicto: email o nombre repetido, recurso en uso, cambio simultáneo |
| 400 | Faltan datos, el JSON está mal formado o no se cumple una regla de negocio |
| 404 | No existe lo que se pide o la ruta no existe |
| 500 | Fallo inesperado del servidor (no se muestran detalles internos) |

Para devolver un error desde un servicio:

```js
const { ErrorApi } = require('../utils/errores');

throw new ErrorApi(400, 'Faltan datos obligatorios');
```

El manejador de errores de `app.js` lo convierte en la respuesta HTTP con el código indicado. Los errores inesperados se muestran solo en la terminal del servidor, y el cliente recibe un mensaje genérico.

## Base de datos de pruebas y usuarios de prueba

`npm run seed` (igual que `npm run reset-db`) crea las tablas si no existen, borra todos los datos y carga `database/datos_prueba.sql`. Hay que repetirlo antes de cada *Run All* porque las pruebas modifican y borran datos.

Todos los usuarios de prueba tienen la contraseña **`Prueba1234`**:

| Rol | Email | Empresa |
|---|---|---|
| Administrador | `isabel.vega@talleresnorte.example` | Talleres Mecánicos Norte (B41100001) |
| Técnico | `carlos.ruiz@talleresnorte.example` | Talleres Mecánicos Norte |
| Trabajador | `laura.gomez@talleresnorte.example` | Talleres Mecánicos Norte |
| Administrador | `raul.benitez@distlevante.example` | Distribuciones Levante (B41100002) |

(Hay más usuarios de otras empresas en `datos_prueba.sql`.)

Si ya tenías la base de datos del Sprint 1, ejecuta antes `database/migracion_sprint2.sql`.

## Pruebas con Thunder Client

La colección y los entornos están en `docs/pruebas/`. Para usarlos:

1. Arranca la API (`npm run dev`) y ejecuta `npm run seed`.
2. En Thunder Client: *Collections*, menú de las tres rayas, *Import* y elige `incidenciapps_collection.json`; en *Env* importa `incidenciapps_env_local.json` y márcalo como activo.
3. Pulsa *Run All*. La carpeta **Auth** va la primera: hace los login y guarda `token`, `tokenTecnico`, `tokenAdmin` y `tokenOtra` en el entorno; el resto de peticiones los usan.

Sin Thunder Client también se puede ejecutar desde la raíz del repo: `node tools/ejecutar_coleccion.js`.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca la API y la reinicia al guardar cambios |
| `npm start` | Arranca la API |
| `npm run seed` / `npm run reset-db` | Crea las tablas si faltan y restaura los datos de prueba |
