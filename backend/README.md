# Backend · IncidenciApps

API REST de IncidenciApps, hecha con Node.js, Express y PostgreSQL.

> Versión inicial: solo incluye la base del proyecto. Las rutas de cada entidad se irán añadiendo.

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

El diseño completo de las rutas está en `docs/api.md`.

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

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca la API y la reinicia al guardar cambios |
| `npm start` | Arranca la API |
