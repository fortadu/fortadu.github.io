// Rodar com: node testes.js
const calcular = require('./regras.js');
const assert = require('assert');
// [entrada, diárias, hóspedes, total esperado (null = conferência manual)], categoria Pleno
const casos = [
  ['2026-12-11',2,2,1084],['2026-12-12',2,2,1084],['2026-12-11',3,2,1317],['2026-12-13',1,2,485],
  ['2026-12-14',2,2,844],['2026-12-11',5,2,2195],['2026-12-14',7,2,2953],          // exemplos A–G
  ['2026-12-17',3,2,1317],['2026-12-13',3,2,1266],['2026-12-17',2,2,null],['2026-12-12',3,2,null],
  ['2026-12-11',4,2,null],['2026-12-14',4,2,1688],['2026-12-14',6,2,2046],['2026-12-14',6,3,null],
  ['2026-12-14',10,2,3990],['2026-12-14',11,2,null],['2026-12-14',2,1,null],['2026-12-14',7,1,2198]
];
for (const [entrada, diarias, hospedes, total] of casos) {
  const r = calcular({ entrada, diarias, hospedes, categoria: 'Pleno' });
  assert.strictEqual(r.ok ? r.total : null, total, `${entrada} ${diarias}d ${hospedes}p`);
}
assert.strictEqual(calcular.contarDiarias('2026-12-21', '2026-12-22'), 1);
assert.strictEqual(calcular.contarDiarias('2026-12-30', '2027-01-02'), 3);
console.log(casos.length + ' testes passaram');
