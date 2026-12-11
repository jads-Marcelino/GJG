/* Ler é Viver · app do aluno (GJG · Meridiano). Dados no Supabase (tabelas lev_*), acesso sem senha por funções RPC. */
(function () {
  'use strict';
  var CFG = { url: 'https://oqokqkrczmdnhfwiwwdv.supabase.co', key: 'sb_publishable_JNIa1DnBITfMvGDDAkYBaA_7A22onL6' };
  var C = window.LEV_CONTEUDO;
  var sb = window.__LEV_MOCK ? null : window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false } });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on'); }, 3000); }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ---------------- dados ---------------- */
  var API = {
    rpc: function (fn, args) {
      if (window.__LEV_MOCK) return window.__LEV_MOCK.rpc(fn, args);
      return sb.rpc(fn, args).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; });
    },
    upload: function (bucket, path, blob) {
      if (window.__LEV_MOCK) return window.__LEV_MOCK.upload(bucket, path, blob);
      return sb.storage.from(bucket).upload(path, blob, { contentType: blob.type, upsert: false }).then(function (r) { if (r.error) throw new Error(r.error.message); return path; });
    }
  };
  function fila() { return ls('lev_fila') || []; }
  function enfileira(item) { var f = fila(); f.push(item); ls('lev_fila', f.slice(-300)); marcaOffline(true); }
  function esvazia() {
    var f = fila(); if (!f.length) { marcaOffline(false); return Promise.resolve(); }
    var it = f[0];
    return API.rpc(it.fn, it.args).then(function () { var g = fila(); g.shift(); ls('lev_fila', g); return esvazia(); }).catch(function () { marcaOffline(true); });
  }
  function envia(fn, args) { return API.rpc(fn, args).catch(function () { enfileira({ fn: fn, args: args }); return null; }); }
  function marcaOffline(on) { var e = $('#offline'); if (on && !e) { e = document.createElement('div'); e.id = 'offline'; e.className = 'offline'; e.textContent = 'Sem internet: seu progresso fica guardado e será enviado depois.'; document.body.appendChild(e); } if (!on && e) e.remove(); }
  window.addEventListener('online', esvazia);

  /* ---------------- ícones ---------------- */
  var I = {
    som: '<svg viewBox="0 0 24 24" fill="none" stroke="#1B2733" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#1B2733"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="#fff"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    pare: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="#fff"/></svg>',
    trilha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/></svg>',
    livro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14C17 4 14 4.5 12 6zM12 6v14"/></svg>',
    medalha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M8 3h8l-2 6h-4z"/><circle cx="12" cy="15" r="6"/><path d="M12 12l1 2h2l-1.6 1.3.6 2-2-1.2-2 1.2.6-2L9 14h2z" fill="currentColor"/></svg>',
    eu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>',
    voltar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>'
  };
  function botaoFala(texto, cls) { return '<button class="falar ' + (cls || '') + '" data-fala="' + esc(texto) + '" aria-label="Ouvir">' + I.som + '</button>'; }

  /* ---------------- voz ---------------- */
  var VOZ = null;
  function achaVoz() { if (!window.speechSynthesis) return; var v = speechSynthesis.getVoices(); VOZ = v.filter(function (x) { return /pt[-_]BR/i.test(x.lang); })[0] || v.filter(function (x) { return /^pt/i.test(x.lang); })[0] || null; }
  if (window.speechSynthesis) { achaVoz(); speechSynthesis.onvoiceschanged = achaVoz; }
  function paraFala(t) { t = String(t || ''); return t === t.toUpperCase() && /[A-ZÁÉÍÓÚÃÕÇ]{2}/.test(t) ? t.toLowerCase() : t; }
  function fala(texto, op) {
    op = op || {};
    if (!window.speechSynthesis) { if (op.fim) setTimeout(op.fim, 600); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(paraFala(texto));
    u.lang = 'pt-BR'; if (VOZ) u.voice = VOZ; u.rate = op.rate || 0.88; u.pitch = 1;
    var avs = $$('.av'); avs.forEach(function (a) { a.classList.add('fala'); });
    if (op.btn) op.btn.classList.add('on');
    var acabou = false;
    function fim() { if (acabou) return; acabou = true; avs.forEach(function (a) { a.classList.remove('fala'); }); if (op.btn) op.btn.classList.remove('on'); if (op.fim) op.fim(); }
    u.onend = fim; u.onerror = fim;
    if (op.limite) u.onboundary = function (e) { if (e.name === 'word' || e.charIndex != null) op.limite(e.charIndex); };
    speechSynthesis.speak(u);
    setTimeout(function () { if (!speechSynthesis.speaking) fim(); }, Math.max(2500, texto.length * 140));
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-fala]'); if (b) { e.stopPropagation(); fala(b.getAttribute('data-fala'), { btn: b }); } }, true);

  /* ---------------- sons ---------------- */
  var AC = null;
  function som(tipo) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var notas = { ok: [[659, 0], [988, .1]], erro: [[220, 0], [196, .12]], festa: [[523, 0], [659, .1], [784, .2], [1047, .3]], toque: [[880, 0]], vira: [[600, 0]] }[tipo] || [];
      notas.forEach(function (n) {
        var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + n[1];
        o.type = tipo === 'erro' ? 'triangle' : 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(tipo === 'toque' ? .06 : .18, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + (tipo === 'festa' ? .6 : .35));
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .7);
      });
    } catch (e) { }
    if (navigator.vibrate && tipo === 'erro') navigator.vibrate(120);
  }

  /* ---------------- confete ---------------- */
  function confete(n) {
    var cv = $('#confete'), ctx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    var cores = ['#F2B33D', '#E8735A', '#3FA37C', '#9CC7E6', '#F7F1E6', '#C9A7E8'], ps = [];
    for (var i = 0; i < (n || 120); i++) ps.push({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .4, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6, c: cores[i % cores.length], w: 8 + Math.random() * 8, h: 5 + Math.random() * 5 });
    var t0 = performance.now();
    (function passo(t) {
      var k = (t - t0) / 1000; ctx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(function (p) { p.vy += .45; p.x += p.vx; p.y += p.vy; p.vx *= .99; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r + k * 8); ctx.globalAlpha = Math.max(0, 1 - k / 2.8); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
      if (k < 2.8) requestAnimationFrame(passo); else ctx.clearRect(0, 0, cv.width, cv.height);
    })(t0);
  }

  /* ---------------- avatares ---------------- */
  function jadson() {
    return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#9CC7E6"/><path d="M10 104c2-22 18-30 40-30s38 8 40 30z" fill="#2E7D6B"/><path d="M42 72l8 10 8-10" fill="#9CC7E6"/>' +
      '<rect x="43" y="58" width="14" height="16" fill="#B07A55"/><ellipse cx="50" cy="44" rx="21" ry="24" fill="#B07A55"/><circle cx="29" cy="46" r="4.5" fill="#B07A55"/><circle cx="71" cy="46" r="4.5" fill="#B07A55"/>' +
      '<path d="M28 42c-3-22 47-22 44 0-5-10-20-15-44 0z" fill="#2A1D17"/><path d="M31 52c4 18 34 18 38 0-3 11-35 11-38 0z" fill="#2A1D17" opacity=".35"/>' +
      '<g class="olhos"><circle cx="41" cy="45" r="2.8" fill="#2A1D17"/><circle cx="59" cy="45" r="2.8" fill="#2A1D17"/></g><path d="M36 38.5l9-.8M55 37.7l9 .8" stroke="#2A1D17" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse class="boca" cx="50" cy="58" rx="6" ry="3" fill="#6B2A22"/></svg>';
  }
  function guia(texto, falarTexto) {
    return '<div class="guia"><div class="av">' + jadson() + '</div><div class="bolha">' + texto + '</div>' + botaoFala(falarTexto || texto.replace(/<[^>]+>/g, '')) + '</div>';
  }
  function foto(st, tam) {
    var s = 'background-color:' + esc(st.color || '#3FA37C') + (st.photo ? ';background-image:url(' + esc(st.photo) + ')' : '');
    return '<div class="foto ' + (tam || '') + '" style="' + s + '">' + (st.photo ? '' : esc(st.initials || '?')) + '</div>';
  }

  /* ---------------- estado ---------------- */
  var S = { alunos: [], me: null, prog: null, escritos: [], recados: [], aba: 'trilha' };
  function st() { return S.prog.state; }
  function salvaCache() { if (S.me) ls('lev_cache_' + S.me.id, { me: S.me, prog: S.prog, escritos: S.escritos, recados: S.recados }); }
  function nivel(xp) { return Math.floor((xp || 0) / 100) + 1; }
  function registra(kind, activity, ok, xp, detail) {
    S.prog.xp = (S.prog.xp || 0) + (xp || 0);
    var d = hoje(); if (S.prog.last_day !== d) { var ontem = new Date(Date.now() - 864e5); var o = ontem.getFullYear() + '-' + ('0' + (ontem.getMonth() + 1)).slice(-2) + '-' + ('0' + ontem.getDate()).slice(-2); S.prog.streak = S.prog.last_day === o ? (S.prog.streak || 0) + 1 : 1; S.prog.days = (S.prog.days || 0) + 1; S.prog.last_day = d; }
    salvaCache();
    return envia('lev_log', { p_student: S.me.id, p_kind: kind, p_activity: activity || null, p_ok: ok == null ? null : !!ok, p_xp: xp || 0, p_detail: detail || null, p_state: st() });
  }
  function confereMedalhas() {
    var s = st(); s.medals = s.medals || {}; var novas = [];
    var tem = {
      primeiro: Object.keys(s.done || {}).length > 0 || (S.prog.xp || 0) > 0,
      voz: (s.recs || 0) > 0, leitor: Object.keys(s.lidas || {}).length >= 3,
      dias3: (S.prog.streak || 0) >= 3, dias7: (S.prog.streak || 0) >= 7,
      pontos100: (S.prog.xp || 0) >= 100, pontos500: (S.prog.xp || 0) >= 500,
      desafio: !!s.desafio, sondagem: !!s.sondagem
    };
    ['f1', 'f2', 'f3', 'f4', 'f5'].forEach(function (f) { tem[f] = faseCompleta(f); });
    C.MEDALHAS.forEach(function (m) { if (tem[m.id] && !s.medals[m.id]) { s.medals[m.id] = hoje(); novas.push(m); } });
    if (novas.length) { registra('medalha', novas.map(function (m) { return m.id; }).join(','), true, 0); mostraMedalhas(novas); }
  }
  function mostraMedalhas(lista) {
    if (!lista.length) return; var m = lista.shift();
    var d = document.createElement('div'); d.className = 'modal';
    d.innerHTML = '<div class="card"><p class="pq" style="font-weight:800;letter-spacing:.12em;color:#B9832A">NOVA MEDALHA!</p><div class="medalha" style="background:' + m.cor + ';animation:pop .7s cubic-bezier(.3,1.6,.5,1) both">' + m.icone + '</div><h2>' + esc(m.nome) + '</h2><p style="font-size:20px">' + esc(m.desc) + '</p><button class="btn largo">Que bom!</button></div>';
    document.body.appendChild(d); som('festa'); confete(90); fala('Nova medalha: ' + m.nome);
    $('button', d).onclick = function () { d.remove(); mostraMedalhas(lista); };
  }
  function fases() { return C.fases(S.me); }
  function faseCompleta(fid) { var d = (st().done || {})[fid] || {}; return !!(d.s1 && d.s2 && d.s3); }
  function faseLiberada(i) { var fs = fases(); return i === 0 || faseCompleta(fs[i - 1].id); }
  function faseAtual() { var fs = fases(); for (var i = 0; i < fs.length; i++) if (!faseCompleta(fs[i].id)) return i; return fs.length - 1; }

  /* ---------------- início ---------------- */
  function letrasFundo() {
    var h = '', L = 'ABCDEFGHIJLMNOPRSTUVÇÃÉ';
    for (var i = 0; i < 16; i++) h += '<span style="left:' + (Math.random() * 95) + '%;font-size:' + (30 + Math.random() * 50) + 'px;animation-duration:' + (18 + Math.random() * 22) + 's;animation-delay:-' + (Math.random() * 30) + 's">' + L[i % L.length] + '</span>';
    $('#letrasFundo').innerHTML = h;
  }
  function render(html) { $('#app').innerHTML = html; window.scrollTo(0, 0); }
  function inicio() {
    letrasFundo(); esvazia();
    API.rpc('lev_list_students', {}).then(function (r) { S.alunos = r || []; ls('lev_alunos', S.alunos); telaPerfis(); })
      .catch(function () { S.alunos = ls('lev_alunos') || []; marcaOffline(true); telaPerfis(); });
  }
  function telaPerfis() {
    var ult = ls('lev_ultimo');
    render('<div class="tela"><div class="topo-marca"><h1>Ler é Viver</h1><div class="sub">A JORNADA DO ALFABETIZANDO</div></div>' +
      guia('Olá! Eu sou o <b>Jadson</b>. Toque na <b>sua foto</b> para começar.', 'Olá! Eu sou o Jadson. Toque na sua foto para começar.') +
      '<div class="perfis">' + S.alunos.map(function (a, i) { return '<button class="perfil" data-al="' + a.id + '" style="animation-delay:' + (i * .12) + 's">' + foto(a) + '<div class="nm">' + esc(a.short_name) + '</div>' + (ult === a.id ? '<div class="pq mut" style="color:#1F5A85;font-weight:800;margin-top:4px">último acesso</div>' : '') + '</button>'; }).join('') + '</div>' +
      (S.alunos.length ? '' : '<p class="vidro" style="margin-top:20px">Nenhum aluno cadastrado ainda. Peça para o educador cadastrar no painel.</p>') +
      '<div style="margin-top:26px"><button class="btn claro largo" id="verVideo">' + I.play + ' Conheça o aplicativo</button></div>' +
      '<p class="ref">Conteúdo baseado na coleção <i>Trilhas para Alfabetização</i> (MEC/SECADI, Pacto EJA, 2025).<br><a href="painel/" style="color:#9CC7E6">Painel do educador</a></p></div>');
    $$('[data-al]').forEach(function (b) { b.onclick = function () { som('toque'); entra(b.getAttribute('data-al')); }; });
    $('#verVideo').onclick = telaVideo;
  }
  function telaVideo(volta) {
    render('<div class="tela"><button class="voltar" id="v">' + I.voltar + ' Voltar</button><h2 style="margin:8px 0 14px">Conheça o Ler é Viver</h2><video src="media/conheca-o-app.mp4" controls playsinline autoplay></video>' +
      '<p class="mut pq" style="margin-top:12px">Em breve com a narração do Jadson.</p></div>');
    $('#v').onclick = function () { $('video').pause(); if (typeof volta === 'function') volta(); else if (S.me) telaPrincipal('eu'); else telaPerfis(); };
  }
  function entra(id) {
    render('<div class="carregando">Abrindo…</div>');
    API.rpc('lev_state', { p_student: id }).then(function (r) {
      S.me = r.student; S.prog = r.progress || {}; S.escritos = r.writings || []; S.recados = r.messages || [];
      var cache = ls('lev_cache_' + id);
      if (cache && cache.prog && (cache.prog.xp || 0) > (S.prog.xp || 0) && fila().length) S.prog = cache.prog; // ainda há envios pendentes
      S.prog.state = S.prog.state || {}; ls('lev_ultimo', id); salvaCache(); telaPrincipal('trilha');
    }).catch(function () {
      var c = ls('lev_cache_' + id);
      if (c) { S.me = c.me; S.prog = c.prog; S.escritos = c.escritos || []; S.recados = c.recados || []; marcaOffline(true); telaPrincipal('trilha'); }
      else { toast('Não consegui abrir. Verifique a internet.'); telaPerfis(); }
    });
  }

  /* ---------------- telas principais ---------------- */
  function barra() {
    return '<div class="barra">' + foto(S.me, 'p') + '<div class="nome">' + esc(S.me.short_name) + '<div class="pq mut">Nível ' + nivel(S.prog.xp) + '</div></div>' +
      '<span class="chip"><span class="fogo">🔥</span>' + (S.prog.streak || 0) + '</span><span class="chip">⭐ ' + (S.prog.xp || 0) + '</span></div>';
  }
  function nav() {
    var it = [['trilha', 'Trilha', I.trilha], ['leituras', 'Leituras', I.livro], ['medalhas', 'Medalhas', I.medalha], ['eu', 'Eu', I.eu]];
    return '<nav class="nav"><div class="in">' + it.map(function (x) { return '<button data-aba="' + x[0] + '" class="' + (S.aba === x[0] ? 'on' : '') + '">' + x[2] + x[1] + '</button>'; }).join('') + '</div></nav>';
  }
  function telaPrincipal(aba) {
    S.aba = aba || S.aba;
    var corpo = { trilha: abaTrilha, leituras: abaLeituras, medalhas: abaMedalhas, eu: abaEu }[S.aba]();
    render(barra() + '<div class="tela">' + corpo + '</div>' + nav());
    $$('[data-aba]').forEach(function (b) { b.onclick = function () { som('toque'); telaPrincipal(b.getAttribute('data-aba')); }; });
    ({ trilha: ligaTrilha, leituras: ligaLeituras, medalhas: function () { }, eu: ligaEu })[S.aba]();
    if (aba === 'trilha' && !S._saudou) { S._saudou = true; setTimeout(function () { var b = $('.guia .falar'); if (b) b.click(); }, 500); }
    confereMedalhas();
  }

  function abaTrilha() {
    var fs = fases(), at = faseAtual(), naoOuvidos = S.recados.filter(function (m) { return !m.heard; });
    var primeiro = S.me.short_name.split(' ')[0];
    var msg = (S.prog.xp || 0) === 0 ? 'Que bom ter você aqui, <b>' + esc(primeiro) + '</b>! Vamos começar pela primeira fase: o seu nome.'
      : faseCompleta('f5') ? 'Parabéns, <b>' + esc(primeiro) + '</b>! Você terminou a Unidade 1. Continue lendo e fazendo o desafio do dia!'
        : 'Bom te ver, <b>' + esc(primeiro) + '</b>! Hoje vamos continuar em <b>' + esc(fs[at].titulo) + '</b>.';
    var h = guia(msg);
    if (naoOuvidos.length) h += '<button class="recado" id="abreRecado"><span style="font-size:34px">💌</span><span>Você tem ' + (naoOuvidos.length === 1 ? 'um recado novo' : naoOuvidos.length + ' recados novos') + ' do Jadson. Toque para ouvir.</span></button>';
    if (!st().sondagem) h += '<button class="item" id="abreSond" style="margin-top:12px"><span class="ic">🧭</span><span><span class="t">Ponto de partida</span><br><span class="pq">Mostre o que você já sabe escrever</span></span></button>';
    h += '<div class="unidade"><div class="eb">Unidade I · Trilha "Os nomes da gente"</div><h3 style="margin-top:4px">Quem sou eu? Quem somos nós?</h3>';
    h += '<div class="mapa" id="mapa" style="height:' + (fs.length * 160 + 30) + 'px"><svg class="caminho" id="caminho"></svg>';
    fs.forEach(function (f, i) {
      var lib = faseLiberada(i), ok = faseCompleta(f.id), d = (st().done || {})[f.id] || {};
      var estrelas = ok ? Math.round(((d.s1 || 0) + (d.s2 || 0) + (d.s3 || 0)) / 3) : 0;
      h += '<button class="estacao ' + (!lib ? 'trancada' : ok ? 'feita' : 'atual') + '" data-fase="' + i + '" style="left:' + (i % 2 ? 70 : 30) + '%;top:' + (80 + i * 160) + 'px">' +
        '<div class="bola" style="background:' + f.cor + '">' + f.icone + (lib ? '' : '<span class="cadeado">🔒</span>') + (ok ? '<span class="estrelas">' + '⭐'.repeat(Math.max(1, estrelas)) + '</span>' : '') + '</div><div class="rot">' + (i + 1) + '. ' + esc(f.titulo) + '</div></button>';
    });
    h += '<div class="ficha ' + (at % 2 ? 'esq' : 'dir') + '" id="ficha" style="left:' + (at % 2 ? 70 : 30) + '%;top:' + (80 + at * 160) + 'px">' + foto(S.me, 'p').replace('class="foto p"', 'class="foto p" style="width:58px;height:58px;border:4px solid #F7F1E6;' ) + '</div>';
    h += '</div></div>';
    var feito = st().desafio === hoje();
    h += '<button class="desafio ' + (feito ? 'feito' : '') + '" id="desafio"><span class="ic">' + (feito ? '✅' : '🎯') + '</span><span><b style="font-size:24px">Desafio do dia</b><br>' + (feito ? 'Feito! Volte amanhã para manter a sequência 🔥' : '5 atividades rápidas · +30 pontos') + '</span></button>';
    h += '<div class="unidade futuras" style="margin-top:14px"><div class="eb">Próximas unidades</div>' + C.UNIDADES.slice(1).map(function (u) { return '<div class="linha"><span class="num">' + u.n + '</span><span>' + esc(u.titulo) + '<br><span class="pq mut">Em breve</span></span></div>'; }).join('') + '</div>';
    h += '<p class="ref">As unidades seguem a coleção <i>Trilhas para Alfabetização</i> (MEC/SECADI, Pacto EJA, 2025).</p>';
    return h;
  }
  function ligaTrilha() {
    var m = $('#mapa'), svg = $('#caminho'), w = m.clientWidth, fs = fases(), pts = fs.map(function (_, i) { return [w * (i % 2 ? .7 : .3), 80 + i * 160]; });
    var d = 'M' + pts[0][0] + ' ' + pts[0][1]; for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], my = (a[1] + b[1]) / 2; d += ' C' + a[0] + ' ' + my + ' ' + b[0] + ' ' + my + ' ' + b[0] + ' ' + b[1]; }
    var at = faseAtual(), feitos = 0; fs.forEach(function (f) { if (faseCompleta(f.id)) feitos++; });
    svg.innerHTML = '<path d="' + d + '" stroke="rgba(247,241,230,.14)" stroke-width="30" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="rgba(247,241,230,.5)" stroke-width="6" fill="none" stroke-dasharray="2 18" stroke-linecap="round"/>' +
      '<path id="feito" d="' + d + '" stroke="#F2B33D" stroke-width="10" fill="none" stroke-linecap="round"/>';
    var p = $('#feito'), L = p.getTotalLength(), alvo = fs.length > 1 ? L * Math.min(1, at / (fs.length - 1)) : 0;
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1.4s ease'; p.style.strokeDashoffset = L - alvo;
    $$('[data-fase]').forEach(function (b) {
      b.onclick = function () { var i = +b.getAttribute('data-fase'); if (!faseLiberada(i)) { som('erro'); fala('Termine a fase anterior para abrir esta.'); toast('🔒 Termine a fase anterior primeiro'); return; } som('toque'); telaFase(i); };
    });
    $('#desafio').onclick = function () { if (st().desafio === hoje()) { fala('Você já fez o desafio de hoje. Volte amanhã!'); return; } licao(C.desafio(S.me), { titulo: 'Desafio do dia', id: 'desafio', fim: function (r) { st().desafio = hoje(); registra('desafio', 'desafio-' + hoje(), true, 30, { acertos: r.acertos, total: r.total }); return 30; } }); };
    var r = $('#abreRecado'); if (r) r.onclick = function () { telaPrincipal('eu'); setTimeout(function () { var x = $('#recados'); if (x) x.scrollIntoView({ behavior: 'smooth' }); }, 200); };
    var s = $('#abreSond'); if (s) s.onclick = telaSondagem;
  }

  function telaFase(i) {
    var f = fases()[i], d = (st().done || {})[f.id] || {};
    var h = '<div class="tela"><button class="voltar" id="v">' + I.voltar + ' Trilha</button>' +
      '<div style="text-align:center;margin-top:6px"><div class="bola" style="width:120px;height:120px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:56px;background:' + f.cor + ';box-shadow:0 8px 0 rgba(0,0,0,.25);animation:pop .5s both">' + f.icone + '</div>' +
      '<p class="pq" style="font-weight:800;letter-spacing:.12em;color:var(--ambar);margin:14px 0 4px">FASE ' + (i + 1) + ' DE 5</p><h1 style="font-size:40px">' + esc(f.titulo) + '</h1></div>' +
      guia(esc(f.sub)) + '<div class="passos">';
    f.passos.forEach(function (p, j) {
      var lib = j === 0 || d[f.passos[j - 1].id], feito = d[p.id];
      var cor = ['#E8735A', '#F2B33D', '#3FA37C'][j], ic = ['💬', '🔤', '📖'][j];
      h += '<button class="passo ' + (feito ? 'feito' : '') + (lib ? '' : ' trancado') + '" data-passo="' + j + '"><span class="n" style="background:' + cor + '">' + (feito ? '✓' : ic) + '</span><span style="flex:1"><span class="pq" style="font-weight:800;color:#6c7a86">MOMENTO ' + (j + 1) + '</span><br><span class="t">' + esc(p.nome) + '</span><br><span class="pq">' + p.ex.length + ' atividades' + (feito ? ' · ' + '⭐'.repeat(feito) : '') + '</span></span><span style="font-size:28px">' + (lib ? '▶' : '🔒') + '</span></button>';
    });
    h += '</div></div>';
    render(h);
    $('#v').onclick = function () { telaPrincipal('trilha'); };
    $$('[data-passo]').forEach(function (b) {
      b.onclick = function () {
        var j = +b.getAttribute('data-passo'), p = f.passos[j];
        if (!(j === 0 || d[f.passos[j - 1].id])) { som('erro'); toast('🔒 Faça o momento anterior primeiro'); return; }
        licao(p.ex, { titulo: f.titulo + ' · ' + p.nome, id: f.id + '-' + p.id, fim: function (r) {
          var s = st(); s.done = s.done || {}; s.done[f.id] = s.done[f.id] || {};
          var estrelas = r.total ? (r.acertos / r.total >= .9 ? 3 : r.acertos / r.total >= .6 ? 2 : 1) : 3;
          var antes = faseCompleta(f.id);
          s.done[f.id][p.id] = Math.max(s.done[f.id][p.id] || 0, estrelas);
          var bonus = 20 + (!antes && faseCompleta(f.id) ? 50 : 0);
          registra('passo', f.id + '-' + p.id, true, bonus, { acertos: r.acertos, total: r.total, estrelas: estrelas });
          return bonus;
        }, volta: function () { telaFase(i); } });
      };
    });
  }

  /* ---------------- motor de lições ---------------- */
  function licao(lista, op) {
    var k = 0, acertos = 0, pontuaveis = 0, xpTotal = 0;
    function proximo() {
      if (k >= lista.length) return festa();
      var ex = lista[k], tent = 0, pont = ['escolhe', 'monta', 'traca', 'teclado', 'memoria'].indexOf(ex.t) >= 0;
      render('<div class="ex-topo"><button class="x" id="sair" aria-label="Sair">✕</button><div class="prog"><i style="width:' + (k / lista.length * 100) + '%"></i></div><span class="chip">⭐ ' + xpTotal + '</span></div><div class="ex" id="ex"></div><div class="rodape" id="rod"><div class="in"></div></div>');
      setTimeout(function () { var b = $('.prog i'); if (b) b.style.width = ((k + .5) / lista.length * 100) + '%'; }, 50);
      $('#sair').onclick = function () { if (confirm('Sair da atividade? O que você fez até aqui fica guardado.')) { speechSynthesis && speechSynthesis.cancel(); (op.volta || function () { telaPrincipal('trilha'); })(); } };
      var api = {
        botao: function (txt, fn, cls) { $('#rod').className = 'rodape'; $('#rod .in').innerHTML = '<button class="btn largo ' + (cls || '') + '" id="rb">' + txt + '</button>'; $('#rb').onclick = fn; },
        limpa: function () { $('#rod').className = 'rodape'; $('#rod .in').innerHTML = ''; },
        ok: function (frase) {
          if (pont) { pontuaveis++; if (tent === 0) { acertos++; xpTotal += 5; registra('resposta', op.id + ':' + ex.t, true, 5, { alvo: ex.palavra || ex.letra || ex.mostra || ex.falar || null }); } else registra('resposta', op.id + ':' + ex.t, true, 0, { tentativas: tent + 1 }); }
          var elogios = ['Muito bem!', 'Isso mesmo!', 'Excelente!', 'Arrasou!', 'Perfeito!'];
          var e = frase || elogios[Math.floor(Math.random() * elogios.length)];
          som('ok'); if (pont) confete(40); fala(e);
          $('#rod').className = 'rodape ok'; $('#rod .in').innerHTML = '<div class="msg"><span class="bola">✓</span>' + esc(e) + (pont && tent === 0 ? ' <span style="margin-left:auto">+5 ⭐</span>' : '') + '</div><button class="btn verde largo" id="rb">Continuar</button>';
          $('#rb').onclick = function () { k++; proximo(); };
        },
        erro: function (certo, refaz) {
          tent++; som('erro');
          if (pont && tent === 1) registra('resposta', op.id + ':' + ex.t, false, 0, { alvo: ex.palavra || ex.letra || ex.mostra || ex.falar || null });
          var ultima = tent >= 2;
          var msg = ultima && certo ? 'A resposta é: ' + certo : 'Quase! Tente de novo.';
          fala(ultima && certo ? 'A resposta certa é ' + certo : 'Quase! Tente de novo.');
          $('#rod').className = 'rodape erro'; $('#rod .in').innerHTML = '<div class="msg"><span class="bola">!</span>' + esc(msg) + '</div><button class="btn coral largo" id="rb">' + (ultima ? 'Continuar' : 'Tentar de novo') + '</button>';
          $('#rb').onclick = function () { if (ultima) { if (pont) pontuaveis++; k++; proximo(); } else { api.limpa(); if (refaz) refaz(); } };
        },
        segue: function () { k++; proximo(); }
      };
      (EX[ex.t] || EX.fala)(ex, $('#ex'), api);
    }
    function festa() {
      var bonus = op.fim ? (op.fim({ acertos: acertos, total: pontuaveis }) || 0) : 0; xpTotal += bonus;
      var pct = pontuaveis ? acertos / pontuaveis : 1, estrelas = pct >= .9 ? 3 : pct >= .6 ? 2 : 1;
      render('<div class="tela festa"><div class="trofeu">' + (estrelas === 3 ? '🏆' : estrelas === 2 ? '🎉' : '👏') + '</div><h1>' + (estrelas === 3 ? 'Maravilha!' : estrelas === 2 ? 'Muito bem!' : 'Você conseguiu!') + '</h1>' +
        '<div style="font-size:54px;margin-top:10px;letter-spacing:6px">' + [1, 2, 3].map(function (n) { return '<span style="display:inline-block;animation:pop .5s ' + (n * .25) + 's both;' + (n > estrelas ? 'filter:grayscale(1);opacity:.3' : '') + '">⭐</span>'; }).join('') + '</div>' +
        '<div class="xp">+' + xpTotal + ' pontos</div>' + (pontuaveis ? '<p style="font-size:22px">Você acertou ' + acertos + ' de ' + pontuaveis + ' de primeira.</p>' : '') +
        '<div class="guia" style="text-align:left">' + '<div class="av">' + jadson() + '</div><div class="bolha">' + (estrelas === 3 ? 'Estou orgulhoso de você!' : 'Cada dia você aprende mais. Continue assim!') + '</div></div>' +
        '<button class="btn largo verde" id="seg" style="margin-top:20px">Continuar</button></div>');
      som('festa'); confete(160); fala((estrelas === 3 ? 'Maravilha! ' : 'Muito bem! ') + 'Você ganhou ' + xpTotal + ' pontos.');
      $('#seg').onclick = function () { (op.volta || function () { telaPrincipal('trilha'); })(); };
    }
    proximo();
  }

  /* ---------------- tipos de exercício ---------------- */
  var EX = {};
  function cabec(perg, falar) { return '<div class="perg"><h2>' + esc(perg) + '</h2>' + botaoFala(falar || perg) + '</div>'; }
  function destaca(palavra, letras) { return palavra.split('').map(function (c) { return letras && letras.indexOf(c) >= 0 ? '<span style="color:var(--ambar)">' + c + '</span>' : esc(c); }).join(''); }

  EX.fala = function (ex, el, api) {
    el.innerHTML = '<div style="margin-top:20px"></div>' + guia(esc(ex.texto)) + (ex.mostra ? '<div class="card grande" style="margin-top:18px;font-size:' + (ex.mostra.length > 12 ? 40 : 58) + 'px">' + destaca(ex.mostra, ex.destaca) + '</div>' : '');
    api.botao('Continuar', api.segue, 'verde');
    setTimeout(function () { fala(ex.texto); }, 300);
  };

  EX.escolhe = function (ex, el, api) {
    var certo = ex.certo != null ? ex.certo : ex.opcoes.map(function (o) { return o.txt; }).indexOf(ex.certoTxt);
    var tres = ex.opcoes.every(function (o) { return o.emoji && !o.txt; }) || ex.opcoes.every(function (o) { return o.grande; });
    el.innerHTML = cabec(ex.pergunta, ex.falar || ex.pergunta) + (ex.figura ? '<div class="figura">' + ex.figura + '</div>' : '') + (ex.mostra ? '<div class="grande">' + esc(ex.mostra) + '</div>' : '') +
      (ex.ouvir ? '<div style="text-align:center;margin:10px 0 18px"><button class="falar" style="width:110px;height:110px" data-fala="' + esc(ex.falar) + '">' + I.som + '</button></div>' : '') +
      '<div class="opcoes ' + (tres ? 'tres' : '') + '">' + ex.opcoes.map(function (o, i) { return '<button class="op ' + (o.grande ? 'big' : '') + '" data-i="' + i + '">' + (o.emoji ? '<span class="em">' + o.emoji + '</span>' : '') + (o.txt ? '<span>' + esc(o.txt) + '</span>' : '') + '</button>'; }).join('') + '</div>';
    var travado = false;
    $$('.op', el).forEach(function (b) {
      b.onclick = function () {
        if (travado) return; var i = +b.getAttribute('data-i'); fala(ex.opcoes[i].fala || ex.opcoes[i].txt || '');
        if (i === certo) { travado = true; b.classList.add('certa'); setTimeout(function () { api.ok(); }, 500); }
        else { b.classList.add('errada'); travado = true; var c = ex.opcoes[certo]; setTimeout(function () { api.erro(c.txt || c.fala, function () { travado = false; $$('.op', el).forEach(function (x) { x.classList.remove('errada'); }); }); }, 450); }
      };
    });
    setTimeout(function () { fala(ex.falar || ex.pergunta); }, 300);
  };

  EX.monta = function (ex, el, api) {
    var alvo = ex.pecas === 'letras' ? ex.palavra.split('') : C.silabas(ex.palavra), pecas = alvo.map(function (p, i) { return { p: p, i: i }; });
    var emb = C.shuffle(pecas); if (emb.length > 1 && emb.every(function (x, i) { return x.i === i; })) emb.reverse();
    var usadas = [];
    el.innerHTML = cabec(ex.pergunta, ex.pergunta) + '<div style="text-align:center;margin-bottom:10px">' + (C.emoji(ex.palavra) !== '📝' ? '<span style="font-size:70px">' + C.emoji(ex.palavra) + '</span> ' : '') + botaoFala(ex.palavra) + '</div>' +
      '<div class="slots" id="slots"></div><div class="pecas" id="pecas">' + emb.map(function (x, j) { return '<button class="peca" data-j="' + j + '" style="animation-delay:' + (j * .06) + 's">' + esc(x.p) + '</button>'; }).join('') + '</div>';
    function desenha() { $('#slots').innerHTML = usadas.map(function (j, n) { return '<button class="peca" data-u="' + n + '">' + esc(emb[j].p) + '</button>'; }).join('') + alvo.slice(usadas.length).map(function () { return '<span class="slot"></span>'; }).join(''); $$('[data-j]', el).forEach(function (b) { b.classList.toggle('usada', usadas.indexOf(+b.getAttribute('data-j')) >= 0); }); $$('[data-u]', el).forEach(function (b) { b.onclick = function () { usadas.splice(+b.getAttribute('data-u'), 1); som('toque'); desenha(); }; }); }
    $$('[data-j]', el).forEach(function (b) {
      b.onclick = function () {
        var j = +b.getAttribute('data-j'); if (usadas.indexOf(j) >= 0) return; usadas.push(j); fala(emb[j].p.length === 1 ? 'Letra ' + emb[j].p : emb[j].p); desenha();
        if (usadas.length === alvo.length) {
          var feito = usadas.map(function (u) { return emb[u].p; }).join('');
          if (feito === alvo.join('')) { $('#slots').classList.add('ok'); setTimeout(function () { fala(ex.palavra); api.ok(); }, 450); }
          else { $('#slots').classList.add('erro'); setTimeout(function () { api.erro(alvo.join(ex.pecas === 'letras' ? '' : '-'), function () { usadas = []; $('#slots').classList.remove('erro'); desenha(); }); }, 450); }
        }
      };
    });
    desenha(); setTimeout(function () { fala(ex.pergunta); }, 300);
  };

  EX.traca = function (ex, el, api) {
    var tam = Math.min(el.clientWidth || 340, 420);
    el.innerHTML = cabec(ex.pergunta, ex.pergunta) + '<div class="tracar" id="tr" style="width:' + tam + 'px;height:' + tam + 'px"><canvas id="cg"></canvas><canvas id="cu"></canvas><div class="dica">Passe o dedo por cima da letra</div></div>' +
      '<div style="display:flex;gap:12px;margin-top:16px"><button class="btn claro" id="apaga" style="flex:1">Apagar</button></div>';
    var dpr = window.devicePixelRatio || 1, cg = $('#cg'), cu = $('#cu'), W = tam * dpr;
    [cg, cu].forEach(function (c) { c.width = W; c.height = W; });
    var g = cg.getContext('2d'), u = cu.getContext('2d');
    var fonte = 'bold ' + Math.round(W * .78) + 'px Karla, Arial, sans-serif';
    g.font = fonte; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(27,39,51,.10)'; g.fillText(ex.letra, W / 2, W * .52);
    g.setLineDash([6 * dpr, 10 * dpr]); g.lineWidth = 3 * dpr; g.strokeStyle = 'rgba(27,39,51,.45)'; g.strokeText(ex.letra, W / 2, W * .52);
    // máscara da letra
    var m = document.createElement('canvas'); m.width = W; m.height = W; var mc = m.getContext('2d');
    mc.font = fonte; mc.textAlign = 'center'; mc.textBaseline = 'middle'; mc.fillStyle = '#000'; mc.fillText(ex.letra, W / 2, W * .52);
    var mt = document.createElement('canvas'); mt.width = W; mt.height = W; var mtc = mt.getContext('2d');
    mtc.font = fonte; mtc.textAlign = 'center'; mtc.textBaseline = 'middle'; mtc.lineWidth = 46 * dpr; mtc.lineJoin = 'round'; mtc.strokeStyle = '#000'; mtc.fillStyle = '#000'; mtc.fillText(ex.letra, W / 2, W * .52); mtc.strokeText(ex.letra, W / 2, W * .52);
    u.lineCap = 'round'; u.lineJoin = 'round'; u.lineWidth = 30 * dpr; u.strokeStyle = '#F2B33D';
    var desenhando = false, tracos = 0, ult = null;
    function pos(e) { var r = cu.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * dpr, (t.clientY - r.top) * dpr]; }
    function ini(e) { e.preventDefault(); desenhando = true; ult = pos(e); u.beginPath(); u.arc(ult[0], ult[1], u.lineWidth / 2, 0, 7); u.fillStyle = '#F2B33D'; u.fill(); tracos++; }
    function mov(e) { if (!desenhando) return; e.preventDefault(); var p = pos(e); u.beginPath(); u.moveTo(ult[0], ult[1]); u.lineTo(p[0], p[1]); u.stroke(); ult = p; }
    function fim() { if (!desenhando) return; desenhando = false; api.botao('Pronto', confere, 'verde'); }
    cu.addEventListener('pointerdown', ini); cu.addEventListener('pointermove', mov); window.addEventListener('pointerup', fim);
    cu.addEventListener('touchstart', ini, { passive: false }); cu.addEventListener('touchmove', mov, { passive: false }); cu.addEventListener('touchend', fim);
    $('#apaga').onclick = function () { u.clearRect(0, 0, W, W); tracos = 0; api.limpa(); };
    function confere() {
      var a = m.getContext('2d').getImageData(0, 0, W, W).data, b = mtc.getImageData(0, 0, W, W).data, c = u.getImageData(0, 0, W, W).data;
      var passo = 4 * dpr | 0, letra = 0, coberta = 0, tinta = 0, fora = 0;
      for (var y = 0; y < W; y += passo) for (var x = 0; x < W; x += passo) {
        var i = (y * W + x) * 4, naLetra = a[i + 3] > 100, perto = b[i + 3] > 100, pint = c[i + 3] > 100;
        if (naLetra) { letra++; if (pint) coberta++; }
        if (pint) { tinta++; if (!perto) fora++; }
      }
      var cob = letra ? coberta / letra : 0, sai = tinta ? fora / tinta : 1;
      if (cob >= .5 && sai <= .35) { api.ok(cob > .75 ? 'Letra linda!' : 'Muito bem!'); registra('traco', ex.letra, true, 0, { cobertura: Math.round(cob * 100), fora: Math.round(sai * 100) }); }
      else api.erro(null, function () { u.clearRect(0, 0, W, W); });
    }
    setTimeout(function () { fala(ex.pergunta); }, 300);
  };

  EX.teclado = function (ex, el, api) {
    var alvo = ex.palavra;
    el.innerHTML = cabec(ex.pergunta, ex.pergunta) + '<div style="text-align:center;margin-bottom:8px">' + botaoFala(alvo.length <= 5 && alvo === 'AEIOU' ? 'A, E, I, O, U' : alvo) + '</div>' +
      '<div class="teclado-alvo">' + alvo.split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<input class="entrada" id="ent" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" inputmode="text" placeholder="toque aqui">' +
      '<p class="mut pq" style="text-align:center;margin-top:10px">Pode escrever sem acento. Se errar, use a tecla de apagar ⌫</p>';
    var ent = $('#ent'), spans = $$('.teclado-alvo span', el), feito = false;
    ent.oninput = function () {
      var v = C.sem(ent.value.replace(/\s+/g, '')), a = C.sem(alvo);
      spans.forEach(function (s, i) { s.classList.toggle('ok', v[i] === a[i]); });
      if (v.length) som('toque');
      if (v === a && !feito) { feito = true; ent.blur(); setTimeout(function () { fala(alvo); api.ok(); }, 300); }
      else if (v.length >= a.length && v !== a) api.botao('Verificar', function () { api.erro(alvo, function () { ent.value = ''; spans.forEach(function (s) { s.classList.remove('ok'); }); ent.focus(); }); }, 'coral');
      else api.limpa();
    };
    setTimeout(function () { fala(ex.pergunta); ent.focus(); }, 300);
  };

  EX.memoria = function (ex, el, api) {
    var ws = ex.pares.slice(0, 4), cartas = [];
    ws.forEach(function (w, i) { cartas.push({ par: i, txt: w, em: false }); cartas.push({ par: i, txt: C.emoji(w), em: true, w: w }); });
    cartas = C.shuffle(cartas);
    el.innerHTML = cabec(ex.pergunta, 'Jogo da memória. Vire duas cartas e encontre a palavra e a figura que combinam.') + '<div class="memoria">' + cartas.map(function (c, i) { return '<button class="carta" data-c="' + i + '"><div class="in"><div class="f">?</div><div class="v ' + (c.em ? 'em' : c.txt.length > 6 ? 'longo' : '') + '">' + esc(c.txt) + '</div></div></button>'; }).join('') + '</div>' +
      '<p class="mut" style="text-align:center;margin-top:14px" id="pares">0 de ' + ws.length + ' pares</p>';
    var abertas = [], pares = 0, ocupado = false, erros = 0;
    $$('.carta', el).forEach(function (b) {
      b.onclick = function () {
        var i = +b.getAttribute('data-c'), c = cartas[i];
        if (ocupado || b.classList.contains('vira')) return;
        b.classList.add('vira'); som('vira'); fala(c.em ? c.w : c.txt); abertas.push([i, b]);
        if (abertas.length === 2) {
          ocupado = true; var x = abertas[0], y = abertas[1];
          if (cartas[x[0]].par === cartas[y[0]].par) { setTimeout(function () { x[1].classList.add('par'); y[1].classList.add('par'); som('ok'); pares++; $('#pares').textContent = pares + ' de ' + ws.length + ' pares'; abertas = []; ocupado = false; if (pares === ws.length) setTimeout(function () { api.ok('Você encontrou todos os pares!'); }, 400); }, 500); }
          else { erros++; setTimeout(function () { x[1].classList.remove('vira'); y[1].classList.remove('vira'); abertas = []; ocupado = false; }, 1100); }
        }
      };
    });
    setTimeout(function () { fala('Jogo da memória. Vire duas cartas e encontre a palavra e a figura que combinam.'); }, 300);
  };

  function karaoke(texto, alvo) {
    var html = '', idx = [], pos = 0;
    texto.split(/(\s+)/).forEach(function (t) { if (/^\s+$/.test(t)) { html += t.replace(/\n/g, '<br>'); } else if (t) { idx.push([pos, pos + t.length]); html += '<span class="w" data-w="' + (idx.length - 1) + '">' + esc(t) + '</span>'; } pos += t.length; });
    alvo.innerHTML = html;
    var ws = $$('.w', alvo);
    ws.forEach(function (w) { w.onclick = function () { fala(w.textContent.replace(/[.,:;!?]/g, ''), { rate: .8 }); w.classList.add('on'); setTimeout(function () { w.classList.remove('on'); }, 700); }; });
    return function ouvir(btn, fim) {
      ws.forEach(function (w) { w.classList.remove('on', 'lida'); });
      var atual = -1, timer = null, porLimite = false;
      function marca(n) { if (n === atual) return; ws.forEach(function (w, i) { w.classList.toggle('on', i === n); if (i < n) w.classList.add('lida'); }); atual = n; }
      fala(texto, { btn: btn, rate: .8, limite: function (ci) { porLimite = true; for (var i = idx.length - 1; i >= 0; i--) if (ci >= idx[i][0]) { marca(i); break; } }, fim: function () { clearInterval(timer); ws.forEach(function (w) { w.classList.remove('on'); w.classList.add('lida'); }); if (fim) fim(); } });
      var n = 0; timer = setInterval(function () { if (porLimite) { clearInterval(timer); return; } marca(n++); if (n > ws.length) clearInterval(timer); }, 520);
    };
  }
  EX.le = function (ex, el, api) {
    el.innerHTML = cabec(ex.pergunta, ex.pergunta) + '<div class="texto-le" id="tl"></div><div style="display:flex;gap:12px;margin-top:18px"><button class="btn largo" id="ouv">' + I.som.replace('#1B2733', '#1B2733') + ' Ouvir</button></div>' +
      (ex.grava ? '<div class="vidro" style="margin-top:16px;text-align:center"><p style="margin:0 0 6px;font-weight:800">Agora leia você, em voz alta</p><div id="gravaAqui"></div></div>' : '<p class="mut pq" style="text-align:center;margin-top:12px">Toque numa palavra para ouvir só ela.</p>');
    var ouvir = karaoke(ex.texto, $('#tl'));
    $('#ouv').onclick = function () { ouvir($('#ouv'), function () { api.botao('Continuar', api.segue, 'verde'); }); };
    if (ex.grava) gravador($('#gravaAqui'), ex.grava, function () { api.botao('Continuar', api.segue, 'verde'); });
    setTimeout(function () { $('#ouv').click(); }, 400);
    setTimeout(function () { if (!$('#rb')) api.botao('Continuar', api.segue, 'verde'); }, 6000);
  };

  function gravador(alvo, atividade, depois) {
    if (!(navigator.mediaDevices && window.MediaRecorder)) { alvo.innerHTML = '<p>Este celular não grava áudio aqui. Fale em voz alta!</p>'; depois && depois(false); return; }
    alvo.innerHTML = '<button class="mic" id="mic">' + I.mic + '</button><div class="tempo" id="tempo">Toque para gravar</div><div id="ouvirGrav"></div>';
    var rec = null, partes = [], t0 = 0, timer = null, stream = null;
    $('#mic', alvo).onclick = function () {
      var b = this;
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s; var tipo = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'].filter(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })[0];
        rec = tipo ? new MediaRecorder(s, { mimeType: tipo }) : new MediaRecorder(s); partes = [];
        rec.ondataavailable = function (e) { if (e.data.size) partes.push(e.data); };
        rec.onstop = function () {
          clearInterval(timer); b.classList.remove('on'); b.innerHTML = I.mic; stream.getTracks().forEach(function (t) { t.stop(); });
          var blob = new Blob(partes, { type: (rec.mimeType || 'audio/webm').split(';')[0] }), url = URL.createObjectURL(blob);
          $('#tempo', alvo).textContent = 'Gravado! Ouça como ficou:'; $('#ouvirGrav', alvo).innerHTML = '<audio controls src="' + url + '" style="width:100%;margin-top:8px"></audio>';
          var ext = /mp4|aac/.test(blob.type) ? 'm4a' : 'webm', path = 'alunos/' + S.me.id + '/' + Date.now() + '-' + atividade + '.' + ext;
          API.upload('lev-gravacoes', path, blob).then(function () { return envia('lev_recorded', { p_student: S.me.id, p_activity: atividade, p_path: path }); })
            .catch(function () { toast('A gravação não foi enviada (sem internet).'); });
          st().recs = (st().recs || 0) + 1; registra('gravacao', atividade, true, 10, null); som('ok');
          depois && depois(true);
        };
        rec.start(); t0 = Date.now(); b.classList.add('on'); b.innerHTML = I.pare; som('toque');
        timer = setInterval(function () { var s = Math.round((Date.now() - t0) / 1000); $('#tempo', alvo).textContent = 'Gravando… ' + s + 's · toque para parar'; if (s >= 120) rec.stop(); }, 300);
      }).catch(function () { toast('Permita o uso do microfone para gravar.'); $('#tempo', alvo).textContent = 'Microfone bloqueado. Você pode falar em voz alta e seguir.'; depois && depois(false); });
    };
  }
  EX.grava = function (ex, el, api) {
    el.innerHTML = '<div style="margin-top:16px"></div>' + guia('<b>Roda de memórias</b><br>' + esc(ex.pergunta), ex.pergunta) + '<div id="g"></div><p class="mut pq" style="text-align:center">Sua resposta vai para o Jadson ouvir.</p>';
    gravador($('#g'), ex.id, function () { api.botao('Continuar', api.segue, 'verde'); });
    api.botao('Prefiro só falar em voz alta', api.segue, 'claro');
    setTimeout(function () { fala(ex.pergunta); }, 300);
  };
  EX.escreve = function (ex, el, api) {
    el.innerHTML = cabec(ex.pergunta, ex.pergunta) + '<textarea class="escreve" id="txt" autocapitalize="sentences" placeholder="Escreva aqui…"></textarea>' +
      '<p class="mut pq" style="margin-top:10px">Não se preocupe com erros: o importante é tentar. 💛</p>';
    var t = $('#txt');
    t.oninput = function () { if (t.value.trim().length >= 2) api.botao('Salvar', salva, 'verde'); else api.limpa(); };
    function salva() {
      var corpo = t.value.trim(); $('#rb').disabled = true;
      envia('lev_write', { p_student: S.me.id, p_kind: ex.tipo || 'texto', p_body: corpo, p_image: null });
      S.escritos.push({ body: corpo, kind: ex.tipo || 'texto', at: new Date().toISOString() }); salvaCache();
      registra('escrita', ex.tipo || 'texto', true, 15, null); api.ok('Texto guardado!');
    }
    setTimeout(function () { fala(ex.pergunta); t.focus(); }, 300);
  };

  /* ---------------- sondagem (ponto de partida) ---------------- */
  function telaSondagem() {
    var itens = C.SONDAGEM.palavras.concat([C.SONDAGEM.frase]), k = 0, resp = [], imgs = [];
    function passo() {
      if (k >= itens.length) return termina();
      var item = itens[k], modo = ls('lev_sond_modo') || 'teclado';
      render('<div class="ex-topo"><button class="x" id="sair">✕</button><div class="prog"><i style="width:' + (k / itens.length * 100) + '%"></i></div></div><div class="ex">' +
        (k === 0 ? guia('Vou falar <b>quatro palavras e uma frase</b>. Escreva do jeito que você sabe. <b>Não existe certo ou errado aqui!</b>') : '') +
        '<div class="perg"><h2>Escreva o que você ouvir</h2></div><div style="text-align:center"><button class="falar" style="width:110px;height:110px" data-fala="' + esc(item.toLowerCase()) + '">' + I.som + '</button></div>' +
        '<div style="display:flex;gap:10px;margin:16px 0"><button class="btn ' + (modo === 'teclado' ? '' : 'claro') + '" data-modo="teclado" style="flex:1;min-height:54px;font-size:18px">⌨️ Teclado</button><button class="btn ' + (modo === 'dedo' ? '' : 'claro') + '" data-modo="dedo" style="flex:1;min-height:54px;font-size:18px">✍️ Com o dedo</button></div>' +
        (modo === 'teclado' ? '<textarea class="escreve" id="sv" style="min-height:110px" autocapitalize="characters" autocorrect="off" spellcheck="false"></textarea>' : '<div class="tracar" style="width:100%;height:260px"><canvas id="sc"></canvas></div><button class="btn claro" id="sl" style="margin-top:10px">Apagar</button>') +
        '</div><div class="rodape"><div class="in"><button class="btn largo verde" id="sp">Próximo</button></div></div>');
      $('#sair').onclick = function () { telaPrincipal('trilha'); };
      $$('[data-modo]').forEach(function (b) { b.onclick = function () { ls('lev_sond_modo', b.getAttribute('data-modo')); passo(); }; });
      var cv = $('#sc'), ctx;
      if (cv) {
        var r = cv.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr; ctx = cv.getContext('2d');
        ctx.lineWidth = 8 * dpr; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1B2733'; var dn = false, l;
        var p = function (e) { var b = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - b.left) * dpr, (t.clientY - b.top) * dpr]; };
        cv.addEventListener('pointerdown', function (e) { dn = true; l = p(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', function (e) { if (!dn) return; var q = p(e); ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); l = q; });
        cv.addEventListener('pointerup', function () { dn = false; }); cv.style.touchAction = 'none';
        $('#sl').onclick = function () { ctx.clearRect(0, 0, cv.width, cv.height); };
      }
      $('#sp').onclick = function () {
        var o = { item: item, modo: modo };
        if (cv) { o.desenho = true; var c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; var x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c2.width, c2.height); x2.drawImage(cv, 0, 0); imgs.push([k, c2]); }
        else o.escrito = ($('#sv').value || '').trim().toUpperCase();
        resp.push(o); k++; passo();
      };
      setTimeout(function () { fala((k === 0 ? 'Vou falar quatro palavras e uma frase. Escreva do jeito que você sabe. ' : '') + item.toLowerCase()); }, 400);
    }
    function termina() {
      render('<div class="carregando">Guardando…</div>');
      var envios = imgs.map(function (x) {
        return new Promise(function (ok) { x[1].toBlob(function (b) { var path = 'alunos/' + S.me.id + '/sondagem-' + Date.now() + '-' + x[0] + '.png'; API.upload('lev-gravacoes', path, b).then(function () { resp[x[0]].imagem = path; ok(); }).catch(function () { ok(); }); }, 'image/png'); });
      });
      Promise.all(envios).then(function () {
        envia('lev_write', { p_student: S.me.id, p_kind: 'sondagem', p_body: JSON.stringify({ data: hoje(), itens: resp }), p_image: null });
        st().sondagem = hoje(); registra('sondagem', 'ponto-de-partida', true, 20, null);
        licaoFim();
      });
    }
    function licaoFim() {
      render('<div class="tela festa"><div class="trofeu">🧭</div><h1>Obrigado!</h1><p style="font-size:22px">Agora o Jadson sabe por onde começar com você.</p><div class="xp">+20 pontos</div><button class="btn largo verde" id="seg">Continuar</button></div>');
      som('festa'); confete(120); fala('Obrigado! Agora eu sei por onde começar com você.');
      $('#seg').onclick = function () { telaPrincipal('trilha'); };
    }
    passo();
  }

  /* ---------------- leituras ---------------- */
  function textoApresentacao() { var extra = S.escritos.filter(function (w) { return w.kind === 'apresentacao'; }).map(function (w) { return w.body; }); return [S.me.bio || ('Eu sou ' + S.me.name + '.')].concat(extra).join(' '); }
  function abaLeituras() {
    var lidas = st().lidas || {};
    return '<h1 style="font-size:40px">Leituras</h1>' + guia('Textos do dia a dia para ler quando quiser. Eu leio junto com você.') + '<div class="lista">' +
      C.LEITURAS.map(function (l) { return '<button class="item" data-le="' + l.id + '"><span class="ic">' + l.icone + '</span><span style="flex:1"><span class="pq" style="font-weight:800;color:#6c7a86">' + esc((l.tipo || 'Minha história').toUpperCase()) + '</span><br><span class="t">' + esc(l.titulo) + '</span></span><span style="font-size:26px">' + (lidas[l.id] ? '✅' : '▶') + '</span></button>'; }).join('') + '</div>';
  }
  function ligaLeituras() { $$('[data-le]').forEach(function (b) { b.onclick = function () { telaLeitura(b.getAttribute('data-le')); }; }); }
  function telaLeitura(id) {
    var l = C.LEITURAS.filter(function (x) { return x.id === id; })[0], texto = l.dinamica ? textoApresentacao() : l.texto, tam = ls('lev_tam') || 32;
    render('<div class="tela"><button class="voltar" id="v">' + I.voltar + ' Leituras</button><h2 style="margin:6px 0 14px">' + l.icone + ' ' + esc(l.titulo) + '</h2>' +
      '<div class="texto-le" id="tl" style="font-size:' + tam + 'px"></div>' +
      '<div style="display:flex;gap:10px;margin-top:16px"><button class="btn" id="ouv" style="flex:1">' + I.som + ' Ouvir</button><button class="btn claro" id="menos" aria-label="Letra menor">A−</button><button class="btn claro" id="mais" aria-label="Letra maior">A+</button></div>' +
      '<div class="vidro" style="margin-top:16px;text-align:center"><p style="margin:0 0 6px;font-weight:800">Leia você, em voz alta</p><div id="gr"></div></div>' +
      '<button class="btn verde largo" id="terminei" style="margin-top:18px">Terminei de ler</button></div>');
    var ouvir = karaoke(texto, $('#tl'));
    $('#ouv').onclick = function () { ouvir($('#ouv')); };
    $('#mais').onclick = function () { tam = Math.min(48, tam + 4); ls('lev_tam', tam); $('#tl').style.fontSize = tam + 'px'; };
    $('#menos').onclick = function () { tam = Math.max(22, tam - 4); ls('lev_tam', tam); $('#tl').style.fontSize = tam + 'px'; };
    gravador($('#gr'), 'leitura-' + id);
    $('#v').onclick = function () { speechSynthesis && speechSynthesis.cancel(); telaPrincipal('leituras'); };
    $('#terminei').onclick = function () {
      var s = st(); s.lidas = s.lidas || {}; var nova = !s.lidas[id]; s.lidas[id] = hoje();
      registra('leitura', id, true, nova ? 10 : 2, null); som('festa'); confete(80); fala('Muito bem! Mais uma leitura.');
      toast('+' + (nova ? 10 : 2) + ' pontos'); setTimeout(function () { telaPrincipal('leituras'); }, 900);
    };
  }

  /* ---------------- medalhas ---------------- */
  function abaMedalhas() {
    var xp = S.prog.xp || 0, n = nivel(xp), dentro = xp % 100, ms = st().medals || {};
    return '<h1 style="font-size:40px">Conquistas</h1><div class="nivel" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Nível ' + n + '</h3><span class="mut">' + dentro + ' / 100 pontos</span></div><div class="barra-x"><i style="width:' + dentro + '%"></i></div></div>' +
      '<div class="stats"><div class="stat"><b>🔥 ' + (S.prog.streak || 0) + '</b><span>dias seguidos</span></div><div class="stat"><b>' + (S.prog.days || 0) + '</b><span>dias de estudo</span></div><div class="stat"><b>' + Object.keys(ms).length + '</b><span>medalhas</span></div></div>' +
      '<div class="medalhas">' + C.MEDALHAS.map(function (m, i) { var tem = ms[m.id]; return '<div class="med ' + (tem ? '' : 'nao') + '" style="animation:pop .4s ' + (i * .04) + 's both"><div class="medalha" style="background:' + m.cor + '">' + m.icone + '</div>' + esc(m.nome) + '</div>'; }).join('') + '</div>';
  }

  /* ---------------- eu ---------------- */
  function abaEu() {
    var meus = S.escritos.filter(function (w) { return w.kind === 'apresentacao' || w.kind === 'familia' || w.kind === 'texto'; });
    return '<div style="text-align:center">' + foto(S.me) + '<h1 style="font-size:36px;margin-top:12px">' + esc(S.me.name) + '</h1></div>' +
      '<div class="stats"><div class="stat"><b>⭐ ' + (S.prog.xp || 0) + '</b><span>pontos</span></div><div class="stat"><b>' + nivel(S.prog.xp) + '</b><span>nível</span></div><div class="stat"><b>🎙️ ' + (st().recs || 0) + '</b><span>gravações</span></div></div>' +
      '<div class="secao" id="recados"><h3>💌 Recados do Jadson</h3>' + (S.recados.length ? '<div class="lista">' + S.recados.map(function (m) {
        return '<div class="item" style="flex-direction:column;align-items:stretch"><div style="display:flex;gap:10px;align-items:center"><span style="font-size:30px">' + (m.heard ? '✉️' : '💌') + '</span><span style="flex:1;font-size:20px">' + esc(m.body || 'Recado de voz') + '</span>' + (m.body ? botaoFala(m.body) : '') + '</div>' +
          (m.audio_path ? '<audio controls preload="none" data-rec="' + m.id + '" src="' + CFG.url + '/storage/v1/object/public/lev-recados/' + esc(m.audio_path) + '" style="width:100%;margin-top:10px"></audio>' : '') + '</div>';
      }).join('') + '</div>' : '<p class="mut">Nenhum recado ainda.</p>') + '</div>' +
      '<div class="secao"><h3>📖 Minha história</h3><div class="texto-le" style="font-size:26px">' + esc(textoApresentacao()) + '</div>' +
      (meus.filter(function (w) { return w.kind !== 'apresentacao'; }).length ? '<p class="mut" style="margin-top:12px">Também escrevi: ' + meus.filter(function (w) { return w.kind !== 'apresentacao'; }).map(function (w) { return '<b style="color:var(--creme)">' + esc(w.body) + '</b>'; }).join(' · ') + '</p>' : '') + '</div>' +
      '<div class="lista" style="margin-top:22px"><button class="item" id="sond"><span class="ic">🧭</span><span class="t">' + (st().sondagem ? 'Refazer o ponto de partida' : 'Ponto de partida') + '</span></button>' +
      '<button class="item" id="vid"><span class="ic">🎬</span><span class="t">Conheça o aplicativo</span></button>' +
      '<button class="item" id="troca"><span class="ic">👥</span><span class="t">Trocar de pessoa</span></button></div>';
  }
  function ligaEu() {
    $$('[data-rec]').forEach(function (a) { a.onplay = function () { var id = +a.getAttribute('data-rec'); var m = S.recados.filter(function (x) { return x.id === id; })[0]; if (m && !m.heard) { m.heard = true; salvaCache(); envia('lev_heard', { p_student: S.me.id, p_message: id }); } }; });
    $$('#recados [data-fala]').forEach(function (b, i) { b.addEventListener('click', function () { var m = S.recados.filter(function (x) { return x.body; })[i]; if (m && !m.heard) { m.heard = true; salvaCache(); envia('lev_heard', { p_student: S.me.id, p_message: m.id }); } }); });
    $('#sond').onclick = telaSondagem; $('#vid').onclick = function () { telaVideo(); };
    $('#troca').onclick = function () { S.me = null; S._saudou = false; ls('lev_ultimo', null); telaPerfis(); };
  }

  window.addEventListener('pointerdown', function desbloqueia() { try { if (window.speechSynthesis) { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { } window.removeEventListener('pointerdown', desbloqueia); }, { once: true });
  window.LEV = { S: S, telaPrincipal: telaPrincipal, telaFase: telaFase, licao: licao, telaSondagem: telaSondagem, telaLeitura: telaLeitura, entra: entra };
  inicio();
})();
