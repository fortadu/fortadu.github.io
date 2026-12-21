// Regras de escolha de tarifa, sem nada de interface.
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
  function calcular({ entrada, diarias, categoria, hospedes }) {
    const ini = lerData(entrada);
    if (!ini || !Number.isInteger(diarias) || diarias < 1 || diarias > 90 || !P.balcao[categoria] || ![1,2,3].includes(hospedes))
      return { ok: false, incompleto: true };
    const noites = Array.from({ length: diarias }, (_, i) => new Date(+ini + i * DIA));
    const base = { ini, saida: new Date(+ini + diarias * DIA), noites, diarias, categoria, hospedes };
    const aviso = motivo => ({ ...base, ok: false, motivo });
    const tem = dia => noites.some(d => d.getUTCDay() === dia);
    const sex = tem(5), sab = tem(6), entraFds = [5,6].includes(ini.getUTCDay());
    const porDiaria = (col, i, tarifa, porque) => {
      const v = P.balcao[categoria][col][i];
      return { ...base, ok: true, tarifa, porque, porDiaria: v, total: v * diarias };
    };
    const pacote = (tarifa, porque) => ({
      ...base, ok: true, tarifa, porque, porDiaria: null, total: P.pacote[categoria][diarias][hospedes - 2],
      saidaCortesia: diarias === 10 ? new Date(+ini + 11 * DIA) : null
    });
    const viajante = obs => ({ ...porDiaria('viajante', hospedes === 1 ? 0 : 1, 'Viajante ' + (hospedes === 1 ? 'SGL' : 'DBL'), '6 diárias ou mais, sem pacote aplicável.'), obs });

    if (hospedes === 1) {
      if (diarias < 6) return aviso('Para 1 pessoa só existe a tarifa viajante (SGL), a partir de 6 diárias.');
      return viajante([7,10].includes(diarias) ? 'Os pacotes não têm valor para 1 pessoa; foi usada a viajante SGL.' : null);
    }
    if ([10,7,5].includes(diarias)) return pacote(`Pacote de ${diarias} diárias`, `Exatamente ${diarias} diárias.`);
    if (diarias === 3 && sex && sab) return pacote('Pacote de 3 dias com final de semana', '3 diárias que incluem as noites de sexta e sábado.');
    if (diarias === 11) return aviso('11 diárias pode ser o pacote de 10 com a 11ª cortesia. Confirme com a gerência (para aplicar o pacote, marque a saída 10 dias depois da entrada).');
    if (diarias >= 6) return hospedes === 3 ? aviso('Não há pacote para este período, e a tarifa viajante não tem valor para 3 pessoas.') : viajante(null);
    const i = hospedes - 2;
    if (diarias <= 2 && entraFds)
      return diarias === 1
        ? porDiaria('sexSab', i, 'Sexta ou sábado – 1 diária', 'Entrada na sexta ou no sábado, por 1 diária.')
        : porDiaria('fds2', i, 'Fim de semana – 2 diárias', 'Entrada na sexta ou no sábado, por 2 diárias.');
    if (!sex && !sab)
      return diarias === 1
        ? porDiaria('semana1', i, 'Meio de semana – 1 diária', '1 diária entre domingo e quinta.')
        : porDiaria('semanaMais', i, 'Meio de semana – mais de 1 diária', 'Todas as noites entre domingo e quinta, sem pacote.');
    return aviso('O período mistura dias de semana e fim de semana e nenhuma tarifa ou pacote cobre esse caso.');
  }
  calcular.contarDiarias = (entrada, saida) => {
    const a = lerData(entrada), b = lerData(saida);
    return a && b ? (b - a) / DIA : null;
  };
  if (typeof module !== 'undefined') module.exports = calcular; else global.calcular = calcular;
})(this);
