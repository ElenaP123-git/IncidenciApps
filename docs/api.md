# API de IncidenciApps

Base URL en local: `http://localhost:3000`. Todas las respuestas son JSON y los errores siempre tienen el formato `{ "error": "mensaje" }`.

**Autenticación (Sprint 3).** Salvo registro, login y `/api/estado`, todas las rutas exigen la cabecera `Authorization: Bearer <token>`. El token se obtiene en `POST /api/auth/login`, dura 2 horas y lleva el `id`, el `rol` y el `cif` de la empresa del usuario. **La empresa y el creador de una incidencia salen siempre del token**, nunca del cuerpo de la petición (RN-01).

Códigos de error comunes: **401** sin token, token falso o caducado · **403** con sesión pero sin permiso para esa acción · **404** el recurso no existe *o es de otra empresa* · **409** conflicto (email o nombre repetido, recurso en uso, cambio simultáneo).

## Tabla de permisos

| Acción | Sin sesión | Trabajador | Técnico | Administrador |
|---|---|---|---|---|
| Registrarse e iniciar sesión | Sí | — | — | — |
| Ver incidencias | No (401) | Solo las suyas | Todas las de su empresa | Todas las de su empresa |
| Crear incidencia (RN-03) | No (401) | Sí | No (403) | No (403) |
| Editar título, descripción, tipo, prioridad | No (401) | Solo las suyas y mientras están `pendiente` | No (403) | Sí |
| Autoasignarse una incidencia libre | No (401) | No (403) | Sí | Sí |
| Cambiar estado (RN-05) | No (401) | No (403) | Solo en las que tiene asignadas | Sí |
| Asignar a otro técnico | No (401) | No (403) | No (403) | Sí |
| Borrar incidencia | No (401) | No (403) | No (403) | Sí |
| Ver tipos de incidencia | No (401) | Sí | Sí | Sí |
| Crear, renombrar o borrar tipos | No (401) | No (403) | No (403) | Sí |
| Ver y escribir comentarios | No (401) | En sus incidencias | En las de su empresa | En las de su empresa |
| Editar un comentario | No (401) | Solo el autor | Solo el autor | Solo el autor |
| Borrar un comentario | No (401) | Solo el autor | Solo el autor | Cualquiera |
| Ver las incidencias de un usuario | No (401) | Solo las suyas | Solo las suyas | Las de cualquiera de su empresa |

Un administrador o técnico de una empresa nunca ve ni modifica datos de otra (RN-01): recibe 404.

---

# AUTENTICACIÓN

| Método | Ruta | Quién | Qué hace | Respuestas |
|---|---|---|---|---|
| POST | `/api/auth/registro` | Público | Crea un usuario con la contraseña cifrada (bcrypt) y rol `trabajador` | 201, 400 datos incompletos, 404 empresa inexistente, 409 email repetido |
| POST | `/api/auth/login` | Público | Comprueba email y contraseña y devuelve `{ token, usuario }` | 200, 400, 401 credenciales incorrectas |
| GET | `/api/auth/yo` | Con sesión | Datos del usuario del token (nunca la contraseña) | 200, 401 |

```json
// POST /api/auth/registro
{ "cif_empresa": "B41100001", "nombre": "Ana", "email": "ana@empresa.es", "password": "minimo8caracteres" }
// POST /api/auth/login
{ "email": "laura.gomez@talleresnorte.example", "password": "Prueba1234" }
```

El rol lo decide siempre el servidor: nadie puede registrarse como técnico o administrador (RN-02). Los técnicos y administradores de prueba salen del `seed`.

---

# INCIDENCIAS (entidad principal)

| Método | Ruta | Quién | Qué hace | Respuestas | Reglas |
|---|---|---|---|---|---|
| GET | `/api/incidencias` | Con sesión | Lista las de la empresa del token (con `tipo_nombre`, `creador_nombre`, `tecnico_nombre`). El trabajador solo ve las suyas | 200, 401 | RN-01 |
| GET | `/api/incidencias/:id` | Con sesión | Detalle | 200, 400, 401, 403, 404 | RN-01 |
| GET | `/api/usuarios/:id/incidencias` | El propio usuario o admin | Incidencias creadas por ese usuario | 200, 401, 403, 404 | RN-01 |
| POST | `/api/incidencias` | Trabajador | Crea una incidencia `pendiente` | 201, 400, 401, 403 | RN-01, RN-03 |
| PUT | `/api/incidencias/:id` | Según la tabla | Modifica título, descripción, tipo, prioridad, estado o técnico | 200, 400, 401, 403, 404, 409 | RN-01, RN-04, RN-05, RN-06 |
| DELETE | `/api/incidencias/:id` | Administrador | Elimina la incidencia y sus comentarios | 200, 401, 403, 404 | RN-01 |

POST: obligatorios `tipo`, `titulo` (máx. 150) y `descripcion`; `prioridad` opcional (`media` por defecto). **Ya no se envían `cif_empresa` ni `creador`.**

```json
{ "tipo": 1, "titulo": "Monitor sin imagen", "descripcion": "El monitor del puesto 4 no da señal.", "prioridad": "alta" }
```

