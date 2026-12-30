// Valores em R$. Para mudar um preço, edite apenas este arquivo.
const PRECOS = (() => {
  // Balcão (por diária): [DBL, TPL]; viajante: [SGL, DBL]
  const b = (sexSab, fds2, semana1, semanaMais, viajante) => ({ sexSab, fds2, semana1, semanaMais, viajante });
  // Pacotes (TOTAL da hospedagem): [DBL, TPL]
  const p = (d10, d7, d5, d3) => ({ 10: d10, 7: d7, 5: d5, 3: d3 });
  // Diária no pacote [10, 7, 3 a 6], cada uma [DBL, TPL]
  const c = (d10, d7, d3a6) => ({ d10, d7, d3a6 });
  return {
    adicionalPessoa: 50, // 4ª pessoa (qualquer categoria): R$ por diária paga, somado ao valor de 3 pessoas
    balcao: {
      'Pleno':       b([570,620],[542,589],[485,527],[422,459],[314,341]),
      'Luxo Meio':   b([590,640],[561,608],[502,544],[437,474],[325,352]),
      'Sacada Meio': b([660,710],[627,675],[561,604],[488,525],[363,391]),
      'Luxo Frente': b([680,730],[646,694],[578,621],[503,540],[374,402]),
      'Luxo Sacada': b([690,740],[656,703],[587,629],[511,548],[380,407]),
      'Suíte':       b([790,840],[751,798],[672,714],[585,622],[435,462])
    },
    pacote: {
      'Pleno':       p([3990,4340],[2953,3212],[2195,2387],[1317,1432]),
      'Luxo Meio':   p([4130,4480],[3056,3315],[2272,2464],[1363,1478]),
      'Sacada Meio': p([4620,4970],[3419,3678],[2541,2734],[1525,1640]),
      'Luxo Frente': p([4760,5110],[3522,3781],[2618,2811],[1571,1686]),
      'Luxo Sacada': p([4830,5180],[3574,3833],[2657,2849],[1594,1709]),
      'Suíte':       p([5530,5880],[4092,4351],[3042,3234],[1825,1940])
    },
    diariaNoPacote: {
      'Pleno':       c([399,434],[422,459],[439,477]),
      'Luxo Meio':   c([413,448],[437,474],[454,493]),
      'Sacada Meio': c([462,497],[488,525],[508,547]),
      'Luxo Frente': c([476,511],[503,540],[524,562]),
      'Luxo Sacada': c([483,518],[511,548],[531,570]),
      'Suíte':       c([553,588],[585,622],[608,647])
    }
  };
})();
if (typeof module !== 'undefined') module.exports = PRECOS;
