"""Genera docs/pruebas/incidenciapps_collection.json (colección de Thunder Client).
Uso: python3 tools/generar_coleccion.py   (opcional: solo sirve para regenerar el JSON)"""
import json, uuid, datetime

COL = "b919b8b9-f747-4cb0-b9fb-7d4452697e9e"
F = {n: str(uuid.uuid5(uuid.NAMESPACE_DNS, "incidenciapps." + n)) for n in ["Auth", "Sistema", "Incidencias", "Tipos", "Comentarios"]}
reqs, n = [], 0

def t(code=None, **q):
    tests = [{"type": "res-code", "custom": "", "action": "equal", "value": str(code)}] if code else []
    for campo, (accion, valor) in q.items():
        tests.append({"type": "json-query", "custom": campo.replace("__", "."), "action": accion, "value": str(valor)})
    return tests

def r(folder, nombre, metodo, ruta, tests, token=None, body=None):
    global n
    n += 10000
    x = {"_id": str(uuid.uuid5(uuid.NAMESPACE_DNS, nombre)), "colId": COL, "containerId": F[folder],
         "name": nombre, "url": "{{baseurl}}" + ruta, "method": metodo, "sortNum": n,
         "created": "2026-12-21T10:00:00.000Z", "modified": "2026-12-21T10:00:00.000Z", "headers": [], "tests": tests}
    if token: x["auth"] = {"type": "bearer", "bearer": "{{%s}}" % token}
    if body is not None:
        x["body"] = {"type": "json", "raw": body.split("\n") if "\n" in body else [body], "form": []}
    reqs.append(x)

def login(nombre, email, var):
    r("Auth", nombre, "POST", "/api/auth/login",
      t(200, json__token=("exists", "")) + [{"type": "set-env-var", "custom": "json.token", "action": "setto", "value": "{{%s}}" % var}],
      body=json.dumps({"email": email, "password": "Prueba1234"}))

login("OK - Login trabajador", "laura.gomez@talleresnorte.example", "token")
login("OK - Login técnico", "carlos.ruiz@talleresnorte.example", "tokenTecnico")
login("OK - Login administrador", "isabel.vega@talleresnorte.example", "tokenAdmin")
login("OK - Login administrador de otra empresa", "raul.benitez@distlevante.example", "tokenOtra")
r("Auth", "ERROR - Login con contraseña incorrecta (401)", "POST", "/api/auth/login",
  t(401, json__error=("contains", "incorrectos")), body='{"email":"laura.gomez@talleresnorte.example","password":"mala"}')
r("Auth", "OK - Registro de usuario nuevo (rol trabajador)", "POST", "/api/auth/registro",
  t(201, json__rol=("equal", "trabajador")),
  body='{"cif_empresa":"B41100001","nombre":"Nuevo Usuario","email":"nuevo@talleresnorte.example","password":"Prueba1234"}')
r("Auth", "ERROR - Registro con email repetido (409)", "POST", "/api/auth/registro",
  t(409, json__error=("contains", "email")),
  body='{"cif_empresa":"B41100001","nombre":"Otra Laura","email":"laura.gomez@talleresnorte.example","password":"Prueba1234"}')
r("Auth", "ERROR - Registro con datos incompletos (400)", "POST", "/api/auth/registro", t(400), body='{"email":"a@b.es"}')
r("Auth", "OK - Datos del usuario de la sesión", "GET", "/api/auth/yo",
  t(200, json__email=("equal", "laura.gomez@talleresnorte.example")), "token")
r("Auth", "ERROR - Datos de la sesión sin token (401)", "GET", "/api/auth/yo", t(401))

r("Sistema", "OK - Estado de la API", "GET", "/api/estado", t(200, json__ok=("equal", "true")))

I = "Incidencias"
r(I, "ERROR - Listar sin sesión (401)", "GET", "/api/incidencias", t(401))
r(I, "ERROR - Token falso (401)", "GET", "/api/incidencias", t(401), "tokenFalso")
r(I, "OK - Listar incidencias (trabajador: solo las suyas)", "GET", "/api/incidencias", t(200, json=("istype", "array")), "token")
r(I, "OK - Incidencia por id (1)", "GET", "/api/incidencias/1",
  t(200, json__titulo=("equal", "Elevador del taller 2 averiado")), "token")
r(I, "ERROR - Incidencia de otra empresa (404, RN-01)", "GET", "/api/incidencias/4", t(404), "token")
r(I, "ERROR - Id no numérico (400)", "GET", "/api/incidencias/abc", t(400, json__error=("contains", "número entero")), "token")
r(I, "ERROR - Incidencia inexistente (404)", "GET", "/api/incidencias/999", t(404, json__error=("contains", "no encontrada")), "token")
nueva = '{"tipo":1,"titulo":"Monitor sin imagen","descripcion":"El monitor del puesto 4 no da señal.","prioridad":"alta"}'
r(I, "OK - Crear incidencia (trabajador)", "POST", "/api/incidencias",
  t(201, json__estado=("equal", "pendiente"), json__creador=("equal", "3")), "token", nueva)
