/* Ler é Viver · painel do educador */
(function () {
  var CFG = { url: 'https://oqokqkrczmdnhfwiwwdv.supabase.co', key: 'sb_publishable_JNIa1DnBITfMvGDDAkYBaA_7A22onL6' };
  var APP_URL = 'https://jads-marcelino.github.io/GJG/ler-e-viver/';
  var sb = window.__SB || window.supabase.createClient(CFG.url, CFG.key);
  var C = window.LEV_CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };
  var S = { user: null, alunos: [], prog: {}, ev: [] };
  var NIVEIS = [['pre-silabica', 'Pré-silábica'], ['silabica-sem-valor', 'Silábica sem valor sonoro'], ['silabica-com-valor', 'Silábica com valor sonoro'], ['silabico-alfabetica', 'Silábico-alfabética'], ['alfabetica', 'Alfabética']];
  var FASES = { f1: 'Meu nome', f2: 'As vogais', f3: 'Nomes da família', f4: 'Palavras da minha vida', f5: 'Eu me apresento' };
  var PASSOS = { s1: 'Roda de memórias', s2: 'Escrita', s3: 'Prática' };
  var TIPOS = { escolhe: 'Escolher', monta: 'Montar palavra', traca: 'Traçar letra', teclado: 'Teclado', memoria: 'Memória' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(t) { var e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on'); }, 3200); }
  function ok(r, o) { if (r.error) throw new Error((o || '') + r.error.message); return r.data; }
  function data(d) { if (!d) return '—'; var x = new Date(String(d).length === 10 ? d + 'T12:00:00' : d); return x.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) + (String(d).length > 10 ? ' ' + x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''); }
  function foto(a, g) { return '<div class="foto ' + (g ? 'g' : '') + '" style="background-color:' + esc(a.color) + (a.photo ? ';background-image:url(' + esc(a.photo) + ')' : '') + '">' + (a.photo ? '' : esc(a.initials)) + '</div>'; }
  function diaISO(d) { var x = new Date(d); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }

  /* ---------- login ---------- */
  function desenhaAuth() {
    $('who').innerHTML = S.user ? esc(S.user.email) + ' · <button class="lk" id="sair">Sair</button>' : '';
    $('auth').style.display = S.user ? 'none' : 'block'; $('main').style.display = S.user ? 'block' : 'none';
    if ($('sair')) $('sair').onclick = function () { sb.auth.signOut().then(function () { S.user = null; desenhaAuth(); }); };
    if (S.user) sb.rpc('lev_is_educator').then(function (r) { if (!r.data) { $('alunos').innerHTML = '<div class="vazio">Esta conta não está cadastrada como educador do Ler é Viver.</div>'; return; } carrega(); });
  }
  $('fLogin').onsubmit = function (e) {
    e.preventDefault(); $('authMsg').textContent = 'Entrando…';
    sb.auth.signInWithPassword({ email: $('email').value.trim(), password: $('pw').value }).then(function (r) {
      if (r.error) { $('authMsg').textContent = r.error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : r.error.message; return; }
      S.user = r.data.user; $('authMsg').textContent = ''; desenhaAuth();
    });
  };
  sb.auth.getSession().then(function (r) { S.user = r.data.session ? r.data.session.user : null; desenhaAuth(); });

  /* ---------- visão geral ---------- */
  function carrega() {
    var desde = new Date(Date.now() - 30 * 864e5).toISOString();
    Promise.all([
      sb.from('lev_students').select('*').order('sort').order('name'),
      sb.from('lev_progress').select('*'),
      sb.from('lev_events').select('student_id,kind,activity,ok,xp,created_at').gte('created_at', desde).order('created_at', { ascending: false }).limit(5000)
    ]).then(function (rs) {
      S.alunos = ok(rs[0]); S.prog = {}; ok(rs[1]).forEach(function (p) { S.prog[p.student_id] = p; }); S.ev = ok(rs[2]);
      desenhaAlunos();
    }).catch(function (e) { toast(e.message); });
  }
  function resumo(a) {
    var p = S.prog[a.id] || { xp: 0, streak: 0, days: 0, state: {} }, st = p.state || {}, done = st.done || {};
    var fases = Object.keys(FASES).filter(function (f) { var d = done[f] || {}; return d.s1 && d.s2 && d.s3; }).length;
    var ev = S.ev.filter(function (e) { return e.student_id === a.id; }), resp = ev.filter(function (e) { return e.kind === 'resposta' && e.ok != null && e.xp != null; });
    var prim = resp.filter(function (e) { return e.ok === true && e.xp > 0; }).length, erros = resp.filter(function (e) { return e.ok === false; }).length;
    var acerto = prim + erros ? Math.round(prim / (prim + erros) * 100) : null;
    var dias = []; for (var i = 13; i >= 0; i--) { var d = diaISO(Date.now() - i * 864e5); dias.push(ev.filter(function (e) { return diaISO(e.created_at) === d; }).length); }
    var ativo = p.last_day && (Date.now() - new Date(p.last_day + 'T12:00:00').getTime()) < 2 * 864e5;
    var streak = ativo ? p.streak : 0;
    return { p: p, st: st, fases: fases, acerto: acerto, dias: dias, ev: ev, streak: streak };
  }
  function desenhaAlunos() {
    if (!S.alunos.length) { $('alunos').innerHTML = '<div class="vazio">Nenhum aluno ainda. Toque em <b>+ Novo aluno</b>.</div>'; return; }
    $('alunos').innerHTML = S.alunos.map(function (a) {
      var r = resumo(a), mx = Math.max.apply(null, r.dias.concat([1]));
      return '<div class="card aluno" data-a="' + a.id + '"><div class="top">' + foto(a) + '<div style="flex:1"><h3 style="font-size:22px">' + esc(a.name) + '</h3><span class="mut pq">' + (a.active ? 'Último estudo: ' + data(r.p.last_day) : 'Inativo') + '</span></div>' +
        (r.st.sondagem ? '<span class="tag ok">Sondagem feita</span>' : '<span class="tag amb">Sem sondagem</span>') + '</div>' +
        '<div class="kpis"><div class="kpi"><b>' + (r.p.xp || 0) + '</b><span>pontos</span></div><div class="kpi"><b>🔥 ' + (r.streak || 0) + '</b><span>sequência</span></div><div class="kpi"><b>' + r.fases + '/5</b><span>fases</span></div><div class="kpi"><b>' + (r.acerto == null ? '—' : r.acerto + '%') + '</b><span>acerto 1ª</span></div></div>' +
        '<div class="bar"><i style="width:' + (r.fases / 5 * 100) + '%"></i></div><div class="spark" title="Atividades nos últimos 14 dias">' + r.dias.map(function (n, i) { return '<i class="' + (i === 13 ? 'h' : '') + '" style="height:' + (n ? Math.max(8, n / mx * 100) : 4) + '%"></i>'; }).join('') + '</div><div class="mut pq">Atividades nos últimos 14 dias</div></div>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-a]'), function (el) { el.onclick = function () { detalhe(el.getAttribute('data-a')); }; });
  }

  /* ---------- detalhe ---------- */
  function abre(html) { $('mc').innerHTML = '<button class="x" id="fecha">×</button>' + html; $('modal').classList.add('on'); document.body.style.overflow = 'hidden'; $('fecha').onclick = fecha; }
  function fecha() { $('modal').classList.remove('on'); document.body.style.overflow = ''; Array.prototype.forEach.call(document.querySelectorAll('#mc audio'), function (a) { a.pause(); }); }
  $('modal').onclick = function (e) { if (e.target === $('modal')) fecha(); };
  function assina(bucket, paths) { if (!paths.length) return Promise.resolve({}); return sb.storage.from(bucket).createSignedUrls(paths, 3600).then(function (r) { var m = {}; (r.data || []).forEach(function (x) { m[x.path] = x.signedUrl; }); return m; }); }
  function descreve(e) {
    var a = e.activity || '', m = a.match(/^(f\d)-(s\d)(?::(\w+))?/), onde = m ? FASES[m[1]] + ' · ' + PASSOS[m[2]] + (m[3] ? ' · ' + (TIPOS[m[3]] || m[3]) : '') : a;
    var k = { resposta: e.ok ? 'Acertou' : 'Errou', passo: 'Concluiu momento', gravacao: 'Gravou áudio', escrita: 'Escreveu', leitura: 'Leu texto', desafio: 'Fez desafio do dia', medalha: 'Ganhou medalha', sondagem: 'Fez sondagem', traco: 'Traçou letra' }[e.kind] || e.kind;
    var cls = e.kind === 'resposta' ? (e.ok ? 'ok' : 'no') : 'amb';
    var det = e.detail && (e.detail.alvo || e.detail.cobertura != null && ('cobertura ' + e.detail.cobertura + '%') || e.detail.acertos != null && (e.detail.acertos + '/' + e.detail.total + ' de primeira'));
    return '<div class="linha"><span class="q">' + data(e.created_at) + '</span><span><span class="tag ' + cls + '">' + esc(k) + '</span> ' + esc(onde) + (det ? ' <span class="mut">· ' + esc(det) + '</span>' : '') + (e.xp ? ' <span class="mut">+' + e.xp + '</span>' : '') + '</span></div>';
  }
  function detalhe(id) {
    var a = S.alunos.filter(function (x) { return x.id === id; })[0], r = resumo(a);
    abre('<div class="top">' + foto(a, true) + '<div><h2>' + esc(a.name) + '</h2><span class="mut">Carregando detalhes…</span></div></div>');
    Promise.all([
      sb.from('lev_events').select('*').eq('student_id', id).order('created_at', { ascending: false }).limit(400),
      sb.from('lev_writings').select('*').eq('student_id', id).order('created_at', { ascending: false }),
      sb.from('lev_recordings').select('*').eq('student_id', id).order('created_at', { ascending: false }).limit(60),
      sb.from('lev_sondagens').select('*').eq('student_id', id).order('created_at', { ascending: false }),
      sb.from('lev_messages').select('*').or('student_id.eq.' + id + ',student_id.is.null').order('created_at', { ascending: false }).limit(20)
    ]).then(function (rs) {
      var ev = ok(rs[0]), wr = ok(rs[1]), rec = ok(rs[2]), son = ok(rs[3]), msg = ok(rs[4]);
      var sondagens = wr.filter(function (w) { return w.kind === 'sondagem'; }).map(function (w) { try { return { w: w, j: JSON.parse(w.body) }; } catch (e) { return null; } }).filter(Boolean);
      var imgs = []; sondagens.forEach(function (s) { (s.j.itens || []).forEach(function (it) { if (it.imagem) imgs.push(it.imagem); }); });
      return Promise.all([assina('lev-gravacoes', rec.map(function (x) { return x.path; })), assina('lev-gravacoes', imgs)]).then(function (u) { pinta(a, r, ev, wr, rec, son, msg, sondagens, u[0], u[1]); });
    }).catch(function (e) { toast(e.message); });
  }
  function pinta(a, r, ev, wr, rec, son, msg, sondagens, uRec, uImg) {
    var done = (r.st.done || {});
    var tipos = {}; ev.filter(function (e) { return e.kind === 'resposta'; }).forEach(function (e) { var t = (e.activity || '').split(':')[1] || '?'; tipos[t] = tipos[t] || { ok: 0, no: 0 }; if (e.ok === false) tipos[t].no++; else if (e.xp > 0) tipos[t].ok++; });
    var dificeis = {}; ev.filter(function (e) { return e.kind === 'resposta' && e.ok === false && e.detail && e.detail.alvo; }).forEach(function (e) { dificeis[e.detail.alvo] = (dificeis[e.detail.alvo] || 0) + 1; });
    var dif = Object.keys(dificeis).sort(function (x, y) { return dificeis[y] - dificeis[x]; }).slice(0, 10);
    var h = '<div class="top">' + foto(a, true) + '<div style="flex:1"><h2>' + esc(a.name) + '</h2><span class="mut">Nível ' + (Math.floor((r.p.xp || 0) / 100) + 1) + ' · ' + (r.p.days || 0) + ' dias de estudo · melhor sequência ' + (r.p.best_streak || 0) + '</span></div><button class="btn sec sm" id="edita">Editar</button> <button class="btn sm" id="recado">Enviar recado</button></div>';
    h += '<div class="kpis"><div class="kpi"><b>' + (r.p.xp || 0) + '</b><span>pontos</span></div><div class="kpi"><b>🔥 ' + (r.streak || 0) + '</b><span>sequência</span></div><div class="kpi"><b>' + r.fases + '/5</b><span>fases</span></div><div class="kpi"><b>' + (r.acerto == null ? '—' : r.acerto + '%') + '</b><span>acerto de 1ª (30 dias)</span></div></div>';
    h += '<div class="sec"><h3>Trilha · Unidade I "Quem sou eu? Quem somos nós?"</h3><div class="fases">' + Object.keys(FASES).map(function (f) { var d = done[f] || {}; return '<div class="fase"><b>' + FASES[f] + '</b>' + ['s1', 's2', 's3'].map(function (s) { return '<span class="m">' + (d[s] ? '⭐'.repeat(d[s]) : '<span class="mut">—</span>') + '<br><small class="mut">' + PASSOS[s] + '</small></span>'; }).join('') + '</div>'; }).join('') + '</div></div>';
    h += '<div class="cols"><div class="sec"><h3>Acertos por tipo de jogo</h3>' + (Object.keys(tipos).length ? Object.keys(tipos).map(function (t) { var x = tipos[t], tot = x.ok + x.no, p = tot ? Math.round(x.ok / tot * 100) : 0; return '<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between"><b>' + esc(TIPOS[t] || t) + '</b><span class="mut">' + x.ok + ' de ' + tot + ' (' + p + '%)</span></div><div class="bar"><i style="width:' + p + '%;background:' + (p >= 70 ? 'var(--verde)' : p >= 40 ? 'var(--ambar)' : 'var(--coral)') + '"></i></div></div>'; }).join('') : '<div class="vazio">Ainda sem respostas.</div>') + '</div>';
    h += '<div class="sec"><h3>Onde mais errou</h3>' + (dif.length ? '<div class="chips">' + dif.map(function (w) { return '<span class="tag no">' + esc(w) + ' · ' + dificeis[w] + 'x</span>'; }).join('') + '</div>' : '<div class="vazio">Nenhum erro registrado.</div>') + '</div></div>';
    // sondagem
    h += '<div class="sec"><h3>Sondagem da escrita (ponto de partida)</h3>';
    if (!sondagens.length) h += '<div class="vazio">O aluno ainda não fez a sondagem. Ela aparece para ele na tela da Trilha.</div>';
    sondagens.forEach(function (s, i) {
      h += '<div class="card" style="background:#FBF8F2;margin-bottom:12px"><b>' + data(s.w.created_at) + '</b><div class="sond" style="margin-top:10px">' + (s.j.itens || []).map(function (it) { return '<div class="it"><span class="mut pq">Ditado: ' + esc(it.item) + '</span>' + (it.imagem && uImg[it.imagem] ? '<img src="' + uImg[it.imagem] + '" alt="">' : '<b>' + esc(it.escrito || (it.desenho ? '(desenho não enviado)' : '—')) + '</b>') + '</div>'; }).join('') + '</div>' +
        (i === 0 ? '<label>Hipótese de escrita observada</label><select id="nivelSel">' + NIVEIS.map(function (n) { return '<option value="' + n[0] + '">' + n[1] + '</option>'; }).join('') + '</select><label>Observações</label><textarea id="nivelObs" placeholder="Ex.: usa uma letra por sílaba, vogais corretas…"></textarea><button class="btn verde sm" id="salvaNivel" style="margin-top:10px">Salvar classificação</button>' : '') + '</div>';
    });
    if (son.length) h += '<div class="card" style="background:#FBF8F2"><b>Classificações</b>' + son.map(function (x) { var n = NIVEIS.filter(function (y) { return y[0] === x.level; })[0]; return '<div class="linha"><span class="q">' + data(x.created_at) + '</span><span><span class="tag ok">' + esc(n ? n[1] : x.level) + '</span> ' + esc(x.notes || '') + '</span></div>'; }).join('') + '</div>';
    h += '</div>';
    // gravações e escritas
    h += '<div class="cols"><div class="sec"><h3>Gravações (' + rec.length + ')</h3>' + (rec.length ? rec.map(function (x) { return '<div class="linha" style="flex-direction:column;align-items:stretch"><span class="q">' + data(x.created_at) + ' · ' + esc(String(x.activity || '').replace(/-/g, ' ')) + '</span>' + (uRec[x.path] ? '<audio controls preload="none" src="' + uRec[x.path] + '"></audio>' : '<span class="mut">arquivo indisponível</span>') + '</div>'; }).join('') : '<div class="vazio">Nenhuma gravação ainda.</div>') + '</div>';
    var escritos = wr.filter(function (w) { return w.kind !== 'sondagem'; });
    h += '<div class="sec"><h3>O que escreveu (' + escritos.length + ')</h3>' + (escritos.length ? escritos.map(function (w) { return '<div class="linha"><span class="q">' + data(w.created_at) + '</span><span><span class="tag">' + esc(w.kind) + '</span> <span style="font-family:Newsreader,serif;font-size:19px">' + esc(w.body) + '</span></span></div>'; }).join('') : '<div class="vazio">Nada escrito ainda.</div>') + '</div></div>';
    h += '<div class="sec"><h3>Recados enviados</h3>' + (msg.length ? msg.map(function (m) { return '<div class="linha"><span class="q">' + data(m.created_at) + '</span><span>' + (m.student_id ? '' : '<span class="tag">todos</span> ') + esc(m.body || '') + (m.audio_path ? ' 🎙️' : '') + ' ' + (m.heard_at ? '<span class="tag ok">ouvido</span>' : '<span class="tag amb">não ouvido</span>') + '</span></div>'; }).join('') : '<div class="vazio">Nenhum recado.</div>') + '</div>';
    h += '<div class="sec"><h3>Linha do tempo</h3>' + (ev.length ? ev.slice(0, 80).map(descreve).join('') : '<div class="vazio">Sem atividades ainda.</div>') + '</div>';
    abre(h);
    $('edita').onclick = function () { editar(a); };
    $('recado').onclick = function () { recado(a); };
    if ($('salvaNivel')) $('salvaNivel').onclick = function () {
      sb.from('lev_sondagens').insert({ student_id: a.id, level: $('nivelSel').value, notes: $('nivelObs').value.trim() || null, answers: sondagens[0].j }).then(function (r) { if (r.error) return toast(r.error.message); toast('Classificação salva'); detalhe(a.id); });
    };
  }

  /* ---------- editar / novo ---------- */
  function editar(a) {
    var novo = !a; a = a || { name: '', short_name: '', initials: '', color: '#3FA37C', bio: '', words: [], active: true, photo: null };
    var foto64 = a.photo;
    abre('<h2>' + (novo ? 'Novo aluno' : 'Editar ' + esc(a.short_name)) + '</h2><div class="cols"><div>' +
      '<label>Nome completo</label><input id="eNome" value="' + esc(a.name) + '"><label>Como aparece no app (nome curto)</label><input id="eCurto" value="' + esc(a.short_name) + '">' +
      '<label>Iniciais (sem foto)</label><input id="eIni" maxlength="3" value="' + esc(a.initials) + '"><label>Cor</label><input id="eCor" type="color" value="' + esc(a.color) + '" style="height:50px">' +
      '<label>Foto (aparece para o aluno escolher o perfil)</label><div class="som"><div id="ePrev">' + foto(a, true) + '</div><input id="eFoto" type="file" accept="image/*" style="flex:1"></div>' +
      '<label><input type="checkbox" id="eAtivo" style="width:auto" ' + (a.active ? 'checked' : '') + '> Ativo (aparece no app)</label></div><div>' +
      '<label>Apresentação (o aluno lê na fase 5 e em Leituras)</label><textarea id="eBio" style="min-height:160px">' + esc(a.bio || '') + '</textarea>' +
      '<label>Palavras geradoras (separadas por vírgula)</label><input id="ePal" value="' + esc((a.words || []).join(', ')) + '"><p class="mut pq">Palavras da vida do aluno. Aparecem na fase "Palavras da minha vida" e no desafio do dia. Use as que já têm figura: ' + 'CAFÉ, CASA, FEIJÃO, VENDINHA, FILHOS, FAMÍLIA, PÃO, ARROZ, LEITE, BOLO, MILHO, IGREJA, FEIRA, NETOS, RÁDIO, NOVELA, ÔNIBUS, TRABALHO…</p></div></div>' +
      '<div style="display:flex;gap:10px;margin-top:18px"><button class="btn verde" id="eSalva">Salvar</button><button class="btn sec" id="eCancela">Cancelar</button></div>');
    $('eCancela').onclick = function () { if (novo) fecha(); else detalhe(a.id); };
    $('eFoto').onchange = function () {
      var f = this.files[0]; if (!f) return; var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function () { var s = 320, c = document.createElement('canvas'); c.width = s; c.height = s; var x = c.getContext('2d'), m = Math.min(img.width, img.height); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s); foto64 = c.toDataURL('image/jpeg', .82); $('ePrev').innerHTML = foto(Object.assign({}, a, { photo: foto64 }), true); };
      img.src = url;
    };
    $('eSalva').onclick = function () {
      var nome = $('eNome').value.trim(), curto = $('eCurto').value.trim() || nome.split(' ')[0];
      if (!nome) return toast('Informe o nome');
      var ini = ($('eIni').value.trim() || nome.split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join('')).toUpperCase();
      var row = { name: nome, short_name: curto, initials: ini, color: $('eCor').value, bio: $('eBio').value.trim(), photo: foto64 || null, active: $('eAtivo').checked,
        words: $('ePal').value.split(',').map(function (w) { return w.trim().toUpperCase(); }).filter(Boolean) };
      var q = novo ? sb.from('lev_students').insert(Object.assign(row, { sort: S.alunos.length + 1 })).select().single() : sb.from('lev_students').update(row).eq('id', a.id).select().single();
      q.then(function (r) { if (r.error) return toast(r.error.message); toast('Salvo'); fecha(); carrega(); });
    };
  }
  $('novo').onclick = function () { editar(null); };
  $('copiaLink').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(APP_URL) : Promise.reject()).then(function () { toast('Link copiado: mande pelo WhatsApp'); }).catch(function () { prompt('Copie o link:', APP_URL); }); };
  $('recadoTodos').onclick = function () { recado(null); };

  /* ---------- recados ---------- */
  function recado(a) {
    var blob = null, rec = null, partes = [];
    abre('<h2>Recado ' + (a ? 'para ' + esc(a.short_name) : 'para todos os alunos') + '</h2><p class="mut">Aparece na Trilha do aluno com destaque. Se escrever, o app lê em voz alta; se gravar, ele ouve a sua voz.</p>' +
      '<label>Texto</label><textarea id="rTxt" placeholder="Ex.: Parabéns pela semana! Hoje tente a fase das vogais."></textarea>' +
      '<label>Áudio (opcional)</label><div class="som"><button class="btn coral" id="rGrava">🎙️ Gravar</button><span id="rStatus" class="mut"></span></div><div id="rOuve" style="margin-top:8px"></div>' +
      '<div style="display:flex;gap:10px;margin-top:18px"><button class="btn verde" id="rEnvia">Enviar recado</button><button class="btn sec" id="rCancela">Cancelar</button></div>');
    $('rCancela').onclick = function () { if (a) detalhe(a.id); else fecha(); };
    $('rGrava').onclick = function () {
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      if (!(navigator.mediaDevices && window.MediaRecorder)) return toast('Este navegador não grava áudio.');
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        var tipo = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
        rec = tipo ? new MediaRecorder(s, { mimeType: tipo }) : new MediaRecorder(s); partes = [];
        rec.ondataavailable = function (e) { if (e.data.size) partes.push(e.data); };
        rec.onstop = function () { s.getTracks().forEach(function (t) { t.stop(); }); blob = new Blob(partes, { type: (rec.mimeType || 'audio/webm').split(';')[0] }); $('rGrava').textContent = '🎙️ Gravar de novo'; $('rStatus').textContent = 'Gravado'; $('rOuve').innerHTML = '<audio controls src="' + URL.createObjectURL(blob) + '"></audio>'; };
        rec.start(); $('rGrava').textContent = '⏹ Parar'; $('rStatus').textContent = 'Gravando…';
      }).catch(function () { toast('Permita o microfone.'); });
    };
    $('rEnvia').onclick = function () {
      var txt = $('rTxt').value.trim(); if (!txt && !blob) return toast('Escreva ou grave o recado');
      this.disabled = true;
      var path = null, up = Promise.resolve();
      if (blob) { path = (a ? a.id : 'todos') + '/' + Date.now() + (/mp4/.test(blob.type) ? '.m4a' : '.webm'); up = sb.storage.from('lev-recados').upload(path, blob, { contentType: blob.type }).then(function (r) { if (r.error) throw r.error; }); }
      up.then(function () { return sb.from('lev_messages').insert({ student_id: a ? a.id : null, body: txt || null, audio_path: path }); })
        .then(function (r) { if (r && r.error) throw r.error; toast('Recado enviado'); if (a) detalhe(a.id); else fecha(); })
        .catch(function (e) { toast(e.message || 'Erro ao enviar'); $('rEnvia').disabled = false; });
    };
  }
})();
