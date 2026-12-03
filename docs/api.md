# API de IncidenciApps

Base URL en local: `http://localhost:3000`. Todas las respuestas son JSON.
Los errores siempre tienen el mismo formato: `{ "error": "mensaje" }`.

En el Sprint 2 solo está programado el CRUD de incidencias, que es la entidad principal.
El resto de entidades están diseñadas más abajo y se harán en los siguientes sprints.

---

# CRUD INCIDENCIAS (entidad principal, ya programado)

| Método | Ruta | Qué hace | Devuelve | Reglas de negocio que valida |
|--------|------|----------|----------|------|
| GET    | `/api/incidencias?cif_empresa=B41100001` | Lista las incidencias de una empresa (`cif_empresa` obligatorio) | 200 + lista, 400 si falta `cif_empresa` | RN-01 (solo ve las de su empresa) |
| GET    | `/api/incidencias/:id` | Muestra los detalles de una incidencia | 200, 400 (id no válido) o 404 | Ninguna |
| POST   | `/api/incidencias` | Crea una incidencia en estado `pendiente` | 201 o 400 | RN-01, RN-03 |
| PUT    | `/api/incidencias/:id` | Modifica título, descripción, tipo, prioridad, estado o técnico (basta con enviar los campos que cambian) | 200, 400 o 404 | RN-01, RN-04, RN-06 |
| DELETE | `/api/incidencias/:id` | Elimina una incidencia | 200 `{ "mensaje": "Incidencia eliminada" }` o 404 | Ninguna |

## Cuerpo de POST

```json
{
  "cif_empresa": "B41100001",
  "creador": 3,
  "tipo": 1,
  "titulo": "Monitor sin imagen",
  "descripcion": "El monitor del puesto 4 no da señal.",
  "prioridad": "alta"
}
```

Obligatorios: `cif_empresa`, `creador`, `tipo`, `titulo` (máx. 150) y `descripcion`. `prioridad` es opcional (por defecto `media`).
Valores válidos: `prioridad` = `baja`, `media`, `alta`, `critica`; `estado` = `pendiente`, `en_proceso`, `resuelta`.

## Cuerpo de PUT

Cualquier combinación de `titulo`, `descripcion`, `tipo`, `prioridad`, `estado`, `tecnico` (al menos uno). `tecnico: null` quita al técnico.
Ejemplo para asignarse una incidencia: `{ "tecnico": 2 }` (el estado pasa solo a `en_proceso`).

## Reglas de negocio programadas en el servidor

Están en `backend/services/incidencias.service.js` (no en el controlador) y se comprueban aunque el frontend ya valide.

| Regla | Qué comprueba la API | Rutas | Respuesta si no se cumple |
|---|---|---|---|
| RN-01 Multi-tenant | El creador, el tipo y el técnico pertenecen a la empresa de la incidencia | POST, PUT | 400 `... no pertenece a la empresa ... (RN-01)` |
| RN-03 Creación de tickets | Solo un usuario con rol `trabajador` puede crear incidencias | POST | 400 `Solo un usuario con rol trabajador puede crear incidencias (RN-03)` |
| RN-04 Asignación | Solo se asigna a un usuario con rol `tecnico` | PUT | 400 `Una incidencia solo puede asignarse a un usuario con rol técnico (RN-04)` |
| RN-06 Coherencia estado/técnico (regla nueva, falta añadirla a la propuesta) | Sin técnico solo puede estar `pendiente`; con técnico no puede estar `pendiente` | PUT | 400 `... (RN-06)` |

Pendiente para el Sprint 3 (necesita saber quién está logueado): RN-02 (un rol por usuario) y RN-05 (solo un técnico o un administrador marca la incidencia como resuelta).

## Errores

| Código | Cuándo | Ejemplo |
|---|---|---|
| 200 / 201 | Todo bien (201 al crear) | el objeto o la lista |
| 400 | Faltan datos, un valor no es válido, el id no es un número, el JSON está mal formado o se incumple una regla | `{ "error": "titulo es obligatorio" }` |
| 404 | La incidencia o la ruta no existe | `{ "error": "Incidencia no encontrada" }` |
| 500 | Fallo inesperado; el detalle solo sale en la terminal del servidor | `{ "error": "Error interno del servidor" }` |

Los códigos 401 y 403 (sin sesión / sin permiso) llegan en el Sprint 3 con el inicio de sesión.

---

# Pendientes (solo diseñado, se programa en los siguientes sprints)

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


# CRUD COMENTARIOS


| Método | Ruta | Qué hace | Devuelve |
| --- | --- | --- | --- |
| GET | `/api/comentarios` | Lista los comentarios registrados. | 200 + lista |
| GET | `/api/comentarios/:id` | Muestra un comentario concreto. | 200 o 404 |
| POST | `/api/comentarios` | Crea un comentario asociado a una incidencia y a un usuario autor. | 201 o 400 |
| PUT | `/api/comentarios/:id` | Modifica el texto de un comentario. | 200, 400 o 404 |
| DELETE | `/api/comentarios/:id` | Elimina un comentario registrado. | 200 o 404 |


# CRUD TIPO INCIDENCIAS


| Método | Ruta | Qué hace | Devuelve
| --- | --- | --- | --- |
| GET | `/api/tipos-incidencia` | Lista todos los tipos de incidencias de la empresa. | 200 + lista |
| GET | `/api/tipos-incidencia/:id` | Muestra los datos de un tipo de incidencia concreto. | 200 o 404 |
| POST | `/api/tipos-incidencia` | Crea un nuevo tipo de incidencia asociado a una empresa. | 201 o 400 |
| PUT | `/api/tipos-incidencia/:id` | Modifica el nombre de un tipo de incidencia. | 200, 400 o 404 |
| DELETE | `/api/tipos-incidencia/:id` | Elimina un tipo de incidencia si no está siendo utilizado. | 200 o 404 |
