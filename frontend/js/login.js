const form = document.querySelector('#form-login');
const error = document.querySelector('#error');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.textContent = '';
  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.email.value, password: form.password.value }),
    });
    const json = await res.json();
    if (!res.ok) {
      error.textContent = json.error; // el mensaje que manda la API
      return;
    }
    sessionStorage.setItem('token', json.token); // se borra al cerrar la pestaña
    sessionStorage.setItem('nombre', json.usuario.nombre);
    location.href = 'incidencias.html';
  } catch {
    error.textContent = 'No se puede conectar con la API. Comprueba que está arrancada.';
  }
});
