// Test de integración (NOTAS-3): levanta el servidor HTTP real y prueba las rutas
const server = require('../src/server');

let baseUrl;

beforeAll((done) => {
  // Puerto 0: el sistema asigna uno libre, así no choca con otro proceso ni con el pipeline
  server.listen(0, () => {
    baseUrl = `http://localhost:${server.address().port}`;
    done();
  });
});

afterAll((done) => {
  // Cerramos la conexión para que Jest pueda terminar
  server.close(done);
});

async function pedir(ruta, opciones) {
  const respuesta = await fetch(baseUrl + ruta, opciones);
  return { estado: respuesta.status, cuerpo: await respuesta.json() };
}

test('GET / devuelve el mensaje de bienvenida', async () => {
  const { estado, cuerpo } = await pedir('/');
  expect(estado).toBe(200);
  expect(cuerpo).toEqual({ mensaje: 'API de notas CESA7000' });
});

test('GET /media calcula la media y si está aprobado', async () => {
  const { estado, cuerpo } = await pedir('/media?notas=5,7,9');
  expect(estado).toBe(200);
  expect(cuerpo).toEqual({ media: 7, aprobado: true });
});

test('GET /calificacion devuelve la calificación', async () => {
  const { estado, cuerpo } = await pedir('/calificacion?nota=7.5');
  expect(estado).toBe(200);
  expect(cuerpo).toEqual({ nota: 7.5, calificacion: 'Notable' });
});

test.each([
  ['/media', 'lista vacía'],
  ['/media?notas=5,abc', 'texto en lugar de número'],
  ['/media?notas=5,11', 'nota fuera de rango'],
  ['/calificacion', 'falta la nota'],
  ['/calificacion?nota=6,5', 'decimal con coma'],
])('GET %s responde 400 (%s)', async (ruta) => {
  const { estado, cuerpo } = await pedir(ruta);
  expect(estado).toBe(400);
  expect(cuerpo).toHaveProperty('error');
});

test('una ruta que no existe responde 404', async () => {
  const { estado } = await pedir('/no-existe');
  expect(estado).toBe(404);
});

test('un método distinto de GET responde 405', async () => {
  const { estado } = await pedir('/media?notas=5', { method: 'POST' });
  expect(estado).toBe(405);
});