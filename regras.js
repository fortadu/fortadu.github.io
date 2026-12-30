// Regras de escolha de tarifa, sem nada de interface.
// valores = grupos de diárias: [quantidade, valor de cada uma, observação]
(function (global) {
  const P = typeof module !== 'undefined' ? require('./precos.js') : PRECOS;
  const DIA = 864e5;
  // Datas sempre em UTC: o fuso do computador não muda o dia.
  function lerData(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
    return d.toISOString().slice(0, 10) === iso ? d : null;
  }
  function tarifa({ entrada, diarias: n, categoria, hospedes, viajante }) {
    const ini = lerData(entrada);
    if (!ini || !Number.isInteger(n) || n < 1 || n > 90 || !P.balcao[categoria] || ![1,2,3].includes(hospedes))
      return { ok: false, incompleto: true };
    const noites = Array.from({ length: n }, (_, k) => new Date(+ini + k * DIA));
    const B = P.balcao[categoria], D = P.diariaNoPacote[categoria];
    const i = hospedes === 3 ? 1 : 0; // 1 pessoa paga o mesmo que DBL
    const fim = (tarifa, valores, total, extra) => ({
      ok: true, ini, saida: new Date(+ini + n * DIA), noites, diarias: n, categoria, hospedes, tarifa, valores,
      total: total ?? valores.reduce((s, [q, v]) => s + q * v, 0), ...extra
    });
    const porDiaria = (tarifa, v) => fim(tarifa, [[n, v, '']]);
    const fechado = (d, dia) => fim(`Pacote de ${d} diárias`, [[d, dia, '']], P.pacote[categoria][d][i]);

    if (viajante && hospedes < 3) {
      const col = hospedes - 1, grupos = new Map();
      noites.forEach((d, k) => {
        const s = d.getUTCDay();
        const par = (s === 5 && k + 1 < n) || (s === 6 && k > 0);
        const [v, t] = s < 5 ? [B.viajante[col], 'viajante, domingo a quinta']
          : par ? [B.fds2[0], 'sexta e sábado, tarifa normal'] : [B.sexSab[0], 'sexta ou sábado, tarifa normal'];
        grupos.set(t, [(grupos.get(t)?.[0] || 0) + 1, v, t]);
      });
      return fim('Viajante ' + (col ? 'DBL' : 'SGL'), [...grupos.values()]);
    }

    const s0 = ini.getUTCDay();
    const temFds = noites.some(d => d.getUTCDay() > 4); // noite de sexta ou sábado
    if (n >= 10) {
      const v = [[10, D.d10[i], '']];
      if (n > 10) v.push([1, 0, '11ª diária, cortesia']);
      if (n > 11) v.push([n - 11, D.d10[i], '']);
      return fim('Pacote de 10 diárias', v, P.pacote[categoria][10][i] + Math.max(0, n - 11) * D.d10[i],
        { saidaCortesia: n === 10 ? new Date(+ini + 11 * DIA) : null });
    }
    if (n === 7) return fechado(7, D.d7[i]);
    if (n > 7) return porDiaria('Pacote de 7 dias', D.d7[i]);
    if (n === 5) return fechado(5, D.d3a6[i]);
    if (n >= 3 && temFds) return n === 3 ? fechado(3, D.d3a6[i]) : porDiaria('Pacote de 3 dias', D.d3a6[i]);
    if (n === 1) return s0 > 4 ? porDiaria('Sexta ou sábado', B.sexSab[i]) : porDiaria('Meio de semana, 1 diária', B.semana1[i]);
    if (n === 2 && s0 > 4) return porDiaria('Fim de semana, 2 diárias', B.fds2[i]);
    if (n === 2 && s0 === 4) return fim('Quinta e sexta', [[1, B.semana1[i], 'quinta'], [1, B.sexSab[i], 'sexta']]);
    return porDiaria('Meio de semana, mais de 1 diária', B.semanaMais[i]);
  }
  // 4 pessoas (só Suíte): valor de 3 pessoas + adicional por diária paga (a cortesia não cobra).
  function calcular(p) {
    const quatro = p.hospedes === 4;
    if (quatro && p.categoria !== 'Suíte') return { ok: false, incompleto: true };
    const r = tarifa(quatro ? { ...p, hospedes: 3 } : p);
    if (!quatro || !r.ok) return r;
    const add = P.adicionalPessoa, pagas = r.valores.reduce((s, [q, v]) => s + (v ? q : 0), 0);
    return { ...r, hospedes: 4, tarifa: `${r.tarifa} + R$ ${add} por diária (pessoa adicional)`,
      total: r.total + add * pagas, valores: r.valores.map(([q, v, t]) => [q, v ? v + add : 0, t]) };
  }
  calcular.contarDiarias = (entrada, saida) => {
    const a = lerData(entrada), b = lerData(saida);
    return a && b ? (b - a) / DIA : null;
  };
  if (typeof module !== 'undefined') module.exports = calcular; else global.calcular = calcular;
})(this);
