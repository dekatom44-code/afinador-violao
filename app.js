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
  let timersDesenho = [];
  function parar() {
    timersDesenho.forEach(clearTimeout);
    timersDesenho = [];
    document.querySelectorAll('#braco .acesa').forEach((el) => el.classList.remove('acesa'));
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


  // Afinador: instrumentos e afinações (midi por corda/par, grave -> agudo)
  const AFINACOES = {
    violao: {
      'Padrão (E A D G B E)': [40, 45, 50, 55, 59, 64],
      'Meio tom abaixo': [39, 44, 49, 54, 58, 63],
      'Drop D': [38, 45, 50, 55, 59, 64],
      'DADGAD': [38, 45, 50, 55, 57, 62],
      'Open G': [38, 43, 50, 55, 59, 62]
    },
    viola: {
      'Cebolão em Mi (B E G# B E)': [47, 52, 56, 59, 64],
      'Cebolão em Ré (A D F# A D)': [45, 50, 54, 57, 62],
      'Rio Abaixo (G D G B D)': [43, 50, 55, 59, 62],
      'Rio Acima (C E G C E)': [48, 52, 55, 60, 64],
      'Boiadeira (A E G# B E)': [45, 52, 56, 59, 64],
      'Natural (A D G B E)': [45, 50, 55, 59, 64]
    },
    cavaquinho: {
      'Padrão (D G B D)': [62, 67, 71, 74],
      'Mi bemol (Eb Ab C Eb)': [63, 68, 72, 75]
    },
    cromatico: { 'Qualquer nota': [] }
  };
  let alvosAfinador = AFINACOES.violao['Padrão (E A D G B E)'];
  function rotuloAlvo(midi, i, total) {
    const inst = $('instrumento').value;
    const nome = `${M.NOTAS[midi % 12]}${Math.floor(midi / 12) - 1}`;
    if (inst === 'viola') {
      const par = total - i;
      return par <= 2 ? `${par}º par ${nome} (uníssono)`
        : `${par}º par ${nome} + ${M.NOTAS[midi % 12]}${Math.floor(midi / 12)} (oitavado)`;
    }
    return `${total - i}ª ${nome}`;
  }
  function desenharHeadstock(destacada = -1) {
    const n = alvosAfinador.length;
    if (!n) { $('headstock-afinador').innerHTML = ''; return; }
    const lado = Math.ceil(n / 2);
    let s = '<svg viewBox="0 0 640 190" class="headstock-svg"><defs>'
      + '<linearGradient id="thhs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d1e12"/><stop offset=".5" stop-color="#6b3c26"/><stop offset="1" stop-color="#2b140b"/></linearGradient>'
      + '<radialGradient id="thpeg" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#f7f9fb"/><stop offset=".6" stop-color="#9ca9b5"/><stop offset="1" stop-color="#4f5a64"/></radialGradient></defs>';
    s += '<path d="M120 30 Q300 8 520 26 L540 95 L520 164 Q300 182 120 160 Q70 95 120 30 Z" fill="url(#thhs)" stroke="#1f0d07" stroke-width="3"/>';
    alvosAfinador.forEach((midi, i) => {
      const cima = i < lado;
      const idx = cima ? i : i - lado;
      const x = 190 + idx * (300 / Math.max(1, lado - 1 || 1));
      const y = cima ? 58 : 132;
      const ativo = i === destacada;
      s += `<ellipse cx="${x}" cy="${cima ? 18 : 172}" rx="24" ry="13" fill="url(#thpeg)" stroke="${ativo ? 'var(--accent)' : '#262e35'}" stroke-width="${ativo ? 4 : 1.8}"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${ativo ? 15 : 11}" fill="${ativo ? 'var(--accent)' : 'url(#thpeg)'}" stroke="#283037" stroke-width="1.5"/>`;
      s += `<text x="${x}" y="${y + 4}" fill="${ativo ? '#04222b' : '#d8e8f5'}" font-size="11" font-weight="800" text-anchor="middle">${M.NOTAS[midi % 12]}</text>`;
    });
    $('headstock-afinador').innerHTML = s + '</svg>';
  }
  function montarAfinador() {
    const inst = $('instrumento').value;
    const sel = $('afinacao');
    const atual = sel.value;
    sel.replaceChildren(...Object.keys(AFINACOES[inst]).map((k) => new Option(k, k)));
    if (AFINACOES[inst][atual]) sel.value = atual;
    alvosAfinador = AFINACOES[inst][sel.value];
    $('referencias').replaceChildren(...alvosAfinador.map((midi, i) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.dataset.corda = i;
      b.textContent = `${rotuloAlvo(midi, i, alvosAfinador.length)} (${M.freqMidi(midi).toFixed(1)} Hz)`;
      b.onclick = () => { parar(); tom(midi, 0, 3, 'sine', 0.4); };
      return b;
    }));
    desenharHeadstock();
  }
  $('instrumento').onchange = montarAfinador;
  $('afinacao').onchange = montarAfinador;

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
    document.querySelectorAll('#referencias [data-corda]').forEach((b) => b.classList.remove('perto'));
    if (f < 0) {
      $('nota').textContent = '—';
      $('hz').textContent = 'Toque uma corda';
      $('cents').textContent = '';
      $('agulha').setAttribute('transform', 'rotate(0 150 115)');
      return;
    }
    const i = M.infoFreq(f);
    let c = -1, melhor = 1e9;
    alvosAfinador.forEach((midi, idx) => {
      const d = Math.abs(1200 * Math.log2(f / M.freqMidi(midi)));
      if (d < melhor) { melhor = d; c = idx; }
    });
    const estado = Math.abs(i.cents) <= 5 ? 'Afinado' : i.cents < 0 ? 'Baixo' : 'Alto';
    $('nota').textContent = `${i.nota}${i.oitava} (${M.PT[i.midi % 12]})`;
    $('hz').textContent = f.toFixed(2) + ' Hz';
    $('cents').textContent = `${i.cents >= 0 ? '+' : ''}${i.cents.toFixed(0)} cents: ${estado}`;
    $('agulha').setAttribute('transform', `rotate(${Math.max(-50, Math.min(50, i.cents)) * 1.5} 150 115)`);
    const alvo = c >= 0 ? alvosAfinador[c] : null;
    const centsAlvo = alvo ? 1200 * Math.log2(f / M.freqMidi(alvo)) : i.cents;
    const nomeAlvo = alvo ? `${M.NOTAS[alvo % 12]}${Math.floor(alvo / 12) - 1} (${M.PT[alvo % 12]})` : '';
    if (alvo && Math.abs(centsAlvo) > 50) {
      $('estado-afinacao').textContent = centsAlvo < 0
        ? `aperte a tarraxa até virar ${nomeAlvo}` : `afrouxe a tarraxa até virar ${nomeAlvo}`;
      $('estado-afinacao').className = 'longe';
    } else {
      $('estado-afinacao').textContent = Math.abs(centsAlvo) <= 5 ? '✓ AFINADO' : centsAlvo < 0 ? 'baixo — aperte a tarraxa' : 'alto — afrouxe a tarraxa';
      $('estado-afinacao').className = Math.abs(centsAlvo) <= 5 ? 'ok' : '';
    }
    const btn = document.querySelector(`#referencias [data-corda="${c}"]`);
    if (btn) btn.classList.add('perto');
    desenharHeadstock(c);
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
  montarAfinador();

  // Seletores
  const opcoes = (id, lista) => lista.forEach(([v, t]) => $(id).add(new Option(t, v)));
  const tons = M.NOTAS.map((n, i) => [n, `${n} (${M.PT[i]})`]);
  opcoes('tonica-escala', tons);
  opcoes('tonica-acorde', tons);
  opcoes('tipo-acorde', Object.keys(M.ACORDES).map((k) => [k, k === 'dim' ? 'tríade diminuta' : k === 'dim7' ? 'diminuto' : M.ACORDES[k].sufixo || (k === 'maior' ? 'maior' : k)]));

  // Escalas e CAGED
  let formaSel = null;
  const ROTULOS = ['6ª Mi grave', '5ª Lá', '4ª Ré', '3ª Sol', '2ª Si', '1ª Mi agudo'];
  let modoDueto = false;
  function braco() {
    const t = $('tonica-escala').value, tipo = $('tipo-escala').value;
    const notas = M.escala(t, tipo);
    const janelas = formaSel === null ? null : M.caged(t, tipo)[formaSel].janelas;
    // Geometria do modelo aprovado (headstock 3+3, trastes temperados)
    const NUT = 318, LARG = 842, BY = 92, ALT = 136, CASAS = 15;
    const ratios = [0];
    for (let i = 1; i <= CASAS; i++) ratios.push(1 - Math.pow(2, -i / 12));
    const fx = ratios.map((r) => NUT + (r / ratios[CASAS]) * LARG);
    const cx = (f) => f === 0 ? NUT - 20 : (fx[f - 1] + fx[f]) / 2;
    const sy = (c) => BY + 16 + c * (ALT - 32) / 5; // c=0: 6a corda (grave) em cima
    let s = '<svg viewBox="0 0 1200 320" width="1200" height="320"><defs>'
      + '<linearGradient id="woodGrad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#4e2a1b"/><stop offset=".28" stop-color="#6b3d27"/>'
      + '<stop offset=".52" stop-color="#5a311f"/><stop offset=".78" stop-color="#4d2819"/>'
      + '<stop offset="1" stop-color="#32180e"/></linearGradient>'
      + '<linearGradient id="hsWoodGrad" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#3d1e12"/><stop offset=".35" stop-color="#6b3c26"/>'
      + '<stop offset=".7" stop-color="#4f2918"/><stop offset="1" stop-color="#2b140b"/></linearGradient>'
      + '<linearGradient id="nutGrad" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0" stop-color="#cfc1a8"/><stop offset=".5" stop-color="#f3ebd9"/>'
      + '<stop offset="1" stop-color="#d8ccb5"/></linearGradient>'
      + '<radialGradient id="pegGrad" cx=".35" cy=".3" r=".7">'
      + '<stop offset="0" stop-color="#f7f9fb"/><stop offset=".6" stop-color="#9ca9b5"/>'
      + '<stop offset="1" stop-color="#4f5a64"/></radialGradient>'
      + '<radialGradient id="postGrad" cx=".35" cy=".3" r=".7">'
      + '<stop offset="0" stop-color="#f5f8fb"/><stop offset=".55" stop-color="#8e9ba6"/>'
      + '<stop offset="1" stop-color="#3c454d"/></radialGradient>'
      + '<filter id="glowCyan" x="-120%" y="-120%" width="340%" height="340%">'
      + '<feGaussianBlur stdDeviation="8" result="b1"/><feGaussianBlur stdDeviation="3" in="SourceGraphic" result="b2"/>'
      + '<feMerge><feMergeNode in="b1"/><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
      + '<filter id="glowAmber" x="-120%" y="-120%" width="340%" height="340%">'
      + '<feGaussianBlur stdDeviation="7" result="b1"/><feGaussianBlur stdDeviation="3" in="SourceGraphic" result="b2"/>'
      + '<feMerge><feMergeNode in="b1"/><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
      + '</defs>';
    const pegXs = [135, 203, 271];
    pegXs.forEach((x) => {
      s += `<rect x="${x - 5}" y="54" width="10" height="${BY - 52}" rx="2" fill="#69737d"/>`;
      s += `<rect x="${x - 5}" y="${BY + ALT - 2}" width="10" height="${268 - BY - ALT}" rx="2" fill="#69737d"/>`;
      [52, 268].forEach((cy) => {
        s += `<ellipse cx="${x}" cy="${cy + 3}" rx="23" ry="13.5" fill="rgba(0,0,0,.45)"/>`
          + `<ellipse cx="${x}" cy="${cy}" rx="23" ry="13.5" fill="url(#pegGrad)" stroke="#262e35" stroke-width="1.8"/>`
          + `<ellipse cx="${x - 5}" cy="${cy - 4}" rx="9" ry="3.5" fill="#fff" opacity=".45"/>`;
      });
    });
    const hs = `M68 86 C58 106 52 132 52 160 C52 188 58 214 68 234 Q92 226 130 230 `
      + `Q225 236 282 228 Q304 226 ${NUT} ${BY + ALT} L${NUT} ${BY} `
      + `Q304 ${BY - 2} 282 ${BY - 4} Q225 ${BY - 12} 130 ${BY - 6} Q92 ${BY - 2} 68 86 Z`;
    s += `<path d="${hs}" fill="url(#hsWoodGrad)" stroke="#1f0d07" stroke-width="3.2"/>`;
    pegXs.forEach((x) => {
      [BY + 26, BY + ALT - 26].forEach((py) => {
        s += `<circle cx="${x + 2}" cy="${py + 3}" r="12.5" fill="rgba(0,0,0,.45)"/>`
          + `<circle cx="${x}" cy="${py}" r="12" fill="#4b535c" stroke="#181d22" stroke-width="1.5"/>`
          + `<circle cx="${x}" cy="${py}" r="8.8" fill="url(#postGrad)" stroke="#283037" stroke-width="1.2"/>`
          + `<circle cx="${x}" cy="${py}" r="4.2" fill="#c6cfd8" stroke="#3b434b" stroke-width=".9"/>`
          + `<circle cx="${x}" cy="${py}" r="1.7" fill="#1f252b"/>`;
      });
    });
    s += `<rect x="${NUT}" y="${BY}" width="${LARG}" height="${ALT}" fill="url(#woodGrad)" stroke="#26130c" stroke-width="3"/>`;
    s += `<rect x="${NUT - 6}" y="${BY - 2}" width="12" height="${ALT + 4}" rx="2" fill="url(#nutGrad)" stroke="#5c4f3d"/>`;
    [3, 5, 7, 9, 15].forEach((f) => {
      s += `<circle cx="${cx(f)}" cy="${BY + ALT / 2}" r="6.5" fill="rgba(235,225,205,.55)"/>`;
    });
    [0.28, 0.72].forEach((k) => {
      s += `<circle cx="${cx(12)}" cy="${BY + ALT * k}" r="6.5" fill="rgba(235,225,205,.55)"/>`;
    });
    for (let f = 1; f <= CASAS; f++) {
      s += `<line x1="${fx[f] + 2}" y1="${BY}" x2="${fx[f] + 2}" y2="${BY + ALT}" stroke="rgba(0,0,0,.45)" stroke-width="2.5"/>`
        + `<line x1="${fx[f]}" y1="${BY}" x2="${fx[f]}" y2="${BY + ALT}" stroke="#d8e1e8" stroke-width="3.2" opacity=".92"/>`
        + `<text x="${cx(f)}" y="${BY + ALT + 24}" class="num">${f}</text>`;
    }
    s += `<text x="${NUT}" y="${BY + ALT + 24}" class="num">0</text>`
      + `<text x="${NUT}" y="${BY + ALT + 44}" class="num">pestana</text>`;
    const pegMap = [
      { x: pegXs[2], y: BY + 26 }, { x: pegXs[1], y: BY + 26 }, { x: pegXs[0], y: BY + 26 },
      { x: pegXs[0], y: BY + ALT - 26 }, { x: pegXs[1], y: BY + ALT - 26 }, { x: pegXs[2], y: BY + ALT - 26 }
    ];
    M.CORDAS.forEach((aberta, c) => {
      const y = sy(c), w = 3.6 - c * 0.44, cor = c < 3 ? '#e0a96d' : '#dce5ee';
      s += `<text x="44" y="${y + 4}" class="rotulo">${ROTULOS[c]}</text>`;
      s += `<line x1="${pegMap[c].x}" y1="${pegMap[c].y}" x2="${NUT}" y2="${y}" stroke="${cor}" stroke-width="${w}" opacity=".95"/>`
        + `<line x1="${NUT}" y1="${y + 2.6}" x2="${NUT + LARG}" y2="${y + 2.6}" stroke="rgba(0,0,0,.48)" stroke-width="${w + 0.6}"/>`
        + `<line x1="${NUT}" y1="${y}" x2="${NUT + LARG}" y2="${y}" stroke="${cor}" stroke-width="${w}"/>`;
      for (let f = 0; f <= CASAS; f++) {
        const midi = aberta + f, n = midi % 12;
        const on = !modoDueto && notas.includes(n) && (!janelas || janelas.some(([a, b]) => f >= a && f <= b));
        s += `<g data-midi="${midi}" data-pos="${c}-${f}">`;
        if (on) {
          const tonica = n === M.pc(t);
          const corNota = tonica ? '#38e8ff' : '#ffb04d';
          s += `<circle cx="${cx(f)}" cy="${y}" r="17" fill="${corNota}" opacity=".26" filter="url(#${tonica ? 'glowCyan' : 'glowAmber'})"/>`
            + `<circle class="nota-bolha" cx="${cx(f)}" cy="${y}" r="11" fill="#071522" stroke="${corNota}" stroke-width="2.6"/>`
            + `<text x="${cx(f)}" y="${y + 4}" fill="#fff" font-weight="bold" font-size="11">${M.NOTAS[n]}</text>`;
        } else {
          s += `<circle cx="${cx(f)}" cy="${y}" r="11" fill="transparent"/>`;
        }
        s += '</g>';
      }
    });
    $('braco').innerHTML = s + '</svg>';
    const NOMES_ESCALA = { maior: 'Escala maior', menor: 'Menor natural',
      pentaMaior: 'Pentatônica maior', pentaMenor: 'Pentatônica menor', blues: 'Pentatônica blues' };
    $('titulo-escala').textContent = NOMES_ESCALA[tipo] + ' de ' + t + (modoDueto ? ' — duetada' : '');
    $('lista-notas').textContent = 'Notas: ' + notas.map((n) => M.NOTAS[n]).join(', ')
      + ' · 6ª corda (grave) em cima, como no violão no colo.';
    document.querySelectorAll('#caged button').forEach((b, i) => b.classList.toggle('primary', i - 1 === (formaSel === null ? -1 : formaSel)));
    aplicarZoom();
    document.querySelectorAll('#penta button').forEach((b, i) => b.classList.toggle('primary', i === formaSel && tipo === 'pentaMenor'));
  }
  let zoomBraco = 1;
  function aplicarZoom() {
    const svg = document.querySelector('#braco svg');
    if (svg) svg.style.minWidth = Math.round(780 * zoomBraco) + 'px';
  }
  $('zoom-mais').onclick = () => { zoomBraco = Math.min(2, zoomBraco + 0.25); aplicarZoom(); };
  $('zoom-menos').onclick = () => { zoomBraco = Math.max(0.6, zoomBraco - 0.25); aplicarZoom(); };

  // Botões das formas CAGED e desenhos da pentatônica
  const FORMAS = ['C', 'A', 'G', 'E', 'D'];
  $('caged').replaceChildren(...['Todas', ...FORMAS.map((f) => 'Forma ' + f)].map((rotulo, i) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = rotulo;
    b.onclick = () => { formaSel = i === 0 ? null : i - 1; braco(); };
    return b;
  }));
  $('penta').replaceChildren(...[1, 2, 3, 4, 5].map((n, i) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = 'Desenho ' + n;
    b.onclick = () => {
      $('tipo-escala').value = 'pentaMenor';
      formaSel = i;
      braco();
    };
    return b;
  }));
  $('parar-som').onclick = parar;
  $('btn-explique').onclick = () => {
    const ex = $('explicacao');
    ex.hidden = !ex.hidden;
  };
  function tocarDueto(graus) {
    // Dueto nas cordas Si e Mi (1a e 2a), como nas tablaturas de viola/sertanejo:
    // pares andando pelo braço, terça ou sexta entre as duas notas.
    parar();
    const t = $('tonica-escala').value, tipo = $('tipo-escala').value;
    const notas = M.escala(t, tipo);
    const [c1, c2] = $('par-dueto').value.split('-').map(Number);
    const seq = [];
    for (let f = 0; f <= 15; f++) {
      const pcB = (M.CORDAS[c1] + f) % 12;
      if (!notas.includes(pcB)) continue;
      const grau = notas.indexOf(pcB);
      const pcAlvo = notas[(grau + graus) % notas.length];
      for (let f2 = Math.max(0, f - 4); f2 <= Math.min(15, f + 4); f2++) {
        if ((M.CORDAS[c2] + f2) % 12 === pcAlvo && M.CORDAS[c2] + f2 > M.CORDAS[c1] + f && Math.abs(f2 - f) <= 4) {
          seq.push([{ midi: M.CORDAS[c1] + f, pos: c1 + '-' + f },
                    { midi: M.CORDAS[c2] + f2, pos: c2 + '-' + f2 }]);
          break;
        }
      }
    }
    const passo = 60000 / Number($('vel-dueto').value);
    const idaEVolta = seq.concat(seq.slice(0, -1).reverse());
    idaEVolta.forEach((par, i) => {
      par.forEach((n) => corda(n.midi, i * passo / 1000));
      timersDesenho.push(setTimeout(() => {
        document.querySelectorAll('#braco .acesa').forEach((el) => el.classList.remove('acesa'));
        par.forEach((n) => {
          const g = document.querySelector(`#braco [data-pos="${n.pos}"]`);
          if (!g) return;
          g.innerHTML = `<circle class="nota-bolha acesa" cx="${g.querySelector('circle').getAttribute('cx')}" cy="${g.querySelector('circle').getAttribute('cy')}" r="13" fill="var(--accent)"/>`
            + `<text x="${g.querySelector('circle').getAttribute('cx')}" y="${Number(g.querySelector('circle').getAttribute('cy')) + 4}" fill="#04222b" font-weight="800" font-size="11">${M.NOTAS[n.midi % 12]}</text>`;
        });
      }, i * passo));
    });
  }
  (() => {
    const nomes = ['Mi grave', 'Lá', 'Ré', 'Sol', 'Si', 'Mi agudo'];
    const sel = $('par-dueto');
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) {
      sel.add(new Option(`${nomes[a]} + ${nomes[b]}`, `${a}-${b}`));
    }
    sel.value = '4-5';
  })();
  $('btn-dueto').onclick = () => {
    modoDueto = !modoDueto;
    $('painel-dueto').hidden = !modoDueto;
    $('btn-dueto').classList.toggle('primary', modoDueto);
    parar();
    braco();
  };
  $('limpar-dueto').onclick = () => { parar(); braco(); };
  $('vel-dueto').oninput = () => { $('vel-dueto-num').textContent = $('vel-dueto').value + ' bpm'; };
  $('dueto-tercas').onclick = () => tocarDueto(2);
  $('dueto-sextas').onclick = () => tocarDueto(5);
  $('tocar-desenho').onclick = () => {
    const t = $('tonica-escala').value;
    const tipo = $('tipo-escala').value;
    const notas = M.escala(t, tipo);
    const janelas = formaSel === null ? [[0, 15]] : M.caged(t, tipo)[formaSel].janelas;
    const seq = [];
    M.CORDAS.forEach((aberta, c) => {
      for (let f = 0; f <= 15; f++) {
        if (notas.includes((aberta + f) % 12) && janelas.some(([a, b]) => f >= a && f <= b)) seq.push({ midi: aberta + f, pos: c + '-' + f });
      }
    });
    seq.sort((a, b) => a.midi - b.midi);
    const idaEVolta = seq.concat(seq.slice(0, -1).reverse());
    idaEVolta.forEach((item, i) => {
      corda(item.midi, i * 0.32);
      timersDesenho.push(setTimeout(() => {
        document.querySelectorAll('#braco .acesa').forEach((el) => el.classList.remove('acesa'));
        const el = document.querySelector(`#braco [data-pos="${item.pos}"] .nota-bolha`);
        if (el) el.classList.add('acesa');
      }, i * 320));
    });
    timersDesenho.push(setTimeout(() => document.querySelectorAll('#braco .acesa')
      .forEach((el) => el.classList.remove('acesa')), idaEVolta.length * 320 + 300));
  };
  $('braco').addEventListener('click', (e) => {
    const g = e.target.closest('[data-midi]');
    if (g) corda(Number(g.dataset.midi));
  });
  $('tonica-escala').onchange = $('tipo-escala').onchange = braco;

  // Diagramas de acordes
  function pestanaDe(v) {
    if (typeof v.pestana !== 'number') return v.pestana || null;
    const cs = v.casas.map((f, c) => (f === v.pestana ? c : -1)).filter((c) => c >= 0);
    return cs.length > 1 ? { casa: v.pestana, de: Math.min(...cs), ate: Math.max(...cs) } : null;
  }
  function bracoAcorde(v, titulo) {
    // Mesmo braço da aba Harmonia (geometria e gradientes reaproveitados)
    const pest = pestanaDe(v);
    const NUT_X = 310, BW = 895, BY = 92, BH = 136;
    const pos = [0];
    for (let i = 1; i <= 15; i++) pos.push(1 - Math.pow(2, -i / 14));
    const fx = pos.map((r) => NUT_X + (r / pos[15]) * BW);
    const sy = Array.from({ length: 6 }, (_, i) => BY + 16 + (i * (BH - 32)) / 5);
    const pegXs = [130, 198, 266];
    const pegMap = [
      { x: pegXs[2], y: BY + 26 }, { x: pegXs[1], y: BY + 26 }, { x: pegXs[0], y: BY + 26 },
      { x: pegXs[0], y: BY + BH - 26 }, { x: pegXs[1], y: BY + BH - 26 }, { x: pegXs[2], y: BY + BH - 26 }];
    let s = '<svg viewBox="0 0 1240 320" class="braco-svg"><defs>'
      + '<linearGradient id="awood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e2a1b"/><stop offset=".35" stop-color="#6b3d27"/><stop offset=".7" stop-color="#4d2819"/><stop offset="1" stop-color="#3a1f14"/></linearGradient>'
      + '<linearGradient id="ahs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d1e12"/><stop offset=".5" stop-color="#6b3c26"/><stop offset="1" stop-color="#2b140b"/></linearGradient>'
      + '<radialGradient id="apeg" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#f7f9fb"/><stop offset=".6" stop-color="#9ca9b5"/><stop offset="1" stop-color="#4f5a64"/></radialGradient>'
      + '</defs>';
    pegXs.forEach((x) => {
      s += `<rect x="${x - 5}" y="54" width="10" height="${BY - 52}" rx="2" fill="#69737d"/>`;
      s += `<rect x="${x - 5}" y="${BY + BH - 2}" width="10" height="${268 - BY - BH}" rx="2" fill="#69737d"/>`;
      [52, 268].forEach((cy) => { s += `<ellipse cx="${x}" cy="${cy}" rx="23" ry="13.5" fill="url(#apeg)" stroke="#262e35" stroke-width="1.8"/>`; });
    });
    s += `<path d="M 64 86 C 54 106, 48 132, 48 160 C 48 188, 54 214, 64 234 Q 88 226, 126 230 Q 220 236, 276 228 Q 298 226, ${NUT_X} ${BY + BH} L ${NUT_X} ${BY} Q 298 ${BY - 2}, 276 ${BY - 4} Q 220 ${BY - 12}, 126 ${BY - 6} Q 88 ${BY - 2}, 64 86 Z" fill="url(#ahs)" stroke="#1f0d07" stroke-width="3.2"/>`;
    pegXs.forEach((x) => [BY + 26, BY + BH - 26].forEach((py) => {
      s += `<circle cx="${x}" cy="${py}" r="11" fill="url(#apeg)" stroke="#283037" stroke-width="1.5"/><circle cx="${x}" cy="${py}" r="2" fill="#1f252b"/>`;
    }));
    s += `<rect x="${NUT_X}" y="${BY}" width="${BW}" height="${BH}" fill="url(#awood)" stroke="#26130c" stroke-width="3"/>`;
    s += `<rect x="${NUT_X - 6}" y="${BY - 2}" width="12" height="${BH + 4}" rx="2" fill="#f3ebd9"/>`;
    [3, 5, 7, 9, 15].forEach((f) => { s += `<circle cx="${(fx[f - 1] + fx[f]) / 2}" cy="${BY + BH / 2}" r="6" fill="rgba(235,225,205,0.48)"/>`; });
    [0.28, 0.72].forEach((k) => { s += `<circle cx="${(fx[11] + fx[12]) / 2}" cy="${BY + BH * k}" r="6" fill="rgba(235,225,205,0.48)"/>`; });
    for (let i = 1; i <= 15; i++) s += `<line x1="${fx[i]}" y1="${BY}" x2="${fx[i]}" y2="${BY + BH}" stroke="#d8e1e8" stroke-width="2.8" opacity="0.9"/>`;
    [1, 3, 5, 7, 9, 12, 15].forEach((f) => { s += `<text x="${(fx[f - 1] + fx[f]) / 2}" y="${BY + BH + 20}" fill="#6d90a8" font-size="13" text-anchor="middle">${f}ª</text>`; });
    sy.forEach((y, i) => {
      const w = 3.6 - i * 0.44, cor = i < 3 ? '#e0a96d' : '#dce5ee';
      s += `<line x1="${pegMap[i].x}" y1="${pegMap[i].y}" x2="${NUT_X}" y2="${y}" stroke="${cor}" stroke-width="${w}"/>`;
      s += `<line x1="${NUT_X}" y1="${y}" x2="${NUT_X + BW}" y2="${y}" stroke="${cor}" stroke-width="${w}"/>`;
    });
    if (pest) {
      const cx = (fx[pest.casa - 1] + fx[pest.casa]) / 2;
      s += `<rect x="${cx - 11}" y="${sy[pest.de] - 14}" width="22" height="${sy[pest.ate] - sy[pest.de] + 28}" rx="11" fill="var(--accent)" opacity="0.9"/>`;
      s += `<text x="${cx}" y="${BY - 14}" fill="var(--accent)" font-size="15" font-weight="700" text-anchor="middle">pestana ${pest.casa}ª</text>`;
    }
    const baixo = v.casas.findIndex((f) => f >= 0);
    v.casas.forEach((f, c) => {
      const rx = NUT_X + BW + 24;
      if (f < 0) s += `<text x="${rx}" y="${sy[c] + 6}" fill="#ff8b8b" font-size="26" font-weight="700" text-anchor="middle">×</text>`;
      else if (c === baixo) s += `<circle cx="${rx}" cy="${sy[c]}" r="10" fill="#fff"/>`;
      else s += `<circle cx="${rx}" cy="${sy[c]}" r="10" fill="none" stroke="#fff" stroke-width="2.6"/>`;
      if (f < 0) s += `<text x="${NUT_X - 26}" y="${sy[c] + 5}" fill="#ff8b8b" font-size="17" font-weight="700" text-anchor="middle">×</text>`;
      else if (f === 0) s += `<circle cx="${NUT_X - 26}" cy="${sy[c]}" r="9" fill="none" stroke="var(--accent)" stroke-width="2.4"/>`;
      else if (pest && f === pest.casa && c >= pest.de && c <= pest.ate) {}
      else {
        const cx = (fx[f - 1] + fx[f]) / 2;
        s += `<circle cx="${cx}" cy="${sy[c]}" r="11" fill="#071522" stroke="var(--accent)" stroke-width="2.6"/><text x="${cx}" y="${sy[c] + 4}" fill="#fff" font-size="12" font-weight="700" text-anchor="middle">${v.dedo[c]}</text>`;
      }
    });
    $('braco-acorde').innerHTML = `<p class="braco-titulo">${titulo} no braço — clique numa maneira acima para trocar</p>` + s + '</svg>';
  }
  function diagrama(v, titulo) {
    const alto = Math.max(...v.casas);
    const ini = v.base && v.base > 1 ? v.base : (alto <= 4 ? 1 : v.casaBase);
    const x = (c) => 30 + c * 24, y = (f) => 30 + (f - ini + 0.5) * 30;
    let s = '<svg viewBox="0 0 180 190" width="180" height="190">';
    for (let c = 0; c < 6; c++) s += `<line x1="${x(c)}" y1="30" x2="${x(c)}" y2="180" stroke="#999"/>`;
    for (let i = 0; i <= 5; i++) s += `<line x1="30" y1="${30 + i * 30}" x2="150" y2="${30 + i * 30}" stroke="#999" stroke-width="${i === 0 && ini === 1 ? 5 : 1}"/>`;
    if (ini > 1) s += `<text x="12" y="50" class="num">${ini}ª</text>`;
    const pest = typeof v.pestana === 'number' ? pestanaDe(v) : v.pestana;
    if (pest) {
      s += `<rect x="${x(pest.de) - 9}" y="${y(pest.casa) - 9}" width="${x(pest.ate) - x(pest.de) + 18}" height="18" rx="9" fill="var(--accent)"/>`;
    }
    v.casas.forEach((f, c) => {
      if (f <= 0) s += `<text x="${x(c)}" y="20" class="num">${f ? '×' : '○'}</text>`;
      else if (pest && f === pest.casa && c >= pest.de && c <= pest.ate) { /* pestana ja mostra */ }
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
    const notasFig = document.createElement('figcaption');
    notasFig.textContent = v.casas.map((f, c) => f < 0 ? '×' : M.NOTAS[(M.CORDAS[c] + f) % 12]).join(' · ');
    fig.append(legenda, notasFig, b);
    return fig;
  }
  let cagedAcordes = false;
  $('btn-caged-acordes').onclick = () => {
    cagedAcordes = !cagedAcordes;
    $('btn-caged-acordes').classList.toggle('primary', cagedAcordes);
    acorde();
  };
  function acorde() {
    const t = $('tonica-acorde').value, tipo = $('tipo-acorde').value;
    const def = M.ACORDES[tipo];
    $('info-acorde').textContent = `${t}${def.sufixo}. Notas: ${def.int.map((i) => M.NOTAS[(M.pc(t) + i) % 12]).join(', ')}. Intervalos: ${def.int.map((i) => M.INTERVALOS[i]).join(', ')}.`;
    const vars = M.variacoes(t, tipo);
    const CHAVES_DB = ['C','Csharp','D','Eb','E','F','Fsharp','G','Ab','A','Bb','B'];
    const doBanco = (!cagedAcordes && window.ACORDES_DB)
      ? (window.ACORDES_DB[CHAVES_DB[M.pc(t)]] || {})[tipo] : null;
    const lista = cagedAcordes ? vars
      : (doBanco && doBanco.length ? doBanco.slice(0, 5) : vars.slice(0, 5));
    const figs = lista.map((v, i) => {
      const nome = cagedAcordes && v.forma ? 'Forma ' + v.forma : 'Maneira ' + (i + 1);
      const fig = diagrama(v, nome);
      fig.classList.add('clicavel');
      fig.onclick = (e) => {
        if (e.target.tagName === 'BUTTON') return;
        figs.forEach((f) => f.classList.remove('selecionada'));
        fig.classList.add('selecionada');
        bracoAcorde(v, nome);
      };
      return fig;
    });
    $('diagramas').replaceChildren(...figs);
    if (lista.length) {
      figs[0].classList.add('selecionada');
      bracoAcorde(lista[0], cagedAcordes && lista[0].forma ? 'Forma ' + lista[0].forma : 'Maneira 1');
    }
  }
  $('tonica-acorde').onchange = $('tipo-acorde').onchange = acorde;

  // Busca de acorde digitado
  const NOMES_PT = { do:'C', re:'D', mi:'E', fa:'F', sol:'G', la:'A', si:'B' };
  function buscarAcorde() {
    let q = $('busca-acorde').value.trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    $('busca-erro').textContent = '';
    let raiz = null, resto = '';
    for (const [pt, en] of Object.entries(NOMES_PT)) {
      if (q.startsWith(pt)) { raiz = en; resto = q.slice(pt.length).trim(); break; }
    }
    if (!raiz) {
      const m = q.match(/^([a-g])(#|b)?(.*)$/);
      if (!m) { $('busca-erro').textContent = 'Não entendi. Tente: Am, Bm7, F#m, sol maior.'; return; }
      raiz = m[1].toUpperCase() + (m[2] === '#' ? '#' : '');
      if (m[2] === 'b') raiz = M.NOTAS[(M.pc(m[1].toUpperCase()) + 11) % 12];
      resto = m[3].trim();
    }
    resto = resto.replace('maior', '').replace('menor', 'm').replace(' ', '')
      .replace('diminuto', 'dim7').replace('°7', 'dim7').replace('°', 'dim7');
    const tipos = Object.entries(M.ACORDES)
      .sort((a, b) => b[1].sufixo.length - a[1].sufixo.length);
    const achado = tipos.find(([, def]) => def.sufixo.toLowerCase() === resto);
    if (!achado) { $('busca-erro').textContent = 'Tipo de acorde não reconhecido: "' + resto + '".'; return; }
    $('tonica-acorde').value = raiz;
    $('tipo-acorde').value = achado[0];
    acorde();
  }
  $('btn-busca').onclick = buscarAcorde;
  $('busca-acorde').addEventListener('keydown', (e) => { if (e.key === 'Enter') buscarAcorde(); });

  // Montador: braço vazio que diz o nome do acorde
  const montado = [0, 0, 0, 0, 0, 0];
  let pestanaMontada = null; // {casa, de, ate} // casa por corda; -1 abafada, 0 solta
  function identificar() {
    const notas = [];
    montado.forEach((f, c) => { if (f >= 0) notas.push((M.CORDAS[c] + f) % 12); });
    if (notas.length < 2) return 'Marque pelo menos duas cordas.';
    const unicas = [...new Set(notas)];
    const baixo = notas[0];
    const nomes = [];
    for (let r = 0; r < 12; r++) {
      for (const [tipo, def] of Object.entries(M.ACORDES)) {
        const esperado = def.int.map((i) => (r + i) % 12);
        if (esperado.length === unicas.length && esperado.every((n) => unicas.includes(n))) {
          let nome = M.NOTAS[r] + def.sufixo;
          if (baixo !== r) nome += '/' + M.NOTAS[baixo];
          nomes.push(nome);
        }
      }
    }
    const lista = unicas.map((n) => M.NOTAS[n]).join(', ');
    if (!nomes.length) return 'Não reconheci um acorde conhecido. Notas: ' + lista;
    const peso = (n) => (/m5\+|dim|aug|5\+/.test(n) ? 2 : 0) + (n.includes('/') ? 1 : 0);
    nomes.sort((a, b) => (peso(a) - peso(b)) || (a.length - b.length));
    return 'Esse acorde é: ' + nomes[0] + ' (notas: ' + lista + ')';
  }
  function desenharMontador() {
    const NUT_X = 310, BW = 895, BY = 92, BH = 136;
    const pos = [0];
    for (let i = 1; i <= 15; i++) pos.push(1 - Math.pow(2, -i / 14));
    const fx = pos.map((r) => NUT_X + (r / pos[15]) * BW);
    const sy = Array.from({ length: 6 }, (_, i) => BY + 16 + (i * (BH - 32)) / 5);
    const pegXs = [130, 198, 266];
    const pegMap = [
      { x: pegXs[2], y: BY + 26 }, { x: pegXs[1], y: BY + 26 }, { x: pegXs[0], y: BY + 26 },
      { x: pegXs[0], y: BY + BH - 26 }, { x: pegXs[1], y: BY + BH - 26 }, { x: pegXs[2], y: BY + BH - 26 }];
    let s = '<svg viewBox="0 0 1240 320" class="braco-svg"><defs>'
      + '<linearGradient id="dwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e2a1b"/><stop offset=".35" stop-color="#6b3d27"/><stop offset=".7" stop-color="#4d2819"/><stop offset="1" stop-color="#3a1f14"/></linearGradient>'
      + '<linearGradient id="dhs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d1e12"/><stop offset=".5" stop-color="#6b3c26"/><stop offset="1" stop-color="#2b140b"/></linearGradient>'
      + '<radialGradient id="dpeg" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#f7f9fb"/><stop offset=".6" stop-color="#9ca9b5"/><stop offset="1" stop-color="#4f5a64"/></radialGradient>'
      + '</defs>';
    pegXs.forEach((x) => {
      s += `<rect x="${x - 5}" y="54" width="10" height="${BY - 52}" rx="2" fill="#69737d"/>`;
      s += `<rect x="${x - 5}" y="${BY + BH - 2}" width="10" height="${268 - BY - BH}" rx="2" fill="#69737d"/>`;
      [52, 268].forEach((cy) => { s += `<ellipse cx="${x}" cy="${cy}" rx="23" ry="13.5" fill="url(#dpeg)" stroke="#262e35" stroke-width="1.8"/>`; });
    });
    s += `<path d="M 64 86 C 54 106, 48 132, 48 160 C 48 188, 54 214, 64 234 Q 88 226, 126 230 Q 220 236, 276 228 Q 298 226, ${NUT_X} ${BY + BH} L ${NUT_X} ${BY} Q 298 ${BY - 2}, 276 ${BY - 4} Q 220 ${BY - 12}, 126 ${BY - 6} Q 88 ${BY - 2}, 64 86 Z" fill="url(#dhs)" stroke="#1f0d07" stroke-width="3.2"/>`;
    pegXs.forEach((x) => [BY + 26, BY + BH - 26].forEach((py) => {
      s += `<circle cx="${x}" cy="${py}" r="11" fill="url(#dpeg)" stroke="#283037" stroke-width="1.5"/><circle cx="${x}" cy="${py}" r="2" fill="#1f252b"/>`;
    }));
    s += `<rect x="${NUT_X}" y="${BY}" width="${BW}" height="${BH}" fill="url(#dwood)" stroke="#26130c" stroke-width="3"/>`;
    s += `<rect x="${NUT_X - 6}" y="${BY - 2}" width="12" height="${BH + 4}" rx="2" fill="#f3ebd9"/>`;
    [3, 5, 7, 9, 15].forEach((f) => { s += `<circle cx="${(fx[f - 1] + fx[f]) / 2}" cy="${BY + BH / 2}" r="6" fill="rgba(235,225,205,0.48)"/>`; });
    [0.28, 0.72].forEach((k) => { s += `<circle cx="${(fx[11] + fx[12]) / 2}" cy="${BY + BH * k}" r="6" fill="rgba(235,225,205,0.48)"/>`; });
    for (let i = 1; i <= 15; i++) s += `<line x1="${fx[i]}" y1="${BY}" x2="${fx[i]}" y2="${BY + BH}" stroke="#d8e1e8" stroke-width="2.8" opacity="0.9"/>`;
    [1, 3, 5, 7, 9, 12, 15].forEach((f) => { s += `<text x="${(fx[f - 1] + fx[f]) / 2}" y="${BY + BH + 20}" fill="#6d90a8" font-size="13" text-anchor="middle">${f}ª</text>`; });
    sy.forEach((y, i) => {
      const w = 3.6 - i * 0.44, cor = i < 3 ? '#e0a96d' : '#dce5ee';
      s += `<line x1="${pegMap[i].x}" y1="${pegMap[i].y}" x2="${NUT_X}" y2="${y}" stroke="${cor}" stroke-width="${w}"/>`;
      s += `<line x1="${NUT_X}" y1="${y}" x2="${NUT_X + BW}" y2="${y}" stroke="${cor}" stroke-width="${w}"/>`;
    });
    const baixo = montado.findIndex((f) => f >= 0);
    const casaPest = pestanaMontada ? pestanaMontada.casa : null;
    let barraPest = '';
    if (pestanaMontada) {
      const cx = (fx[casaPest - 1] + fx[casaPest]) / 2;
      barraPest += `<g id="pestana-movel" style="cursor:grab;touch-action:none"><rect x="${cx - 11}" y="${sy[pestanaMontada.de] - 14}" width="22" height="${sy[pestanaMontada.ate] - sy[pestanaMontada.de] + 28}" rx="11" fill="var(--accent)" opacity="0.92"/>`;
      barraPest += `<circle data-alca="de" cx="${cx}" cy="${sy[pestanaMontada.de] - 14}" r="10" fill="#fff" style="cursor:ns-resize"/>`;
      barraPest += `<circle data-alca="ate" cx="${cx}" cy="${sy[pestanaMontada.ate] + 14}" r="10" fill="#fff" style="cursor:ns-resize"/></g>`;
      s += `<text x="${cx}" y="${BY - 14}" fill="var(--accent)" font-size="15" font-weight="700" text-anchor="middle">pestana ${casaPest}ª — arraste para mover, puxe as pontas para ajustar</text>`;
    }
    montado.forEach((f, c) => {
      const rx = NUT_X + BW + 24;
      s += `<g data-corda="${c}"><circle cx="${rx}" cy="${sy[c]}" r="16" fill="transparent"/>`;
      if (f < 0) s += `<text x="${rx}" y="${sy[c] + 6}" fill="#ff8b8b" font-size="26" font-weight="700" text-anchor="middle">×</text>`;
      else if (c === baixo) s += `<circle cx="${rx}" cy="${sy[c]}" r="10" fill="#fff"/>`;
      else s += `<circle cx="${rx}" cy="${sy[c]}" r="10" fill="none" stroke="#fff" stroke-width="2.6"/>`;
      s += '</g>';
      if (f > 0 && f !== casaPest) {
        const cx = (fx[f - 1] + fx[f]) / 2;
        s += `<circle cx="${cx}" cy="${sy[c]}" r="14" fill="var(--accent)"/><text x="${cx}" y="${sy[c] + 4}" fill="#04222b" font-size="12" font-weight="800" text-anchor="middle">${M.NOTAS[(M.CORDAS[c] + f) % 12]}</text>`;
      } else if (f === 0) {
        s += `<circle cx="${NUT_X - 26}" cy="${sy[c]}" r="9" fill="none" stroke="var(--accent)" stroke-width="2.4"/>`;
      }
    });
    for (let c = 0; c < 6; c++) for (let f = 1; f <= 15; f++) {
      s += `<rect data-casa="${c},${f}" x="${fx[f - 1]}" y="${sy[c] - 14}" width="${fx[f] - fx[f - 1]}" height="28" fill="transparent"/>`;
    }
    $('montador').innerHTML = s + barraPest + '</svg>';
    $('nome-montado').textContent = identificar();
  }
  $('btn-pestana').onclick = () => {
    if (pestanaMontada) {
      for (let i = pestanaMontada.de; i <= pestanaMontada.ate; i++)
        if (montado[i] === pestanaMontada.casa) montado[i] = 0;
      pestanaMontada = null;
    } else {
      pestanaMontada = { casa: 1, de: 0, ate: 5 };
      aplicarPestana();
    }
    $('btn-pestana').classList.toggle('primary', !!pestanaMontada);
    desenharMontador();
  };
  function aplicarPestana() {
    for (let i = pestanaMontada.de; i <= pestanaMontada.ate; i++)
      if (montado[i] <= pestanaMontada.casa) montado[i] = pestanaMontada.casa;
  }
  $('montador').addEventListener('click', (e) => {
    const casa = e.target.closest('[data-casa]');
    const corda = e.target.closest('[data-corda]');
    if (casa) {
      const [c, f] = casa.dataset.casa.split(',').map(Number);
      const volta = pestanaMontada && c >= pestanaMontada.de && c <= pestanaMontada.ate
        ? pestanaMontada.casa : 0;
      montado[c] = montado[c] === f ? volta : f;
    } else if (corda) {
      const c = Number(corda.dataset.corda);
      montado[c] = montado[c] === -1 ? 0 : -1;
    } else return;
    desenharMontador();
  });
  let arrasto = null;
  $('montador').addEventListener('pointerdown', (e) => {
    const alca = e.target.closest('[data-alca]');
    const barra = e.target.closest('#pestana-movel');
    if (!pestanaMontada || (!alca && !barra)) return;
    arrasto = { tipo: alca ? alca.dataset.alca : 'mover', x: e.clientX, y: e.clientY,
      ini: { ...pestanaMontada } };
    e.preventDefault();
  });
  window.addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const svg = $('montador').querySelector('svg');
    const escala = 1240 / svg.getBoundingClientRect().width;
    const dx = (e.clientX - arrasto.x) * escala, dy = (e.clientY - arrasto.y) * escala;
    for (let i = arrasto.ini.de; i <= arrasto.ini.ate; i++)
      if (montado[i] === arrasto.ini.casa) montado[i] = 0;
    if (arrasto.tipo === 'mover') {
      pestanaMontada.casa = Math.max(1, Math.min(15, arrasto.ini.casa + Math.round(dx / 55)));
    } else {
      const passo = Math.round(dy / 21);
      if (arrasto.tipo === 'de') pestanaMontada.de = Math.max(0, Math.min(pestanaMontada.ate, arrasto.ini.de + passo));
      else pestanaMontada.ate = Math.min(5, Math.max(pestanaMontada.de, arrasto.ini.ate + passo));
    }
    aplicarPestana();
    desenharMontador();
  });
  window.addEventListener('pointerup', () => { arrasto = null; });
  $('ouvir-montado').onclick = () => dedilhar(montado);
  $('limpar-montado').onclick = () => { montado.fill(0); pestanaMontada = null; $('btn-pestana').classList.remove('primary'); desenharMontador(); };
  desenharMontador();

  braco();
  acorde();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

  // ===== Estúdio: metrônomo, gravador, drone, backing, exercícios =====
  let metroTimer = null, metroTempo = 0, metroCompassos = 0;
  function clique(agudo) {
    audio();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = agudo ? 1560 : 1040;
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.08);
  }
  $('metro-bpm').oninput = () => { $('metro-bpm-num').textContent = $('metro-bpm').value; };
  $('metro-play').onclick = () => {
    if (metroTimer) { clearInterval(metroTimer); metroTimer = null; $('metro-play').textContent = '▶ Ligar'; return; }
    $('metro-play').textContent = '⏹ Desligar'; metroTempo = 0; metroCompassos = 0;
    const bater = () => {
      const compasso = Number($('metro-compasso').value);
      clique(metroTempo % compasso === 0);
      $('metro-luz').textContent = metroTempo % compasso === 0 ? '🟢' : '🔵';
      metroTempo++;
      if (metroTempo % compasso === 0) {
        metroCompassos++;
        if ($('metro-speed').checked && metroCompassos % 8 === 0) {
          const novo = Math.min(200, Number($('metro-bpm').value) + 5);
          $('metro-bpm').value = novo; $('metro-bpm-num').textContent = novo;
          clearInterval(metroTimer);
          metroTimer = setInterval(bater, 60000 / novo);
        }
      }
    };
    bater();
    metroTimer = setInterval(bater, 60000 / Number($('metro-bpm').value));
  };

  let gravador = null, pedacos = [], urlBase = null;
  $('rec-gravar').onclick = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    pedacos = [];
    gravador = new MediaRecorder(stream);
    gravador.ondataavailable = (e) => pedacos.push(e.data);
    gravador.onstop = () => {
      stream.getTracks().forEach((tr) => tr.stop());
      urlBase = URL.createObjectURL(new Blob(pedacos, { type: gravador.mimeType }));
      $('rec-audio').src = urlBase;
      $('rec-audio').play();
    };
    gravador.start();
    $('rec-gravar').textContent = '🔴 Gravando...';
    const inicio = Date.now();
    clearInterval(window._recTimer);
    window._recTimer = setInterval(() => {
      const s = Math.floor((Date.now() - inicio) / 1000);
      $('rec-tempo').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 250);
  };
  $('rec-parar').onclick = () => {
    if (gravador && gravador.state === 'recording') gravador.stop();
    clearInterval(window._recTimer);
    $('rec-gravar').textContent = '● Gravar';
  };
  $('rec-loop').onclick = () => {
    const audio = $('rec-audio');
    audio.loop = !audio.loop;
    $('rec-loop').textContent = audio.loop ? '🔁 Loop: ligado' : '🔁 Loop: desligado';
    $('rec-loop').classList.toggle('primary', audio.loop);
  };
  $('rec-loop').classList.add('primary');
  function listarBases() {
    const bases = JSON.parse(localStorage.getItem('bases') || '[]');
    $('rec-lista').innerHTML = bases.map((b) => `<p>🎸 ${b}</p>`).join('');
  }
  $('rec-salvar').onclick = () => {
    const nome = $('rec-nome').value.trim() || 'Base sem nome';
    const bases = JSON.parse(localStorage.getItem('bases') || '[]');
    bases.push(nome);
    localStorage.setItem('bases', JSON.stringify(bases));
    if (urlBase) {
      // Converte para WAV, que abre em qualquer aparelho
      audio();
      fetch(urlBase).then((r) => r.arrayBuffer()).then((buf) => ctx.decodeAudioData(buf)).then((audioBuf) => {
        const canais = Math.min(2, audioBuf.numberOfChannels);
        const amostras = audioBuf.length * canais;
        const dados = new DataView(new ArrayBuffer(44 + amostras * 2));
        const escreve = (o, s) => { for (let i = 0; i < s.length; i++) dados.setUint8(o + i, s.charCodeAt(i)); };
        escreve(0, 'RIFF'); dados.setUint32(4, 36 + amostras * 2, true); escreve(8, 'WAVEfmt ');
        dados.setUint32(16, 16, true); dados.setUint16(20, 1, true); dados.setUint16(22, canais, true);
        dados.setUint32(24, audioBuf.sampleRate, true);
        dados.setUint32(28, audioBuf.sampleRate * canais * 2, true);
        dados.setUint16(32, canais * 2, true); dados.setUint16(34, 16, true);
        escreve(36, 'data'); dados.setUint32(40, amostras * 2, true);
        let o = 44;
        for (let i = 0; i < audioBuf.length; i++) {
          for (let c = 0; c < canais; c++) {
            const v = Math.max(-1, Math.min(1, audioBuf.getChannelData(c)[i]));
            dados.setInt16(o, v * 32767, true); o += 2;
          }
        }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([dados], { type: 'audio/wav' }));
        a.download = nome + '.wav';
        a.click();
      });
    }
    listarBases();
  };
  listarBases();

  M.NOTAS.forEach((n) => $('drone-tom').add(new Option(n, n)));
  let droneOsc = null, backingTimer = null;
  $('drone-play').onclick = () => {
    audio();
    if (droneOsc) { droneOsc.stop(); droneOsc = null; return; }
    droneOsc = ctx.createOscillator();
    const g = ctx.createGain(); g.gain.value = 0.12;
    droneOsc.frequency.value = M.freqMidi(48 + M.pc($('drone-tom').value));
    droneOsc.connect(g).connect(ctx.destination);
    droneOsc.start();
  };
  $('backing-play').onclick = () => {
    if (backingTimer) { clearInterval(backingTimer); backingTimer = null; return; }
    const tom = M.pc($('drone-tom').value);
    const graus = [0, 7, 9, 5].map((g) => (tom + g) % 12);
    let i = 0;
    const tocar = () => {
      const raiz = 48 + graus[i % 4];
      [0, 4, 7].forEach((iv, k) => corda(raiz + iv, k * 0.06, 0.35));
      i++;
    };
    tocar();
    backingTimer = setInterval(tocar, 60000 / Number($('metro-bpm').value) * 4);
  };
  $('estudio-parar').onclick = () => {
    if (droneOsc) { droneOsc.stop(); droneOsc = null; }
    if (backingTimer) { clearInterval(backingTimer); backingTimer = null; }
    parar();
  };
  $('ex-troca').onclick = () => {
    $('ex-texto').textContent = 'Ligue o metrônomo e troque C ↔ G a cada compasso, sem parar a mão direita.';
    if (!metroTimer) $('metro-play').click();
  };
  $('ex-arpejo').onclick = () => {
    $('ex-texto').textContent = 'Arpejando as tríades do campo de Dó: C, Dm, Em, F, G, Am, B°...';
    [48, 50, 52, 53, 55, 57, 59].forEach((raiz, i) => {
      [0, 4, 7].forEach((iv, k) => corda(raiz + (iv === 4 && [50, 52, 57, 59].includes(raiz) ? 3 : iv), i * 0.9 + k * 0.3, 0.4));
    });
  };

})();
  let promptInstalar = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    promptInstalar = e;
    $('btn-instalar').hidden = false;
  });
  $('btn-instalar').onclick = async () => {
    if (!promptInstalar) return;
    promptInstalar.prompt();
    await promptInstalar.userChoice;
    promptInstalar = null;
    $('btn-instalar').hidden = true;
  };
