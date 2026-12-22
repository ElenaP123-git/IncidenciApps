# Plan de despliegue

Todavía no se publica la aplicación; este documento deja escrito cómo se hará. La opción elegida es **Render** (gratis) con PostgreSQL de Render, para mantener el stack de la propuesta (Node.js + PostgreSQL).

## 1. Dónde

| Parte | Servicio |
|---|---|
| API (Node.js + Express) | Render, *Web Service* |
| Frontend (HTML, CSS y JS estáticos) | Render, *Static Site* |
| Base de datos | Render *PostgreSQL* (plan gratuito) |

## 2. Requisitos

- Node.js 20 o superior.
- Cuenta de Render conectada al repositorio de GitHub.
- Una `JWT_SECRET` nueva, distinta de la de desarrollo.

## 3. Variables de entorno (producción, sin valores)

`DATABASE_URL` (la *Internal Database URL* de Render), `JWT_SECRET`, `FRONTEND_URL` (la URL del Static Site, sin barra final). En Render se ponen en *Environment*; allí no hay `.env` y `PORT` lo asigna la plataforma.

## 4. Pasos (desde cero)

1. Crear en Render una base de datos PostgreSQL y copiar su *Internal Database URL*.
2. *New Web Service* desde el repositorio, rama `master`, *Root Directory* `backend`. Build: `npm install`. Start: `npm start`.
3. Añadir las tres variables del apartado 3 en *Environment*.
4. Cambiar `API` en `frontend/js/config.js` por la URL del Web Service (`https://.../api`).
5. *New Static Site* desde el mismo repositorio, *Publish directory* `frontend`. Copiar su URL en `FRONTEND_URL` y volver a desplegar la API.
6. Cargar los datos iniciales (ver apartado 5) y comprobar `GET /api/estado`.

## 5. Base de datos

- **Creación:** `npm run seed` ejecuta `database/schema.sql` (`CREATE TABLE IF NOT EXISTS`), por lo que crea las tablas la primera vez.
- **Datos iniciales:** el mismo comando carga `database/datos_prueba.sql`. **Borra todos los datos**: solo se usa en la primera puesta en marcha o para una demo, nunca con datos reales. Se ejecuta desde la pestaña *Shell* del servicio o desde local con `DATABASE_URL` apuntando a la *External Database URL*.
- **Copias:** el plan gratuito no hace copias automáticas. Copia semanal con `pg_dump "$DATABASE_URL" > copia-AAAA-MM-DD.sql`, guardada fuera del repositorio (el `.gitignore` ya excluye `*.dump`, `*.backup` y `*.bak`). Además, el plan gratuito de Render borra la base de datos pasados 30 días: hay que migrar a un plan de pago o recrearla antes (comprobar la política vigente en Render).

## 6. Comprobación

1. `GET /api/estado` devuelve `{ "ok": true }`.
2. Importar el entorno `incidenciapps_env_produccion.json`, poner en `baseurl` la URL de la API y ejecutar la colección de Thunder Client (*Run All*) tras un `npm run seed`.
3. Abrir el frontend, iniciar sesión y ver el listado.

## 7. Vuelta atrás

- **Código:** en Render, *Events*, *Rollback* al despliegue anterior; o volver a la etiqueta anterior de `master` (`git checkout v0.3`) y redesplegar.
- **Datos:** restaurar la última copia con `psql "$DATABASE_URL" < copia-AAAA-MM-DD.sql`.
- Si el fallo es de configuración, corregir la variable en *Environment* (Render reinicia el servicio solo).

## Seguridad en producción

HTTPS lo pone Render. `FRONTEND_URL` debe ser exactamente el origen del frontend: es lo único que permite CORS. Nunca se sube `.env`; si se subiera, hay que cambiar `JWT_SECRET` y la contraseña de la base de datos.
