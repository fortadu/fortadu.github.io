// Rodar com: node testes.js
const calcular = require('./regras.js');
const assert = require('assert');
// [entrada, diárias, hóspedes, total, viajante], categoria Pleno
const casos = [
  ['2026-12-11',2,2,1084],['2026-12-12',2,2,1084],['2026-12-11',3,2,1317],['2026-12-13',1,2,485],
  ['2026-12-14',2,2,844],['2026-12-11',5,2,2195],['2026-12-14',7,2,2953],          // exemplos A–G
  ['2026-12-17',2,2,1055],['2026-12-12',3,2,1317],['2026-12-16',3,2,1317],['2026-12-13',3,2,1266],
  ['2026-12-15',4,2,1756],['2026-12-14',4,2,1688],['2026-12-14',6,2,2634],['2026-12-14',8,2,3376],
  ['2026-12-14',9,2,3798],['2026-12-14',10,2,3990],['2026-12-14',11,2,3990],['2026-12-14',12,2,4389],
  ['2026-12-14',12,3,4774],['2026-12-14',2,1,844],['2026-12-11',3,1,1317],
  ['2026-12-14',2,1,628,true],['2026-12-14',2,2,682,true],['2026-12-17',2,1,884,true],['2026-12-17',4,1,1712,true]
];
for (const [entrada, diarias, hospedes, total, viajante] of casos) {
  const r = calcular({ entrada, diarias, hospedes, viajante, categoria: 'Pleno' });
  assert.strictEqual(r.total, total, `${entrada} ${diarias}d ${hospedes}p`);
}
assert.strictEqual(calcular({ entrada: '2026-12-17', diarias: 2, hospedes: 2, categoria: 'Pleno' }).valores.length, 2);
assert.strictEqual(calcular.contarDiarias('2026-12-21', '2026-12-22'), 1);
const s4 = (entrada, diarias) => calcular({ entrada, diarias, hospedes: 4, categoria: 'Suíte' }).total;
assert.deepStrictEqual([s4('2026-12-13', 1), s4('2026-12-11', 2), s4('2026-12-11', 3), s4('2026-12-14', 11), s4('2026-12-14', 12)], [764, 1696, 2090, 6380, 7018]);
assert.strictEqual(calcular({ entrada: '2026-12-14', diarias: 2, hospedes: 4, categoria: 'Pleno' }).total, 1018);
console.log(casos.length + ' testes passaram');
