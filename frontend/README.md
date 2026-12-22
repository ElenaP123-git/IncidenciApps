# frontend

Interfaz de IncidenciApp y catálogo de componentes.

- `componentes.html`: catálogo con botones, campos, tarjeta y etiquetas. Se abre directamente en el navegador.
- `css/tokens.css`: colores, tipografía, radios y sombras de la guía de estilo de Figma.
- `css/componentes.css`: componentes reutilizables (`.btn`, `.campo`, `.tarjeta`, `.etiqueta`).
- `js/componentes.js`: mostrar/ocultar contraseña y validación de ejemplo.

Los valores marcados con `(*)` en `tokens.css` (error, desactivado, hover, foco) no existen en el Figma actual y hay que confirmarlos en el diseño.

## Pantallas conectadas a la API (Sprint 3)

- `login.html`: inicio de sesión. `incidencias.html`: listado protegido.
- La URL de la API está solo en `js/config.js`.
- Ábrelas con Live Server desde la carpeta `frontend/` en `http://127.0.0.1:5500/login.html` (debe coincidir con `FRONTEND_URL`).