r(I, "ERROR - Crear sin sesión (401)", "POST", "/api/incidencias", t(401), body=nueva)
r(I, "ERROR - Crear siendo técnico (403, RN-03)", "POST", "/api/incidencias", t(403), "tokenTecnico", nueva)
r(I, "ERROR - Crear sin título (400)", "POST", "/api/incidencias",
  t(400, json__error=("contains", "titulo es obligatorio")), "token", '{"tipo":1,"descripcion":"Sin título"}')
r(I, "ERROR - Prioridad no válida (400)", "POST", "/api/incidencias",
  t(400, json__error=("contains", "prioridad")), "token", nueva.replace("alta", "urgentisima"))
r(I, "ERROR - Tipo de otra empresa (400, RN-01)", "POST", "/api/incidencias",
  t(400, json__error=("contains", "RN-01")), "token", nueva.replace('"tipo":1', '"tipo":3'))
r(I, "ERROR - JSON mal formado (400)", "POST", "/api/incidencias",
  t(400, json__error=("equal", "JSON mal formado")), "token", '{"titulo":')
r(I, "OK - Técnico se autoasigna la incidencia 3 (pasa a en_proceso)", "PUT", "/api/incidencias/3",
  t(200, json__tecnico=("equal", "2"), json__estado=("equal", "en_proceso")), "tokenTecnico", '{"tecnico":2}')
r(I, "ERROR - Técnico edita el título (403)", "PUT", "/api/incidencias/3", t(403), "tokenTecnico", '{"titulo":"Otro"}')
r(I, "OK - Técnico marca como resuelta (RN-05)", "PUT", "/api/incidencias/3",
  t(200, json__estado=("equal", "resuelta")), "tokenTecnico", '{"estado":"resuelta"}')
r(I, "ERROR - Trabajador intenta resolver (403, RN-05)", "PUT", "/api/incidencias/1", t(403), "token", '{"estado":"resuelta"}')
r(I, "ERROR - Trabajador edita incidencia ya en proceso (403)", "PUT", "/api/incidencias/1", t(403), "token", '{"titulo":"Cambio"}')
r(I, "OK - Administrador cambia la prioridad", "PUT", "/api/incidencias/1",
  t(200, json__prioridad=("equal", "critica")), "tokenAdmin", '{"prioridad":"critica"}')
r(I, "ERROR - Asignar a quien no es técnico (400, RN-04)", "PUT", "/api/incidencias/3",
  t(400, json__error=("contains", "RN-04")), "tokenAdmin", '{"tecnico":3}')
r(I, "ERROR - Técnico de otra empresa (400, RN-01)", "PUT", "/api/incidencias/3",
  t(400, json__error=("contains", "RN-01")), "tokenAdmin", '{"tecnico":5}')
r(I, "ERROR - Resolver sin técnico (400, RN-06)", "PUT", "/api/incidencias/13",
  t(400, json__error=("contains", "RN-06")), "tokenAdmin", '{"estado":"resuelta"}')
r(I, "ERROR - Sin campos a modificar (400)", "PUT", "/api/incidencias/1",
  t(400, json__error=("contains", "al menos un campo")), "tokenAdmin", "{}")
r(I, "ERROR - Modificar incidencia inexistente (404)", "PUT", "/api/incidencias/999", t(404), "tokenAdmin", '{"prioridad":"alta"}')
r(I, "ERROR - Administrador de otra empresa (404, RN-01)", "PUT", "/api/incidencias/1", t(404), "tokenOtra", '{"prioridad":"baja"}')
r(I, "OK - Incidencias de un usuario: las suyas", "GET", "/api/usuarios/3/incidencias", t(200, json=("istype", "array")), "token")
r(I, "ERROR - Pedir las incidencias de otro usuario (403)", "GET", "/api/usuarios/2/incidencias", t(403), "token")
r(I, "OK - Administrador pide las de un trabajador", "GET", "/api/usuarios/3/incidencias", t(200), "tokenAdmin")
r(I, "ERROR - Borrar siendo trabajador (403)", "DELETE", "/api/incidencias/13", t(403), "token")
r(I, "ERROR - Borrar siendo técnico (403)", "DELETE", "/api/incidencias/13", t(403), "tokenTecnico")
r(I, "OK - Borrar siendo administrador", "DELETE", "/api/incidencias/13", t(200, json__mensaje=("contains", "eliminada")), "tokenAdmin")
r(I, "OK - La incidencia borrada ya no existe", "GET", "/api/incidencias/13", t(404), "tokenAdmin")
r(I, "ERROR - Borrar inexistente (404)", "DELETE", "/api/incidencias/999", t(404), "tokenAdmin")

