// Ejecuta la colección de Thunder Client contra la API (equivale a "Run All"). Uso: node tools/ejecutar_coleccion.js [baseurl]
const col = require('../docs/pruebas/incidenciapps_collection.json');
const vars = { baseurl: process.argv[2] || 'http://localhost:3000', tokenFalso: 'abc.def.ghi' };
const sub = (s) => String(s).replace(/{{(\w+)}}/g, (_, k) => vars[k] ?? '');
const get = (o, ruta) => ruta.split('.').slice(1).reduce((a, k) => a?.[k], o.json);
const orden = new Map(col.folders.map((f) => [f._id, f.sortNum]));
const reqs = [...col.requests].sort((a, b) => orden.get(a.containerId) - orden.get(b.containerId) || a.sortNum - b.sortNum);

(async () => {
  let fallos = 0;
  for (const q of reqs) {
    const h = { 'Content-Type': 'application/json' };
    if (q.auth) h.Authorization = 'Bearer ' + sub(q.auth.bearer);
    const res = await fetch(sub(q.url), { method: q.method, headers: h, body: q.body ? sub(q.body.raw.join('\n')) : undefined });
    const texto = await res.text(); let json; try { json = JSON.parse(texto); } catch {}
    const malos = [];
    for (const t of q.tests) {
      const v = t.type === 'json-query' ? get({ json }, t.custom) : undefined;
      if (t.type === 'res-code' && String(res.status) !== t.value) malos.push(`código ${res.status}, esperaba ${t.value}`);
      if (t.type === 'set-env-var') vars[t.value.replace(/[{}]/g, '')] = get({ json }, t.custom);
      if (t.type === 'json-query') {
        const ok = t.action === 'equal' ? String(v) === t.value : t.action === 'contains' ? String(v).includes(t.value)
          : t.action === 'exists' ? v !== undefined : t.action === 'istype' ? (t.value === 'array' ? Array.isArray(v) : typeof v === t.value) : false;
        if (!ok) malos.push(`${t.custom} ${t.action} ${t.value} (fue ${JSON.stringify(v)})`);
      }
    }
    fallos += malos.length ? 1 : 0;
    console.log(malos.length ? '✗' : '✓', q.name, malos.length ? '\n    ' + malos.join('; ') + '\n    ' + texto.slice(0, 160) : '');
  }
  console.log(`\n${reqs.length - fallos}/${reqs.length} peticiones correctas`);
  process.exit(fallos ? 1 : 0);
})();
