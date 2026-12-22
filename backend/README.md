# Backend · IncidenciApps

API REST de IncidenciApps, hecha con Node.js, Express y PostgreSQL.

> Sprint 2: el CRUD de incidencias (entidad principal) está programado. El resto de entidades llegan en los siguientes sprints.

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

## Estructura

El código está organizado por capas, y cada una tiene una única responsabilidad:

```
backend/
├── app.js               Crea Express, registra las rutas y el manejador de errores
├── db.js                Conexión a PostgreSQL (lee las credenciales del .env)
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

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| GET | `/api/estado` | Comprueba que la API está en marcha | `200` `{ "ok": true }` |
| GET | `/api/incidencias?cif_empresa=...` | Lista las incidencias de una empresa | `200` + lista, `400` |
| GET | `/api/incidencias/:id` | Detalle de una incidencia | `200`, `400`, `404` |
| POST | `/api/incidencias` | Crea una incidencia | `201`, `400` |
| PUT | `/api/incidencias/:id` | Modifica una incidencia | `200`, `400`, `404` |
| DELETE | `/api/incidencias/:id` | Elimina una incidencia | `200`, `404` |

El diseño completo de las rutas, los cuerpos de ejemplo y las reglas de negocio de cada una están en `docs/api.md`.

## Gestión de errores

Todos los errores usan el mismo formato:

```json
{ "error": "mensaje" }
```

| Código | Cuándo |
|---|---|
| 400 | Faltan datos, el JSON está mal formado o no se cumple una regla de negocio |
| 404 | No existe lo que se pide o la ruta no existe |
| 500 | Fallo inesperado del servidor (no se muestran detalles internos) |

Para devolver un error desde un servicio:

```js
const { ErrorApi } = require('../utils/errores');

throw new ErrorApi(400, 'Faltan datos obligatorios');
```

El manejador de errores de `app.js` lo convierte en la respuesta HTTP con el código indicado. Los errores inesperados se muestran solo en la terminal del servidor, y el cliente recibe un mensaje genérico.

## Base de datos de pruebas

Con el esquema (`database/modelodb`) ya creado, carga los datos de ejemplo así:

```bash
psql -U <usuario> -d incidenciapps -f ../database/datos_prueba.sql
```

Si ya tenías la base de datos del Sprint 1, ejecuta antes `database/migracion_sprint2.sql` (añade la columna `titulo` y unifica estados y roles).

Para volver a dejar los datos de prueba como al principio (borra todo y los vuelve a insertar):

```bash
npm run reset-db
```

## Pruebas con Thunder Client

La colección y el entorno están en `docs/pruebas/`. Para usarlos:

1. Arranca la API (`npm run dev`) y ejecuta `npm run reset-db`.
2. En Thunder Client: *Collections*, menú de las tres rayas, *Import* y elige `incidenciapps_collection.json`; en *Env* importa `incidenciapps_env_local.json` y márcalo como activo.
3. Pulsa *Run All* en la colección. Hay que repetir `npm run reset-db` antes de cada ejecución, porque las pruebas modifican y borran datos.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca la API y la reinicia al guardar cambios |
| `npm start` | Arranca la API |
| `npm run reset-db` | Restaura los datos de prueba |