T = "Tipos"
r(T, "OK - Listar tipos de la empresa", "GET", "/api/tipos-incidencia", t(200, json=("istype", "array")), "token")
r(T, "ERROR - Crear tipo siendo trabajador (403)", "POST", "/api/tipos-incidencia", t(403), "token", '{"nombre":"Licencias"}')
r(T, "OK - Crear tipo siendo administrador", "POST", "/api/tipos-incidencia", t(201, json__nombre=("equal", "Licencias")), "tokenAdmin", '{"nombre":"Licencias"}')
r(T, "ERROR - Tipo duplicado (409)", "POST", "/api/tipos-incidencia", t(409), "tokenAdmin", '{"nombre":"licencias"}')
r(T, "ERROR - Tipo sin nombre (400)", "POST", "/api/tipos-incidencia", t(400), "tokenAdmin", "{}")
r(T, "OK - Renombrar tipo", "PUT", "/api/tipos-incidencia/11", t(200, json__nombre=("equal", "Licencias de software")), "tokenAdmin", '{"nombre":"Licencias de software"}')
r(T, "ERROR - Tipo de otra empresa (404, RN-01)", "PUT", "/api/tipos-incidencia/3", t(404), "tokenAdmin", '{"nombre":"Hack"}')
r(T, "ERROR - Borrar tipo con incidencias (409)", "DELETE", "/api/tipos-incidencia/1", t(409), "tokenAdmin")
r(T, "OK - Borrar tipo sin uso", "DELETE", "/api/tipos-incidencia/11", t(200), "tokenAdmin")

C = "Comentarios"
r(C, "OK - Listar comentarios de una incidencia (con nombre del autor)", "GET", "/api/incidencias/1/comentarios",
  t(200, json=("istype", "array"), json__0__autor_nombre=("equal", "Carlos Ruiz Ortega")), "token")
r(C, "ERROR - Comentarios sin sesión (401)", "GET", "/api/incidencias/1/comentarios", t(401))
r(C, "OK - Comentar siendo trabajador", "POST", "/api/incidencias/1/comentarios", t(201, json__autor=("equal", "3")), "token", '{"texto":"Gracias, avisadme cuando llegue el kit."}')
r(C, "ERROR - Comentario vacío (400)", "POST", "/api/incidencias/1/comentarios", t(400, json__error=("contains", "texto")), "token", '{"texto":"  "}')
r(C, "ERROR - Comentar en incidencia de otra empresa (404)", "POST", "/api/incidencias/1/comentarios", t(404), "tokenOtra", '{"texto":"Hola"}')
r(C, "ERROR - Editar comentario ajeno (403)", "PUT", "/api/comentarios/1", t(403), "token", '{"texto":"Editado"}')
r(C, "OK - Editar comentario propio", "PUT", "/api/comentarios/2", t(200, json__texto=("equal", "Editado")), "token", '{"texto":"Editado"}')
r(C, "OK - Borrar comentario propio", "DELETE", "/api/comentarios/2", t(200), "token")
r(C, "ERROR - Trabajador borra comentario ajeno (403)", "DELETE", "/api/comentarios/3", t(403), "token")
r(C, "OK - Administrador borra cualquier comentario", "DELETE", "/api/comentarios/3", t(200), "tokenAdmin")

folders = [{"_id": F[k], "name": k, "containerId": "", "created": "2026-12-21T10:00:00.000Z", "sortNum": 10000 * (i + 1)}
           for i, k in enumerate(["Auth", "Sistema", "Incidencias", "Tipos", "Comentarios"])]
json.dump({"clientName": "Thunder Client", "collectionName": "Incidenciapps", "collectionId": COL,
           "dateExported": datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat() + "Z", "version": "1.4", "folders": folders, "requests": reqs},
          open("docs/pruebas/incidenciapps_collection.json", "w"), indent=4, ensure_ascii=False)
for nombre, base in [("local", "http://localhost:3000"), ("produccion", "https://CAMBIAR-por-la-url-de-Render.onrender.com")]:
    json.dump({"clientName": "Thunder Client", "environmentName": "pruebas" + nombre if nombre == "local" else nombre,
               "environmentId": str(uuid.uuid5(uuid.NAMESPACE_DNS, nombre)), "dateExported": "2026-12-21T10:00:00.000Z", "version": "1.2",
               "variables": [{"name": "baseurl", "value": base}] + [{"name": v, "value": ""} for v in ["token", "tokenTecnico", "tokenAdmin", "tokenOtra"]]},
              open(f"docs/pruebas/incidenciapps_env_{nombre}.json", "w"), indent=4, ensure_ascii=False)
print(len(reqs), "peticiones")
