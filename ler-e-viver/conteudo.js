/* Ler é Viver · conteúdo pedagógico
   Referência: Coleção "Trilhas para Alfabetização" (MEC/SECADI, Pacto EJA, 2025).
   Unidade I "Quem sou eu? Quem somos nós?" · Trilha "Os nomes da gente".
   Cada fase segue os três momentos das trilhas: Roda de memórias → Conversando sobre a língua escrita → Prática de leitura e escrita. */
(function () {
  var SIL = {
    'CAFÉ': ['CA', 'FÉ'], 'FEIJÃO': ['FEI', 'JÃO'], 'CASA': ['CA', 'SA'], 'VENDINHA': ['VEN', 'DI', 'NHA'], 'FILHOS': ['FI', 'LHOS'],
    'FAMÍLIA': ['FA', 'MÍ', 'LIA'], 'PÃO': ['PÃO'], 'ARROZ': ['AR', 'ROZ'], 'LEITE': ['LEI', 'TE'], 'BOLO': ['BO', 'LO'], 'MILHO': ['MI', 'LHO'],
    'MARIA': ['MA', 'RI', 'A'], 'JOSÉ': ['JO', 'SÉ'], 'ANTONIO': ['AN', 'TO', 'NI', 'O'], 'FRANCISCO': ['FRAN', 'CIS', 'CO'], 'ANA': ['A', 'NA'],
    'JOÃO': ['JO', 'ÃO'], 'MÁRIO': ['MÁ', 'RI', 'O'], 'MARCELINO': ['MAR', 'CE', 'LI', 'NO'], 'MANUEL': ['MA', 'NU', 'EL'], 'JADSON': ['JAD', 'SON'],
    'TERESA': ['TE', 'RE', 'SA'], 'FÁTIMA': ['FÁ', 'TI', 'MA'], 'NOME': ['NO', 'ME'], 'AMOR': ['A', 'MOR'], 'SAL': ['SAL'], 'OVO': ['O', 'VO'],
    'FUBÁ': ['FU', 'BÁ'], 'IGREJA': ['I', 'GRE', 'JA'], 'FEIRA': ['FEI', 'RA'], 'NETOS': ['NE', 'TOS'], 'MÃE': ['MÃE'], 'PAI': ['PAI'],
    'MORTADELA': ['MOR', 'TA', 'DE', 'LA'], 'FARINHA': ['FA', 'RI', 'NHA'], 'AÇÚCAR': ['A', 'ÇÚ', 'CAR'], 'BANANA': ['BA', 'NA', 'NA'],
    'TRABALHO': ['TRA', 'BA', 'LHO'], 'RÁDIO': ['RÁ', 'DI', 'O'], 'NOVELA': ['NO', 'VE', 'LA'], 'ÔNIBUS': ['Ô', 'NI', 'BUS']
  };
  var EMO = {
    'CAFÉ': '☕', 'FEIJÃO': '🫘', 'CASA': '🏠', 'VENDINHA': '🏪', 'FILHOS': '👨‍👩‍👧‍👦', 'FAMÍLIA': '👪', 'PÃO': '🍞', 'ARROZ': '🍚', 'LEITE': '🥛',
    'BOLO': '🍰', 'MILHO': '🌽', 'AMOR': '❤️', 'SAL': '🧂', 'OVO': '🥚', 'FUBÁ': '🌾', 'IGREJA': '⛪', 'FEIRA': '🧺', 'NETOS': '🧒', 'MÃE': '👩',
    'PAI': '👨', 'BANANA': '🍌', 'AÇÚCAR': '🍬', 'TRABALHO': '🛠️', 'RÁDIO': '📻', 'NOVELA': '📺', 'ÔNIBUS': '🚌', 'FARINHA': '🌾', 'MORTADELA': '🥪'
  };
  var VOGAIS = ['A', 'E', 'I', 'O', 'U'];
  var NOMES = ['MARIA', 'JOSÉ', 'ANTONIO', 'ANA', 'JOÃO', 'MÁRIO', 'MANUEL', 'FÁTIMA', 'TERESA', 'FRANCISCO'];

  function sem(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase(); }
  function silabas(p) {
    p = String(p || '').toUpperCase(); if (SIL[p]) return SIL[p].slice();
    // separação simples (para palavras novas cadastradas no painel)
    var v = 'AEIOUÁÉÍÓÚÂÊÔÃÕÀ', out = [], cur = '', i = 0;
    while (i < p.length) {
      cur += p[i];
      if (v.indexOf(p[i]) >= 0) {
        var j = i + 1; while (j < p.length && v.indexOf(p[j]) >= 0 && 'IU'.indexOf(sem(p[j])) >= 0) { cur += p[j]; j++; }
        var cons = ''; var k = j; while (k < p.length && v.indexOf(p[k]) < 0) { cons += p[k]; k++; }
        if (k >= p.length) { cur += cons; j = k; }
        else if (cons.length >= 2 && !/^(CH|LH|NH|[BCDFGPTV][LR])$/.test(cons.slice(-2))) { cur += cons[0]; j++; }
        else if (cons.length === 3) { cur += cons[0]; j++; }
        out.push(cur); cur = ''; i = j; continue;
      }
      i++;
    }
    if (cur) { if (out.length) out[out.length - 1] += cur; else out.push(cur); }
    return out;
  }
  function emoji(p) { return EMO[String(p).toUpperCase()] || '📝'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickOthers(pool, not, n) { return shuffle(pool.filter(function (x) { return x !== not; })).slice(0, n); }
  function primeiroNome(st) { return sem(st.short_name.split(' ')[0]) === 'MARIA' && /JOS/i.test(st.short_name) ? 'MARIA' : String(st.short_name.split(' ')[0]).toUpperCase(); }
  function palavras(st) {
    var w = (st.words || []).map(function (x) { return String(x).toUpperCase().trim(); }).filter(Boolean);
    ['CAFÉ', 'CASA', 'PÃO', 'FEIJÃO', 'LEITE'].forEach(function (x) { if (w.length < 4 && w.indexOf(x) < 0) w.push(x); });
    return w.slice(0, 6);
  }
  function escolhePalavra(alvo, pool, perg) {
    var ops = shuffle([alvo].concat(pickOthers(pool, alvo, 2)));
    return { t: 'escolhe', pergunta: perg || 'Qual imagem é esta palavra?', mostra: alvo, falar: alvo, opcoes: ops.map(function (o) { return { emoji: emoji(o), fala: o }; }), certo: ops.indexOf(alvo) };
  }
  function escolheImagem(alvo, pool) {
    var ops = shuffle([alvo].concat(pickOthers(pool, alvo, 2)));
    return { t: 'escolhe', pergunta: 'Toque na palavra certa', figura: emoji(alvo), falar: alvo, opcoes: ops.map(function (o) { return { txt: o, fala: o }; }), certo: ops.indexOf(alvo) };
  }

  function fases(st) {
    var nome = primeiroNome(st), ws = palavras(st);
    var inicial = nome[0];
    var famPool = NOMES.filter(function (n) { return n !== nome; });
    var outrosNomes = shuffle(famPool).slice(0, 2);
    var silN = silabas(nome);
    var maNomes = NOMES.filter(function (n) { return n.indexOf('MA') === 0 || n.indexOf('MÁ') === 0; });
    return [
      { id: 'f1', titulo: 'Meu nome', icone: '✍️', cor: '#E8735A',
        sub: 'O nome é a primeira palavra que a gente aprende a escrever.',
        passos: [
          { id: 's1', nome: 'Roda de memórias', icone: 'roda', ex: [
            { t: 'fala', texto: 'Olá, ' + st.short_name + '! Nesta trilha vamos começar pelo seu nome. O nome conta a nossa história.' },
            { t: 'grava', pergunta: 'Quem escolheu o seu nome? Você sabe por que ele foi escolhido?', id: 'historia-do-nome' }
          ] },
          { id: 's2', nome: 'Conversando sobre a escrita', icone: 'escrita', ex: [
            { t: 'fala', texto: 'Este é o seu nome escrito: ' + nome + '. Ele começa com a letra ' + inicial + '.', mostra: nome },
            escolheNome(nome, outrosNomes),
            { t: 'monta', palavra: nome, pecas: 'letras', pergunta: 'Monte o seu nome, letra por letra' },
            { t: 'traca', letra: inicial, pergunta: 'Escreva com o dedo a primeira letra do seu nome' },
            { t: 'monta', palavra: nome, pecas: 'silabas', pergunta: 'Agora junte os pedaços do seu nome' }
          ] },
          { id: 's3', nome: 'Prática de leitura e escrita', icone: 'pratica', ex: [
            { t: 'teclado', palavra: nome, pergunta: 'Escreva o seu nome no teclado do celular' },
            { t: 'le', texto: 'Meu nome é ' + st.short_name + '.', pergunta: 'Leia junto comigo' }
          ] }
        ] },
      { id: 'f2', titulo: 'As vogais', icone: '🅰️', cor: '#F2B33D',
        sub: 'A, E, I, O, U: as letras que aparecem em todas as palavras.',
        passos: [
          { id: 's1', nome: 'Roda de memórias', icone: 'roda', ex: [
            { t: 'fala', texto: 'As vogais estão em todos os nomes. No seu nome, ' + nome + ', elas também aparecem!', mostra: nome, destaca: 'AEIOUÁÉÍÓÚÃÕÂÊÔ' },
            { t: 'grava', pergunta: 'Onde você vê letras no seu dia a dia? Na vendinha, na rua, na televisão?', id: 'letras-no-dia-a-dia' }
          ] },
          { id: 's2', nome: 'Conversando sobre a escrita', icone: 'escrita', ex: VOGAIS.map(function (v) { return { t: 'traca', letra: v, pergunta: 'Escreva a letra ' + v + ' com o dedo' }; })
              .concat([escolheVogal('A'), escolheVogal('O'), escolheVogal('E')]) },
          { id: 's3', nome: 'Prática de leitura e escrita', icone: 'pratica', ex: [
            { t: 'teclado', palavra: 'AEIOU', pergunta: 'Ache as vogais no teclado: A E I O U' },
            { t: 'escolhe', pergunta: 'Qual palavra começa com A?', falar: 'Qual palavra começa com A?', opcoes: shuffle(['ARROZ', 'CAFÉ', 'LEITE']).map(function (o) { return { txt: o, fala: o, emoji: emoji(o) }; }), certoTxt: 'ARROZ' },
            { t: 'escolhe', pergunta: 'Qual palavra começa com O?', falar: 'Qual palavra começa com O?', opcoes: shuffle(['OVO', 'PÃO', 'SAL']).map(function (o) { return { txt: o, fala: o, emoji: emoji(o) }; }), certoTxt: 'OVO' }
          ] }
        ] },
      { id: 'f3', titulo: 'Nomes da família', icone: '👪', cor: '#3FA37C',
        sub: 'Os nomes de quem a gente ama têm pedaços parecidos.',
        passos: [
          { id: 's1', nome: 'Roda de memórias', icone: 'roda', ex: [
            { t: 'fala', texto: 'Muitos nomes começam com o mesmo pedaço. MARIA e MÁRIO começam com MA.', mostra: 'MARIA · MÁRIO' },
            { t: 'grava', pergunta: 'Fale os nomes das pessoas da sua família.', id: 'nomes-da-familia' }
          ] },
          { id: 's2', nome: 'Conversando sobre a escrita', icone: 'escrita', ex: [
            { t: 'escolhe', pergunta: 'Qual nome começa com MA?', falar: 'Qual nome começa com MA?', opcoes: shuffle([maNomes[0], 'JOSÉ', 'ANA']).map(function (o) { return { txt: o, fala: o }; }), certoTxt: maNomes[0] },
            { t: 'escolhe', pergunta: 'Qual nome começa com JO?', falar: 'Qual nome começa com JO?', opcoes: shuffle(['JOÃO', 'TERESA', 'FÁTIMA']).map(function (o) { return { txt: o, fala: o }; }), certoTxt: 'JOÃO' },
            { t: 'monta', palavra: 'MARIA', pecas: 'silabas', pergunta: 'Monte o nome MARIA' },
            { t: 'monta', palavra: 'JOSÉ', pecas: 'silabas', pergunta: 'Monte o nome JOSÉ' },
            { t: 'escolhe', pergunta: 'Qual nome termina igual a MARIA?', falar: 'Qual nome termina igual a Maria?', opcoes: shuffle(['FÁTIMA', 'JOÃO', 'MANUEL']).map(function (o) { return { txt: o, fala: o }; }), certoTxt: 'FÁTIMA' }
          ] },
          { id: 's3', nome: 'Prática de leitura e escrita', icone: 'pratica', ex: [
            { t: 'teclado', palavra: silN.length > 1 ? nome : 'ANA', pergunta: 'Escreva no teclado: ' + (silN.length > 1 ? nome : 'ANA') },
            { t: 'escreve', pergunta: 'Escreva o nome de alguém da sua família', tipo: 'familia', curto: true }
          ] }
        ] },
      { id: 'f4', titulo: 'Palavras da minha vida', icone: '☕', cor: '#9CC7E6',
        sub: 'Palavras geradoras: as palavras que fazem parte do seu dia.',
        passos: [
          { id: 's1', nome: 'Roda de memórias', icone: 'roda', ex: [
            { t: 'fala', texto: 'Algumas palavras fazem parte da nossa vida: ' + ws.slice(0, 3).join(', ') + '. Vamos aprender a ler cada uma.', mostra: ws.slice(0, 3).join(' · ') },
            { t: 'grava', pergunta: 'Qual palavra é muito importante para você? Por quê?', id: 'palavra-importante' }
          ] },
          { id: 's2', nome: 'Conversando sobre a escrita', icone: 'escrita', ex: [
            { t: 'memoria', pares: ws.slice(0, 4), pergunta: 'Jogo da memória: junte a palavra com a figura' },
            escolhePalavra(ws[0], ws), escolheImagem(ws[1], ws),
            { t: 'monta', palavra: ws[0], pecas: 'silabas', pergunta: 'Monte a palavra ' + ws[0] },
            { t: 'monta', palavra: ws[2] || ws[1], pecas: 'silabas', pergunta: 'Monte a palavra ' + (ws[2] || ws[1]) },
            escolhePalavra(ws[3] || ws[0], ws)
          ] },
          { id: 's3', nome: 'Prática de leitura e escrita', icone: 'pratica', ex: [
            { t: 'teclado', palavra: ws[0], pergunta: 'Escreva ' + ws[0] + ' no teclado' },
            { t: 'le', texto: frase(ws), pergunta: 'Leia a frase' }
          ] }
        ] },
      { id: 'f5', titulo: 'Eu me apresento', icone: '🌟', cor: '#C9A7E8',
        sub: 'Ler e escrever a própria história.',
        passos: [
          { id: 's1', nome: 'Roda de memórias', icone: 'roda', ex: [
            { t: 'fala', texto: 'Chegou a hora de ler a sua apresentação. Depois, você vai escrever mais uma parte da sua história.' },
            { t: 'grava', pergunta: 'Conte uma lembrança boa da sua vida.', id: 'lembranca' }
          ] },
          { id: 's2', nome: 'Conversando sobre a escrita', icone: 'escrita', ex: [
            { t: 'le', texto: st.bio || ('Eu sou ' + st.name + '.'), pergunta: 'Leia a sua apresentação', grava: 'leitura-apresentacao' }
          ] },
          { id: 's3', nome: 'Prática de leitura e escrita', icone: 'pratica', ex: [
            { t: 'escreve', pergunta: 'Escreva uma frase nova sobre você. Pode ser curtinha!', tipo: 'apresentacao' }
          ] }
        ] }
    ];
    function escolheNome(n, outros) { var ops = shuffle([n].concat(outros)); return { t: 'escolhe', pergunta: 'Qual destes é o seu nome?', falar: 'Qual destes é o seu nome?', opcoes: ops.map(function (o) { return { txt: o, fala: o }; }), certo: ops.indexOf(n) }; }
    function escolheVogal(v) { var ops = shuffle(VOGAIS.slice()).slice(0, 3); if (ops.indexOf(v) < 0) ops[0] = v; ops = shuffle(ops); return { t: 'escolhe', pergunta: 'Ouça e toque na letra', falar: 'Letra ' + v, ouvir: true, opcoes: ops.map(function (o) { return { txt: o, fala: 'Letra ' + o, grande: true }; }), certo: ops.indexOf(v) }; }
    function frase(w) { return 'Na minha casa tem ' + w[0].toLowerCase() + ' e ' + (w[1] || 'pão').toLowerCase() + '.'; }
  }

  function desafio(st, feitas) {
    var ws = palavras(st), nome = primeiroNome(st), out = [];
    var pool = [
      function () { return escolhePalavra(ws[Math.floor(Math.random() * ws.length)], ws); },
      function () { return escolheImagem(ws[Math.floor(Math.random() * ws.length)], ws); },
      function () { var w = ws[Math.floor(Math.random() * ws.length)]; return { t: 'monta', palavra: w, pecas: 'silabas', pergunta: 'Monte a palavra ' + w }; },
      function () { return { t: 'monta', palavra: nome, pecas: 'letras', pergunta: 'Monte o seu nome' }; },
      function () { var v = VOGAIS[Math.floor(Math.random() * 5)]; return { t: 'traca', letra: v, pergunta: 'Escreva a letra ' + v + ' com o dedo' }; },
      function () { var w = ws[Math.floor(Math.random() * ws.length)]; return { t: 'teclado', palavra: w, pergunta: 'Escreva ' + w + ' no teclado' }; }
    ];
    var order = shuffle(pool.map(function (_, i) { return i; })).slice(0, 5);
    order.forEach(function (i) { out.push(pool[i]()); });
    return out;
  }

  var LEITURAS = [
    { id: 'apresentacao', titulo: 'Minha apresentação', icone: '🌟', dinamica: true },
    { id: 'receita', titulo: 'Bolo de fubá', icone: '🍰', tipo: 'Receita', texto: 'Bolo de fubá.\nIngredientes: duas xícaras de fubá, três ovos, um copo de leite, uma xícara de açúcar e uma colher de fermento.\nModo de fazer: bata tudo. Coloque na forma. Asse por quarenta minutos.' },
    { id: 'lista', titulo: 'Lista da vendinha', icone: '🧾', tipo: 'Lista', texto: 'Para comprar: arroz, feijão, café, açúcar, sal, pão e leite.' },
    { id: 'recado', titulo: 'Recado na geladeira', icone: '📌', tipo: 'Recado', texto: 'Mãe, fui à feira. Volto às dez horas. O pão está no armário. Beijos!' },
    { id: 'ditado', titulo: 'Ditado popular', icone: '💬', tipo: 'Ditado', texto: 'Devagar se vai ao longe.' },
    { id: 'aviso', titulo: 'Aviso do ônibus', icone: '🚌', tipo: 'Aviso', texto: 'Ônibus para o centro. Saída de hora em hora.' }
  ];

  var UNIDADES = [
    { n: 'I', titulo: 'Quem sou eu? Quem somos nós?', trilha: 'Os nomes da gente', ativa: true },
    { n: 'II', titulo: 'Onde estamos? Somos parte de um território', trilha: 'Em breve' },
    { n: 'III', titulo: 'Somos diferentes: sujeitos de direitos', trilha: 'Em breve' },
    { n: 'IV', titulo: 'Somos trabalho: produzimos cultura', trilha: 'Em breve' },
    { n: 'V', titulo: 'Somos conectadas(os)?', trilha: 'Em breve' }
  ];

  var MEDALHAS = [
    { id: 'primeiro', nome: 'Primeiro passo', desc: 'Fez a primeira atividade', icone: '👣', cor: '#F2B33D' },
    { id: 'f1', nome: 'Meu nome', desc: 'Terminou a fase Meu nome', icone: '✍️', cor: '#E8735A' },
    { id: 'f2', nome: 'Vogais', desc: 'Terminou a fase As vogais', icone: '🅰️', cor: '#F2B33D' },
    { id: 'f3', nome: 'Família', desc: 'Terminou a fase Nomes da família', icone: '👪', cor: '#3FA37C' },
    { id: 'f4', nome: 'Minhas palavras', desc: 'Terminou Palavras da minha vida', icone: '☕', cor: '#5B9BD5' },
    { id: 'f5', nome: 'Autor da própria história', desc: 'Terminou Eu me apresento', icone: '🌟', cor: '#9B6FD0' },
    { id: 'voz', nome: 'Minha voz', desc: 'Fez a primeira gravação', icone: '🎙️', cor: '#E8735A' },
    { id: 'leitor', nome: 'Leitor', desc: 'Leu 3 textos em Leituras', icone: '📖', cor: '#3FA37C' },
    { id: 'dias3', nome: '3 dias seguidos', desc: 'Estudou 3 dias seguidos', icone: '🔥', cor: '#E8735A' },
    { id: 'dias7', nome: '7 dias seguidos', desc: 'Estudou 7 dias seguidos', icone: '🏆', cor: '#F2B33D' },
    { id: 'pontos100', nome: '100 pontos', desc: 'Juntou 100 pontos', icone: '⭐', cor: '#F2B33D' },
    { id: 'pontos500', nome: '500 pontos', desc: 'Juntou 500 pontos', icone: '💎', cor: '#5B9BD5' },
    { id: 'desafio', nome: 'Desafio do dia', desc: 'Completou um desafio do dia', icone: '🎯', cor: '#E8735A' },
    { id: 'sondagem', nome: 'Ponto de partida', desc: 'Mostrou o que já sabe', icone: '🧭', cor: '#3FA37C' }
  ];

  var SONDAGEM = { palavras: ['MORTADELA', 'FARINHA', 'FEIJÃO', 'SAL'], frase: 'EU COMPRO SAL NA VENDINHA' };

  window.LEV_CONTEUDO = { fases: fases, desafio: desafio, silabas: silabas, emoji: emoji, sem: sem, shuffle: shuffle, primeiroNome: primeiroNome, palavras: palavras, LEITURAS: LEITURAS, UNIDADES: UNIDADES, MEDALHAS: MEDALHAS, SONDAGEM: SONDAGEM };
})();
