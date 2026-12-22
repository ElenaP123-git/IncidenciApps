const token = sessionStorage.getItem('token');
const estado = document.querySelector('#estado');
const ESTADOS = { pendiente: 'Pendiente', en_proceso: 'En proceso', resuelta: 'Resuelta' };
const PRIORIDADES = { baja: 'baja', media: 'media', alta: 'alta', critica: 'alta' };

function volverAlLogin() {
  sessionStorage.clear();
  location.replace('login.html');
}

// textContent en lugar de innerHTML: un título con <script> se ve como texto, no se ejecuta
function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto) elemento.textContent = texto;
  return elemento;
}

function tarjeta(i) {
  const articulo = crear('article', 'tarjeta');
  const cabecera = crear('div', 'tarjeta__identidad');
  cabecera.append(
    crear('span', `etiqueta etiqueta--${PRIORIDADES[i.prioridad]}`, `Prioridad ${i.prioridad === 'critica' ? 'crítica' : i.prioridad}`),
    crear('span', 'etiqueta', ESTADOS[i.estado])
  );
  const info = crear('div', 'tarjeta__info');
  info.append(crear('h2', 'tarjeta__nombre', i.titulo), crear('p', 'tarjeta__descripcion', i.descripcion));
  const fecha = new Date(i.fecha_creacion).toLocaleDateString('es-ES');
  const pie = crear('p', 'tarjeta__descripcion tarjeta__pie',
    `${i.tipo_nombre}. Creada por ${i.creador_nombre} el ${fecha}. Técnico: ${i.tecnico_nombre || 'sin asignar'}.`);
  articulo.append(cabecera, info, pie);
  return articulo;
}

async function cargar() {
  try {
    const res = await fetch(`${API}/incidencias`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.status === 401) return volverAlLogin();
    const json = await res.json();
    if (!res.ok) { estado.textContent = json.error; return; }
    document.querySelector('#lista').append(...json.map(tarjeta));
    estado.textContent = json.length ? '' : 'Todavía no hay incidencias.';
  } catch {
    estado.textContent = 'No se puede conectar con la API. Comprueba que está arrancada.';
  }
}

document.querySelector('#salir').addEventListener('click', volverAlLogin);

if (!token) {
  volverAlLogin();
} else {
  document.querySelector('#usuario').textContent = sessionStorage.getItem('nombre');
  cargar();
}