PUT: cualquier combinación de `titulo`, `descripcion`, `tipo`, `prioridad`, `estado`, `tecnico` (al menos uno). Para autoasignarse un técnico envía `{ "tecnico": <su id> }` y el estado pasa solo a `en_proceso`. Valores válidos: `prioridad` = `baja`, `media`, `alta`, `critica`; `estado` = `pendiente`, `en_proceso`, `resuelta`.

## Reglas de negocio en el servidor

| Regla | Qué comprueba | Respuesta si no se cumple |
|---|---|---|
| RN-01 Multi-tenant | La empresa sale del token; el tipo y el técnico deben ser de esa empresa; lo de otra empresa responde 404 | 400 `... (RN-01)` o 404 |
| RN-02 Un rol por usuario | El rol es un único campo y el registro público siempre crea `trabajador` | — |
| RN-03 Creación | Solo el rol `trabajador` crea incidencias | 403 |
| RN-04 Asignación | Solo se asigna a un usuario con rol `tecnico` | 400 `... (RN-04)` |
| RN-05 Cierre | Solo el técnico asignado o un administrador cambian el estado | 403 |
| RN-06 Coherencia estado/técnico | Sin técnico solo `pendiente`; con técnico no puede estar `pendiente` | 400 `... (RN-06)` |

Si dos técnicos se asignan la misma incidencia a la vez, el segundo recibe **409** «La incidencia ha cambiado mientras la editabas» (CU-04, flujo 3a).

---

# TIPOS DE INCIDENCIA (entidad relacionada)

| Método | Ruta | Quién | Qué hace | Respuestas |
|---|---|---|---|---|
| GET | `/api/tipos-incidencia` | Con sesión | Lista los tipos de la empresa | 200, 401 |
| GET | `/api/tipos-incidencia/:id` | Con sesión | Un tipo | 200, 400, 401, 404 |
| POST | `/api/tipos-incidencia` | Administrador | Crea un tipo `{ "nombre": "Licencias" }` | 201, 400, 401, 403, 409 nombre repetido |
| PUT | `/api/tipos-incidencia/:id` | Administrador | Renombra | 200, 400, 401, 403, 404, 409 |
| DELETE | `/api/tipos-incidencia/:id` | Administrador | Borra un tipo si ninguna incidencia lo usa | 200, 401, 403, 404, 409 en uso |

# COMENTARIOS (entidad relacionada)

| Método | Ruta | Quién | Qué hace | Respuestas |
|---|---|---|---|---|
| GET | `/api/incidencias/:id/comentarios` | Quien ve la incidencia | Hilo con `autor_nombre` y `autor_rol` (JOIN con usuario) | 200, 401, 403, 404 |
| POST | `/api/incidencias/:id/comentarios` | Quien ve la incidencia | Añade `{ "texto": "..." }` (máx. 2000); el autor es el del token | 201, 400, 401, 403, 404 |
| PUT | `/api/comentarios/:id` | Autor | Edita el texto | 200, 400, 401, 403, 404 |
| DELETE | `/api/comentarios/:id` | Autor o administrador | Borra | 200, 401, 403, 404 |

# Resto de errores

| Código | Cuándo | Ejemplo |
|---|---|---|
| 400 | Faltan datos, un valor no es válido, el id no es un número, el JSON está mal formado o se incumple una regla | `{ "error": "titulo es obligatorio" }` |
| 500 | Fallo inesperado; el detalle solo sale en la terminal del servidor | `{ "error": "Error interno del servidor" }` |

---

# Pendientes (solo diseñado, se programa en los siguientes sprints)

Quedan por programar la gestión de usuarios por el administrador y las empresas.

# CRUD USUARIOS
| Método | Ruta | Qué hace | Devuelve |
| --- | --- | --- | --- |
| GET | `/api/usuarios/:id` | Muestra los datos de un usuario concreto. | 200 o 404 |
| POST | `/api/usuarios` | Registra un nuevo usuario asociado a una empresa. | 201 o 400 |
| PUT | `/api/usuarios/:id` | Modifica los datos de un usuario, como nombre, email o rol. | 200, 400 o 404 |
| DELETE | `/api/usuarios/:id` | Elimina un usuario del sistema. | 200 o 404 |


# CRUD EMPRESA


| Método | Ruta | Qué hace | Devuelve |
| --- | --- | --- | --- |
| GET | `/api/empresas` | Lista todas las empresas registradas. | 200 + lista |
| GET | `/api/empresas/:cif` | Muestra los datos de una empresa concreta. | 200 o 404 |
| GET | `/api/empresas/:cif/usuarios` | Lista los usuarios registrados en la empresa. | 200 + lista
| POST | `/api/empresas` | Registra una nueva empresa en el sistema. | 201 o 400 |
| PUT | `/api/empresas/:cif` | Modifica los datos de una empresa, como su nombre. | 200, 400 o 404 |
| DELETE | `/api/empresas/:cif` | Elimina una empresa del sistema si no tiene registros asociados. | 200 o 404 |
