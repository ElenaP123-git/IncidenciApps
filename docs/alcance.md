# Alcance del producto mínimo viable (PMV), IncidenciApps

Equipo 3, Elena y Jesús, 2.º DAM. Documento del Sprint 2.

> Las fechas de los objetivos 1 y 3 son una propuesta: ajustadlas al calendario real del proyecto.

## 1. Tres objetivos medibles

| Objetivo | Cómo se mide | Fecha |
|---|---|---|
| Un trabajador puede registrar una incidencia desde el navegador sin ayuda | Prueba con 5 usuarios: cada uno crea una incidencia (tipo, prioridad, título y descripción) en menos de 1 minuto | Final del proyecto (Sprint 4) |
| La API cumple todas las reglas de negocio | 100 % de los tests de la colección de Thunder Client en verde (`docs/pruebas/`), ejecutando `npm run reset-db` antes | Cada sprint |
| Un administrador adapta la aplicación a su empresa sin llamar al equipo | Crea 3 tipos de incidencia propios y da de alta a un técnico en menos de 5 minutos desde el panel | Final del proyecto (Sprint 4) |

## 2. Qué entra y qué no (MoSCoW)

| Debe tener (Must) | Debería tener (Should) | Podría tener (Could) | No tendrá en este proyecto (Won't) |
|---|---|---|---|
| Registro de usuario e inicio de sesión (JWT + bcrypt), hecho en el Sprint 3 | Adjuntar una imagen a la incidencia (máx. 5 MB) | Modo oscuro | Pasarela de pago / modelo Freemium de pago |
| Roles: administrador, técnico y trabajador | Aviso por correo al técnico y al trabajador | Filtros y búsqueda avanzada de incidencias | App nativa para Android e iOS |
| CRUD de incidencias con sus reglas de negocio | Dashboard estadístico para el administrador | Exportar incidencias a CSV | Importar datos desde Jira, GLPI u otros sistemas |
| Tipos de incidencia propios de cada empresa | Prioridades personalizables por empresa | Tiempo estimado de respuesta (SLA) por prioridad | Chat en tiempo real entre trabajador y técnico |
| Autoasignación del técnico y cambio de estado | | | Varios idiomas |
| Comentarios en la incidencia | | | |
| Cada empresa solo ve sus datos (multi-tenant) | | | |

## 3. Definition of Done (DoD) del equipo

Una tarea está terminada cuando:

- El código está en `develop` mediante una Pull Request revisada y aprobada por el otro miembro del equipo, con al menos un comentario.
- Las peticiones de la tarea están en la colección de Thunder Client (`docs/pruebas/`), con un caso de error por ruta, y todos sus tests pasan (`npm run reset-db` y *Run All*).
- Las reglas de negocio se validan en el servidor, no solo en el frontend.
- `docs/api.md` y el README están actualizados (rutas, reglas de negocio y errores).
- No se sube ningún secreto: `.env` está en `.gitignore` y `.env.example` lleva solo los nombres de las variables.
- La tarjeta de Trello está en «Hecho».
- Funciona en el ordenador del otro compañero siguiendo solo el README.
- Los commits siguen la convención `feat:`, `fix:`, `test:`, `docs:`.

## 4. Cambios del Sprint 3

Para llegar al 19 de febrero pasan a la columna **Won't**: modo oscuro, exportar incidencias a CSV, filtros y búsqueda avanzada, SLA por prioridad y prioridades personalizables por empresa. El registro de una empresa nueva (alta de empresa con su primer administrador) tampoco entra: en el Sprint 3 el registro público crea trabajadores de una empresa existente y las empresas y administradores los carga el `seed`. Planificación en `docs/planificacion.md`.
