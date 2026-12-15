// Tests unitarios añadidos (NOTAS-3): casos límite y errores de las funciones de cálculo
const { media, aprobado, calificacion } = require('../src/notas');

describe('media', () => {
  test('redondea a dos decimales', () => {
    expect(media([5, 6, 6])).toBe(5.67);
  });

  test('acepta los extremos de la escala (0 y 10)', () => {
    expect(media([0, 10])).toBe(5);
  });

  test('falla con una lista vacía', () => {
    expect(() => media([])).toThrow('Hace falta al menos una nota');
  });

  test('falla si no recibe una lista', () => {
    expect(() => media('5,7')).toThrow('Hace falta al menos una nota');
  });

  test('falla si alguna nota está fuera de 0 a 10', () => {
    expect(() => media([5, 11])).toThrow('La nota debe ser un número entre 0 y 10');
  });
});

describe('aprobado', () => {
  test('un 5 justo es un aprobado', () => {
    expect(aprobado(5)).toBe(true);
  });

  test('rechaza valores que no son números', () => {
    expect(() => aprobado(NaN)).toThrow('La nota debe ser un número entre 0 y 10');
  });
});

describe('calificacion', () => {
  test.each([
    [0, 'Suspenso'],
    [4.99, 'Suspenso'],
    [5, 'Aprobado'],
    [6, 'Bien'],
    [7, 'Notable'],
    [8.99, 'Notable'],
    [9, 'Sobresaliente'],
    [10, 'Sobresaliente'],
  ])('%p es %p', (nota, esperado) => {
    expect(calificacion(nota)).toBe(esperado);
  });

  test('rechaza notas negativas', () => {
    expect(() => calificacion(-1)).toThrow('La nota debe ser un número entre 0 y 10');
  });
});