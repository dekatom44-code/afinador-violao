(function () {
  'use strict';
  const M = window.Musica;
  const $ = (id) => document.getElementById(id);

  // Áudio
  let ctx = null;
  let tocando = [];
  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function parar() {
    tocando.forEach((o) => { try { o.stop(); } catch (e) {} });
    tocando = [];
  }
  function tom(midi, atraso = 0, dur = 1.2, tipo = 'triangle', vol = 0.15) {
    const c = audio(), t = c.currentTime + atraso;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo;
    o.frequency.value = M.freqMidi(midi);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur);
    tocando.push(o);
    o.onended = () => { tocando = tocando.filter((x) => x !== o); };
  }

  // Corda dedilhada de verdade: síntese Karplus-Strong (ruído curto
  // recirculando num atraso do tamanho do período da nota).
  function corda(midi, atraso = 0, vol = 0.5) {
    const c = audio(), t = c.currentTime + atraso;
    const freq = M.freqMidi(midi);
    const periodo = Math.round(c.sampleRate / freq);
    const dur = 1.8;
    const buffer = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const dados = buffer.getChannelData(0);
    const anel = new Float32Array(periodo);
    let anterior = 0;
    for (let i = 0; i < periodo; i++) {
      const ruido = Math.random() * 2 - 1;
      anel[i] = 0.55 * ruido + 0.45 * anterior;
      anterior = anel[i];
    }
    let idx = 0;
    const amortecimento = midi < 50 ? 0.990 : 0.985;
    for (let i = 0; i < dados.length; i++) {
      const atual = anel[idx];
      const proximo = anel[(idx + 1) % periodo];
      anel[idx] = amortecimento * 0.5 * (atual + proximo);
      dados[i] = atual;
      idx = (idx + 1) % periodo;
    }
    const fonte = c.createBufferSource();
    fonte.buffer = buffer;
    const g = c.createGain();
    g.gain.value = vol;
    const filtro = c.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 2600;
    const corpo = c.createBiquadFilter();
    corpo.type = 'peaking';
    corpo.frequency.value = 110;
    corpo.Q.value = 1.2;
    corpo.gain.value = 5;
    fonte.connect(filtro).connect(corpo).connect(g).connect(c.destination);
    fonte.start(t);
    tocando.push(fonte);
    fonte.onended = () => { tocando = tocando.filter((x) => x !== fonte); };
  }
  const dedilhar = (casas, inicio = 0) => M.midis(casas).forEach((m, i) => corda(m, inicio + i * 0.08));

  // Abas
  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === b));
    document.querySelectorAll('.panel').forEach((x) => x.classList.toggle('visible', x.id === 'tab-' + b.dataset.tab));
  }));

  // Afinador
  let stream = null, fonte = null, timer = null, abrindo = false;
  function desligar() {
    clearInterval(timer);
    if (fonte) fonte.disconnect();
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = fonte = timer = null;
    $('btn-micro').textContent = 'Ligar microfone';
    $('mic-status').textContent = '';
  }
  function mostrar(f) {
    document.querySelectorAll('[data-corda]').forEach((b) => b.classList.remove('perto'));
    if (f < 0) {
      $('nota').textContent = '—';
      $('hz').textContent = 'Toque uma corda';
      $('cents').textContent = '';
      $('needle').style.left = '50%';
      return;
    }
    const i = M.infoFreq(f), c = M.cordaProxima(f);
    const estado = Math.abs(i.cents) <= 5 ? 'Afinado' : i.cents < 0 ? 'Baixo' : 'Alto';
    $('nota').textContent = `${i.nota}${i.oitava} (${M.PT[i.midi % 12]})`;
    $('hz').textContent = f.toFixed(2) + ' Hz';
    $('cents').textContent = `${i.cents >= 0 ? '+' : ''}${i.cents.toFixed(0)} cents: ${estado}`;
    $('needle').style.left = 50 + Math.max(-50, Math.min(50, i.cents)) + '%';
    document.querySelector(`[data-corda="${c}"]`).classList.add('perto');
  }
  $('btn-micro').addEventListener('click', async () => {
    if (stream) return desligar();
    if (abrindo) return;
    abrindo = true;
    try {
      const c = audio();
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      const an = c.createAnalyser();
      an.fftSize = 4096;
      fonte = c.createMediaStreamSource(stream);
      fonte.connect(an);
      const dados = new Float32Array(an.fftSize);
      timer = setInterval(() => {
        an.getFloatTimeDomainData(dados);
        mostrar(M.detectar(dados, c.sampleRate));
      }, 120);
      $('btn-micro').textContent = 'Desligar microfone';
      $('mic-status').textContent = 'Microfone ativo.';
    } catch (e) {
      desligar();
      $('mic-status').textContent = e.name === 'NotAllowedError'
        ? 'Microfone negado. Libere a permissão nas configurações do navegador.'
        : 'Microfone indisponível neste aparelho ou navegador.';
    } finally {
      abrindo = false;
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) desligar(); });
  M.CORDAS.forEach((midi, i) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.dataset.corda = i;
    b.textContent = `${M.NOTAS[midi % 12]}${Math.floor(midi / 12) - 1} (${M.freqMidi(midi).toFixed(2)})`;
    b.onclick = () => { parar(); tom(midi, 0, 3, 'sine', 0.4); };
    $('referencias').appendChild(b);
  });

  // Seletores
  const opcoes = (id, lista) => lista.forEach(([v, t]) => $(id).add(new Option(t, v)));
  const tons = M.NOTAS.map((n, i) => [n, `${n} (${M.PT[i]})`]);
  opcoes('tonica-escala', tons);
  opcoes('tonica-acorde', tons);
  opcoes('tipo-acorde', Object.keys(M.ACORDES).map((k) => [k, M.ACORDES[k].sufixo || (k === 'maior' ? 'maior' : k)]));

  // Escalas e CAGED
  let formaSel = null;
  const ROTULOS = ['6ª Mi grave', '5ª Lá', '4ª Ré', '3ª Sol', '2ª Si', '1ª Mi agudo'];
  function braco() {
    const t = $('tonica-escala').value, tipo = $('tipo-escala').value;
    const notas = M.escala(t, tipo);
    const janelas = formaSel === null ? null : M.caged(t, tipo)[formaSel].janelas;
    const x = (f) => 300 + f * 46, y = (c) => 30 + (5 - c) * 34;
    let s = '<svg viewBox="0 0 1080 265" width="1080" height="265">'
      + '<defs><linearGradient id="madeira" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#5a3d22"/><stop offset="0.5" stop-color="#3e2a16"/>'
      + '<stop offset="1" stop-color="#2c1d0f"/></linearGradient>'
      + '<linearGradient id="bracoMadeira" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#4a3220"/><stop offset="1" stop-color="#33200f"/>'
      + '</linearGradient></defs>'
      + `<rect x="282" y="${y(5) - 14}" width="${x(15) + 23 - 282}" height="${y(0) - y(5) + 28}" rx="6" fill="url(#bracoMadeira)"/>`;
    // Headstock (mão do violão) à esquerda da pestana
    s += '<path d="M280 18 L205 30 L178 70 L178 150 L205 192 L280 202 Z" fill="url(#madeira)" stroke="#7a5a33" stroke-width="2"/>';
    s += '<text x="228" y="115" class="num">mão do</text><text x="228" y="130" class="num">violão</text>';
    for (let f = 0; f <= 15; f++) {
      s += `<line x1="${x(f) + 23}" y1="${y(5) - 8}" x2="${x(f) + 23}" y2="${y(0) + 8}" stroke="#777" stroke-width="${f ? 1 : 6}"/>`;
      s += `<text x="${x(f)}" y="238" class="num">${f}</text>`;
      if ([3, 5, 7, 9, 15].includes(f)) s += `<circle cx="${x(f)}" cy="${y(2) - 17}" r="5" fill="#444"/>`;
      if (f === 12) s += `<circle cx="${x(f)}" cy="${y(4) - 17}" r="5" fill="#444"/><circle cx="${x(f)}" cy="${y(1) - 17}" r="5" fill="#444"/>`;
    }
    s += `<text x="${x(0)}" y="258" class="num">pestana</text>`;
    M.CORDAS.forEach((aberta, c) => {
      s += `<text x="168" y="${y(c) + 4}" class="rotulo">${ROTULOS[c]}</text>`;
      s += `<line x1="185" y1="${y(c)}" x2="${x(15) + 23}" y2="${y(c)}" stroke="#bbb" stroke-width="${(6 - c) * 0.9}"/>`;
      for (let f = 0; f <= 15; f++) {
        const midi = aberta + f, n = midi % 12;
        const on = notas.includes(n) && (!janelas || janelas.some(([a, b]) => f >= a && f <= b));
        s += `<g data-midi="${midi}"><circle cx="${x(f)}" cy="${y(c)}" r="13" fill="${on ? (n === M.pc(t) ? 'var(--accent)' : 'var(--warn)') : 'transparent'}"/>`;
        if (on) s += `<text x="${x(f)}" y="${y(c) + 4}" class="nome">${M.NOTAS[n]}</text>`;
        s += '</g>';
      }
    });
    $('braco').innerHTML = s + '</svg>';
    $('lista-notas').textContent = 'Notas: ' + notas.map((n) => M.NOTAS[n]).join(', ')
      + ' · cordas de cima (1ª, agudas) para baixo (6ª, graves) no desenho; no violão, a 6ª fica em cima.';
    document.querySelectorAll('#caged button').forEach((b, i) => b.classList.toggle('primary', i - 1 === (formaSel === null ? -1 : formaSel)));
    document.querySelectorAll('#penta button').forEach((b, i) => b.classList.toggle('primary', i === formaSel && tipo === 'pentaMenor'));
  }
  [null, 0, 1, 2, 3, 4].forEach((i) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = i === null ? 'Todas' : 'Forma ' + 'CAGED'[i];
    b.onclick = () => { formaSel = i; braco(); };
    $('caged').appendChild(b);
  });
  [0, 1, 2, 3, 4].forEach((i) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = 'Desenho ' + (i + 1);
    b.onclick = () => { $('tipo-escala').value = 'pentaMenor'; formaSel = i; braco(); };
    $('penta').appendChild(b);
  });
  $('btn-explique').onclick = () => {
    const div = $('explicacao');
    div.hidden = !div.hidden;
    $('btn-explique').textContent = div.hidden ? '📖 Explique' : '📖 Esconder explicação';
  };
  $('parar-som').onclick = parar;
  $('tocar-desenho').onclick = () => {
    const t = $('tonica-escala').value;
    const notas = M.escala(t, 'pentaMenor');
    const janelas = formaSel === null ? [[0, 15]] : M.caged(t, 'pentaMenor')[formaSel].janelas;
    const seq = [];
    M.CORDAS.forEach((aberta) => {
      for (let f = 0; f <= 15; f++) {
        if (notas.includes((aberta + f) % 12) && janelas.some(([a, b]) => f >= a && f <= b)) seq.push(aberta + f);
      }
    });
    seq.sort((a, b) => a - b);
    const idaEVolta = seq.concat(seq.slice(0, -1).reverse());
    idaEVolta.forEach((midi, i) => corda(midi, i * 0.32));
  };
  $('braco').addEventListener('click', (e) => {
    const g = e.target.closest('[data-midi]');
    if (g) corda(Number(g.dataset.midi));
  });
  $('tonica-escala').onchange = $('tipo-escala').onchange = braco;

  // Diagramas de acordes
  function diagrama(v, titulo) {
    const alto = Math.max(...v.casas);
    const ini = alto <= 4 ? 1 : v.casaBase;
    const x = (c) => 30 + c * 24, y = (f) => 30 + (f - ini + 0.5) * 30;
    let s = '<svg viewBox="0 0 180 190" width="180" height="190">';
    for (let c = 0; c < 6; c++) s += `<line x1="${x(c)}" y1="30" x2="${x(c)}" y2="180" stroke="#999"/>`;
    for (let i = 0; i <= 5; i++) s += `<line x1="30" y1="${30 + i * 30}" x2="150" y2="${30 + i * 30}" stroke="#999" stroke-width="${i === 0 && ini === 1 ? 5 : 1}"/>`;
    if (ini > 1) s += `<text x="12" y="50" class="num">${ini}ª</text>`;
    if (v.pestana) {
      s += `<rect x="${x(v.pestana.de) - 9}" y="${y(v.pestana.casa) - 9}" width="${x(v.pestana.ate) - x(v.pestana.de) + 18}" height="18" rx="9" fill="var(--accent)"/>`;
    }
    v.casas.forEach((f, c) => {
      if (f <= 0) s += `<text x="${x(c)}" y="20" class="num">${f ? '×' : '○'}</text>`;
      else s += `<circle cx="${x(c)}" cy="${y(f)}" r="9" fill="var(--accent)"/><text x="${x(c)}" y="${y(f) + 4}" class="nome">${v.dedo[c]}</text>`;
    });
    const fig = document.createElement('figure');
    fig.innerHTML = s + '</svg>';
    const legenda = document.createElement('figcaption');
    legenda.textContent = titulo;
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = 'Ouvir';
    b.onclick = () => { parar(); dedilhar(v.casas); };
    fig.append(legenda, b);
    return fig;
  }
  function acorde() {
    const t = $('tonica-acorde').value, tipo = $('tipo-acorde').value;
    const def = M.ACORDES[tipo];
    $('info-acorde').textContent = `${t}${def.sufixo}. Notas: ${def.int.map((i) => M.NOTAS[(M.pc(t) + i) % 12]).join(', ')}. Intervalos: ${def.int.map((i) => M.INTERVALOS[i]).join(', ')}.`;
    $('diagramas').replaceChildren(...M.variacoes(t, tipo).map((v) => diagrama(v, v.forma ? 'Forma ' + v.forma : 'Variação')));
  }
  $('tonica-acorde').onchange = $('tipo-acorde').onchange = acorde;

  // Campo harmônico
  const TONS = {
    maior: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
    menor: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']
  };
  function tonicas() {
    const atual = $('tonica-campo').value || 'C';
    const lista = TONS[$('modo-campo').value === 'maior' ? 'maior' : 'menor'];
    $('tonica-campo').replaceChildren(...lista.map((n) => new Option(n, n)));
    $('tonica-campo').value = lista.find((n) => M.pc(n) === M.pc(atual));
    campo();
  }
  function campo() {
    const modo = $('modo-campo').value;
    const graus = M.campo($('tonica-campo').value, modo);
    $('campo-corpo').replaceChildren(...graus.map((g) => {
      const tr = document.createElement('tr');
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = g.nome;
      b.onclick = () => {
        const v = M.variacoes(g.raiz, g.tipo)[0];
        parar();
        dedilhar(v.casas);
        $('campo-diagrama').replaceChildren(diagrama(v, g.nome));
      };
      [g.grau, b, g.tipo, g.funcao].forEach((c) => tr.insertCell().append(c));
      return tr;
    }));
    $('progressoes').replaceChildren(...M.progressoes(graus, modo).map((p) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = '▶ ' + p.nome;
      b.onclick = () => {
        parar();
        p.acordes.forEach((g, i) => dedilhar(M.variacoes(g.raiz, g.tipo)[0].casas, i * 1.8));
      };
      return b;
    }));
    $('campo-diagrama').replaceChildren();
  }
  $('modo-campo').onchange = tonicas;
  $('tonica-campo').onchange = campo;

  braco();
  acorde();
  tonicas();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
})();