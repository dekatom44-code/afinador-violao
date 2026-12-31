(function (raiz) {
  'use strict';

  const NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const PT = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];
  const CORDAS = [40, 45, 50, 55, 59, 64];
  const ESCALAS = {
    maior: [0, 2, 4, 5, 7, 9, 11],
    menor: [0, 2, 3, 5, 7, 8, 10],
    pentaMaior: [0, 2, 4, 7, 9],
    pentaMenor: [0, 3, 5, 7, 10],
    blues: [0, 3, 5, 6, 7, 10]
  };
  const ACORDES = {
    maior: { sufixo: '', int: [0, 4, 7] },
    menor: { sufixo: 'm', int: [0, 3, 7] },
    '7': { sufixo: '7', int: [0, 4, 7, 10] },
    maj7: { sufixo: 'maj7', int: [0, 4, 7, 11] },
    m7: { sufixo: 'm7', int: [0, 3, 7, 10] },
    m7b5: { sufixo: 'm7(b5)', int: [0, 3, 6, 10] },
    dim: { sufixo: 'dim', int: [0, 3, 6] },
    dim7: { sufixo: 'dim7', int: [0, 3, 6, 9] },
    aug: { sufixo: 'aug', int: [0, 4, 8] },
    sus2: { sufixo: 'sus2', int: [0, 2, 7] },
    sus4: { sufixo: 'sus4', int: [0, 5, 7] },
    add9: { sufixo: 'add9', int: [0, 4, 7, 14] },
    '6': { sufixo: '6', int: [0, 4, 7, 9] },
    m6: { sufixo: 'm6', int: [0, 3, 7, 9] },
    '9': { sufixo: '9', int: [0, 4, 7, 10, 14] },
    '5+': { sufixo: '5+', int: [0, 4, 8] },
    'm5+': { sufixo: 'm5+', int: [0, 3, 8] },
    'm7+': { sufixo: 'm(maj7)', int: [0, 3, 7, 11] }
  };
  const INTERVALOS = { 0: '1', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7', 14: '9' };
  const LETRAS = 'CDEFGAB';
  const BASE = [0, 2, 4, 5, 7, 9, 11];
  const PREFERIDAS = {
    'C maior': [-1, 3, 2, 0, 1, 0], 'G maior': [3, 2, 0, 0, 0, 3],
    'D maior': [-1, -1, 0, 2, 3, 2], 'A maior': [-1, 0, 2, 2, 2, 0],
    'E maior': [0, 2, 2, 1, 0, 0], 'F maior': [1, 3, 3, 2, 1, 1],
    'A menor': [-1, 0, 2, 2, 1, 0], 'E menor': [0, 2, 2, 0, 0, 0],
    'D menor': [-1, -1, 0, 2, 3, 1], 'B menor': [-1, 2, 4, 4, 3, 2],
    'G 7': [3, 2, 0, 0, 0, 1], 'C 7': [-1, 3, 2, 3, 1, 0],
    'D 7': [-1, -1, 0, 2, 1, 2], 'A 7': [-1, 0, 2, 0, 2, 0],
    'E 7': [0, 2, 0, 1, 0, 0], 'B 7': [-1, 2, 1, 2, 0, 2],
    'C maj7': [-1, 3, 2, 0, 0, 0], 'G maj7': [3, 2, 0, 0, 0, 2],
    'A m7': [-1, 0, 2, 0, 1, 0], 'E m7': [0, 2, 0, 0, 0, 0],
    'D m7': [-1, -1, 0, 2, 1, 1], 'B m7b5': [-1, 2, 3, 2, 3, -1],
    'C dim7': [-1, 3, 1, 2, 1, 2]
  };

  const mod = (n) => ((n % 12) + 12) % 12;
  const pc = (nome) => mod(BASE[LETRAS.indexOf(nome[0])] +
    [...nome.slice(1)].reduce((s, c) => s + (c === '#' ? 1 : -1), 0));
  const freqMidi = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function infoFreq(f) {
    const midi = Math.round(69 + 12 * Math.log2(f / 440));
    return { midi, nota: NOTAS[mod(midi)], oitava: Math.floor(midi / 12) - 1,
      cents: 1200 * Math.log2(f / freqMidi(midi)) };
  }

  function cordaProxima(f) {
    const dist = CORDAS.map((m) => Math.abs(Math.log2(f / freqMidi(m))));
    return dist.indexOf(Math.min(...dist));
  }

  // Autocorrelação normalizada. Retorna -1 sem sinal periódico.
  function detectar(buf, taxa) {
    const n = buf.length;
    let energia = 0;
    for (let i = 0; i < n; i++) energia += buf[i] * buf[i];
    if (Math.sqrt(energia / n) < 0.01) return -1;
    const max = Math.min(Math.floor(taxa / 60), n - 1);
    const min = Math.floor(taxa / 1000);
    const r = new Float64Array(max + 1);
    for (let t = 0; t <= max; t++) {
      let ac = 0, m = 0;
      for (let i = 0; i < n - t; i++) {
        ac += buf[i] * buf[i + t];
        m += buf[i] * buf[i] + buf[i + t] * buf[i + t];
      }
      r[t] = m ? 2 * ac / m : 0;
    }
    let t = 1;
    while (t < max && r[t] > 0) t++;
    const picos = [];
    for (; t < max; t++) {
      if (t >= min && r[t] > 0 && r[t] >= r[t - 1] && r[t] > r[t + 1]) picos.push(t);
    }
    if (!picos.length) return -1;
    const melhor = Math.max(...picos.map((p) => r[p]));
    if (melhor < 0.6) return -1;
    const p = picos.find((x) => r[x] >= 0.9 * melhor);
    const den = r[p - 1] - 2 * r[p] + r[p + 1];
    const ajuste = den ? 0.5 * (r[p - 1] - r[p + 1]) / den : 0;
    return taxa / (p + ajuste);
  }

  const escala = (tonica, tipo) => ESCALAS[tipo].map((i) => mod(pc(tonica) + i));

  function caged(tonica, tipo) {
    const menor = ['menor', 'pentaMenor', 'blues'].includes(tipo);
    const alvo = mod(pc(tonica) + (menor ? 3 : 0));
    const formas = [['C', 9, -3, 0], ['A', 9, -1, 2], ['G', 4, -3, 0], ['E', 4, -1, 2], ['D', 2, -1, 3]];
    return formas.map(([nome, corda, a, b]) => {
      const r = mod(alvo - corda);
      const janelas = [-12, 0, 12, 24].map((k) => [r + a + k, r + b + k])
        .filter(([lo, hi]) => lo >= 0 && hi <= 15);
      return { nome, janelas };
    });
  }

  function dedos(casas) {
    const presas = casas.map((f, c) => ({ f, c })).filter((x) => x.f > 0);
    const dedo = casas.map(() => 0);
    let pestana = null, prox = 1;
    if (presas.length > 4) {
      const m = Math.min(...presas.map((x) => x.f));
      const no = presas.filter((x) => x.f === m).map((x) => x.c);
      const de = no[0], ate = no[no.length - 1];
      if (no.length < 2 || casas.slice(de, ate + 1).some((f) => f < m)) return null;
      pestana = { casa: m, de, ate };
      no.forEach((c) => { dedo[c] = 1; });
      prox = 2;
    }
    presas.filter((x) => !dedo[x.c]).sort((a, b) => a.f - b.f || a.c - b.c)
      .forEach((x) => { dedo[x.c] = prox++; });
    return prox > 5 ? null : { dedo, pestana };
  }

  function forma(casas) {
    const c = casas.findIndex((f) => f >= 0);
    const acima = casas.slice(c + 1).some((f) => f > casas[c]);
    if (c === 0) return acima ? 'E' : 'G';
    if (c === 1) return acima ? 'A' : 'C';
    return c === 2 ? 'D' : '';
  }

  const cache = {};

  function variacoes(tonica, tipo) {
    const raizPc = pc(tonica);
    const chave = NOTAS[raizPc] + ' ' + tipo;
    if (cache[chave]) return cache[chave];
    const todas = ACORDES[tipo].int.map((i) => mod(raizPc + i));
    const exigidas = tipo === '9' ? todas.filter((x) => x !== mod(raizPc + 7)) : todas;
    const achadas = new Map();

    function avaliar(casas) {
      const soando = casas.map((f, c) => ({ f, c })).filter((x) => x.f >= 0);
      if (soando.length < 4 && !(soando.length === 3 && todas.length === 3)) return;
      if (soando[soando.length - 1].c - soando[0].c !== soando.length - 1) return;
      const notas = soando.map((x) => mod(CORDAS[x.c] + x.f));
      const inversaoOk = ['dim', 'dim7', 'm7b5', 'aug'].includes(tipo);
      if ((!inversaoOk && notas[0] !== raizPc) || !exigidas.every((x) => notas.includes(x))) return;
      const presas = casas.filter((f) => f > 0);
      const menorCasa = presas.length ? Math.min(...presas) : 0;
      if (presas.length && Math.max(...presas) - menorCasa > 3) return;
      const d = dedos(casas);
      if (!d) return;
      const abertas = casas.filter((f) => f === 0).length;
      if (abertas && Math.max(...casas) > 4) return;
      const nDedos = Math.max(...d.dedo);
      achadas.set(casas.join(), { casas: casas.slice(), ...d, forma: forma(casas),
        casaBase: menorCasa, pontos: soando.length * 10 + abertas * 3 - menorCasa - nDedos });
    }

    for (let p = 1; p <= 12; p++) {
      const opcoes = CORDAS.map((m) => {
        const o = [-1];
        for (const f of [0, p, p + 1, p + 2, p + 3]) if (todas.includes(mod(m + f))) o.push(f);
        return o;
      });
      const casas = [];
      (function montar(c) {
        if (c === 6) return avaliar(casas);
        for (const f of opcoes[c]) { casas[c] = f; montar(c + 1); }
      })(0);
    }

    const ordem = [...achadas.values()].sort((a, b) => b.pontos - a.pontos);
    const lista = [];
    const pref = PREFERIDAS[chave] && achadas.get(PREFERIDAS[chave].join());
    if (pref) lista.push(pref);
    if (tipo === 'dim7') {
      // Tres padroes classicos da tabela de diminutos, tonica no baixo
      const padroes = [];
      const baixo = (r) => { while (r > 7) r -= 3; return r; };
      const r5 = baixo(mod(raizPc - 9) + 3);
      const r6 = baixo(mod(raizPc - 4) + 3);
      const r4 = baixo(mod(raizPc - 2) + 3);
      padroes.push([-1, r5, r5 + 1, r5 - 1, r5 + 1, r5 - 1]);
      padroes.push([r6, r6 + 1, r6 + 2, r6, r6 + 2, r6]);
      padroes.push([-1, -1, r4, r4 - 2, r4, r4 - 2]);
      for (const casas of padroes) {
        let v = achadas.get(casas.join());
        if (!v) {
          const presas = casas.filter((f) => f > 0);
          v = { casas: casas.slice(), dedo: casas.map((f) => f > 0 ? 1 : 0),
            pestana: null, forma: null, casaBase: Math.min(...presas), pontos: 0 };
          const ordemDedos = casas.map((f, c) => ({ f, c })).filter((x) => x.f > 0)
            .sort((a, b) => a.f - b.f || a.c - b.c);
          let d = 1;
          ordemDedos.forEach((x, i) => {
            if (i && x.f !== ordemDedos[i - 1].f) d = Math.min(4, d + 1);
            v.dedo[x.c] = d;
          });
        }
        if (!lista.some((x) => x.casas.join() === casas.join())) lista.push(v);
      }
    }
    for (const nome of ['C', 'A', 'G', 'E', 'D']) {
      const v = ordem.find((x) => x.forma === nome);
      if (v && !lista.some((x) => x.forma === nome)) lista.push(v);
    }
    for (const v of ordem) {
      if (lista.length >= 6) break;
      if (!lista.includes(v)) lista.push(v);
    }
    const resto = lista.slice(pref ? 1 : 0);
    if (tipo !== 'dim7') resto.sort((a, b) => a.casaBase - b.casaBase);
    lista.length = pref ? 1 : 0;
    lista.push(...resto);
    cache[chave] = lista;
    return lista;
  }

  const midis = (casas) => casas.map((f, c) => (f < 0 ? null : CORDAS[c] + f)).filter((m) => m !== null);

  function grafar(tonica, grau, alvo) {
    const i = (LETRAS.indexOf(tonica[0]) + grau) % 7;
    const dif = mod(alvo - BASE[i] + 6) - 6;
    return LETRAS[i] + (dif > 0 ? '#' : 'b').repeat(Math.abs(dif));
  }

  function campo(tonica, modo) {
    const int = {
      maior: ESCALAS.maior, natural: ESCALAS.menor,
      harmonica: [0, 2, 3, 5, 7, 8, 11], melodica: [0, 2, 3, 5, 7, 9, 11]
    }[modo];
    const romanos = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    const funcoes = modo === 'maior'
      ? ['Tônica', 'Subdominante', 'Tônica', 'Subdominante', 'Dominante', 'Tônica', 'Dominante']
      : ['Tônica', 'Subdominante', 'Tônica', 'Subdominante', 'Dominante',
        modo === 'melodica' ? 'Tônica' : 'Subdominante', 'Dominante'];
    return int.map((semi, i) => {
      const dist = (n) => mod(int[(i + n) % 7] - semi);
      const terca = dist(2), quinta = dist(4), setima = dist(6);
      let tipo = terca === 4 ? (quinta === 8 ? 'aug' : 'maior') : 'menor';
      if (terca === 3 && quinta === 6) tipo = setima === 10 ? 'm7b5' : 'dim';
      let grau = terca === 3 ? romanos[i].toLowerCase() : romanos[i];
      grau += { aug: '+', dim: '°', m7b5: 'ø' }[tipo] || '';
      const nota = grafar(tonica, i, mod(pc(tonica) + semi));
      return { grau, raiz: nota, tipo, nome: nota + ACORDES[tipo].sufixo, funcao: funcoes[i] };
    });
  }

  function progressoes(graus, modo) {
    const lista = modo === 'maior'
      ? [[0, 4, 5, 3], [1, 4, 0], [0, 3, 4], [0, 5, 3, 4]]
      : [[0, 3, 4], [0, 5, 2, 6], [1, 4, 0]];
    return lista.map((ids) => ({ nome: ids.map((i) => graus[i].grau).join('–'), acordes: ids.map((i) => graus[i]) }));
  }

  const api = { NOTAS, PT, CORDAS, ESCALAS, ACORDES, INTERVALOS, pc, freqMidi, infoFreq,
    cordaProxima, detectar, escala, caged, variacoes, midis, campo, progressoes };
  if (typeof module !== 'undefined') module.exports = api;
  else raiz.Musica = api;
})(this);