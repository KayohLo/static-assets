/* Assistente Loj\u00e3o \u2014 arquivo gerado por gerador/montar_widget.py. Edite dados/ e widget/, n\u00e3o este arquivo. */
/* Motor do Assistente Loj\u00e3o \u2014 entendimento por regras, busca com filtros obrigat\u00f3rios e trava final.
 * Sem IA. Funciona no navegador (widget) e no Node (testes). */
(function (raiz) {
  'use strict';

  // ---------- utilidades ----------
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  }
  function brl(v) {
    return 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function esc(rx) { return rx.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function sortear(lista) { return Array.isArray(lista) ? lista[Math.floor(Math.random() * lista.length)] : lista; }
  function preencher(modelo, vars) {
    return String(sortear(modelo) || '').replace(/\{(\w+)\}/g, function (_, k) { return vars[k] !== undefined ? vars[k] : ''; });
  }
  function distancia(a, b) { // Damerau-Levenshtein limitada (letras trocadas de lugar contam 1: "colhcao" -> "colchao")
    if (Math.abs(a.length - b.length) > 2) return 9;
    var m = a.length, n = b.length, d = [];
    for (var i = 0; i <= m; i++) { d[i] = [i]; }
    for (var j = 1; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }

  // R\u00f3tulos dos atributos (chips, diferen\u00e7as, compara\u00e7\u00e3o)
  var ROTULOS = {
    tela_pol: 'Tela', tecnologia: 'Tecnologia', resolucao: 'Resolu\u00e7\u00e3o', sistema: 'Sistema', tv_ate_pol: 'Para TV de at\u00e9', tv_min_pol: 'TV m\u00ednima',
    medida_cama: 'Medida', molas: 'Tipo', portas: 'Portas', gavetas: 'Gavetas', espelho: 'Espelho', porta_correr: 'Portas de correr', lugares: 'Lugares',
    retratil: 'Retr\u00e1til', reclinavel: 'Reclin\u00e1vel', cadeiras: 'Cadeiras', tampo: 'Tampo', largura_cm: 'Largura', capacidade_litros: 'Capacidade',
    frost_free: 'Frost free', inverter: 'Inverter', voltagem: 'Voltagem', capacidade_kg: 'Capacidade', tipo_lavadora: 'Tipo', bocas: 'Bocas', tipo_fogao: 'Tipo',
    acendimento: 'Acendimento autom\u00e1tico', potencia_w: 'Pot\u00eancia', diametro_cm: 'Di\u00e2metro', tipo_ventilador: 'Tipo', tipo_bebedouro: 'Tipo', tipo_ferro: 'Tipo',
    velocidades: 'Velocidades', pecas: 'Pe\u00e7as', aro: 'Aro', marchas: 'Marchas', publico: 'P\u00fablico', armazenamento_gb: 'Armazenamento', memoria_gb: 'RAM',
    marca: 'Marca', cor: 'Cor', preco_max: 'At\u00e9', preco_min: 'A partir de', nome: 'Nome'
  };
  var UNIDADES = { tela_pol: '"', tv_ate_pol: '"', tv_min_pol: '"', largura_cm: ' cm', capacidade_litros: ' L', capacidade_kg: ' kg', potencia_w: ' W', diametro_cm: ' cm', armazenamento_gb: ' GB', memoria_gb: ' GB' };
  // Atributos num\u00e9ricos tratados como aproximados (\u00b18%) quando pedidos pelo cliente
  var APROXIMADOS = { capacidade_litros: 0.08, capacidade_kg: 0.08, largura_cm: 0.05, potencia_w: 0.1, diametro_cm: 0.1 };
  var BOOLEANOS = { frost_free: 1, inverter: 1, espelho: 1, porta_correr: 1, retratil: 1, reclinavel: 1, acendimento: 1 };
  // Faixas: chave do filtro -> atributo e lado
  var FAIXAS = { tela_min: ['tela_pol', 'min'], tela_max: ['tela_pol', 'max'], litros_min: ['capacidade_litros', 'min'], litros_max: ['capacidade_litros', 'max'],
    kg_min: ['capacidade_kg', 'min'], kg_max: ['capacidade_kg', 'max'], portas_min: ['portas', 'min'], portas_max: ['portas', 'max'], lugares_min: ['lugares', 'min'],
    aro_min: ['aro', 'min'], aro_max: ['aro', 'max'], tv_min: ['tv_ate_pol', 'min'], marchas_min: ['marchas', 'min'], tvmin_max: ['tv_min_pol', 'max'], tela_max2: ['tela_pol', 'max'],
    lugares_max: ['lugares', 'max'], marchas_max: ['marchas', 'max'], bocas_min: ['bocas', 'min'], bocas_max: ['bocas', 'max'], gavetas_min: ['gavetas', 'min'], gavetas_max: ['gavetas', 'max'],
    cadeiras_min: ['cadeiras', 'min'], cadeiras_max: ['cadeiras', 'max'], largura_min: ['largura_cm', 'min'], largura_max: ['largura_cm', 'max'], potencia_min: ['potencia_w', 'min'], potencia_max: ['potencia_w', 'max'],
    velocidades_min: ['velocidades', 'min'], velocidades_max: ['velocidades', 'max'], diametro_min: ['diametro_cm', 'min'], diametro_max: ['diametro_cm', 'max'], pecas_min: ['pecas', 'min'], pecas_max: ['pecas', 'max'],
    gb_min: ['armazenamento_gb', 'min'], gb_max: ['armazenamento_gb', 'max'] };
  // Atributo -> [chave do m\u00ednimo, chave do m\u00e1ximo] ("at\u00e9 50 polegadas" -> tela_max)
  var FAIXA_DE = {};
  Object.keys(FAIXAS).forEach(function (k) {
    if (k === 'tv_min' || k === 'tvmin_max' || k === 'tela_max2') return;
    var f = FAIXAS[k]; (FAIXA_DE[f[0]] = FAIXA_DE[f[0]] || [null, null])[f[1] === 'min' ? 0 : 1] = k;
  });

  var MARCAS_CONHECIDAS = ['samsung', 'lg', 'philco', 'philips', 'electrolux', 'brastemp', 'consul', 'midea', 'mondial', 'britania', 'arno', 'walita', 'oster', 'cadence', 'black', 'tcl', 'semp', 'sony', 'aoc', 'multilaser', 'positivo', 'motorola', 'xiaomi', 'apple', 'iphone', 'esmaltec', 'panasonic', 'fischer', 'atlas', 'itatiaia', 'dako', 'continental', 'bosch', 'gree', 'elgin', 'springer', 'agratto', 'tramontina', 'ortobom', 'castor', 'gazin', 'probel', 'plumatex', 'herval', 'kappesberg', 'tok', 'hq', 'jbl', 'amvox', 'lenoxx', 'ventisol', 'wap', 'karcher', 'electrolux', 'colormaq', 'suggar', 'venax', 'eos'];
  var CORES_BASE = ['preto', 'branco', 'cinza', 'bege', 'inox', 'prata', 'vermelho', 'amarelo', 'rosa', 'azul', 'verde', 'marrom', 'cafe', 'off white', 'cinamomo', 'freijo', 'amendoa', 'amendola', 'platinum', 'grafite', 'chumbo', 'marfim', 'caramelo', 'cacau', 'nogal', 'carvalho', 'cedro', 'titanio', 'lilas', 'laranja', 'dourado', 'roxo', 'neve', 'canela', 'jequitiba', 'areia', 'natural', 'madeira', 'amadeirado'];
  var COR_FEMININA = { preta: 'preto', branca: 'branco', vermelha: 'vermelho', amarela: 'amarelo', marrom: 'marrom', roxa: 'roxo', dourada: 'dourado', pretas: 'preto', brancas: 'branco' };

  // ---------- Conversa: cumprimento, cortesia, risada e emoji n\u00e3o s\u00e3o produto ----------
  // Cada grupo: tipo, onde pode sair da frase e as frases (sem acento; letras repetidas contam uma vez: "bom diaaa" = "bom dia").
  //   sempre: sai em qualquer lugar ("tudo bem", "por favor", "obrigado")
  //   borda: s\u00f3 no come\u00e7o ou no fim da mensagem, ou colada em outra conversa ("oi", "tchau", "vc \u00e9 rob\u00f4?")
  //   sozinha: s\u00f3 quando a mensagem inteira \u00e9 conversa ("top", "show", "beleza" tamb\u00e9m aparecem em nome de produto)
  //   junto: s\u00f3 colada em outra conversa ("bom dia, amigo", "obrigado, mo\u00e7a")
  //   manter: parece conversa, mas \u00e9 pedido ("valeu a pena?") e nunca sai
  var CONVERSA = [
    ['manter', 'manter', ['valeu a pena', 'vale a pena']],
    ['bom dia', 'sempre', ['bom dia', 'bon dia', 'boa dia', 'bomdia', 'bundia']],
    ['bom dia', 'sozinha', ['dia']],
    ['boa tarde', 'sozinha', ['tarde']],
    ['boa noite', 'sozinha', ['noite']],
    ['boa tarde', 'sempre', ['boa tarde', 'boatarde', 'bom tarde', 'boa tade']],
    ['boa noite', 'sempre', ['boa noite', 'boanoite', 'boa note', 'boa nite', 'boa noit', 'bom noite']],
    ['ola', 'borda', ['ola', 'ole', 'hola', 'hello', 'hi', 'alo']],
    ['oi', 'borda', ['oi', 'oie', 'oii', 'opa', 'e ai', 'eai', 'eae', 'iae', 'salve', 'hey', 'fala ai', 'coe']],
    ['tudo_bem', 'sempre', ['tudo bem', 'td bem', 'tudo bom', 'td bom', 'tudo certo', 'td certo', 'tudo joia', 'tudo tranquilo', 'tudo em ordem', 'tudo otimo',
      'tudo blz', 'td blz', 'tudo beleza', 'e ai beleza', 'e ai blz', 'como vai', 'como vai voce', 'como vai vc', 'como voce esta', 'como vc esta', 'como voce ta',
      'como vc ta', 'como esta', 'como estao', 'tudo bem com voce', 'tudo bem com vc', 'tudo bem e voce', 'tudo bem e vc', 'tudo otimo e voce', 'bem e voce', 'bem e vc',
      'to bem', 'estou bem', 'tudo sim', 'tudo sim e voce', 'tudo sim e vc']],
    ['tudo_bem', 'borda', ['e voce', 'e vc', 'e com voce', 'e com vc']],
    ['cortesia', 'sempre', ['por favor', 'pfv', 'pfvr', 'por gentileza', 'com licenca', 'desculpa', 'desculpe', 'me desculpe', 'desculpa ai', 'perdao']],
    ['agradece', 'sempre', ['obrigado', 'obrigada', 'obrigadao', 'obg', 'brigado', 'brigada', 'muito obrigado', 'muito obrigada', 'obrigado mesmo', 'obrigada mesmo',
      'agradeco', 'grato', 'grata', 'thanks', 'muito grato', 'muito grata']],
    ['agradece', 'borda', ['valeu', 'vlw', 'valeu mesmo', 'vlw mesmo']],
    ['despede', 'borda', ['tchau', 'tchauzinho', 'xau', 'ate mais', 'ate logo', 'ate amanha', 'ate breve', 'ate a proxima', 'ate depois', 'bye', 'adeus']],
    ['despede', 'sozinha', ['falou', 'flw', 'fui', 'era so isso', 'nada mais']], // "\u00e9 s\u00f3 isso?" pergunta dos resultados
    ['sobre_bot', 'borda', ['voce e robo', 'vc e robo', 'e robo', 'e um robo', 'voce e um robo', 'vc e um robo', 'tu e robo', 'isso e um robo', 'e bot', 'e um bot',
      'voce e um bot', 'vc e um bot', 'e humano', 'voce e humano', 'vc e humano', 'e uma pessoa', 'e pessoa', 'e gente', 'e de verdade', 'voce e real', 'vc e real',
      'voce e ia', 'vc e ia', 'e ia', 'e uma ia', 'e inteligencia artificial', 'quem e voce', 'quem e vc', 'quem ta falando', 'quem esta falando', 'quem fala',
      'com quem eu falo', 'com quem falo', 'to falando com quem', 'estou falando com quem', 'falando com robo', 'falo com robo', 'qual seu nome', 'qual o seu nome',
      'qual teu nome', 'qual o teu nome', 'seu nome', 'como voce se chama', 'como vc se chama', 'o que voce faz', 'o que vc faz', 'como voce funciona',
      'como vc funciona', 'como funciona', 'o que voce sabe fazer', 'o que posso perguntar']],
    ['presenca', 'borda', ['alguem ai', 'tem alguem ai', 'tem alguem', 'ta ai', 'esta ai', 'voce esta ai', 'vc esta ai', 'vc ta ai', 'voce ta ai', 'ainda esta ai',
      'ainda ta ai', 'tem gente ai', 'alguem me atende', 'alguem pode me ajudar']],
    ['presenca', 'sozinha', ['alguem', 'teste', 'testando', 'test', 'teste teste', 'testando testando', 'testando 123', 'teste 123', '123']],
    ['confirma', 'sozinha', ['ok', 'okay', 'oks', 'certo', 'entendi', 'entendido', 'beleza', 'blz', 'show', 'top', 'perfeito', 'otimo', 'legal', 'massa', 'joia',
      'sim', 'aham', 'uhum', 'hum', 'hm', 'ah', 'ata', 'ah ta', 'ta', 'ta bom', 'ta certo', 'ta otimo', 'combinado', 'fechado', 'pode ser', 'tranquilo', 'de boa',
      'suave', 'isso', 'isso mesmo', 'exato', 'bom', 'boa', 'que bom', 'show de bola', 'maravilha', 'excelente', 'demais', 'nao', 'ok obrigado', 'certo obrigado']],
    ['tratamento', 'junto', ['amigo', 'amiga', 'amigos', 'moco', 'moca', 'querido', 'querida', 'pessoal', 'gente', 'senhor', 'senhora', 'sr', 'sra', 'mano', 'mana',
      'parceiro', 'parceira', 'chefe', 'jovem', 'irmao', 'meu amigo', 'minha amiga', 'meu querido', 'minha querida', 'meu bem', 'assistente', 'a todos', 'todos']]
  ];
  function encurtar(w) { return w.replace(/(.)\1+/g, '$1'); }
  // Risadas: kkk, rsrs, hahaha, hehe, kkkj, ksksk, huahua
  function ehRisada(w) { return /^(?:k[kj]*k|(?:kj)+k?|(?:rs)+r?|(?:ha){2,}h?|(?:he){2,}h?|(?:hi){2,}h?|(?:hu[ae]){2,}h?|(?:ka){2,}k?|(?:ks){2,}k?|(?:sk){2,}s?|lol)$/.test(w); }
  var RX_EMOJI = /[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2300-\u23ff\u2600-\u27bf\u2b00-\u2bff\ufe0f\u200d\u20e3]/g;

  function valorFmt(chave, valor) {
    if (valor === true) return 'Sim';
    if (valor === false) return 'N\u00e3o';
    if (valor === undefined || valor === null || valor === '') return '';
    if (chave === 'preco_max' || chave === 'preco_min') return brl(valor);
    if (chave === 'cadeiras' && valor === 0) return 's\u00f3 a mesa';
    if (chave === 'marchas' && valor === 0) return 'sem marchas';
    return String(valor) + (UNIDADES[chave] || '');
  }

  // ---------- Motor ----------
  function criar(opts) {
    var cat = opts.catalogo, tax = opts.taxonomia, sin = opts.sinonimos || { termos: {}, neutras: [] }, textos = opts.textos || {}, cfg = opts.config || {};
    var tiposPorId = {};
    tax.tipos.forEach(function (t) { tiposPorId[t.id] = t; });
    var ambiguos = tax.ambiguos || {};
    var neutras = {};
    (sin.neutras || []).forEach(function (w) { neutras[norm(w)] = 1; });
    // Palavras comuns do portugu\u00eas que nunca s\u00e3o "corrigidas" (ex.: quem, carrinho, cara). Lista gerada por gerador/protegidas.js
    var comuns = {};
    (sin.comuns || []).forEach(function (w) { comuns[norm(w)] = 1; });

    // Dicion\u00e1rio de termos -> tipo (multi-palavra, mais longo primeiro)
    var termos = [];
    tax.tipos.forEach(function (t) { (t.termos || []).forEach(function (w) { termos.push({ termo: norm(w), tipo: t.id }); }); });
    // Fam\u00edlias ("Cuidados pessoais", "Eletroport\u00e1teis"): o tipo-fam\u00edlia traz tamb\u00e9m os produtos dos tipos-membro
    var membrosDe = {};
    tax.tipos.forEach(function (t) { if (t.familia) (membrosDe[t.familia] = membrosDe[t.familia] || []).push(t.id); });
    // Categorias que a taxonomia n\u00e3o conhece viram tipo pela categoria final; o cliente acha pelo nome dela
    Object.keys(cat.tipos || {}).forEach(function (id) {
      if (id.indexOf('outro:') !== 0 || id === 'outro:sem_categoria') return;
      var nm = norm(cat.tipos[id].nome || '');
      if (nm.length >= 3) { termos.push({ termo: nm, tipo: id }); if (/s$/.test(nm)) termos.push({ termo: nm.replace(/s$/, ''), tipo: id }); else termos.push({ termo: nm + 's', tipo: id }); }
    });
    Object.keys(ambiguos).forEach(function (w) { if (w.charAt(0) !== '_') termos.push({ termo: norm(w), ambiguo: w }); });
    termos.sort(function (a, b) { return b.termo.length - a.termo.length; });

    var marcas = (cat.marcas || []).map(function (m) { return { n: norm(m), v: m }; }).sort(function (a, b) { return b.n.length - a.n.length; });
    // "Black+Decker", "Black & Decker", "black decker" e "black e decker" s\u00e3o a mesma marca
    function chaveMarca(m) { return norm(m).replace(/[^a-z0-9]+/g, ''); }
    function partesMarca(n) { return n.split(/[^a-z0-9]+/).filter(Boolean); }
    var SEP_MARCA = '(?:\\s*[+&\\/-]\\s*|\\s+(?:e|and)\\s+|\\s+|)';
    // Duas grafias da mesma marca no cat\u00e1logo: mostra a que mais produtos usam
    var contMarca = {}, grafiaMarca = {};
    (cat.produtos || []).forEach(function (p) { if (p.marca) contMarca[p.marca] = (contMarca[p.marca] || 0) + 1; });
    marcas.forEach(function (m) { var k = chaveMarca(m.v); if (!grafiaMarca[k] || (contMarca[m.v] || 0) > (contMarca[grafiaMarca[k]] || 0)) grafiaMarca[k] = m.v; });
    marcas.forEach(function (m) { m.v = grafiaMarca[chaveMarca(m.v)]; });
    function rxMarca(mk) {
      if (!mk.rx) { var pm = partesMarca(mk.n); mk.rx = new RegExp('(^|[^a-z0-9])' + (pm.length ? pm.map(esc).join(SEP_MARCA) : esc(mk.n)) + '(?=$|[^a-z0-9])'); }
      return mk.rx;
    }
    var coresCat = {};
    (cat.cores || []).forEach(function (c) { norm(c).split(/[\s\/\-,]+/).forEach(function (w) { if (w.length > 3) coresCat[w] = 1; }); });
    var cores = CORES_BASE.slice();
    Object.keys(coresCat).forEach(function (w) { if (cores.indexOf(w) < 0 && /^[a-z]+$/.test(w)) cores.push(w); });
    cores.sort(function (a, b) { return b.length - a.length; });

    // Vocabul\u00e1rio para corre\u00e7\u00e3o de digita\u00e7\u00e3o, em n\u00edveis de prioridade (1 = mais importante)
    var vocab = {};
    function addVocab(w, nivel) { w = norm(w); if (neutras[w] && nivel < 9) return; if (w.length >= 4 && /^[a-z]+$/.test(w) && (!vocab[w] || vocab[w] > nivel)) vocab[w] = nivel; }
    termos.forEach(function (t) { t.termo.split(/[\s-]+/).forEach(function (w) { addVocab(w, 1); }); });
    ['casal', 'solteiro', 'solteirao', 'queen', 'king', 'viuva', 'berco', 'frost', 'free', 'molas', 'ensacadas', 'espuma', 'inverter', 'espelho', 'correr', 'retratil', 'reclinavel', 'bivolt',
      'polegadas', 'litros', 'portas', 'porta', 'gavetas', 'gaveta', 'lugares', 'cadeiras', 'bocas', 'marchas', 'velocidades', 'automatico', 'automatica', 'semiautomatica', 'eletrica', 'eletrico',
      'acendimento', 'coluna', 'parede', 'piso', 'embutir', 'infantil', 'adulto', 'feminina', 'masculina', 'vapor', 'passar', 'lavar', 'roupa', 'roupas', 'cozinha', 'quarto', 'sala', 'jantar',
      'ofertas', 'oferta', 'barato', 'barata', 'promocao', 'desconto', 'comparar', 'frete', 'entrega', 'whatsapp', 'atendente', 'vendedor', 'estoque', 'garantia', 'troca', 'pagamento', 'parcelar',
      'vendidos', 'vendido', 'vendidas', 'procurados', 'lancamento', 'novidade', 'duplex', 'inverse', 'smart', 'compacta', 'modulada', 'aereo', 'balcao', 'paneleiro', 'cabeceira', 'tampo', 'vidro', 'madeira', 'aluminio', 'inox'].forEach(function (w) { addVocab(w, 1); });
    marcas.forEach(function (m) { partesMarca(m.n).forEach(function (w) { addVocab(w, 2); }); });
    cores.forEach(function (c) { c.split(/[\s-]+/).forEach(function (w) { addVocab(w, 3); }); });
    (cat.produtos || []).forEach(function (p) { norm(p.nome).split(/[^a-z]+/).forEach(function (w) { if (w.length >= 5) addVocab(w, 4); }); });
    (sin.neutras || []).forEach(function (w) { var n = norm(w); if (/^[a-z]+$/.test(n)) vocab[n] = vocab[n] || 9; });
    ((opts.cidades && opts.cidades.cidades) || []).forEach(function (c) { norm(c.cidade).split(' ').forEach(function (w) { if (/^[a-z]+$/.test(w) && !vocab[w]) vocab[w] = 9; }); });
    var vocabLista = Object.keys(vocab);

    var produtos = cat.produtos || [];
    var porId = {};
    function palavras(s) { return ' ' + s.replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
    produtos.forEach(function (p) { porId[p.id] = p; p._nome = norm(p.nome); p._marca = norm(p.marca); p._marcaK = chaveMarca(p.marca); p._pal = palavras(p._nome + ' ' + p._marca); });
    // Caracter\u00edsticas que existem nos produtos de cada tipo (o filtro s\u00f3 vale se o tipo tiver a caracter\u00edstica)
    var atrsDoTipo = {};
    produtos.forEach(function (p) { [p.tipo, p.familia].forEach(function (tp) { if (!tp) return; var m = atrsDoTipo[tp] = atrsDoTipo[tp] || {}; Object.keys(p.a).forEach(function (k) { m[k] = 1; }); }); });
    function tipoTem(tipo, atr) { var td = tiposPorId[tipo]; return !!((td && td.atributos.indexOf(atr) >= 0) || (atrsDoTipo[tipo] && atrsDoTipo[tipo][atr])); }
    // Palavra do cliente no nome do produto: no come\u00e7o de uma palavra ("dia" n\u00e3o acha "Mondial"; "roupa" acha "Guarda-Roupa";
    // "cadeira" acha "Cadeiras"). Palavra de at\u00e9 3 letras s\u00f3 vale inteira ("dia" n\u00e3o acha "Diana"). C\u00f3digo de modelo
    // (com n\u00famero, 4+ caracteres) pode estar no meio ("5166" acha "40S5166").
    function noNome(p, w) {
      var wp = w.replace(/[^a-z0-9]+/g, ' ').trim();
      if (!wp) return true;
      if (wp.length <= 3) return p._pal.indexOf(' ' + wp + ' ') >= 0;
      return p._pal.indexOf(' ' + wp) >= 0 || (/\d/.test(wp) && p._pal.indexOf(wp) >= 0);
    }

    // ---- conversa ----
    // Regras em ordem de tamanho (a frase mais longa ganha), com o nome do assistente e da loja (falar "bom dia, Luizinho")
    var regrasConversa = [];
    CONVERSA.forEach(function (g) { g[2].forEach(function (f) { regrasConversa.push({ tipo: g[0], onde: g[1], fr: encurtar(norm(f)).split(' ') }); }); });
    [cfg.nome_assistente, cfg.loja].forEach(function (nome, i) {
      var n = norm(nome || '').replace(/[^a-z0-9 ]+/g, ' ').trim();
      if (!n) return;
      regrasConversa.push({ tipo: 'tratamento', onde: i === 0 ? 'sempre' : 'junto', fr: encurtar(n).split(' ') });
      var primeira = n.split(' ')[0];
      if (i === 1 && primeira.length >= 4 && primeira !== n) regrasConversa.push({ tipo: 'tratamento', onde: 'junto', fr: [encurtar(primeira)] }); // "bom dia, Loj\u00e3o"
    });
    regrasConversa.sort(function (a, b) { return b.fr.length - a.fr.length; });
    var EMOJI_AGRADECE = /\ud83d\ude4f/, EMOJI_CONFIRMA = /\ud83d\udc4d|\ud83d\udc4c|\u2705|\u2714/;

    // Separa a conversa do pedido: "ol\u00e1, bom dia! tem geladeira 220v?" -> resto "tem geladeira 220v", cumprimento "bom dia"
    function separarConversa(t) {
      var c = { resto: '', cumprimento: null, tudo_bem: false, agradece: false, despede: false, confirma: false, risada: false, sobre_bot: false, presenca: false, emoji: false, achou: false };
      if (EMOJI_AGRADECE.test(t)) c.agradece = true;
      if (EMOJI_CONFIRMA.test(t)) c.confirma = true;
      var s = t.replace(RX_EMOJI, function () { c.emoji = true; return ' '; }).replace(/\s+/g, ' ').trim();
      var tok = s ? s.split(' ') : [];
      var enc = tok.map(encurtar), fora = tok.map(function () { return null; });
      // risadas saem sempre
      tok.forEach(function (w, i) { if (ehRisada(w)) { fora[i] = { tipo: 'risada', onde: 'sempre' }; } });
      // trechos de conversa (mais longos primeiro, sem sobrepor)
      var trechos = [];
      for (var i = 0; i < tok.length; i++) {
        if (fora[i]) continue;
        for (var r = 0; r < regrasConversa.length; r++) {
          var rg = regrasConversa[r], ok = i + rg.fr.length <= tok.length;
          for (var j = 0; ok && j < rg.fr.length; j++) if (fora[i + j] || enc[i + j] !== rg.fr[j]) ok = false;
          if (!ok) continue;
          trechos.push({ ini: i, fim: i + rg.fr.length, tipo: rg.tipo, onde: rg.onde, tirado: false });
          i += rg.fr.length - 1;
          break;
        }
      }
      function livre(a, b) { for (var k = a; k < b; k++) if (!fora[k]) return false; return true; }
      function tirar(tr) { tr.tirado = true; for (var k = tr.ini; k < tr.fim; k++) fora[k] = tr; }
      trechos.forEach(function (tr) { if (tr.onde === 'sempre') tirar(tr); });
      // "borda" e "junto" saem se encostam no come\u00e7o/fim ou em outra conversa j\u00e1 tirada; repete at\u00e9 estabilizar
      for (var mudou = true; mudou;) {
        mudou = false;
        trechos.forEach(function (tr) {
          if (tr.tirado || tr.onde === 'sozinha' || tr.onde === 'manter') return;
          var antes = tr.ini === 0 ? tr.onde === 'borda' : !!fora[tr.ini - 1], depois = tr.fim === tok.length ? tr.onde === 'borda' : !!fora[tr.fim];
          if (tr.onde === 'borda' && (livre(0, tr.ini) || livre(tr.fim, tok.length))) { tirar(tr); mudou = true; }
          else if (tr.onde === 'junto' && (antes || depois) && (tr.ini > 0 || tr.fim < tok.length)) { tirar(tr); mudou = true; }
        });
      }
      // "sozinha": s\u00f3 se a mensagem inteira for conversa
      var sobra = trechos.filter(function (tr) { return !tr.tirado; });
      var tudoConversa = tok.every(function (w, k) { return fora[k] || sobra.some(function (tr) { return k >= tr.ini && k < tr.fim && tr.onde === 'sozinha'; }); });
      if (tudoConversa) sobra.forEach(function (tr) { if (tr.onde === 'sozinha') tirar(tr); });
      trechos.concat(tok.map(function (w, k) { return fora[k] && fora[k].tipo === 'risada' ? fora[k] : null; }).filter(Boolean)).forEach(function (tr) {
        if (!tr.tirado && tr.tipo !== 'risada') return;
        c.achou = true;
        if (tr.tipo === 'bom dia' || tr.tipo === 'boa tarde' || tr.tipo === 'boa noite') c.cumprimento = tr.tipo;
        else if ((tr.tipo === 'oi' || tr.tipo === 'ola') && !c.cumprimento) c.cumprimento = tr.tipo;
        else if (c[tr.tipo] === false) c[tr.tipo] = true;
      });
      c.resto = tok.filter(function (w, k) { return !fora[k]; }).join(' ');
      if (c.emoji || c.agradece || c.confirma) c.achou = true;
      return c;
    }
    // Mensagem s\u00f3 de conversa: qual resposta dar (a mais espec\u00edfica primeiro)
    function intencaoConversa(c, pergunta) {
      if (c.sobre_bot) return 'sobre_bot';
      if (c.presenca) return 'presenca';
      if (c.despede) return 'despedida';
      if (c.agradece) return 'agradecimento';
      if (c.cumprimento || c.tudo_bem) return 'saudacao';
      if (c.confirma) return pergunta ? 'saudacao' : 'confirmacao'; // "beleza?" = "tudo bem?"
      if (c.risada || c.emoji) return 'risada';
      return 'presenca'; // s\u00f3 "por favor", "desculpa"...
    }
    // Teclado ou letra repetida ("asdfgh", "jjjj", "qwerty"): n\u00e3o \u00e9 nome de produto
    function pareceTeclado(w) {
      if (!/^[a-z]+$/.test(w) || vocab[w] || comuns[w] || MARCAS_CONHECIDAS.indexOf(w) >= 0) return false;
      var e = encurtar(w);
      if (w.length >= 3 && e.length <= 2) return true;
      if (w.length >= 4 && !/[aeiouy]/.test(e)) return true;
      return /qwer|wert|erty|rtyu|tyui|yuio|uiop|asdf|sdfg|dfgh|fghj|ghjk|hjkl|zxcv|xcvb|cvbn|vbnm/.test(w);
    }

    var faq = ((opts.faq && opts.faq.perguntas) || []).slice();
    var cacheRx = {}, cacheForma = {};

    // ---- pergunta sobre o produto que est\u00e1 na conversa ("ele \u00e9 inverter?", "\u00e9 bivolt?", "qual a voltagem dele?") ----
    var PRONOMES = { ele: 1, ela: 1, eles: 1, elas: 1, esse: 1, essa: 1, este: 1, esta: 1, esses: 1, essas: 1, estes: 1, estas: 1, isso: 1, isto: 1,
      dele: 1, dela: 1, deles: 1, delas: 1, desse: 1, dessa: 1, deste: 1, desta: 1, nele: 1, nela: 1, nesse: 1, nessa: 1, neste: 1, nesta: 1, aquele: 1, aquela: 1 };
    var RX_PP_SIMNAO = /^(?:e |mas |entao |e ai |ai )?(?:(?:o |a )?(ele|ela|eles|elas|esse|essa|este|esta|esses|essas|isso|isto|aquele|aquela)(?: [a-z-]+){0,2}? )?(e|eh|sao|seria|tem|teria|tem como|vem com|vem|acompanha|possui|aceita|funciona|serve|cabe|liga|usa|precisa de|precisa)\b ?(.*)$/;
    var VERBO_PP = { e: '\u00e9', eh: '\u00e9', sao: 's\u00e3o', seria: '\u00e9', tem: 'tem', teria: 'tem', 'tem como': 'tem', 'vem com': 'vem com', vem: 'vem com', acompanha: 'vem com', possui: 'tem',
      aceita: 'aceita', funciona: 'funciona', serve: 'serve', cabe: 'cabe', liga: 'liga', usa: 'usa', 'precisa de': 'precisa de', precisa: 'precisa de' };
    var VERBO_PLURAL = { '\u00e9': 's\u00e3o', 's\u00e3o': 's\u00e3o', tem: 't\u00eam', 'vem com': 'v\u00eam com', aceita: 'aceitam', funciona: 'funcionam', serve: 'servem', cabe: 'cabem', liga: 'ligam', usa: 'usam', 'precisa de': 'precisam de' };
    var CAMPOS_PP = {
      voltagem: { atr: ['voltagem'], rx: /volt|tens[a\u00e3]o/i, rotulo: 'voltagem' }, tensao: 'voltagem',
      cor: { cor: true, rotulo: 'cor' }, cores: 'cor',
      tamanho: { atr: ['medida_cama', 'largura_cm', 'tela_pol'], rx: /dimens|medida|altura|largura|profundidade|comprimento|tamanho/i, rotulo: 'medidas' },
      tamanhos: 'tamanho', medida: 'tamanho', medidas: 'tamanho', dimensoes: 'tamanho', dimensao: 'tamanho', altura: 'tamanho', largura: 'tamanho', profundidade: 'tamanho', comprimento: 'tamanho', mede: 'tamanho',
      capacidade: { atr: ['capacidade_litros', 'capacidade_kg'], rx: /capacidade|litr/i, rotulo: 'capacidade' }, litragem: 'capacidade', litros: 'capacidade',
      potencia: { atr: ['potencia_w'], rx: /pot[e\u00ea]ncia/i, rotulo: 'pot\u00eancia' }, watts: 'potencia',
      garantia: { rx: /garantia/i, rotulo: 'garantia' },
      consumo: { rx: /consumo|kwh|efici[e\u00ea]ncia energ|procel/i, rotulo: 'consumo de energia' }, consome: 'consumo', gasta: 'consumo',
      peso: { rx: /\bpeso|suporta|carga m/i, rotulo: 'peso' }, pesa: 'peso',
      btu: { rx: /btu|capacidade de refrigera/i, rotulo: 'capacidade de refrigera\u00e7\u00e3o' }, btus: 'btu',
      polegadas: { atr: ['tela_pol', 'tv_ate_pol'], rx: /polegada|tela/i, rotulo: 'tamanho da tela' },
      bocas: { atr: ['bocas'], rx: /\bbocas\b|queimadores/i, rotulo: 'bocas' }, portas: { atr: ['portas'], rx: /portas/i, rotulo: 'portas' },
      gavetas: { atr: ['gavetas'], rx: /gaveta/i, rotulo: 'gavetas' }, lugares: { atr: ['lugares', 'cadeiras'], rx: /lugar|cadeira|assento/i, rotulo: 'lugares' }, cadeiras: 'lugares',
      velocidades: { atr: ['velocidades'], rx: /velocidade/i, rotulo: 'velocidades' }, marchas: { atr: ['marchas'], rx: /marcha/i, rotulo: 'marchas' }, aro: { atr: ['aro'], rx: /\baro\b/i, rotulo: 'aro' },
      marca: { marca: true, rotulo: 'marca' }, modelo: { modelo: true, rx: /^modelo/i, rotulo: 'modelo' },
      material: { rx: /material|mdf|mdp|madeira|estrutura|a[c\u00e7]o\b|alum[i\u00ed]nio|pl[a\u00e1]stico|vidro|tampo/i, rotulo: 'material' }, tecido: { rx: /tecido|revestimento/i, rotulo: 'tecido' },
      densidade: { rx: /densidade/i, rotulo: 'densidade' }, frequencia: { rx: /frequ[e\u00ea]ncia|\bhz\b/i, rotulo: 'frequ\u00eancia' },
      memoria: { atr: ['memoria_gb'], rx: /mem[o\u00f3]ria|\bram\b/i, rotulo: 'mem\u00f3ria' }, armazenamento: { atr: ['armazenamento_gb'], rx: /armazenamento/i, rotulo: 'armazenamento' },
      preco: { preco: true, rotulo: 'pre\u00e7o' }, valor: 'preco', custa: 'preco'
    };
    var RX_PP_VALOR = /^(?:e |mas |entao )?(?:(?:qual|quais|quanto|quantos|quantas|de quantos|de quantas|que)\s+(?:e |eh |sao |seria |tem |vem )?(?:a |o |as |os )?(voltagem|tensao|cores|cor|tamanhos|tamanho|medidas|medida|dimensoes|dimensao|altura|largura|profundidade|comprimento|capacidade|litragem|litros|potencia|watts|garantia|consumo|peso|btus|btu|polegadas|bocas|portas|gavetas|lugares|cadeiras|velocidades|marchas|aro|marca|modelo|material|tecido|densidade|frequencia|memoria|armazenamento|preco|valor)\b|quanto (pesa|mede|consome|gasta|custa))(.*)$/;
    function campoPP(nome) { var c = CAMPOS_PP[nome]; return typeof c === 'string' ? c : (c ? nome : null); }
    // Palavras que aparecem nas fichas t\u00e9cnicas (para "tem controle remoto?" valer como pergunta, e "\u00e9 seguro comprar?" n\u00e3o)
    var vocabFicha = null;
    function palavrasFicha() {
      if (vocabFicha) return vocabFicha;
      vocabFicha = {};
      produtos.forEach(function (p) { (p.ficha || []).forEach(function (r) { norm(r[0] + ' ' + r[1]).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 3) vocabFicha[w] = 1; }); }); norm(p.nome).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 3) vocabFicha[w] = 1; }); });
      return vocabFicha;
    }
    function tipoNaFrase(t) { for (var i = 0; i < termos.length; i++) if (termos[i].tipo && rxPalavra(termos[i].termo).test(t)) return termos[i].tipo; return null; }
    function faqNoTexto(t) {
      var ach = null;
      faq.forEach(function (f) { (f.gatilhos || []).forEach(function (g) { var gn = norm(g); if (gn && rxPalavra(gn).test(t) && (!ach || gn.length > ach.g.length)) ach = { id: f.id, g: gn }; }); });
      return ach ? ach.id : null;
    }
    // Produtos de que a pergunta fala: o que o cliente abriu, p\u00f4s no carrinho ou pediu frete depois da \u00faltima lista (focoConversa);
    // na p\u00e1gina do produto, ele; sen\u00e3o, os resultados exatos da \u00faltima busca
    function alvosDaPergunta(estado) {
      if (!estado) return [];
      var f = estado.focoConversa;
      if (f && f.p && f.t >= (estado.tBusca || 0)) return [{ p: f.p, v: f.v || f.p.v[0], foco: true }];
      var pf = estado.produtoFoco;
      if (pf && pf.daPagina && pf.p && !estado.consulta) return [{ p: pf.p, v: pf.v || pf.p.v[0], foco: true }];
      if (!estado.consulta) return [];
      return buscar(estado.consulta).exatos.map(function (it) { return { p: it.p, v: it.av ? it.av.v : it.p.v[0] }; });
    }
    // Detecta a pergunta sobre o produto da conversa
    function detectarPergunta(t, estado, original) {
      var ctx = estado && (estado.consulta || estado.produtoFoco);
      if (!ctx) return null;
      var tipoCtx = (estado.consulta && estado.consulta.tipo) || (estado.produtoFoco && estado.produtoFoco.p && estado.produtoFoco.p.tipo) || null;
      var mv = RX_PP_VALOR.exec(t);
      if (mv) {
        var campo = campoPP(mv[1] || ({ pesa: 'peso', mede: 'tamanho', consome: 'consumo', gasta: 'consumo', custa: 'preco' })[mv[2]]);
        var tpv = tipoNaFrase(t);
        if (!campo || (tpv && tpv !== tipoCtx)) return null;
        // "qual a garantia?" com muitos produtos na tela: a pol\u00edtica da loja (FAQ) responde melhor
        if (campo === 'garantia') { var na = alvosDaPergunta(estado).length; if (!na || na > 3) return null; }
        return { modo: 'valor', campo: campo, rotulo: CAMPOS_PP[campo].rotulo };
      }
      var ms = RX_PP_SIMNAO.exec(t);
      if (!ms) return null;
      // "e de 220v?" (sem acento, sem "ele/ela") \u00e9 "e" de liga\u00e7\u00e3o: refina a busca; "\u00e9 de 220v?" pergunta sobre o produto
      if (ms[2] === 'e' && !ms[1] && !/^\s*(?:(?:e|mas|ent\u00e3o|entao)\s+)?(?:\u00e9|eh)(?=[\s?!.,]|$)/i.test(String(original || ''))) return null;
      var resto = (ms[3] || '').replace(/\b(mesmo|ne|ai|tambem|sim|nao|dele|dela|desse|dessa|deste|desta)\b/g, ' ').replace(/\s+/g, ' ').trim();
      if (!resto) return null;
      // "tem de inox?", "tem da Consul?", "tem em 220v?": pergunta se a loja tem outro, n\u00e3o sobre o mostrado ("\u00e9 de inox?" \u00e9 sobre ele)
      var verboSer = ms[2] === 'e' || ms[2] === 'eh' || ms[2] === 'sao' || ms[2] === 'seria';
      if (!ms[1] && !verboSer && /^(de|da|do|das|dos|em|na|no|nas|nos|mais|outr|algum|alguma|algo)\b/.test(resto)) return null;
      // Produto citado como parte do mostrado ("luz no forno", "tampa do fog\u00e3o") n\u00e3o \u00e9 busca nova
      var tp = tipoNaFrase(resto), componente = false;
      if (tp) {
        var tmTp = termos.filter(function (x) { return x.tipo === tp && rxPalavra(x.termo).test(resto); })[0];
        componente = !!tmTp && new RegExp('\\b(no|na|do|da|de|pro|pra|para o|para a|dentro do|dentro da)\\s+' + esc(tmTp.termo) + '\\b').test(resto);
      }
      if (tp && !componente && (!ms[1] || tp !== tipoCtx)) return null; // "tem geladeira inverter?" \u00e9 busca nova
      var fq = faqNoTexto(resto);
      if (fq && fq !== 'garantia') return null; // "tem nota fiscal?", "tem frete gr\u00e1tis?": d\u00favida da loja
      return { modo: 'sim_nao', verbo: VERBO_PP[ms[2]] || '\u00e9', pronome: !!ms[1], resto: resto, componente: componente };
    }
    // Palavras para procurar a caracter\u00edstica no nome e na ficha quando o tipo n\u00e3o tem o atributo ("inverter" no ar-condicionado)
    function palavrasDoFiltro(k, val) {
      var m = { inverter: 'inverter', frost_free: 'frost free', acendimento: 'acendimento automatico', espelho: 'espelho', porta_correr: 'correr', retratil: 'retratil', reclinavel: 'reclinavel' };
      if (m[k]) return m[k];
      if (k === 'voltagem') return String(val).toLowerCase() === 'bivolt' ? 'bivolt' : String(val).replace(/v$/i, '') + 'v';
      if (typeof val === 'number') return val + ' ' + (ROTULOS[k] || k).toLowerCase();
      return norm(String(val));
    }
    var VAZIAS_PP = { de: 1, da: 1, do: 1, das: 1, dos: 1, com: 1, em: 1, no: 1, na: 1, para: 1, pra: 1, e: 1, a: 1, o: 1, um: 1, uma: 1 };
    function evidenciaTexto(p, termo) {
      var w = norm(termo).replace(/[^a-z0-9]+/g, ' ').trim();
      if (!w) return null;
      var rx = new RegExp('(^|[^a-z0-9])' + esc(w) + '(?=$|[^a-z0-9])');
      var pals = w.split(' ').filter(function (x) { return x.length >= 3 && !VAZIAS_PP[x]; });
      function todas(txt) { return pals.length > 0 && pals.every(function (x) { return new RegExp('(^|[^a-z0-9])' + esc(x)).test(txt); }); }
      // A ficha t\u00e9cnica primeiro (diz mais: "Tecnologia: Inverter com compressor de rota\u00e7\u00e3o vari\u00e1vel"), depois o nome
      // Ordem: nome da linha ("Luz no Forno: N\u00e3o"), valor que come\u00e7a com o termo ("Tecnologia: Inverter com..."),
      // valor que cont\u00e9m o termo ("Linha: Zen Inverter Top"), todas as palavras na mesma linha ("tampa de vidro")
      var linhas = p.ficha || [], rxIni = new RegExp('^' + esc(w) + '(?=$|[^a-z0-9])');
      for (var passo = 0; passo < 4; passo++) {
        for (var i = 0; i < linhas.length; i++) {
          var lab = norm(linhas[i][0]), val = norm(String(linhas[i][1])).trim();
          var bate = passo === 0 ? rx.test(lab) : passo === 1 ? rxIni.test(val) : passo === 2 ? rx.test(val) : todas(lab + ' ' + val);
          if (bate) return { txt: linhas[i][0] + ': ' + linhas[i][1], nega: /^(nao|sem|nenhum|nenhuma)\b/.test(val) && (passo === 0 || passo === 3) };
        }
      }
      var nome = norm(p.nome);
      if (rx.test(nome) || todas(nome)) return { txt: 'est\u00e1 no nome do produto' };
      return null;
    }
    function evidenciaAtributo(k, p, v) {
      if (k === 'cor' || k === 'nao_cor') return v && v.cor ? 'Cor: ' + v.cor : '';
      if (k === 'marca' || k === 'nao_marca') return p.marca ? 'Marca: ' + p.marca : '';
      var atr = atributoDoFiltroPP(k), val = p.a[atr];
      return val === undefined || val === null || val === '' ? '' : (ROTULOS[atr] || atr) + ': ' + valorFmt(atr, val);
    }
    function atributoDoFiltroPP(k) { return FAIXAS[k] ? FAIXAS[k][0] : (k.indexOf('nao_') === 0 ? k.slice(4) : k); }
    // Valor de um campo no produto: atributo do cat\u00e1logo e linhas da ficha t\u00e9cnica
    function valoresDoCampo(p, v, campo) {
      var c = CAMPOS_PP[campo], out = [], vistos = {};
      if (!c || typeof c === 'string') return out;
      // "Voltagem: 220V" e "Tens\u00e3o: 220 V" dizem a mesma coisa: mostra s\u00f3 uma
      function add(r, val) { var k = norm(String(val)).replace(/[^a-z0-9]+/g, ''); if (!vistos[k] && val !== '' && val !== undefined && val !== null) { vistos[k] = 1; out.push({ rotulo: r, valor: String(val) }); } }
      if (c.preco) {
        add('Pre\u00e7o no Pix', brl(v.pix));
        if (v.de > v.pix + 0.009) add('De', brl(v.de));
        if (v.parc && v.parc[0] > 1) add('Parcelado', v.parc[0] + 'x de ' + brl(v.parc[1]));
        return out;
      }
      if (c.cor) { add('Cores', p.v.map(function (x) { return x.cor; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).join(', ')); return out; }
      if (c.marca && p.marca) add('Marca', p.marca);
      if (c.modelo && p.modelo) add('Modelo', p.modelo);
      (c.atr || []).forEach(function (a) { if (p.a[a] !== undefined && p.a[a] !== null && p.a[a] !== '') add(ROTULOS[a] || a, valorFmt(a, p.a[a])); });
      if (c.rx) (p.ficha || []).forEach(function (r) { if (out.length < 5 && c.rx.test(r[0])) add(r[0], r[1]); });
      return out;
    }
    // Resposta para um produto: { res: 'sim' | 'nao' | 'ni', evid } ou { valores: [...] }
    function responderPergunta(p, v, pg) {
      if (pg.modo === 'valor') return { valores: valoresDoCampo(p, v || p.v[0], pg.campo) };
      v = v || p.v[0];
      var ks = Object.keys(pg.filtros || {}).filter(function (k) { return k !== 'nome'; }), res = null, evid = '';
      function soma(r) { res = (res === 'nao' || r === 'nao') ? 'nao' : (res === 'ni' || r === 'ni') ? 'ni' : 'ok'; }
      ks.forEach(function (k) {
        if (k === 'cor') {
          var cores = p.v.map(function (x) { return x.cor; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
          var pedidas = String(pg.filtros[k]).split(/[|+]/);
          var temCor = cores.some(function (c) { return pedidas.every(function (pc) { return norm(c).indexOf(norm(pc)) >= 0; }); });
          if (temCor) { soma('ok'); evid = evid || 'Cores: ' + cores.join(', '); return; }
          var evc = evidenciaTexto(p, pedidas.join(' '));
          if (evc && !evc.nega && evc.txt !== 'est\u00e1 no nome do produto') { soma('ok'); evid = evid || evc.txt; return; }
          soma(cores.length ? 'nao' : 'ni'); evid = evid || (cores.length ? 'Cores: ' + cores.join(', ') : ''); return;
        }
        var r = avaliar(k, pg.filtros[k], p, v);
        if (r === 'ni') { var ev = evidenciaTexto(p, palavrasDoFiltro(k, pg.filtros[k])); if (ev) { r = ev.nega ? 'nao' : 'ok'; evid = evid || ev.txt; } }
        else evid = evid || evidenciaAtributo(k, p, v);
        soma(r);
      });
      if (!ks.length && pg.termo) {
        var ev2 = evidenciaTexto(p, pg.termo);
        if (ev2) { soma(ev2.nega ? 'nao' : 'ok'); evid = ev2.txt; } else soma('ni');
      }
      return { res: res === 'ok' ? 'sim' : res === 'nao' ? 'nao' : 'ni', evid: evid };
    }
    function rxPalavra(w) { return cacheRx[w] || (cacheRx[w] = new RegExp('(^|[^a-z0-9])' + esc(w) + '(?=$|[^a-z0-9])')); }
    // Gatilho da loja com 3 ou mais palavras aceita at\u00e9 3 palavras no meio ("recolhe o velho" = "recolhe o fog\u00e3o velho",
    // "montagem \u00e9 cobrada" = "a montagem do guarda roupa \u00e9 cobrada?")
    function rxGatilhoLoja(w) {
      var k = '~' + w;
      return cacheRx[k] || (cacheRx[k] = new RegExp('(^|[^a-z0-9])' + w.split(' ').map(esc).join('(?: [^ ]+){0,3} ') + '(?=$|[^a-z0-9])'));
    }
    // O gatilho escrito como o texto do cliente fica depois dos n\u00fameros por extenso e dos sin\u00f4nimos ("dois cart\u00f5es" -> "2 cartoes")
    function formaNoTexto(g) {
      if (!(g in cacheForma)) { try { cacheForma[g] = aplicarSinonimos(numerosPorExtenso(normalizarNumeros(g))); } catch (e) { cacheForma[g] = g; } }
      return cacheForma[g];
    }
    var RX_SINAL_COMPRA = /\b(pag\w*|parcel\w*|compr\w*|credi\w*|financ\w*|prestac\w*|boleto|cartao|cartoes|pix|a vista|a prazo)\b/;
    // ---- gloss\u00e1rio (dados/glossario.md): termos, diferen\u00e7as, dicas de escolha e d\u00favidas extras da loja ----
    var GL = opts.glossario || {};
    // D\u00favidas da loja respondidas no gloss\u00e1rio (Parte 4) viram FAQ; o gatilho repetido sai da pergunta antiga
    (GL.faq_extra || []).forEach(function (f) {
      if (!f.resposta || !(f.gatilhos || []).length) return;
      var novos = f.gatilhos.map(norm), dono = null;
      faq.forEach(function (o, i) { var g2 = (o.gatilhos || []).filter(function (g) { return novos.indexOf(norm(g)) < 0; }); if (g2.length !== (o.gatilhos || []).length) { faq[i] = Object.assign({}, o, { gatilhos: g2 }); if (!dono && o.link) dono = o; } });
      // A pr\u00f3pria pergunta tamb\u00e9m dispara, se o cliente escrever quase igual ("o pre\u00e7o do site vale na loja f\u00edsica?")
      var doTitulo = String(f.titulo || '').split(/[?!.]+/).map(function (x) { return norm(x).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); })
        .filter(function (x) { return x.split(' ').length >= 4 && novos.indexOf(x) < 0; });
      // A resposta da loja ganha o bot\u00e3o da p\u00e1gina do site sobre o mesmo assunto ("voc\u00eas montam?" -> termos de entrega)
      faq.push({ id: f.id, gatilhos: f.gatilhos.concat(doTitulo), titulo: f.titulo, resposta: f.resposta, link: dono ? dono.link : '', link_rotulo: dono ? dono.link_rotulo : '', loja: true });
    });
    function nomesGl(titulo, sinonimos) {
      var out = [];
      [String(titulo || '').replace(/\(.*?\)/g, ' ')].concat(sinonimos || []).forEach(function (x) {
        var n = norm(x).replace(/[^a-z0-9]+/g, ' ').trim();
        if (n.length >= 2 && out.indexOf(n) < 0) out.push(n);
      });
      return out.map(function (n) { return { n: n, rx: new RegExp('(^|[^a-z0-9])' + esc(n) + '(?=$|[^a-z0-9])') }; });
    }
    var glTermos = (GL.termos || []).map(function (g) { return { g: g, nomes: nomesGl(g.termo, g.sinonimos) }; });
    var glDifs = (GL.diferencas || []).map(function (d) { return { d: d, nomes: nomesGl('', (d.lados || []).concat(d.sinonimos || [])) }; });
    var glGuias = (GL.guias || []).filter(function (g) { return g.resposta; });
    // Termos do gloss\u00e1rio citados num texto (o nome mais longo primeiro); s\u00f3 os que t\u00eam resposta, se pedido
    function acharGlossario(texto, soRespondidos) {
      var t = ' ' + norm(texto).replace(/[^a-z0-9]+/g, ' ') + ' ', achados = [];
      var todos = [];
      glTermos.forEach(function (x) { x.nomes.forEach(function (nm) { todos.push({ x: x, nm: nm }); }); });
      todos.sort(function (a, b) { return b.nm.n.length - a.nm.n.length; });
      todos.forEach(function (o) {
        if (soRespondidos && !o.x.g.resposta) return;
        if (achados.indexOf(o.x.g) >= 0) return;
        if (o.nm.rx.test(t)) { achados.push(o.x.g); t = t.replace(o.nm.rx, function (m0, p1) { return p1 + ' '.repeat(m0.length - p1.length); }); }
      });
      return achados;
    }
    var RX_GL = /^(?:e |mas |entao |me diz |me fala |voce sabe |vc sabe |sabe )?(?:o que|oque|oq|que) (?:e|eh|seria|significa|quer dizer|vem a ser|faz)\b|\b(?:qual|quais) (?:e |eh |sao )?(?:a |as |o |os )?(?:diferenca|diferencas|vantagem|vantagens)\b|\bdiferencas? entre\b|\b(?:pra|para) que serve\b|\bcomo funciona\b|\bme expli\w*\b|^explica\b|\bvale a pena\b|\bsignifica\b/;
    // "o que \u00e9 inverter?", "diferen\u00e7a entre MDF e MDP", "frost free ou degelo manual?" -> explica\u00e7\u00e3o aprovada
    function perguntaGlossario(t) {
      if (!glTermos.length && !glDifs.length) return null;
      var tt = ' ' + t.replace(/[^a-z0-9]+/g, ' ') + ' ';
      var pista = RX_GL.test(t), curta = t.split(' ').length <= 6;
      // "casal ou queen" \u00e9 busca; "qual \u00e9 melhor, casal ou queen?" e "mdf x mdp" s\u00e3o d\u00favida
      var comparacao = /\b(diferencas?|vs|versus)\b|\bqual (e |eh )?(o |a )?melhor\b|\bo que (e |eh )?melhor\b/.test(t) || (curta && /\bx\b/.test(t));
      var dif = null, melhor = 0;
      glDifs.forEach(function (x) {
        var n = 0; x.nomes.forEach(function (nm) { if (nm.rx.test(tt)) n++; });
        if (n > melhor) { melhor = n; dif = x.d; }
      });
      if (dif && (melhor >= 2 && (pista || comparacao))) return { dif: dif, termos: acharGlossario(t, false) };
      if (!pista) return null;
      var termos = acharGlossario(t, false);
      if (!termos.length) return dif && /diferenca/.test(t) ? { dif: dif, termos: [] } : null;
      return { dif: null, termos: termos };
    }
    var RX_GUIA = /\b(como escolher|me ajud\w* a escolher|ajud\w* (pra|para|a) escolher|dicas? (de|pra|para) (escolher|comprar)|qual (\w+ )?(devo|deveria) comprar|(?:qual|que) ([^ ]+ ){1,3}(comprar|escolher|levar)|qual (?:e )?(?:o |a )?(?:melhor|mais indicad\w*)|o que (devo |preciso )?(observar|olhar|considerar|saber)|qual (o |a )?(melhor )?(tamanho|capacidade|medida) (ideal|certo|certa|indicad\w*)?)\b/;
    function guiaDoTipo(tipo) { for (var i = 0; i < glGuias.length; i++) if ((glGuias[i].tipos || []).indexOf(tipo) >= 0) return glGuias[i]; return null; }
    var destaques = opts.destaques || { por_tipo: {}, mais_vendidos: [] };

    // ---- aplica sin\u00f4nimos (frases inteiras e palavras) ----
    function aplicarSinonimos(t) {
      var chaves = Object.keys(sin.termos || {}).map(norm).sort(function (a, b) { return b.length - a.length; });
      var out = ' ' + t + ' ';
      chaves.forEach(function (k) {
        if (!k) return;
        var alvo = norm(sin.termos[k] !== undefined ? sin.termos[k] : sin.termos[Object.keys(sin.termos).filter(function (o) { return norm(o) === k; })[0]]);
        if (alvo.indexOf(k) === 0 && new RegExp('(^|[^a-z0-9])' + esc(alvo) + '(?=$|[^a-z0-9])').test(out)) return;
        out = out.replace(new RegExp('(^|[^a-z0-9])' + esc(k) + '(?=$|[^a-z0-9])', 'g'), '$1' + alvo);
      });
      return out.trim().replace(/\s+/g, ' ');
    }

    // Chave fon\u00e9tica do portugu\u00eas: junta grafias que soam igual (fug\u00e3o/fog\u00e3o, colx\u00e3o/colch\u00e3o, casau/casal, alm\u00e1rio/arm\u00e1rio)
    function fonetica(w) {
      return w.replace(/(aum|ao|am)$/, 'au').replace(/^is([^aeiou])/, 's$1')
        .replace(/y/g, 'i').replace(/w/g, 'v').replace(/k/g, 'c').replace(/ph/g, 'f')
        .replace(/ch/g, 'x').replace(/sh/g, 'x').replace(/lh/g, 'li').replace(/nh/g, 'ni').replace(/qu([ei])/g, 'c$1').replace(/gu([ei])/g, 'g$1').replace(/g([ei])/g, 'j$1')
        .replace(/c([ei])/g, 's$1').replace(/ss/g, 's').replace(/sc([ei])/g, 's$1').replace(/xc/g, 's').replace(/([aeiou])z([aeiou])/g, '$1s$2').replace(/z$/, 's')
        .replace(/([aeiou])u$/, '$1l').replace(/([aeiou])u([^aeiou])/g, '$1l$2').replace(/[lr]([^aeiou]|$)/g, 'u$1')
        .replace(/^h/, '').replace(/o/g, 'u').replace(/e/g, 'i').replace(/n([^aeiou]|$)/g, 'm$1').replace(/(.)\1+/g, '$1');
    }
    // Palavra neutra que tamb\u00e9m \u00e9 um produto inteiro ("suporte") entra na corre\u00e7\u00e3o com prioridade baixa: "suprote de tv" -> suporte
    var termoInteiro = {};
    termos.forEach(function (t) { if (!/[\s-]/.test(t.termo)) termoInteiro[norm(t.termo)] = 1; });
    var vocabLista = Object.keys(vocab).filter(function (w) { return vocab[w] < 9 || (termoInteiro[w] && w.length >= 6); });
    var vocabListaFon = vocabLista.map(fonetica);
    var vocabFon = {};
    vocabLista.forEach(function (w, i) { var f = vocabListaFon[i]; if (!vocabFon[f] || vocab[w] < vocab[vocabFon[f]]) vocabFon[f] = w; });
    function raizPal(w) { return w.replace(/(oes|aes|es|s)$/, ''); }
    function sentidoDiferente(a, b) { return raizPal(a) !== raizPal(b) && a.indexOf(b) !== 0 && b.indexOf(a) !== 0 && tipoDaPalavra[a] !== tipoDaPalavra[b]; }
    var tipoDaPalavra = {};
    termos.forEach(function (t) { t.termo.split(/[\s-]+/).forEach(function (w) { if (!(w in tipoDaPalavra)) tipoDaPalavra[w] = t.tipo || t.ambiguo || ''; }); });
    // Palavras que podem aparecer grudadas ("camabox", "guardaroupa", "geladeiraconsul")
    var partes = {};
    termos.forEach(function (t) { t.termo.split(/[\s-]+/).forEach(function (w) { if (w.length >= 2) partes[w] = 1; }); });
    marcas.forEach(function (m) { partesMarca(m.n).forEach(function (w) { if (w.length >= 2) partes[w] = 1; }); });
    function separar(w) {
      if (w.length < 6) return null;
      for (var i = 2; i <= w.length - 2; i++) {
        var a = w.slice(0, i), b = w.slice(i);
        if (partes[a] && partes[b]) return a + ' ' + b;
      }
      return null;
    }
    // Corrige uma palavra digitada errado. Aceita: mesma pron\u00fancia; ou 1 letra errada (2 em palavras longas);
    // ou pron\u00fancia quase igual (fug\u00e3o, furg\u00e3o, fogaum -> fog\u00e3o). Desempata pela prioridade do vocabul\u00e1rio.
    function corrigirPalavra(w) {
      if (w.length < 4 || vocab[w] || comuns[w] || /\d/.test(w)) return null;
      var f = fonetica(w);
      // Mesma pron\u00fancia vale, a n\u00e3o ser que outra palavra esteja a 1 letra e a de mesma pron\u00fancia, a 2 ou mais ("freeer": freezer, n\u00e3o fryer)
      var fonCand = w.length >= 5 && vocabFon[f] && vocabFon[f] !== w && Math.abs(vocabFon[f].length - w.length) <= 2 ? vocabFon[f] : null;
      if (fonCand && distancia(w, fonCand) <= 1) return fonCand;
      var limRaw = w.length >= 8 ? 2 : 1, limFon = w.length >= 9 ? 2 : (w.length >= 5 ? 1 : 0);
      var melhor = null, mScore = 99, mNivel = 99, empate = null;
      for (var i = 0; i < vocabLista.length; i++) {
        var c = vocabLista[i], fc = vocabListaFon[i];
        if (Math.abs(c.length - w.length) > 2) continue;
        if (w.length < 7 && fc.charAt(0) !== f.charAt(0) && c.charAt(0) !== w.charAt(0)) continue;
        var d = distancia(w, c), df = distancia(f, fc);
        if (d > limRaw && df > limFon) continue;
        var score = Math.min(d, df + 0.5);
        if (score < mScore || (score === mScore && vocab[c] < mNivel)) { empate = score === mScore && vocab[c] === mNivel && melhor && sentidoDiferente(melhor, c) ? melhor : null; mScore = score; melhor = c; mNivel = vocab[c]; }
        else if (score === mScore && vocab[c] === mNivel && sentidoDiferente(c, melhor)) empate = c;
      }
      if (fonCand) {
        var perto = null;
        for (var k = 0; k < vocabLista.length; k++) { var ck = vocabLista[k]; if (Math.abs(ck.length - w.length) <= 1 && distancia(w, ck) <= 1 && (!perto || vocab[ck] < vocab[perto])) perto = ck; }
        return perto || fonCand;
      }
      // Empate entre duas palavras de produtos diferentes ("apirador": aspirador ou aparador?): melhor perguntar do que adivinhar
      if (empate && mNivel <= 2) return null;
      return melhor;
    }
    // "s\u00f3 eos?" \u00e9 a marca EOS, n\u00e3o "s\u00f3 esses?" (o "e os" grudado)
    var palavrasMarca = {};
    marcas.forEach(function (m) { partesMarca(m.n).forEach(function (w) { if (w.length >= 3) palavrasMarca[w] = 1; }); });
    function temMarcaNaFrase(t) { return t.split(' ').some(function (w) { return palavrasMarca[w] && !comuns[w]; }); }
    function corrigirTexto(t, correcoes) {
      if (/\b(frete|cep|entrega|entregam|entregar)\b/.test(t)) return t; // nomes de cidade n\u00e3o s\u00e3o corrigidos
      return t.split(' ').map(function (w) {
        if (w.length < 4 || vocab[w] || comuns[w] || /[\d-]/.test(w)) return w;
        var sp = separar(w);
        if (sp) { correcoes.push([w, sp]); return sp; }
        var c = corrigirPalavra(w);
        if (c) { correcoes.push([w, c]); return c; }
        return w;
      }).join(' ');
    }

    // ---- suporte: problema com pedido ou compra. Vira protocolo + WhatsApp, nunca busca de produto ----
    // Assunto, na ordem de prioridade (o primeiro que bater)
    var SUP_ASSUNTOS = [
      ['cancelamento', /\b(cancel\w*|estorn\w*|reembols\w*|dinheiro de volta|devolver (o |meu )?dinheiro)\b/],
      ['defeito', /\b(defeito\w*|quebr\w*|estrag\w*|amassad\w*|riscad\w*|rasgad\w*|manchad\w*|nao funciona\w*|parou de funcionar|faltando|faltou|assistencia\w*|montador\w*|montagem)\b/],
      ['troca', /\b(troc\w*|devolv\w*|devoluc\w*|arrepend\w*|errad[oa]s?)\b/],
      ['entrega', /\b(entreg\w*|cheg\w*|receb\w*|atras\w*|demor\w*|rastre\w*|transportadora|previsao|cade|status|acompanhar|veio|vieram|saiu|despach\w*|enviad\w*|postad\w*|a caminho|andamento|situacao|posicao|onde (esta|ta|anda|fica))\b/],
      ['pagamento', /\b(boleto\w*|segunda via|2a via|cobr\w*|pagamento|paguei|pix|cartao|fatura|nota fiscal)\b/]
    ];
    // P\u00f3s-venda claro: vale mesmo se a frase cita um produto ("minha geladeira veio quebrada")
    var SUP_FORTE = new RegExp('\\b(' + [
      'meu pedido', 'meus pedidos', 'minha compra', 'minhas compras', 'minha encomenda', 'numero do pedido', 'status do pedido', 'acompanhar (o |meu )?pedido', 'pedido (nao|ainda)',
      'nao (chegou|chegaram|recebi|recebemos|veio|vieram|foi entregue|foram entregues|entregaram)', 'ainda nao (chegou|veio|recebi)', 'atrasad[oa]s?', 'atrasou', 'em atraso',
      'rastreio', 'rastrear', 'rastreamento', 'segunda via', '2a via', 'estorno', 'estornar', 'reembolso', 'dinheiro de volta', 'cobranca indevida', 'cobrad[oa]s? (duas vezes|em dobro|a mais|errado)',
      'reclamac\\w*', 'reclamar', 'procon', 'montador\\w*', 'cancelar (o |meu |minha |a )?(pedido|compra)',
      '(veio|vieram|chegou|chegaram|recebi|entregaram)( o produto| a mercadoria| o movel| a peca| tudo)? ?(com )?(defeito|quebrad\\w*|amassad\\w*|riscad\\w*|rasgad\\w*|manchad\\w*|errad\\w*|faltando|incomplet\\w*)'
    ].join('|') + ')\\b');
    var SUP_POSVENDA = /\b(comprei|compramos|recebi|recebemos|chegou|chegaram|veio|vieram|entregaram|montaram|comprad[oa]s?)\b/;
    var SUP_PROBLEMA = /\b(defeito|quebr\w*|estrag\w*|amassad\w*|riscad\w*|rasgad\w*|manchad\w*|nao funciona\w*|parou de funcionar|faltando|faltou|errad[oa]s?|troc\w*|devolv\w*|devoluc\w*|cancel\w*|problema\w*|reclama\w*)\b/;
    // Problema sem dizer que comprou aqui ("minha tv quebrou"): pode ser pedido de ajuda ou vontade de comprar outra
    var SUP_AMBIGUO = /\b(defeito\w*|quebrou|quebrad[oa]s?|estragou|estragad[oa]s?|nao funciona\w*|parou de funcionar|nao (esta )?liga(ndo)?(?! (pra|para|com))|troc(a|ar)|devolv\w*|devoluc\w*|cancel(ar|amento))\b/;
    // Pedido de troca/devolu\u00e7\u00e3o/cancelamento sem produto na frase: atendimento, mesmo que o FAQ conhe\u00e7a a palavra
    var SUP_QUERO = /\b(quero|preciso|gostaria de|vou) (trocar|devolver|cancelar|fazer (a |uma )?(troca|devolucao)|solicitar (a |uma )?(troca|devolucao)|o reembolso|reembolso)\b/;
    // Pedido de ajuda expl\u00edcito: sem produto na frase, sempre vira atendimento
    var SUP_AJUDA = /\b(ajuda|ajudar|ajude|socorro|problema\w*|reclama\w*|suporte|sac|protocolo|help)\b/;
    var SUP_OUTROS = /\b(duvida\w*|comprei|recebi|meu pedido|minha compra|pedido)\b/;
    // Pergunta sobre a pol\u00edtica ("qual o prazo de troca?", "e se vier com defeito?"): quem responde \u00e9 o FAQ
    var SUP_POLITICA = /^(qual|quais|como|posso|pode|podem|da pra|da para|voces|vcs|aceita\w*|tem|existe|quanto tempo|em quanto tempo|quantos dias|e possivel|o que acontece)\b|\b(prazo (de|para|pra)|politica|como funciona|e se|se (vier|chegar|der|tiver|estiver|quebrar|precisar|eu precisar|nao gostar))\b/;
    // Palavras que sozinhas n\u00e3o descrevem o problema (o resumo do WhatsApp s\u00f3 vai quando h\u00e1 algo al\u00e9m delas)
    var GENERICAS_SUP = {};
    ('a o as os um uma uns umas de do da dos das em no na nos nas com para pra pro por e ou que se me eu meu minha meus minhas voce voces vc vcs oi ola ' +
      'bom boa dia tarde noite tudo bem favor obrigado obrigada preciso quero queria gostaria tenho estou to ta sobre ' +
      'ajuda ajudar ajude socorro problema problemas help suporte sac duvida duvidas pedido pedidos compra compras comprei protocolo atendimento reclamacao reclamar')
      .split(' ').forEach(function (w) { GENERICAS_SUP[w] = 1; });
    function normSuporte(t) {
      return t.replace(/\b(naum|num|nn)\b/g, 'nao').replace(/\bn\b(?= (chegou|chego|veio|recebi|funciona|entregaram))/g, 'nao')
        .replace(/\bxeg/g, 'cheg').replace(/\bchego\b/g, 'chegou').replace(/\bkd\b/g, 'cade').replace(/\bpedidu\b/g, 'pedido');
    }
    function detectarSuporte(t0, pergunta) {
      var assunto = null;
      for (var i = 0; i < SUP_ASSUNTOS.length; i++) if (SUP_ASSUNTOS[i][1].test(t0)) { assunto = SUP_ASSUNTOS[i][0]; break; }
      var forte = SUP_FORTE.test(t0) || (SUP_POSVENDA.test(t0) && SUP_PROBLEMA.test(t0));
      return { forte: forte, ambiguo: !forte && SUP_AMBIGUO.test(t0), ajuda: SUP_AJUDA.test(t0), quero: SUP_QUERO.test(t0), outros: SUP_OUTROS.test(t0), politica: (SUP_POLITICA.test(t0) || !!pergunta) && !SUP_POSVENDA.test(t0), assunto: assunto };
    }
    function virarSuporte(q, sup, t0) {
      q.intencao = 'suporte'; q.assunto = sup.assunto; q.faq = null; q.tipo = null; q.candidatos = null; q.filtros = {};
      q.nao_reconhecidos = []; q.palavras_nome = []; q.correcoes = [];
      // Resumo para a mensagem do WhatsApp: s\u00f3 se a frase disser algo al\u00e9m de "ajuda"/"problema"
      var uteis = t0.split(' ').filter(function (w) { return w.length > 1 && !GENERICAS_SUP[w]; });
      q.relato = uteis.length ? q.texto.slice(0, 280) : '';
      var mp = t0.match(/\bpedido\s*(?:n[o\u00ba\u00b0]?|numero|nr|#)?\s*(\d{4,12})\b/);
      q.pedido = mp ? mp[1] : '';
      return q;
    }

    // ---- n\u00fameros: "1.299,90" -> "1299,90"; "dois mil e quinhentos" -> "2500 reais"; "duas portas" -> "2 portas" ----
    // Ponto de milhar some, v\u00edrgula ou ponto decimal entre d\u00edgitos fica como v\u00edrgula; o resto da pontua\u00e7\u00e3o vira espa\u00e7o.
    function normalizarNumeros(s) {
      s = s.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').replace(/(\d)\.(\d)/g, '$1,$2').replace(/(\d)(mil|reais)\b/g, '$1 $2');
      return s.replace(/[!?;:()]+/g, ' ').replace(/[.,]/g, function (c, i, str) { return /\d/.test(str.charAt(i - 1)) && /\d/.test(str.charAt(i + 1)) ? ',' : ' '; }).replace(/\s+/g, ' ').trim();
    }
    var NUM_PAL = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14,
      quinze: 15, dezesseis: 16, dezasseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, cincoenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
      cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quatrocentas: 400, quinhentos: 500, quinhentas: 500, seiscentos: 600, seiscentas: 600,
      setecentos: 700, setecentas: 700, oitocentos: 800, oitocentas: 800, novecentos: 900, novecentas: 900 };
    var RX_UNIDADE_PAL = /^(portas?|gavetas?|bocas?|lugares|lugar|assentos?|pessoas?|cadeiras?|marchas?|velocidades?|pecas?|litros?|lts?|l|ml|quilos?|kilos?|kg|polegadas?|pol|reais|real|conto|contos|pila|pilas|cm|centimetros?|metros?|m|watts?|w|gb|volts?|v)$/;
    var RX_QUALIF_PAL = /^(ate|de|por|entre|acima|abaixo|menos|mais|partir|minimo|maximo|aro|com|ou|tv|tela|uns|umas|volta|torno|cerca|faixa)$/;
    function valorPal(w) { return Object.prototype.hasOwnProperty.call(NUM_PAL, w) ? NUM_PAL[w] : null; }
    function ehNum(w) { return /^\d+(,\d+)?$/.test(w || ''); }
    function numerosPorExtenso(t) {
      var tok = t.split(' '), out = [], i = 0;
      while (i < tok.length) {
        var w = tok[i];
        if (w !== 'mil' && valorPal(w) === null && !(ehNum(w) && tok[i + 1] === 'mil')) { out.push(w); i++; continue; }
        var total = 0, atual = 0, j = i, palavras = 0, temMil = false, soUm = true, fim = i;
        while (j < tok.length) {
          var x = tok[j], v = valorPal(x);
          if (x === 'mil') { atual = (atual || 1) * 1000; total += atual; atual = 0; temMil = true; palavras++; soUm = false; }
          else if (v !== null) { atual += v; palavras++; if (x !== 'um' && x !== 'uma') soUm = false; }
          else if (ehNum(x) && (j === i || tok[j - 1] === 'e')) { atual += parseFloat(x.replace(',', '.')); soUm = false; }
          else break;
          j++; fim = j;
          if (tok[j] === 'mil') continue;
          if (tok[j] === 'e' && (valorPal(tok[j + 1]) !== null || (temMil && ehNum(tok[j + 1])))) { j++; continue; }
          if (temMil && valorPal(tok[j]) !== null && tok[j] !== 'um' && tok[j] !== 'uma') continue; // "dois mil quinhentos"
          break;
        }
        var valor = total + atual, prox = tok[fim] || '', ant = out.length ? out[out.length - 1] : '';
        var unidade = RX_UNIDADE_PAL.test(prox);
        // "uma geladeira" e "quero duas geladeiras" n\u00e3o viram n\u00famero; "duas portas", "at\u00e9 dois mil" e "cinquenta polegadas" viram
        var abreFaixa = /^(ou|a|ate|-)$/.test(prox) && (valorPal(tok[fim + 1]) !== null || ehNum(tok[fim + 1]));
        var converte = temMil || unidade || palavras > 1 || abreFaixa || (!soUm && (valor >= 20 || RX_QUALIF_PAL.test(ant)));
        if (!converte) { out.push(w); i++; continue; }
        out.push(String(Math.round(valor * 100) / 100).replace('.', ','));
        if (temMil && !unidade) out.push('reais'); // "mil" \u00e9 sempre dinheiro
        i = fim;
      }
      return out.join(' ');
    }
    function numero(s) { return parseFloat(String(s).replace(',', '.')); }
    function brlCurto(v) { return brl(v).replace(',00', ''); }

    // ---- n\u00famero sem unidade: pre\u00e7o ou caracter\u00edstica? ----
    // Menor pre\u00e7o de cada tipo: "tv at\u00e9 50" n\u00e3o \u00e9 R$ 50 (a TV mais barata custa bem mais), \u00e9 50 polegadas
    var precoMinTipo = {};
    produtos.forEach(function (p) {
      var mn = Math.min.apply(null, p.v.map(function (v) { return v.pix; }));
      [p.tipo, p.familia].forEach(function (tp) { if (tp && (precoMinTipo[tp] === undefined || mn < precoMinTipo[tp])) precoMinTipo[tp] = mn; });
    });
    function precoPlausivel(n, tipo) {
      if (!tipo || precoMinTipo[tipo] === undefined) return n >= 100;
      return n >= precoMinTipo[tipo] * 0.3;
    }
    // Caracter\u00edstica principal de cada tipo e a faixa em que um n\u00famero sem unidade faz sentido
    var NUM_TIPO = {
      smart_tv: ['tela_pol', 19, 100], rack: ['tv_ate_pol', 19, 100], painel: ['tv_ate_pol', 19, 100], estante: ['tv_ate_pol', 19, 100], suporte_tv: ['tv_ate_pol', 19, 100],
      geladeira: ['capacidade_litros', 80, 800], freezer: ['capacidade_litros', 50, 800], frigobar: ['capacidade_litros', 40, 150], lavadora: ['capacidade_kg', 5, 30], tanquinho: ['capacidade_kg', 3, 30],
      fogao: ['bocas', 1, 6], cooktop: ['bocas', 1, 6], bicicleta: ['aro', 12, 29], sofa: ['lugares', 2, 6], mesa_jantar: ['cadeiras', 2, 10]
    };
    var TIPOS_MOVEL_TV = { rack: 1, painel: 1, estante: 1, suporte_tv: 1 };
    var TIPOS_CAMA = { cama_box: 1, colchao: 1, base_box: 1, cabeceira: 1, capa_colchao: 1 };
    // Largura do colch\u00e3o (cm) -> medida: "138x188", "1,38" e "138" s\u00e3o Casal
    function medidaDaLargura(n, exata) {
      var padrao = { 78: 'Solteiro', 88: 'Solteiro', 96: 'Solteir\u00e3o', 128: 'Vi\u00fava', 138: 'Casal', 158: 'Queen', 193: 'King' };
      if (exata) return padrao[n] || null;
      if (n < 40 || n > 210) return null;
      return n <= 60 ? 'Ber\u00e7o' : n <= 88 ? 'Solteiro' : n <= 100 ? 'Solteir\u00e3o' : n <= 128 ? 'Vi\u00fava' : n <= 140 ? 'Casal' : n <= 160 ? 'Queen' : 'King';
    }
    var UNID = '(polegadas?|pol|"|\'\'|litros?|lts?|ml|l|quilos?|kilos?|kg|centimetros?|cm|metros?|m|watts?|w|volts?|v|gb|bocas?|portas?|gavetas?|lugares|lugar|assentos?|pessoas?|cadeiras?|marchas?|velocidades?|pecas?)';
    var NUMRX = '(\\d+(?:,\\d+)?)';
    function atributoDaUnidade(u, tipo) {
      if (/^(pol|polegadas?|"|'')$/.test(u)) return TIPOS_MOVEL_TV[tipo] ? 'tv_ate_pol' : 'tela_pol';
      if (/^(l|litros?|lts?|ml)$/.test(u)) return 'capacidade_litros';
      if (/^(kg|quilos?|kilos?)$/.test(u)) return 'capacidade_kg';
      if (/^(cm|centimetros?)$/.test(u)) return tipo === 'ventilador' ? 'diametro_cm' : 'largura_cm';
      if (/^(m|metros?)$/.test(u)) return 'largura_cm';
      if (/^(w|watts?)$/.test(u)) return 'potencia_w';
      if (/^(v|volts?)$/.test(u)) return 'voltagem';
      if (u === 'gb') return 'armazenamento_gb';
      if (/^(lugar|lugares|assentos?|pessoas?)$/.test(u)) return tipo === 'mesa_jantar' ? 'cadeiras' : 'lugares'; // "mesa de 6 lugares" = 6 cadeiras
      return { boca: 'bocas', bocas: 'bocas', porta: 'portas', portas: 'portas', gaveta: 'gavetas', gavetas: 'gavetas', cadeira: 'cadeiras', cadeiras: 'cadeiras',
        marcha: 'marchas', marchas: 'marchas', velocidade: 'velocidades', velocidades: 'velocidades', peca: 'pecas', pecas: 'pecas' }[u] || null;
    }
    function valorNaUnidade(n, u) { if (/^(m|metros?)$/.test(u)) return Math.round(n * 100); if (u === 'ml') return n / 1000; return n; }
    // Chave do filtro -> atributo do produto (tela_max -> tela_pol, nao_cor -> cor, nome -> nome)
    function atributoDoFiltro(k) { return FAIXAS[k] ? FAIXAS[k][0] : (k.indexOf('nao_') === 0 ? k.slice(4) : k); }
    function rotularFaixa(q, kMin, kMax, rotulo) {
      q.rotulos = q.rotulos || {}; q.vinculos = q.vinculos || {};
      q.rotulos[kMin] = rotulo; q.rotulos[kMax] = ''; q.vinculos[kMin] = [kMin, kMax];
    }
    // Nega\u00e7\u00e3o logo antes do trecho: "sem frost free", "que n\u00e3o seja inverter", "n\u00e3o quero espelho", "nada de", "n\u00e3o \u00e9 fog\u00e3o"
    var RX_NEGA = /(?:^|\s)(?:sem|nao|nem|nada de|exceto|tirando|menos)(?:\s+(?:e|eh|quero|precisa|precisa ser|precisa ter|pode ser|seja|tenha|ser|ter|tem|tiver|for|o|a|os|as|de|da|do|com|um|uma|que))*\s*$/;
    function negadoAntes(texto, ini) { return RX_NEGA.test(texto.slice(Math.max(0, ini - 32), ini)); }
    // Quantos produtos do tipo t\u00eam a palavra no nome (para "mesa redonda", "geladeira duplex", "cama box ba\u00fa")
    function contarNoNome(tipo, w) {
      var n = 0, total = 0;
      produtos.forEach(function (p) { if (p.tipo !== tipo && p.familia !== tipo) return; total++; if (noNome(p, w)) n++; });
      return { n: n, total: total };
    }

    // Marca dentro de um termo de tipo ("motorola" = celular Motorola; "samsung celular")
    function marcaNoTermo(termo) {
      var ws = termo.split(/[\s-]+/);
      for (var i = 0; i < marcas.length; i++) if (ws.indexOf(marcas[i].n) >= 0) return marcas[i].v;
      for (i = 0; i < ws.length; i++) if (MARCAS_CONHECIDAS.indexOf(ws[i]) >= 0) return ws[i].length <= 3 ? ws[i].toUpperCase() : ws[i].charAt(0).toUpperCase() + ws[i].slice(1);
      return null;
    }

    // ---- entendimento ----
    function entender(textoBruto, estado) {
      estado = estado || {};
      var original = String(textoBruto || '').trim();
      // "tev\u00ea" com acento \u00e9 TV; "teve" sem acento \u00e9 o verbo ter
      var t = normalizarNumeros(norm(original.replace(/(^|[^\w\u00c0-\u00fa])tev[\u00ea\u00ca]s?(?=$|[^\w\u00c0-\u00fa])/gi, '$1tv')));
      var q = { texto: original, intencao: 'buscar', tipo: null, candidatos: null, filtros: {}, ordenacao: 'relevancia', nao_reconhecidos: [], correcoes: [], numero_ambiguo: null, refinou: false, cep: null, cidade: null };
      if (!t) { q.intencao = /[?.!]/.test(original) ? 'presenca' : 'vazio'; return q; } // "?" sozinho = "tem algu\u00e9m a\u00ed?"
      // Conversa (cumprimento, "tudo bem", "obrigado", risada, emoji) sai antes de tudo; o resto \u00e9 o pedido
      var conv = separarConversa(t);
      if (conv.achou) {
        if (conv.cumprimento) q.cumprimento = conv.cumprimento;
        if (conv.tudo_bem) q.tudo_bem = true;
        if (!conv.resto) { q.intencao = intencaoConversa(conv, /\?/.test(original)); return q; }
        t = conv.resto;
      }
      // Resposta digitada \u00e0 pergunta "Voc\u00ea quis dizer qual destes?" ("mesa" -> "de jantar" = "mesa de jantar")
      if (estado.ambiguo && estado.ambiguo.palavra && !estado.ambiguoTentado && t.split(' ').length <= 4) {
        var tentativa = entender(estado.ambiguo.palavra + ' ' + t, { consulta: estado.consulta, ambiguoTentado: true });
        if (tentativa.tipo && (estado.ambiguo.tipos || []).indexOf(tentativa.tipo) >= 0) { tentativa.texto = original; return tentativa; }
      }
      var t0 = normSuporte(t), sup = detectarSuporte(t0, /\?\s*$/.test(original));
      // Pergunta sobre o produto da conversa: "qual a voltagem dele?" responde j\u00e1; "ele \u00e9 inverter?" passa pela leitura dos filtros
      var pgCedo = detectarPergunta(t, estado, original);
      if (pgCedo && pgCedo.modo === 'valor') { q.intencao = 'pergunta_produto'; q.pergunta = pgCedo; return q; }

      // Perguntas sobre os resultados j\u00e1 mostrados ("s\u00f3 tem esses?", "tem mais?", "tem em estoque?")
      var tn = t.replace(/\b(voces|vcs|ai|aqui|no site|na loja|mesmo|ne|entao|hoje|agora|por enquanto|me diz|me diga|em|de|na|no|nas|nos|com)\b/g, ' ').replace(/\s+/g, ' ').trim();
      var rxResultados = /^(e |entao )?(so|apenas|somente|unicamente)?\s*(tem|tens|temos|existe|existem|ha|e|sao|ficou|restou|sobrou|vende|vendem|trabalha com|trabalham com)?\s*(mais|outros?|outras?|demais|novos?)?\s*(esses?|essas?|isso|isto|estes?|estas?|aqueles?|aquelas?|os|as)?\s*(\d+|dois|duas|tres|quatro|cinco|poucos|poucas|um|uma)?\s*(modelos?|opcoes?|produtos?|itens?|tipos?|cores?|tamanhos?|marcas?|unidades?)?\s*(mesmo|assim|disponive(?:l|is)|estoque|a pronta entrega|pronta entrega|pra entrega|para entrega|entrega)?\s*(mesmo|disponive(?:l|is)|estoque)?$/;
      if (estado.consulta && tn && rxResultados.test(tn) && !temMarcaNaFrase(tn) && /\b(so|apenas|somente|mais|outr|esses?|essas?|isso|isto|estoque|disponive|modelos?|opcoes?|quant|unidades?|cores?|tamanhos?|marcas?)/.test(tn)) {
        q.intencao = 'sobre_resultados';
        q.quer_mais = /\b(mais|outr|demais|novos?)\b/.test(tn) && !/\b(so|apenas|somente)\b/.test(tn);
        q.sobre = /\bcor/.test(tn) ? 'cores' : /\btamanho/.test(tn) ? 'tamanhos' : /\bmarca/.test(tn) ? 'marcas' : 'quantidade';
        return q;
      }
      if (estado.consulta && /^(quant[oa]s|qual a quantidade|quantas unidades|tem quant)/.test(tn)) { q.intencao = 'sobre_resultados'; q.sobre = 'quantidade'; return q; }

      // CEP / cidade (frete)
      var cep = t.match(/\b(\d{5})\s*-?\s*(\d{3})\b/);
      if (cep) { q.cep = cep[1] + cep[2]; t = t.replace(cep[0], ' '); }

      var tAntes = t;
      t = aplicarSinonimos(corrigirTexto(aplicarSinonimos(numerosPorExtenso(t)), q.correcoes));

      // Inten\u00e7\u00f5es diretas
      // Depois da corre\u00e7\u00e3o a frase pode ter virado s\u00f3 conversa ("obrigadi" -> "obrigado")
      // Tamb\u00e9m no texto antes dos sin\u00f4nimos e da corre\u00e7\u00e3o ("o que \u00e9 air fryer?", "pra que serve a corredi\u00e7a?")
      var gq = perguntaGlossario(t) || (tAntes !== t ? perguntaGlossario(tAntes) : null);
      if (gq) { q.intencao = 'glossario'; q.glossario = gq; return q; }
      var conv2 = separarConversa(t);
      if (conv2.achou && !conv2.resto) { if (conv2.cumprimento) q.cumprimento = conv2.cumprimento; q.intencao = intencaoConversa(conv2, /\?/.test(original)); return q; }
      var palavrasIntencao = [];
      function marcar(rx, fn) { var m = rx.exec(t); if (m) { palavrasIntencao.push(m[0]); fn(m); } return !!m; }
      marcar(/\b(atendente|whatsapp|falar com|conversar com)\b/, function () { q.intencao = 'atendente'; });
      if (/\bfrete\b|\bcep\b|entrega(m|r)? (em|para|pra|no|na)\b|\bentregam\b|\bcalcular? (o )?frete\b/.test(t) || q.cep) { q.intencao = 'frete'; }
      marcar(/\b(comparar|compara|comparacao|diferenca entre|qual a diferenca)\b/, function () { q.intencao = 'comparar'; });
      if (!/\bfrete\b/.test(t)) marcar(/\b(carrinho|adicionar|adiciona|comprar|compro)\b/, function () { q.intencao = q.intencao === 'buscar' ? 'carrinho' : q.intencao; });
      if (!marcar(/\b(mais vendidos?|mais vendidas?|best ?seller|campeao de vendas|mais procurad[oa]s?)\b/, function () { q.intencao = 'mais_vendidos'; q.ordenacao = 'maior_desconto'; })) {
        marcar(/\bofertas\b|\bem oferta\b|\bliquidacao\b|\bqueima\b|\bblack friday\b/, function () { q.intencao = q.intencao === 'buscar' ? 'ofertas' : q.intencao; q.ordenacao = 'maior_desconto'; });
      }
      marcar(/\bmais barat[oa]s?\b|\bmenor preco\b|\bmais em conta\b|\bmais economic[oa]\b|\bbaratinh[oa]\b/, function () { q.ordenacao = 'menor_preco'; if (q.intencao === 'ofertas') q.intencao = 'buscar'; });
      marcar(/\b(?:nao|nem) (?:seja |for |muito |tao |custe |fique )*car[oa]s?\b/, function () { q.ordenacao = 'menor_preco'; });
      marcar(/\bmais car[oa]s?\b|\bmaior preco\b|\btop de linha\b|\bmelhor que tem\b/, function () { q.ordenacao = 'maior_preco'; });
      marcar(/\bcalcular? (o )?frete\b|\bfrete\b|\bcep\b/, function () { });

      // FAQ (antes de consumir palavras): gatilho multi-palavra primeiro
      var achou = null, faqComum = false;
      if (q.intencao === 'buscar' || q.intencao === 'carrinho' || q.intencao === 'ofertas' || (q.intencao === 'frete' && !q.cep)) {
        // Gatilho dentro do nome de um produto n\u00e3o \u00e9 d\u00favida: "cart\u00e3o de mem\u00f3ria" n\u00e3o \u00e9 pagamento com cart\u00e3o
        var dentroDeProduto = function (gn) {
          return termos.some(function (tm) { return tm.tipo && tm.termo.length > gn.length && tm.termo.indexOf(gn) >= 0 && new RegExp('(^|[^a-z0-9])' + esc(tm.termo) + '(?=$|[^a-z0-9])').test(t); });
        };
        faq.forEach(function (f) {
          (f.gatilhos || []).forEach(function (g) {
            var gn = norm(g);
            if (!gn) return;
            // "voc\u00eas entregam em Sousa?" \u00e9 frete; "entrega no mesmo dia?" \u00e9 d\u00favida (gatilho de mais de uma palavra)
            if (q.intencao === 'frete' && gn.indexOf(' ') < 0) return;
            var gT = formaNoTexto(gn), span = null;
            var bate = rxPalavra(gn).test(t) || (gT !== gn && rxPalavra(gT).test(t)) || rxPalavra(gn).test(tAntes);
            if (!bate && f.loja && gn.split(' ').length >= 3) {
              var mg = rxGatilhoLoja(gn).exec(t);
              if (mg) { bate = true; span = [mg.index + mg[1].length, mg.index + mg[0].length]; }
            }
            if (bate && !dentroDeProduto(gn)) {
              if (!achou || gn.length > achou.g.length) achou = { f: f, g: gn, span: span };
            }
          });
        });
        if (achou && q.intencao === 'frete') q.intencao = 'buscar';
        // "tem cupom de desconto?": o sin\u00f4nimo de "desconto" vira ofertas, mas a d\u00favida \u00e9 o cupom
        if (achou && q.intencao === 'ofertas' && achou.f.id !== 'cupom') achou = null;
        if (achou && q.intencao === 'ofertas') { q.intencao = 'buscar'; q.ordenacao = 'relevancia'; }
        if (achou) {
          // Se a frase tamb\u00e9m pede um produto (tem tipo), a d\u00favida vale, mas mantemos a busca junto.
          q.faq = achou.f.id;
          faqComum = achou.g.indexOf(' ') < 0 && !!comuns[achou.g];
        }
      }
      // Problema de p\u00f3s-venda ("meu pedido n\u00e3o chegou", "veio quebrado"): atendimento com protocolo.
      // S\u00f3 cede ao FAQ quando \u00e9 pergunta sobre a pol\u00edtica ("qual o prazo de troca?").
      if (sup.forte && !(sup.politica && q.faq)) return virarSuporte(q, sup, t0);

      var base = ' ' + t + ' ';
      var consumido = base;
      palavrasIntencao.forEach(function (w) { consumido = consumido.replace(new RegExp('(^|[^a-z0-9])' + esc(w) + '(?=$|[^a-z0-9])'), function (m0, p1) { return p1 + ' '.repeat(w.length); }); });
      function apagar(ini, len) { consumido = consumido.slice(0, ini) + ' '.repeat(len) + consumido.slice(ini + len); }
      // As palavras da d\u00favida n\u00e3o viram busca pelo nome ("guarda roupa" -> "tem nota fiscal?" n\u00e3o procura "Not\u00e1vel M\u00f3veis")
      if (achou) {
        faq.filter(function (f) { return f.id === achou.f.id; })[0].gatilhos.forEach(function (g) {
          var gn = norm(g); if (!gn) return;
          [gn, formaNoTexto(gn)].forEach(function (gx) {
            consumido = consumido.replace(new RegExp('(^|[^a-z0-9])' + esc(gx) + '(?=$|[^a-z0-9])', 'g'), function (m0, p1) { return p1 + ' '.repeat(m0.length - p1.length); });
          });
        });
        // Gatilho com palavras no meio: apaga s\u00f3 as palavras do gatilho; o produto do meio continua na busca
        if (achou.span) {
          var iniG = achou.span[0] + 1, fimG = achou.span[1] + 1, trechoG = consumido.slice(iniG, fimG);
          achou.g.split(' ').forEach(function (w) { trechoG = trechoG.replace(rxPalavra(w), function (m0, p1) { return p1 + ' '.repeat(m0.length - p1.length); }); });
          consumido = consumido.slice(0, iniG) + trechoG + consumido.slice(fimG);
        }
        if (/nota/.test(achou.g)) consumido = consumido.replace(/(^|[^a-z0-9])(fiscal|emite|emitem|emitir|danfe)(?=$|[^a-z0-9])/g, function (m0, p1) { return p1 + ' '.repeat(m0.length - p1.length); });
      }
      function consumir(rx, fn) {
        var m;
        while ((m = rx.exec(consumido)) !== null) {
          var r = fn(m);
          if (r === false) break;
          apagar(m.index, m[0].length);
          if (!rx.global) break;
          rx.lastIndex = 0;
        }
      }
      // Todas as ocorr\u00eancias; s\u00f3 apaga as que a fun\u00e7\u00e3o aceitou (n\u00e3o para na primeira recusada)
      function consumirTodos(rx, fn) {
        var m, blocos = [];
        rx.lastIndex = 0;
        while ((m = rx.exec(consumido)) !== null) {
          if (!m[0]) { rx.lastIndex++; continue; }
          if (fn(m) !== false) blocos.push([m.index, m[0].length]);
        }
        blocos.forEach(function (b) { apagar(b[0], b[1]); });
      }
      var tipoCtx = estado.consulta && estado.consulta.tipo && tiposPorId[estado.consulta.tipo] ? estado.consulta.tipo : null;

      // Resolu\u00e7\u00e3o 4K antes do pre\u00e7o: "tv 4k" n\u00e3o \u00e9 "at\u00e9 R$ 4.000" (s\u00f3 \u00e9 pre\u00e7o com "at\u00e9 4k", "por 4k")
      consumir(/\b(4k|8k|uhd|ultra hd)\b/, function (m) {
        if (/(ate|por|r\$|abaixo de|menos de|acima de|mais de)\s*$/.test(consumido.slice(Math.max(0, m.index - 14), m.index))) return false;
        q.filtros.resolucao = '4K';
      });
      // Marca de duas ou mais palavras antes dos tipos ("Conceito Estofados" n\u00e3o \u00e9 sof\u00e1)
      for (var im = 0; im < marcas.length; im++) {
        var mk0 = marcas[im];
        if (partesMarca(mk0.n).length < 2) continue;
        var mm0 = rxMarca(mk0).exec(consumido);
        if (mm0) { var i0 = mm0.index + mm0[1].length; if (negadoAntes(base, i0)) q.filtros.nao_marca = mk0.v; else q.filtros.marca = mk0.v; apagar(i0, mm0[0].length - mm0[1].length); break; }
      }
      // "para TV de 55": medida da TV que o m\u00f3vel precisa aceitar, n\u00e3o um pedido de TV
      var paraTv = false;
      var RX_PARA_TV = /\b(?:para|pra|p\/)\s+(?:a\s+|uma\s+|minha\s+)?(?:tvs?|televis\w+|smart tv)(?:\s+(?:de\s+)?(?:ate\s+)?(\d{2,3})(?:\s*(?:a|ate|-)\s*(\d{2,3}))?(?:\s*(?:polegadas?|pol|"|''))?(?!\s*(?:cm|centimetros?|metros?|m\b|mm|reais|real|mil|k\b|l\b|litros?|kg|w\b|watts?|,\d|\d|(?:a|ate|-)\s*\d+(?:,\d+)?\s*(?:reais|real|mil|k\b|contos?|pilas?))))?(?=$|[^a-z0-9])/g;
      consumirTodos(RX_PARA_TV, function (m) {
        var temMovel = /\b(rack|racks|painel|paineis|estante|estantes|suporte|home)\b/.test(consumido);
        if (!temMovel && !TIPOS_MOVEL_TV[tipoCtx] && /\b(tv|tvs|televis\w+|smart)\b/.test(consumido.replace(m[0], ' '))) return false;
        var a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : 0;
        if (a && (a < 19 || a > 100 || (b && (b <= a || b > 100)))) return false;
        paraTv = true;
        if (b) { q.filtros.tv_ate_pol = b; q.filtros.tvmin_max = a; rotularFaixa(q, 'tv_ate_pol', 'tvmin_max', 'Para TV de ' + a + '" a ' + b + '"'); }
        else if (a) q.filtros.tv_ate_pol = a;
      });
      // Ventilador e bebedouro: "de mesa"/"de coluna" \u00e9 o tipo deles, n\u00e3o a palavra amb\u00edgua "mesa"
      var ctxPrevio = (/\b(ventilador|ventiladores|bebedouro|bebedouros|purificador)\b/.exec(consumido) || [])[1] || '';
      var tipoMesa = /^ventilador/.test(ctxPrevio) ? 'ventilador' : (ctxPrevio ? 'bebedouro' : (tipoCtx === 'ventilador' || tipoCtx === 'bebedouro' ? tipoCtx : null));
      if (tipoMesa) consumir(/\bde (mesa|coluna|parede|teto|chao|piso|pressao)\b/, function (m) {
        var v = { mesa: 'Mesa', coluna: 'Coluna', parede: 'Parede', teto: 'Teto', chao: 'Coluna', piso: 'Coluna', pressao: 'Press\u00e3o' }[m[1]];
        if (tipoMesa === 'ventilador' && v !== 'Press\u00e3o') q.filtros.tipo_ventilador = v;
        else if (tipoMesa === 'bebedouro' && v !== 'Teto' && v !== 'Parede') q.filtros.tipo_bebedouro = v;
        else return false;
      });

      // Tipo de produto (termos, mais longos primeiro); termo negado ("n\u00e3o quero freezer", "n\u00e3o \u00e9 fog\u00e3o") n\u00e3o conta
      var tiposAchados = [], ambiguoAchado = null, posAmbiguos = [], tiposDeMarca = [], posTipo = {}, termoDoTipo = {};
      for (var i = 0; i < termos.length; i++) {
        var tm = termos[i];
        var rx = new RegExp('(^|[^a-z0-9-])' + esc(tm.termo) + '(?=$|[^a-z0-9-])');
        var m = rx.exec(consumido);
        if (m) {
          var ini = m.index + m[1].length;
          if (tm.tipo) {
            apagar(ini, tm.termo.length);
            if (negadoAntes(base, ini)) continue;
            var marcaDoTermo = marcaNoTermo(tm.termo);
            if (marcaDoTermo) { tiposDeMarca.push([tm.tipo, marcaDoTermo]); continue; }
            if (tiposAchados.indexOf(tm.tipo) < 0) { tiposAchados.push(tm.tipo); posTipo[tm.tipo] = ini; termoDoTipo[tm.tipo] = tm.termo; }
          } else { if (!ambiguoAchado) ambiguoAchado = tm.ambiguo; posAmbiguos.push([ini, tm.termo.length]); }
        }
      }
      // Dois produtos na frase: vale o que o cliente disse primeiro ("fog\u00e3o ... ela cozinha pouco" \u00e9 fog\u00e3o, n\u00e3o cozinha compacta)
      tiposAchados.sort(function (a, b) { return posTipo[a] - posTipo[b]; });
      tiposDeMarca.forEach(function (tm2) {
        if (!q.filtros.marca && !q.filtros.nao_marca) q.filtros.marca = tm2[1];
        if (!tiposAchados.length) tiposAchados.push(tm2[0]);
      });
      // "colch\u00e3o de ber\u00e7o": medida, n\u00e3o o m\u00f3vel ber\u00e7o
      if (tiposAchados.indexOf('berco') >= 0 && tiposAchados.some(function (x) { return x !== 'berco' && tiposPorId[x] && tiposPorId[x].atributos.indexOf('medida_cama') >= 0; })) {
        tiposAchados.splice(tiposAchados.indexOf('berco'), 1); q.filtros.medida_cama = 'Ber\u00e7o';
      }
      if (!tiposAchados.length && posAmbiguos.length) {
        posAmbiguos.forEach(function (pa) { apagar(pa[0], pa[1]); });
      } else { ambiguoAchado = null; }
      if (tiposAchados.length) {
        q.tipo = tiposAchados[0];
        q.termo_tipo = termoDoTipo[q.tipo] || null; // palavra do cliente para o produto, j\u00e1 corrigida ("ar frayer" -> "air fryer")
        if (tiposAchados.length > 1) q.tipos_extras = tiposAchados.slice(1);
      } else if (ambiguoAchado) {
        q.candidatos = ambiguos[ambiguoAchado].map(function (par) { return { rotulo: par[0], tipo: par[1] }; });
        q.palavra_ambigua = ambiguoAchado;
      }
      var tipoAtual = q.tipo || (q.candidatos ? null : tipoCtx);
      if (paraTv && !q.tipo && !TIPOS_MOVEL_TV[tipoAtual]) tipoAtual = null;
      var atrsAtual = tipoAtual && tiposPorId[tipoAtual] ? tiposPorId[tipoAtual].atributos : [];

      // Medida de cama: palavra ("queen") ou largura do colch\u00e3o ("138x188", "1,38")
      // Duas medidas ("casal ou queen"): qualquer uma das duas
      var medidasAchadas = [];
      consumirTodos(/\b(super king|king|queen|solteirao|solteiro|viuva|casal|berco)\b/g, function (m) {
        var md = { 'super king': 'King', king: 'King', queen: 'Queen', solteirao: 'Solteir\u00e3o', solteiro: 'Solteiro', viuva: 'Vi\u00fava', casal: 'Casal', berco: 'Ber\u00e7o' }[m[1]];
        if (medidasAchadas.indexOf(md) < 0) medidasAchadas.push(md);
      });
      if (medidasAchadas.length) q.filtros.medida_cama = medidasAchadas.join('|');
      if (TIPOS_CAMA[tipoAtual] && !q.filtros.medida_cama) {
        consumir(/\b(\d{2,3})\s*x\s*(\d{3})(?:\s*x\s*\d{2,3})?\s*(?:cm)?\b/, function (m) { var md = medidaDaLargura(+m[1], false); if (!md) return false; q.filtros.medida_cama = md; });
        if (!q.filtros.medida_cama) consumirTodos(/\b([0-2]),(\d{2})\s*(?:m|metros?)?(?=$|[^a-z0-9])/g, function (m) { var md = medidaDaLargura(+m[1] * 100 + (+m[2]), true); if (!md || q.filtros.medida_cama) return false; q.filtros.medida_cama = md; });
      }

      // Quantidades com unidade. Faixa: "entre 40 e 50 polegadas", "de 4 a 6 portas", "4 ou 5 bocas"
      consumir(new RegExp('(?:^|[^a-z0-9,])(?:(?:entre|de)\\s+)?' + NUMRX + '\\s*' + UNID + '?\\s*(?:e|a|ate|ou|-)\\s*' + NUMRX + '\\s*' + UNID + '(?=$|[^a-z0-9])'), function (m) {
        var u = m[4], u1 = m[2], atr = atributoDaUnidade(u, tipoAtual);
        if (!atr || atr === 'voltagem' || (u1 && atributoDaUnidade(u1, tipoAtual) !== atr)) return false;
        var a = valorNaUnidade(numero(m[1]), u), b = valorNaUnidade(numero(m[3]), u);
        if (!(a < b)) return false;
        if (atr === 'tv_ate_pol') { q.filtros.tv_ate_pol = b; return; }
        var fx = FAIXA_DE[atr];
        if (!fx || !fx[0] || !fx[1]) return false;
        q.filtros[fx[0]] = a; q.filtros[fx[1]] = b;
        rotularFaixa(q, fx[0], fx[1], (ROTULOS[atr] || atr) + ': ' + valorFmt(atr, a) + ' a ' + valorFmt(atr, b));
      });
      function aplicarQtd(atr, n, leitura, u) {
        n = valorNaUnidade(n, u);
        if (atr === 'voltagem') { if (n === 110 || n === 127 || n === 220) { q.filtros.voltagem = n + 'V'; return true; } return false; }
        var ram = atr === 'armazenamento_gb' && arguments[4] ? /^\s*(?:de\s+)?(?:memoria\s+)?(?:ram\b|memoria\b)/.exec(consumido.slice(arguments[4])) : null;
        if (ram) { atr = 'memoria_gb'; apagar(arguments[4], ram[0].length); }
        if (atr === 'tv_ate_pol') { q.filtros.tv_ate_pol = n; return true; }
        var fx = FAIXA_DE[atr];
        if (leitura === 'igual' || !fx) { q.filtros[atr] = n; return true; }
        var ch = fx[leitura === 'min' ? 0 : 1];
        if (!ch) { q.filtros[atr] = n; return true; }
        q.filtros[ch] = n; return true;
      }
      var QMAX = '(?:ate no maximo|ate|no maximo|de no maximo|maximo|max|abaixo de|menos de|inferior a|nao mais que|no max)';
      var QMIN = '(?:acima de|a partir de|mais de|no minimo|de no minimo|pelo menos|minimo|superior a|maior que|maior do que)';
      consumirTodos(new RegExp('\\b' + QMAX + '\\s*(?:de\\s+)?' + NUMRX + '\\s*' + UNID + '(?=$|[^a-z0-9])', 'g'), function (m) { var atr = atributoDaUnidade(m[2], tipoAtual); return atr && aplicarQtd(atr, numero(m[1]), 'max', m[2]) ? undefined : false; });
      consumirTodos(new RegExp('\\b' + QMIN + '\\s*(?:de\\s+)?' + NUMRX + '\\s*' + UNID + '(?=$|[^a-z0-9])', 'g'), function (m) { var atr = atributoDaUnidade(m[2], tipoAtual); return atr && aplicarQtd(atr, numero(m[1]), 'min', m[2]) ? undefined : false; });
      consumirTodos(new RegExp('(?:^|[^a-z0-9,])(?:de\\s+)?' + NUMRX + '\\s*' + UNID + '\\s*(?:ou mais|pra cima|para cima|ou acima|no minimo|ou maior)(?!\\s*(?:de\\s+)?(?:r\\$\\s*)?\\d)(?=$|[^a-z0-9])', 'g'), function (m) { var atr = atributoDaUnidade(m[2], tipoAtual); return atr && aplicarQtd(atr, numero(m[1]), 'min', m[2]) ? undefined : false; });
      consumirTodos(new RegExp('(?:^|[^a-z0-9,])(?:de\\s+)?' + NUMRX + '\\s*' + UNID + '\\s*(?:ou menos|pra baixo|para baixo|no maximo|ou menor)(?!\\s*(?:de\\s+)?(?:r\\$\\s*)?\\d)(?=$|[^a-z0-9])', 'g'), function (m) { var atr = atributoDaUnidade(m[2], tipoAtual); return atr && aplicarQtd(atr, numero(m[1]), 'max', m[2]) ? undefined : false; });
      consumirTodos(new RegExp('(?:^|[^a-z0-9,])' + NUMRX + '\\s*' + UNID + '(?=$|[^a-z0-9])', 'g'), function (m) { var atr = atributoDaUnidade(m[2], tipoAtual); return atr && aplicarQtd(atr, numero(m[1]), 'igual', m[2], m.index + m[0].length) ? undefined : false; });
      // Aro vem antes do n\u00famero: "aro 29", "at\u00e9 aro 20", "aro 24 a 26"
      consumir(/\b(?:(ate|no maximo)\s+)?(?:de\s+)?aro\s*(\d{2})(?:\s*(?:a|ou|-|ate)\s*(?:aro\s*)?(\d{2}))?\b/, function (m) {
        if (m[3] && +m[3] > +m[2]) { q.filtros.aro_min = +m[2]; q.filtros.aro_max = +m[3]; rotularFaixa(q, 'aro_min', 'aro_max', 'Aro ' + m[2] + ' a ' + m[3]); }
        else if (m[1]) q.filtros.aro_max = +m[2];
        else q.filtros.aro = +m[2];
      });

      // Pre\u00e7o. Sem "R$"/"reais", o n\u00famero s\u00f3 \u00e9 pre\u00e7o se fizer sentido para o tipo ("tv at\u00e9 50" = 50 polegadas)
      function numTipo(n) { var nt = NUM_TIPO[tipoAtual]; return nt && n >= nt[1] && n <= nt[2] ? nt[0] : null; }
      function arredPreco(v) { return Math.round(v / 10) * 10; }
      function lerPreco(n, leitura, moeda) {
        if (moeda || precoPlausivel(n, tipoAtual)) {
          if (leitura === 'max') q.filtros.preco_max = n;
          else if (leitura === 'min') q.filtros.preco_min = n;
          else { var a = arredPreco(n * 0.85), b = arredPreco(n * 1.15); q.filtros.preco_min = a; q.filtros.preco_max = b; rotularFaixa(q, 'preco_min', 'preco_max', brlCurto(a) + ' a ' + brlCurto(b)); }
          return true;
        }
        var atr = numTipo(n);
        if (atr) return aplicarQtd(atr, n, leitura === 'aprox' ? 'igual' : leitura, '');
        return false; // fica para os n\u00fameros soltos (vira n\u00famero a confirmar)
      }
      var MOEDA = '(reais|real|conto|contos|pila|pilas)';
      consumir(new RegExp('\\b(?:entre|de)\\s*(r\\$\\s*)?' + NUMRX + '\\s*(?:' + MOEDA + '\\s*)?(?:e|a|ate|-)\\s*(r\\$\\s*)?' + NUMRX + '\\s*' + MOEDA + '?(?=$|[^a-z0-9])'), function (m) {
        var a = numero(m[2]), b = numero(m[5]), moedaA = !!(m[1] || m[3]), moeda = moedaA || !!(m[4] || m[6]);
        if (moeda && !moedaA && !precoPlausivel(a, tipoAtual) && numTipo(a) && precoPlausivel(b, tipoAtual)) { aplicarQtd(numTipo(a), a, 'igual', ''); q.filtros.preco_max = b; return; }
        if (moeda && b >= 1000 && a < 100 && a * 1000 < b) a = a * 1000; // "de 2 a 3 mil" = R$ 2.000 a R$ 3.000
        if (!(a < b)) return false;
        if (!moeda && !precoPlausivel(b, tipoAtual)) {
          var atr = numTipo(a) && numTipo(b) === numTipo(a) ? numTipo(a) : null;
          if (!atr) return false;
          if (atr === 'tv_ate_pol') { q.filtros.tv_ate_pol = b; return; }
          var fx = FAIXA_DE[atr]; if (!fx || !fx[0] || !fx[1]) return false;
          q.filtros[fx[0]] = a; q.filtros[fx[1]] = b; rotularFaixa(q, fx[0], fx[1], (ROTULOS[atr] || atr) + ': ' + valorFmt(atr, a) + ' a ' + valorFmt(atr, b));
          return;
        }
        q.filtros.preco_min = a; q.filtros.preco_max = b;
        rotularFaixa(q, 'preco_min', 'preco_max', brlCurto(a) + ' a ' + brlCurto(b));
      });
      var QMAXP = '(?:ate no maximo|por no maximo|ate|abaixo de|menos de|no maximo|maximo|max|por ate|no max|inferior a|nao mais que|teto de|limite de|orcamento de|pagar ate|custe ate|custando ate|valor ate|preco ate|por menos de)';
      var QMINP = '(?:acima de|a partir de|mais de|minimo|no minimo|superior a|pelo menos|maior que)';
      var QAPROX = '(?:por volta de|em torno de|cerca de|mais ou menos|aproximadamente|na faixa de|na base de|perto de|uns|umas)';
      consumir(new RegExp('\\b' + QMAXP + '\\s*(?:de\\s*)?(?:r\\$\\s*)?' + NUMRX + '\\s*' + MOEDA + '?(?=$|[^a-z0-9])'), function (m) { return lerPreco(numero(m[1]), 'max', !!m[2] || /r\$/.test(m[0])) ? undefined : false; });
      consumir(new RegExp('\\b' + QMINP + '\\s*(?:r\\$\\s*)?' + NUMRX + '\\s*' + MOEDA + '?(?=$|[^a-z0-9])'), function (m) { return lerPreco(numero(m[1]), 'min', !!m[2] || /r\$/.test(m[0])) ? undefined : false; });
      consumir(new RegExp('\\b' + QAPROX + '\\s*(?:r\\$\\s*)?' + NUMRX + '\\s*' + MOEDA + '?(?=$|[^a-z0-9])'), function (m) { return lerPreco(numero(m[1]), 'aprox', !!m[2] || /r\$/.test(m[0])) ? undefined : false; });
      consumir(/(?:^|[^a-z0-9])r\$\s*(\d+(?:,\d+)?)/, function (m) { if (q.filtros.preco_max) return false; q.filtros.preco_max = numero(m[1]); });
      consumir(new RegExp('(?:^|[^a-z0-9,])' + NUMRX + '\\s*' + MOEDA + '(?=$|[^a-z0-9])'), function (m) { if (q.filtros.preco_max) return false; q.filtros.preco_max = numero(m[1]); });
      consumir(/(?:^|[^a-z0-9,])(\d+(?:,\d+)?)\s*k(?=$|[^a-z0-9])/, function (m) { if (q.filtros.preco_max) return false; q.filtros.preco_max = Math.round(numero(m[1]) * 1000); });

      // Voltagem
      consumir(/\bbivolt\b/, function () { q.filtros.voltagem = 'Bivolt'; });

      // Sim/n\u00e3o, com nega\u00e7\u00e3o: "sem frost free", "que n\u00e3o seja inverter", "n\u00e3o quero espelho"
      function sim(m, ini) { return !negadoAntes(base, ini === undefined ? m.index : ini); }
      consumir(/\bfrost free\b/, function (m) { q.filtros.frost_free = sim(m); });
      consumir(/\binverter\b/, function (m) { q.filtros.inverter = sim(m); });
      consumir(/\b(?:(?:com|c\/)\s+)?espelhos?\b/, function (m) { q.filtros.espelho = sim(m); });
      consumir(/\b(?:(?:com\s+)?portas?\s+)?(?:de\s+)?(?:correr|deslizantes?)\b/, function (m) {
        if (atrsAtual.length && atrsAtual.indexOf('porta_correr') < 0) return false;
        q.filtros.porta_correr = sim(m);
      });
      consumir(/\bretratil\b/, function (m) { q.filtros.retratil = sim(m); });
      consumir(/\breclinavel\b/, function (m) { q.filtros.reclinavel = sim(m); });
      consumir(/\b(?:com\s+)?acendimento automatico\b/, function (m) { q.filtros.acendimento = sim(m); });
      consumir(/\bmolas? ensacadas?\b/, function (m) { if (sim(m)) q.filtros.molas = 'Molas ensacadas'; else q.filtros.nao_molas = 'Molas ensacadas'; });
      consumir(/\b(?:de\s+)?espuma\b/, function (m) { if (sim(m)) q.filtros.molas = 'Espuma'; else q.filtros.nao_molas = 'Espuma'; });
      consumir(/\b(?:com\s+|de\s+)?molas?\b/, function (m) { if (sim(m)) q.filtros.nao_molas = 'Espuma'; else q.filtros.molas = 'Espuma'; });
      consumir(/\bsem marchas?\b/, function () { q.filtros.marchas = 0; });
      consumir(/\bcom marchas?\b/, function () { q.filtros.marchas_min = 1; });
      consumir(/\b(?:sem cadeiras?|so a mesa|somente a mesa|apenas a mesa|so mesa)\b/, function () { q.filtros.cadeiras = 0; });
      // Enumera\u00e7\u00f5es (dependem do tipo, inclusive o da conversa: "lavadora" -> "semiautom\u00e1tica")
      consumir(/\b(mini led|mini-led)\b/, function () { q.filtros.tecnologia = 'Mini LED'; });
      consumir(/\bqned\b/, function () { q.filtros.tecnologia = 'QNED'; });
      consumir(/\bqled\b/, function () { q.filtros.tecnologia = 'QLED'; });
      consumir(/\boled\b/, function () { q.filtros.tecnologia = 'OLED'; });
      consumir(/\b(d?led)\b/, function () { if (!q.filtros.tecnologia) q.filtros.tecnologia = 'LED'; });
      consumir(/\bfull ?hd\b/, function () { q.filtros.resolucao = 'Full HD'; });
      consumir(/\bhd\b/, function () { if (!q.filtros.resolucao) q.filtros.resolucao = 'HD'; });
      consumir(/\b(roku|google tv|android|webos|tizen)(?: tv)?\b/, function (m) { q.filtros.sistema = { roku: 'Roku TV', 'google tv': 'Google TV', android: 'Android TV', webos: 'webOS', tizen: 'Tizen' }[m[1]]; });
      consumir(/\b(de piso|de embutir|eletric[oa]|a gas)\b/, function (m) {
        if (tipoAtual !== 'fogao') return false;
        q.filtros.tipo_fogao = { 'de piso': 'De piso', 'de embutir': 'De embutir', eletrico: 'El\u00e9trico', eletrica: 'El\u00e9trico', 'a gas': 'De piso' }[m[1]];
      });
      consumir(/\b(de mesa|de coluna|de parede|de teto)\b/, function (m) { if (tipoAtual === 'ventilador') q.filtros.tipo_ventilador = m[1].replace('de ', '').replace(/^./, function (c) { return c.toUpperCase(); }); else return false; });
      consumir(/\b(infantil|adulto|adulta)\b/, function (m) { if (tipoAtual !== 'bicicleta') return false; q.filtros.publico = m[1] === 'infantil' ? 'Infantil' : 'Adulto'; });
      consumir(/\b(semi ?-?automatica|semiautomatica|automatica|tanquinho)\b/, function (m) { if (tipoAtual !== 'lavadora') return false; q.filtros.tipo_lavadora = /^semi/.test(m[1]) ? 'Semiautom\u00e1tica' : (m[1] === 'tanquinho' ? 'Tanquinho' : 'Autom\u00e1tica'); });
      consumir(/\b(?:a|de) (vapor|seco)\b/, function (m) { if (tipoAtual !== 'ferro') return false; q.filtros.tipo_ferro = m[1] === 'vapor' ? 'A vapor' : 'A seco'; });
      consumir(/\b(?:tampo\s+)?(?:de|com|em)\s+(vidro|granito|marmore|madeira|mdf)\b/, function (m) { if (tipoAtual !== 'mesa_jantar') return false; q.filtros.tampo = { vidro: 'Vidro', granito: 'Granito', marmore: 'M\u00e1rmore', madeira: 'Madeira', mdf: 'MDF' }[m[1]]; });

      // Marca (uma palavra); duas marcas ("consul ou brastemp") = qualquer uma
      for (i = 0; i < marcas.length; i++) {
        var mk = marcas[i];
        var mm = rxMarca(mk).exec(consumido);
        if (!mm) continue;
        var ini2 = mm.index + mm[1].length;
        if (negadoAntes(base, ini2)) { if (!q.filtros.nao_marca) q.filtros.nao_marca = mk.v; }
        else if (!q.filtros.marca) q.filtros.marca = mk.v;
        else if (!q.filtros.marca.split('|').some(function (m2) { return chaveMarca(m2) === chaveMarca(mk.v); })) q.filtros.marca += '|' + mk.v;
        apagar(ini2, mm[0].length - mm[1].length);
      }
      // Cor, com nega\u00e7\u00e3o ("que n\u00e3o seja preta"). Duas cores: "inox ou branca" = qualquer uma; "branco com preto" = as duas na mesma variante
      var achadasCor = [];
      function lerCor(rx, cor) {
        var mc;
        rx.lastIndex = 0;
        while ((mc = rx.exec(consumido)) !== null) { var ic = mc.index + mc[1].length; achadasCor.push([ic, cor, negadoAntes(base, ic)]); apagar(ic, mc[0].length - mc[1].length); rx.lastIndex = 0; }
      }
      for (i = 0; i < cores.length; i++) lerCor(new RegExp('(^|[^a-z0-9])(?:na cor |cor |de cor |em |)' + esc(cores[i]) + '(?=$|[^a-z0-9])', 'g'), cores[i]);
      Object.keys(COR_FEMININA).forEach(function (f) { lerCor(new RegExp('(^|[^a-z0-9])' + f + '(?=$|[^a-z0-9])', 'g'), COR_FEMININA[f]); });
      achadasCor.sort(function (a, b) { return a[0] - b[0]; });
      var corSim = achadasCor.filter(function (x) { return !x[2]; }), corNao = achadasCor.filter(function (x) { return x[2]; });
      if (corNao.length) q.filtros.nao_cor = corNao[0][1];
      if (corSim.length) {
        var entreCores = base.slice(corSim[0][0], corSim[corSim.length - 1][0]);
        var juntas = corSim.length > 1 && /(^|\s)(com|e)(\s|$)/.test(entreCores) && !/(^|\s)ou(\s|$)/.test(entreCores);
        q.filtros.cor = corSim.map(function (x) { return x[1]; }).filter(function (c2, k, a) { return a.indexOf(c2) === k; }).join(juntas ? '+' : '|');
      }
      consumir(/\b(na cor|cor|de cor)\b/, function () { });

      // N\u00fameros soltos (sem unidade): caracter\u00edstica principal do tipo, voltagem, c\u00f3digo no nome ou n\u00famero a confirmar
      var nomeFiltro = [];
      consumirTodos(/(?:^|[^a-z0-9,])(\d{1,7}(?:,\d+)?)(?=$|[^a-z0-9,])/g, function (m) {
        var s = m[1], n = numero(s);
        if ((n === 110 || n === 127 || n === 220) && !q.filtros.voltagem && (!tipoAtual || tipoTem(tipoAtual, 'voltagem'))) { q.filtros.voltagem = n + 'V'; return; }
        var atr = numTipo(n);
        if (atr && q.filtros[atr] === undefined && !(FAIXA_DE[atr] && (q.filtros[FAIXA_DE[atr][0]] !== undefined || q.filtros[FAIXA_DE[atr][1]] !== undefined))) { aplicarQtd(atr, n, 'igual', ''); return; }
        if (TIPOS_CAMA[tipoAtual] && !q.filtros.medida_cama && medidaDaLargura(n, true)) { q.filtros.medida_cama = medidaDaLargura(n, true); return; }
        if (tipoAtual && /^\d{3,}$/.test(s) && contarNoNome(tipoAtual, s).n > 0) { nomeFiltro.push(s); return; } // c\u00f3digo de modelo ("40s5166")
        if (!q.numero_ambiguo) q.numero_ambiguo = n;
      });

      // Palavras restantes: neutras, corrig\u00edveis, do nome do produto ou n\u00e3o reconhecidas
      var restantes = consumido.split(' ').filter(function (w) { return w && !neutras[w] && !PRONOMES[w]; });
      var nomeTokens = [];
      restantes.forEach(function (w) {
        if (w.length <= 1) return;
        var corr = corrigirPalavra(w);
        if (corr) { q.correcoes.push([w, corr]); nomeTokens.push(corr); }
        else nomeTokens.push(w);
      });
      // Segunda passada: tokens corrigidos podem ser termos de tipo
      if (q.correcoes.length && !q.tipo && !q.candidatos) {
        var corrigido = nomeTokens.join(' ');
        var sub = entender(corrigido, estado);
        if (sub.tipo || sub.candidatos) { sub.correcoes = q.correcoes.concat(sub.correcoes); sub.texto = original; Object.keys(q.filtros).forEach(function (k) { if (sub.filtros[k] === undefined) sub.filtros[k] = q.filtros[k]; }); sub.intencao = q.intencao === 'buscar' ? sub.intencao : q.intencao; if (q.faq) sub.faq = q.faq; if (q.rotulos) { sub.rotulos = Object.assign({}, q.rotulos, sub.rotulos || {}); sub.vinculos = Object.assign({}, q.vinculos, sub.vinculos || {}); } if (q.cumprimento && !sub.cumprimento) sub.cumprimento = q.cumprimento; return sub; }
      }
      // "asdfgh", "jjjj", "qwerty": n\u00e3o vira busca por nome (o chat diz que n\u00e3o entendeu)
      var teclado = nomeTokens.filter(pareceTeclado);
      if (teclado.length) nomeTokens = nomeTokens.filter(function (w) { return teclado.indexOf(w) < 0; });
      // Marca conhecida que n\u00e3o est\u00e1 no cat\u00e1logo (ex.: "tv samsung") vira filtro de marca: n\u00e3o mostrar outra marca como se fosse ela
      if (tipoAtual) {
        var marcaFora = nomeTokens.filter(function (w) { return MARCAS_CONHECIDAS.indexOf(w) >= 0; });
        if (marcaFora.length && !q.filtros.marca) {
          // "ferro black" = Black+Decker (a marca do cat\u00e1logo que come\u00e7a com a palavra)
          var mCat = marcas.filter(function (m) { return partesMarca(m.n)[0] === marcaFora[0]; })[0];
          q.filtros.marca = mCat ? mCat.v : marcaFora[0].length <= 3 ? marcaFora[0].toUpperCase() : marcaFora[0].replace(/^./, function (c) { return c.toUpperCase(); });
          nomeTokens = nomeTokens.filter(function (w) { return w !== marcaFora[0]; });
        }
      }
      // Palavra que est\u00e1 no nome de parte dos produtos do tipo vira filtro de nome ("mesa redonda", "geladeira duplex")
      if (tipoAtual) {
        nomeTokens = nomeTokens.filter(function (w) {
          if (!/^[a-z0-9]{3,}$/.test(w)) return true;
          var cn = contarNoNome(tipoAtual, w);
          if (cn.n > 0 && cn.n < cn.total) { nomeFiltro.push(w); return false; }
          if (cn.n > 0 && cn.n === cn.total) return false; // todos t\u00eam: n\u00e3o muda nada
          var raiz = w.length >= 6 ? w.replace(/(as|os|a|o|s)$/, '') : null;
          if (raiz) { cn = contarNoNome(tipoAtual, raiz); if (cn.n > 0 && cn.n < cn.total) { nomeFiltro.push(raiz); return false; } }
          return true;
        });
      }
      if (nomeFiltro.length) q.filtros.nome = nomeFiltro;
      q.palavras_nome = nomeTokens;
      q.nao_reconhecidos = nomeTokens.concat(teclado);

      var filtrosDaFrase = JSON.parse(JSON.stringify(q.filtros)), tokensDaFrase = nomeTokens.slice();
      // Contexto: refinamento da busca anterior ("geladeira" -> "220v" -> "at\u00e9 3 mil")
      var anterior = estado.consulta;
      var GERAIS = { preco_max: 1, preco_min: 1, cor: 1, marca: 1, nome: 1, nao_cor: 1, nao_marca: 1 };
      function cabeNoTipo(k, td) { return !!GERAIS[k] || tipoTem(td.id, atributoDoFiltro(k)); }
      var chavesQ = Object.keys(q.filtros).filter(function (k) { return !GERAIS[k]; });
      var cabeNoAnterior = anterior && anterior.tipo && tiposPorId[anterior.tipo] && chavesQ.every(function (k) { return cabeNoTipo(k, tiposPorId[anterior.tipo]); });
      if (anterior && anterior.tipo && !cabeNoAnterior) anterior = null;
      var temPedido = Object.keys(q.filtros).length || q.ordenacao !== 'relevancia';
      if (anterior && anterior.tipo && !q.tipo && !q.candidatos && temPedido && (!nomeTokens.length || Object.keys(q.filtros).length) && q.intencao === 'buscar') {
        var novo = JSON.parse(JSON.stringify(anterior.filtros || {}));
        // filtro novo substitui o da mesma caracter\u00edstica (inclusive a faixa: "at\u00e9 50 polegadas" troca "50 polegadas")
        Object.keys(q.filtros).forEach(function (k) {
          var atr = atributoDoFiltro(k);
          Object.keys(novo).forEach(function (k2) { if (k2 !== k && q.filtros[k2] === undefined && atributoDoFiltro(k2) === atr && !GERAIS[k]) delete novo[k2]; });
          if ((k === 'preco_max' || k === 'preco_min') && (q.filtros.preco_max === undefined || q.filtros.preco_min === undefined)) { if (k === 'preco_max' && novo.preco_min !== undefined && novo.preco_min >= q.filtros.preco_max) delete novo.preco_min; if (k === 'preco_min' && novo.preco_max !== undefined && novo.preco_max <= q.filtros.preco_min) delete novo.preco_max; }
          if (k === 'cor') delete novo.nao_cor; if (k === 'nao_cor') delete novo.cor; if (k === 'marca') delete novo.nao_marca; if (k === 'nao_marca') delete novo.marca;
          novo[k] = q.filtros[k];
        });
        // r\u00f3tulos de faixa da busca anterior continuam, a menos que a faixa tenha mudado
        var rot = {}, vin = {};
        Object.keys((anterior.vinculos || {})).forEach(function (k0) {
          var grupo = anterior.vinculos[k0];
          if (grupo.some(function (k) { return q.filtros[k] !== undefined || novo[k] === undefined; })) return;
          grupo.forEach(function (k) { if (anterior.rotulos && k in anterior.rotulos) rot[k] = anterior.rotulos[k]; }); vin[k0] = grupo;
        });
        q.rotulos = Object.assign(rot, q.rotulos || {}); q.vinculos = Object.assign(vin, q.vinculos || {});
        q.filtros = novo; q.tipo = anterior.tipo; q.refinou = true;
        if (q.ordenacao === 'relevancia') q.ordenacao = anterior.ordenacao || 'relevancia';
      }
      // Palavra amb\u00edgua com caracter\u00edstica que s\u00f3 um dos tipos tem ("mesa com 4 cadeiras" = mesa de jantar): escolhe sozinho
      if (q.candidatos && !q.tipo && chavesQ.length) {
        var LUG = { lugares: 'cadeiras', lugares_min: 'cadeiras_min', lugares_max: 'cadeiras_max' }; // "mesa de 6 lugares" = 6 cadeiras
        var candOk = q.candidatos.filter(function (c) { return tiposPorId[c.tipo] && chavesQ.every(function (k) { return cabeNoTipo(k, tiposPorId[c.tipo]) || (c.tipo === 'mesa_jantar' && LUG[k] && cabeNoTipo(LUG[k], tiposPorId[c.tipo])); }); });
        if (candOk.length === 1) {
          q.tipo = candOk[0].tipo; q.candidatos = null; q.palavra_ambigua = null;
          if (q.tipo === 'mesa_jantar') Object.keys(LUG).forEach(function (k) {
            if (q.filtros[k] === undefined) return;
            q.filtros[LUG[k]] = q.filtros[k]; delete q.filtros[k];
            if (q.rotulos && k in q.rotulos) { q.rotulos[LUG[k]] = String(q.rotulos[k]).replace(/^Lugares/, 'Cadeiras'); delete q.rotulos[k]; }
            if (q.vinculos && q.vinculos[k]) { q.vinculos[LUG[k]] = q.vinculos[k].map(function (x) { return LUG[x] || x; }); delete q.vinculos[k]; }
          });
        }
        else if (candOk.length > 1) q.candidatos = candOk;
      }
      // "para TV de 55" sem dizer o m\u00f3vel: pergunta qual (rack, painel, estante, suporte)
      if (paraTv && !q.tipo && !q.candidatos && !nomeTokens.length && q.intencao === 'buscar') {
        var opsTv = ['rack', 'painel', 'estante', 'suporte_tv'].filter(function (tp) { var tq = JSON.parse(JSON.stringify(q)); tq.tipo = tp; return buscar(tq).total_exatos > 0; });
        if (opsTv.length === 1) q.tipo = opsTv[0];
        else if (opsTv.length) { q.candidatos = opsTv.map(function (tp) { return { rotulo: tiposPorId[tp].plural, tipo: tp }; }); q.palavra_ambigua = 'para TV'; }
      }
      if (!q.tipo && !q.candidatos && chavesQ.length && q.intencao === 'buscar' && !nomeTokens.length) {
        var cands = [];
        tax.tipos.forEach(function (td) {
          var ok = chavesQ.every(function (k) { return cabeNoTipo(k, td); });
          if (!ok) return;
          var tq = JSON.parse(JSON.stringify(q)); tq.tipo = td.id;
          if (buscar(tq).total_exatos > 0) cands.push({ rotulo: td.plural, tipo: td.id });
        });
        if (cands.length === 1) { q.tipo = cands[0].tipo; q._tipoPorFiltro = true; }
        else if (cands.length > 1) { q.candidatos = cands.slice(0, 6); q.palavra_ambigua = chips(q).map(function (c) { return c.rotulo; }).join(', '); q._candPorFiltro = true; }
      }
      // Caracter\u00edstica que n\u00e3o existe no tipo pedido ("bicicleta de correr"): n\u00e3o vira filtro, vira "n\u00e3o reconheci"
      if (q.tipo && tiposPorId[q.tipo]) {
        Object.keys(q.filtros).forEach(function (k) {
          if (cabeNoTipo(k, tiposPorId[q.tipo])) return;
          // "ar condicionado inverter": o tipo n\u00e3o tem a caracter\u00edstica na ficha, mas a palavra est\u00e1 no nome dos produtos
          if (BOOLEANOS[k] && q.filtros[k] === true) {
            var palB = norm(ROTULOS[k] || k), cnB = contarNoNome(q.tipo, palB);
            if (cnB.n > 0) {
              if (cnB.n < cnB.total) q.filtros.nome = [].concat(q.filtros.nome || [], [palB]);
              delete q.filtros[k]; if (q.rotulos) delete q.rotulos[k];
              return;
            }
          }
          var cx = {}; cx[k] = q.filtros[k];
          var chx = chips({ filtros: cx })[0];
          q.nao_reconhecidos.push(chx ? chx.rotulo.toLowerCase() : k);
          delete q.filtros[k];
          if (q.rotulos) delete q.rotulos[k];
        });
      }
      if (q.intencao === 'frete' && !q.tipo && anterior && anterior.tipo) { q.tipo = anterior.tipo; q.filtros = anterior.filtros || {}; }
      // Cidade para frete: o que sobrou do texto
      if (q.intencao === 'frete' && !q.cep) {
        var cid = nomeTokens.join(' ').replace(/\b(frete|cep|entrega|entregam|entregar|calcular|calcula|para|pra|em|no|na|de|do|da|o|a|meu|minha)\b/g, ' ').replace(/\s+/g, ' ').trim();
        if (cid.length >= 3) q.cidade = cid;
        q.nao_reconhecidos = [];
      }
      // Gatilho que tamb\u00e9m \u00e9 palavra comum ("carne" = carn\u00ea ou carne): com produto na frase, s\u00f3 vale com sinal de compra
      // ("geladeira no carn\u00ea", "d\u00e1 pra comprar no carn\u00ea?"); "grill para carne" e "air fryer faz carne?" s\u00e3o s\u00f3 busca
      if (q.faq && faqComum && (q.tipo || q.candidatos) && !RX_SINAL_COMPRA.test(t) && !new RegExp('\\b(no|num|pelo|via) ' + esc(achou.g) + '\\b').test(t)) delete q.faq;
      if (q.faq && !q.tipo && !q.candidatos) { q.intencao = 'faq'; q.nao_reconhecidos = []; }
      // S\u00f3 pre\u00e7o, sem produto ("qualquer coisa at\u00e9 200 reais", "tem algo at\u00e9 100?"): as ofertas dentro do pre\u00e7o
      var chavesF = Object.keys(q.filtros);
      if (q.intencao === 'buscar' && !q.tipo && !q.candidatos && !nomeTokens.length && chavesF.length && chavesF.every(function (k) { return k === 'preco_max' || k === 'preco_min'; })) {
        q.intencao = 'ofertas'; if (q.ordenacao === 'relevancia') q.ordenacao = 'maior_desconto';
      }
      if (q.intencao === 'atendente' || q.intencao === 'comparar') q.nao_reconhecidos = [];
      // "preciso de suporte", "suporte t\u00e9cnico", "falar com o suporte": \u00e9 pedido de ajuda, n\u00e3o o produto Suporte para TV
      if (q.tipo === 'suporte_tv' && !Object.keys(q.filtros).length && !/\b(tv|tvs|televis\w*|parede|teto|articulad\w*|fixo|inclinavel|monitor|polegadas?|pol|led|smart)\b|\d/.test(t0) &&
        /\b(preciso|precisando|quero|queria|tecnico|tecnica|falar|chamar|contato|contatar|atendimento|o suporte|do suporte|ao suporte|no suporte|com suporte|de suporte|sac)\b/.test(t0)) return virarSuporte(q, sup, t0);
      // Sem produto na frase: "ajuda", "tenho um problema", "meu pedido", "parou de funcionar" viram atendimento
      if (!q.tipo && !q.candidatos && !Object.keys(q.filtros).length && q.ordenacao === 'relevancia' && (q.intencao === 'buscar' || q.intencao === 'faq' || q.intencao === 'carrinho')) {
        // Com FAQ: s\u00f3 vira atendimento se for relato ("o produto teve defeito"), n\u00e3o pergunta nem palavra solta ("troca")
        var relato = !sup.politica && t0.split(' ').length >= 3;
        if (sup.ajuda || sup.quero || (q.intencao !== 'faq' && (sup.outros || sup.ambiguo)) || (q.intencao === 'faq' && sup.ambiguo && relato)) return virarSuporte(q, sup, t0);
      }
      // Com produto ("minha tv quebrou", "quero trocar meu sof\u00e1"): a interface pergunta se \u00e9 ajuda com a compra ou se quer ver produtos
      if ((sup.ambiguo || sup.quero) && q.tipo && (q.intencao === 'buscar' || q.intencao === 'carrinho') && !sup.politica) q.suporte_possivel = sup.assunto || 'defeito';
      if (q.tipo && (q.intencao === 'buscar' || q.intencao === 'carrinho') && RX_GUIA.test(t)) { var gg = guiaDoTipo(q.tipo); if (gg) { q.guia = gg; q.intencao = 'buscar'; } }
      // "ele \u00e9 inverter?", "\u00e9 bivolt?", "tem controle remoto?": pergunta sobre o produto da conversa (n\u00e3o \u00e9 busca nova)
      // Tipo adivinhado s\u00f3 pela caracter\u00edstica ("bivolt" -> qual produto?) n\u00e3o \u00e9 produto novo: a pergunta \u00e9 sobre o da conversa
      if (pgCedo && pgCedo.modo === 'sim_nao' && (q.intencao === 'buscar' || q.intencao === 'carrinho' || (q.intencao === 'faq' && q.faq === 'garantia')) && (!q.candidatos || q._candPorFiltro)) {
        var explicito = !!q.termo_tipo && !pgCedo.componente;
        var tipoCtxPg = (estado.consulta && estado.consulta.tipo) || (estado.produtoFoco && estado.produtoFoco.p && estado.produtoFoco.p.tipo) || null;
        var fxPg = {}; Object.keys(filtrosDaFrase).forEach(function (k) { if (k !== 'nome') fxPg[k] = filtrosDaFrase[k]; });
        var soMarca = Object.keys(fxPg).length === 1 && fxPg.marca && !pgCedo.pronome;
        var termoPg = tokensDaFrase.concat(filtrosDaFrase.nome || []).filter(function (w) { return !PRONOMES[w] && !neutras[w]; }).join(' ').trim();
        var vocab = palavrasFicha(), termoOk = termoPg && termoPg.split(' ').every(function (w) { return w.length < 3 || vocab[w]; });
        if (q.faq === 'garantia' && !Object.keys(fxPg).length) { var nag = alvosDaPergunta(estado).length; termoPg = 'garantia'; termoOk = nag > 0 && nag <= 3; }
        if ((!explicito || (pgCedo.pronome && q.tipo === tipoCtxPg)) && !soMarca && (Object.keys(fxPg).length || termoOk)) {
          var refino = q.refinou && q.tipo ? JSON.parse(JSON.stringify(q)) : null;
          if (refino) { refino.intencao = 'buscar'; refino.faq = null; }
          var carac = original.replace(/[?!.]+\s*$/, '').trim();
          var mc = /^(?:e |mas |ent\u00e3o |entao |e a\u00ed |e ai |a\u00ed |ai )?(?:(?:o |a )?(?:ele|ela|eles|elas|esse|essa|este|esta|esses|essas|isso|isto|aquele|aquela)(?: [^ ]+){0,2}? )?(?:\u00e9|e|eh|s\u00e3o|sao|seria|tem como|tem|teria|vem com|vem|acompanha|possui|aceita|funciona|serve|cabe|liga|usa|precisa de|precisa)\s+/i.exec(carac);
          if (mc) carac = carac.slice(mc[0].length);
          carac = carac.replace(/\s+(mesmo|n\u00e9|ne|a\u00ed|ai|tamb\u00e9m|tambem|dele|dela|desse|dessa)$/i, '').trim();
          q.pergunta = { modo: 'sim_nao', verbo: pgCedo.verbo, carac: carac, filtros: fxPg, termo: Object.keys(fxPg).length ? '' : termoPg, refino: refino };
          q.intencao = 'pergunta_produto'; q.faq = null; q.nao_reconhecidos = []; q.candidatos = null; q.palavra_ambigua = null;
        }
      }
      return q;
    }

    // ---- avalia\u00e7\u00e3o de filtros ----
    // retorna 'ok' | 'nao' | 'ni' (n\u00e3o informado)
    function avaliar(chave, pedido, p, v) {
      if (chave === 'preco_max') return v.pix <= pedido ? 'ok' : 'nao';
      if (chave === 'preco_min') return v.pix >= pedido ? 'ok' : 'nao';
      if (chave === 'cor') {
        if (!v.cor) return 'ni';
        var cn = norm(v.cor);
        if (pedido.indexOf('|') >= 0) return pedido.split('|').some(function (c) { return cn.indexOf(c) >= 0; }) ? 'ok' : 'nao';
        return pedido.split('+').every(function (c) { return cn.indexOf(c) >= 0; }) ? 'ok' : 'nao';
      }
      if (chave === 'marca') return !p.marca ? 'ni' : (String(pedido).split('|').some(function (m) { return p._marcaK === chaveMarca(m); }) ? 'ok' : 'nao');
      if (chave === 'nome') return [].concat(pedido).every(function (w) { return noNome(p, w); }) ? 'ok' : 'nao';
      if (chave.indexOf('nao_') === 0) { // "que n\u00e3o seja preta", "sem ser Consul", "sem molas ensacadas"
        var bk = chave.slice(4);
        if (bk === 'cor') return v.cor ? (norm(v.cor).indexOf(pedido) >= 0 ? 'nao' : 'ok') : 'ni';
        if (bk === 'marca') return p.marca ? (p._marcaK === chaveMarca(pedido) ? 'nao' : 'ok') : 'ni';
        var a0 = p.a[bk];
        if (a0 === undefined || a0 === null || a0 === '') return 'ni';
        return norm(String(a0)) === norm(String(pedido)) ? 'nao' : 'ok';
      }
      if (FAIXAS[chave]) {
        var atr = FAIXAS[chave][0], lado = FAIXAS[chave][1], val = p.a[atr];
        if (val === undefined || val === null) return 'ni';
        return (lado === 'min' ? val >= pedido : val <= pedido) ? 'ok' : 'nao';
      }
      var a = p.a[chave];
      if (a === undefined || a === null || a === '') return 'ni';
      if (chave === 'voltagem') { if (a === 'Bivolt' || pedido === 'Bivolt') return a === 'Bivolt' ? 'ok' : 'nao'; return (a === pedido || (pedido === '110V' && a === '127V') || (pedido === '127V' && a === '110V')) ? 'ok' : 'nao'; }
      if (chave === 'tv_ate_pol') return a >= pedido ? 'ok' : 'nao';
      if (chave === 'tela_pol' && p.tipo === 'smartphone') return Math.abs(a - pedido) < 0.6 ? 'ok' : 'nao';
      if (APROXIMADOS[chave]) return Math.abs(a - pedido) <= pedido * APROXIMADOS[chave] ? 'ok' : 'nao';
      if (typeof pedido === 'boolean') return a === pedido ? 'ok' : 'nao';
      if (typeof pedido === 'number') return Math.abs(a - pedido) < 0.001 ? 'ok' : 'nao';
      if (String(pedido).indexOf('|') >= 0) return String(pedido).split('|').some(function (x) { return norm(a) === norm(x); }) ? 'ok' : 'nao';
      return norm(a) === norm(pedido) ? 'ok' : 'nao';
    }

    function avaliarProduto(p, filtros) {
      // Para filtros de variante (cor, pre\u00e7o) escolhe a melhor variante
      var chaves = Object.keys(filtros).filter(function (k) { return filtros[k] !== undefined && filtros[k] !== null && filtros[k] !== ''; });
      var melhor = null;
      p.v.forEach(function (v) {
        var estados = {}, nao = 0, ni = 0;
        chaves.forEach(function (k) { var e = avaliar(k, filtros[k], p, v); estados[k] = e; if (e === 'nao') nao++; else if (e === 'ni') ni++; });
        var r = { v: v, estados: estados, nao: nao, ni: ni };
        if (!melhor || nao < melhor.nao || (nao === melhor.nao && ni < melhor.ni) || (nao === melhor.nao && ni === melhor.ni && v.pix < melhor.v.pix)) melhor = r;
      });
      melhor.chaves = chaves;
      return melhor;
    }

    function ordenar(lista, ordenacao, tipo) {
      var dest = (destaques.por_tipo && destaques.por_tipo[tipo]) || [];
      lista.sort(function (x, y) {
        if (ordenacao === 'menor_preco') return x.av.v.pix - y.av.v.pix;
        if (ordenacao === 'maior_preco') return y.av.v.pix - x.av.v.pix;
        if (ordenacao === 'maior_desconto') return (y.av.v.desc - x.av.v.desc) || (x.av.v.pix - y.av.v.pix);
        var dx = dest.indexOf(x.p.v[0].sku) >= 0 ? 1 : 0, dy = dest.indexOf(y.p.v[0].sku) >= 0 ? 1 : 0;
        if (dx !== dy) return dy - dx;
        if (x.pontos !== y.pontos) return (y.pontos || 0) - (x.pontos || 0);
        return (y.av.v.desc - x.av.v.desc) || (x.av.v.pix - y.av.v.pix);
      });
      return lista;
    }

    function descreverDiferenca(p, av, filtros) {
      var partes = [];
      av.chaves.forEach(function (k) {
        var e = av.estados[k];
        if (e === 'ok') return;
        var rot = ROTULOS[k] || ROTULOS[k.replace(/^nao_/, '')] || (FAIXAS[k] && ROTULOS[FAIXAS[k][0]]) || k;
        if (e === 'ni') { partes.push(rot.toLowerCase() + ' n\u00e3o informado'); return; }
        if (k === 'nome') { partes.push('sem "' + [].concat(filtros[k]).join(' ') + '" no nome'); return; }
        if (k.indexOf('nao_') === 0) { var bk = k.slice(4); partes.push(bk === 'cor' ? 'cor ' + (av.v.cor || '\u2014') : bk === 'marca' ? 'marca ' + p.marca : valorFmt(bk, p.a[bk])); return; }
        if (k === 'preco_max' || k === 'preco_min') { partes.push(brl(av.v.pix) + ', ' + (k === 'preco_max' ? 'acima de ' : 'abaixo de ') + brl(filtros[k])); return; }
        if (k === 'cor') { partes.push('cor ' + (av.v.cor || '\u2014') + ', n\u00e3o ' + String(filtros[k]).replace(/\|/g, ' ou ').replace(/\+/g, ' com ')); return; }
        if (FAIXAS[k]) { var atr = FAIXAS[k][0]; partes.push(valorFmt(atr, p.a[atr]) + ', fora da faixa pedida'); return; }
        if (k === 'tv_ate_pol') { partes.push('para TV de at\u00e9 ' + p.a[k] + '", n\u00e3o ' + filtros[k] + '"'); return; }
        if (BOOLEANOS[k]) { partes.push(filtros[k] ? 'sem ' + rot.toLowerCase() : 'com ' + rot.toLowerCase()); return; }
        if (NUM_PLURAL[k]) { partes.push(qtd(k, p.a[k]) + ', n\u00e3o ' + filtros[k]); return; }
        partes.push(valorFmt(k, p.a[k]) + ', n\u00e3o ' + valorFmt(k, filtros[k]));
      });
      return partes.join('; ');
    }

    // ---- busca ----
    function buscar(q) {
      var filtros = q.filtros || {};
      var r = { exatos: [], alternativas: [], combina: [], total_exatos: 0, modo: 'tipo' };
      var base;
      if (q.tipo) {
        base = produtos.filter(function (p) { return p.tipo === q.tipo || p.familia === q.tipo; });
      } else if (q.palavras_nome && q.palavras_nome.length) {
        // Busca pelo nome: todas as palavras precisam estar no nome (ou marca)
        r.modo = 'nome';
        base = produtos.filter(function (p) { return q.palavras_nome.every(function (w) { return noNome(p, w); }); });
      } else if (q.intencao === 'ofertas' || q.intencao === 'mais_vendidos' || q.ordenacao !== 'relevancia' || filtros.marca) {
        r.modo = 'geral'; // "mondial", "produtos da arno": a marca filtra o cat\u00e1logo inteiro
        base = produtos.slice();
      } else {
        return r;
      }
      var ex = [], alt = [];
      base.forEach(function (p) {
        var av = avaliarProduto(p, filtros);
        var item = { p: p, av: av, pontos: av.chaves.length - av.nao - av.ni };
        if (av.nao === 0 && av.ni === 0) ex.push(item);
        else if (av.nao + av.ni <= Math.max(1, Math.ceil(av.chaves.length / 2)) && r.modo === 'tipo') { item.diferenca = descreverDiferenca(p, av, filtros); alt.push(item); }
      });
      if (q.intencao === 'ofertas' || q.intencao === 'mais_vendidos') {
        if (q.intencao === 'mais_vendidos' && destaques.mais_vendidos && destaques.mais_vendidos.length) {
          var mv = destaques.mais_vendidos;
          ex = ex.filter(function (it) { return it.p.v.some(function (v) { return mv.indexOf(v.sku) >= 0; }); });
          ex.sort(function (a, b) { return mv.indexOf(a.p.v[0].sku) - mv.indexOf(b.p.v[0].sku); });
          r.ranking_vendas = true;
        } else {
          ex = ex.filter(function (it) { return it.av.v.desc >= 5; });
          ordenar(ex, 'maior_desconto', q.tipo);
        }
      } else {
        ordenar(ex, q.ordenacao, q.tipo);
      }
      ordenar(alt, 'relevancia', q.tipo);
      r.exatos = travaFinal(ex, filtros);
      r.total_exatos = r.exatos.length;
      r.alternativas = r.exatos.length ? [] : alt.slice(0, (cfg.resultados && cfg.resultados.alternativas) || 3);
      return r;
    }

    // Trava final: reconfere cada card contra o pedido antes de exibir.
    function travaFinal(itens, filtros) {
      return itens.filter(function (it) {
        var av = avaliarProduto(it.p, filtros);
        if (av.nao || av.ni) return false;
        it.av = av;
        return true;
      });
    }

    // ---- descri\u00e7\u00f5es ----
    // Termo para a busca do pr\u00f3prio site (/search?term=): o produto e as caracter\u00edsticas que aparecem no nome dos produtos.
    // Nunca o texto cru do cliente: a busca do site n\u00e3o corrige erro ("geladera") e mistura "at\u00e9 1000" com outros produtos.
    // Parte dos produtos do tipo que t\u00eam a palavra no nome ("estofado" cobre os sof\u00e1s; "sof\u00e1" n\u00e3o aparece no nome deles)
    function cobertura(tipo, termo) {
      var w = norm(termo).replace(/[^a-z0-9]+/g, ' ').trim(), n = 0, tot = 0;
      if (!w) return 0;
      produtos.forEach(function (p) { if (p.tipo !== tipo) return; tot++; if (noNome(p, w)) n++; });
      return tot ? n / tot : 0;
    }
    // Entre os termos do tipo, o que mais aparece no nome dos produtos dele (no empate, o mais espec\u00edfico: "cama box" e n\u00e3o "cama")
    var cacheTermoSite = {};
    function melhorTermoDoTipo(tipo) {
      if (Object.prototype.hasOwnProperty.call(cacheTermoSite, tipo)) return cacheTermoSite[tipo];
      var cands = termos.filter(function (t) { return t.tipo === tipo; }).map(function (t) { return t.termo; });
      cands.push(String(nomeTipo(tipo, false) || '').replace(/\(.*?\)/g, ' ').trim());
      var melhor = null, mc = 0;
      cands.forEach(function (c) {
        if (!c) return;
        var cv = cobertura(tipo, c);
        if (cv > mc + 1e-9 || (cv > 0 && Math.abs(cv - mc) < 1e-9 && melhor && c.length > melhor.length)) { mc = cv; melhor = c; }
      });
      return (cacheTermoSite[tipo] = melhor ? { termo: melhor, cob: mc } : null);
    }
    function termoParaSite(q) {
      if (!q) return '';
      var f = q.filtros || {}, partes = [], base = '';
      if (q.tipo) {
        var tt = q.termo_tipo, mt = melhorTermoDoTipo(q.tipo);
        base = (mt && (!tt || mt.cob >= cobertura(q.tipo, tt))) ? mt.termo : (tt || nomeTipo(q.tipo, false));
      }
      base = String(base || '').replace(/\(.*?\)/g, ' ').trim();
      if (base) partes.push(base);
      if (f.marca) partes.push(String(f.marca).split('|').join(' '));
      if (f.medida_cama) partes.push(String(f.medida_cama).split('|').join(' '));
      if (f.voltagem) partes.push(String(f.voltagem));
      if (f.frost_free === true) partes.push('frost free');
      if (f.inverter === true) partes.push('inverter');
      if (typeof f.bocas === 'number') partes.push(f.bocas + ' bocas');
      if (typeof f.portas === 'number') partes.push(f.portas + ' portas');
      if (typeof f.tela_pol === 'number') partes.push(f.tela_pol + ' polegadas');
      if (f.retratil === true) partes.push('retratil');
      if (f.reclinavel === true) partes.push('reclinavel');
      if (f.espelho === true) partes.push('espelho');
      if (f.nome) partes = partes.concat([].concat(f.nome));
      if (!partes.length && q.palavras_nome && q.palavras_nome.length) partes = q.palavras_nome.slice();
      return partes.join(' ').replace(/\s+/g, ' ').trim();
    }
    function nomeTipo(tipo, plural) {
      var t = tiposPorId[tipo];
      if (t) return plural ? t.plural : t.nome;
      var ct = cat.tipos && cat.tipos[tipo];
      if (ct) return plural ? ct.plural : ct.nome;
      return tipo.replace('outro:', '').replace(/_/g, ' ');
    }
    // Chips do que foi entendido. rotulo = com o nome do filtro (Baymard: em ficha t\u00e9cnica, mostrar o tipo do filtro);
    // natural = peda\u00e7o de frase para "N\u00e3o temos Smart TV de 50 polegadas Mini LED".
    var NUM_PLURAL = { portas: 'portas', gavetas: 'gavetas', bocas: 'bocas', lugares: 'lugares', cadeiras: 'cadeiras', marchas: 'marchas', velocidades: 'velocidades' };
    var NUM_SING = { portas: 'porta', gavetas: 'gaveta', bocas: 'boca', lugares: 'lugar', cadeiras: 'cadeira', marchas: 'marcha', velocidades: 'velocidade' };
    function qtd(k, v) { return v + ' ' + (v === 1 ? NUM_SING[k] : NUM_PLURAL[k]); }
    function chips(q) {
      var out = [], rot = q.rotulos || {};
      if (q.tipo) out.push({ chave: 'tipo', rotulo: nomeTipo(q.tipo, false), natural: '' });
      Object.keys(q.filtros || {}).forEach(function (k) {
        var v = q.filtros[k];
        if (v === undefined || v === null || v === '') return;
        var r, n;
        if (k === 'nome') { var wsn = [].concat(v); r = wsn.map(function (w) { return /\d/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1); }).join(' '); n = wsn.map(function (w) { return /\d/.test(w) ? w.toUpperCase() : w; }).join(' '); }
        else if (k.indexOf('nao_') === 0) {
          var bk = k.slice(4), vf = bk === 'cor' || bk === 'marca' ? String(v) : valorFmt(bk, v);
          if (bk === 'molas' && v === 'Espuma') { r = 'Com molas'; n = 'com molas'; } else { r = 'Exceto ' + vf; n = 'que n\u00e3o seja ' + vf; }
        }
        else if (k === 'tampo') { r = 'Tampo de ' + String(v).toLowerCase(); n = 'com tampo de ' + String(v).toLowerCase(); }
        else if (k === 'preco_max') { r = 'At\u00e9 ' + brl(v); n = 'at\u00e9 ' + brl(v); }
        else if (k === 'preco_min') { r = 'A partir de ' + brl(v); n = 'a partir de ' + brl(v); }
        else if (k === 'cor') { var vc = String(v).replace(/\|/g, ' ou ').replace(/\+/g, ' com '); r = 'Cor: ' + vc; n = 'na cor ' + vc; }
        else if (k === 'tela_pol') { r = 'Tela: ' + v + '"'; n = 'de ' + v + ' polegadas'; }
        else if (k === 'tv_ate_pol') { r = 'Para TV de at\u00e9 ' + v + '"'; n = 'para TV de ' + v + ' polegadas'; }
        else if (k === 'marca') { var vm = String(v).replace(/\|/g, ' ou '); r = 'Marca: ' + vm; n = 'da marca ' + vm; }
        else if (k === 'voltagem') { r = 'Voltagem: ' + v; n = v; }
        else if (k === 'medida_cama') { r = 'Medida: ' + String(v).replace(/\|/g, ' ou '); n = String(v).replace(/\|/g, ' ou '); }
        else if (k === 'aro') { r = 'Aro ' + v; n = 'aro ' + v; }
        else if (NUM_PLURAL[k]) { r = v === 0 && k === 'cadeiras' ? 'S\u00f3 a mesa' : (v === 0 && k === 'marchas' ? 'Sem marchas' : qtd(k, v)); n = 'com ' + r.toLowerCase(); }
        else if (FAIXAS[k]) { var atr = FAIXAS[k][0], lado = FAIXAS[k][1] === 'min' ? 'a partir de ' : 'at\u00e9 '; r = (ROTULOS[atr] || atr) + ': ' + lado + valorFmt(atr, v); n = 'com ' + (ROTULOS[atr] || atr).toLowerCase() + ' ' + lado + valorFmt(atr, v); }
        else if (BOOLEANOS[k]) { r = (v ? 'Com ' : 'Sem ') + (ROTULOS[k] || k).toLowerCase(); if (k === 'frost_free' || k === 'inverter') r = v ? (ROTULOS[k]) : 'Sem ' + ROTULOS[k].toLowerCase(); if (k === 'retratil' || k === 'reclinavel') r = v ? ROTULOS[k] : 'N\u00e3o ' + ROTULOS[k].toLowerCase(); n = r.toLowerCase(); }
        else if (APROXIMADOS[k]) { r = (ROTULOS[k] || k) + ': \u2248 ' + valorFmt(k, v); n = 'de cerca de ' + valorFmt(k, v); }
        else if (k === 'tecnologia' || k === 'resolucao' || k === 'sistema' || k === 'molas' || /^tipo_/.test(k) || k === 'publico') { r = String(v); n = String(v); }
        else { r = valorFmt(k, v) + ' ' + (ROTULOS[k] || k).toLowerCase(); n = r; }
        if (rot[k] === '') return;
        if (rot[k]) { r = rot[k]; n = /^R\$/.test(rot[k]) ? 'de ' + rot[k] : 'com ' + rot[k].charAt(0).toLowerCase() + rot[k].slice(1).replace(': ', ' de '); }
        out.push({ chave: k, rotulo: r, natural: n, junto: (q.vinculos && q.vinculos[k]) || [k] });
      });
      return out;
    }
    function descreverPedido(q) {
      var cs = chips(q);
      if (!cs.length) return q.palavras_nome && q.palavras_nome.length ? '"' + q.palavras_nome.join(' ') + '"' : 'isso';
      var tipo = q.tipo ? nomeTipo(q.tipo, false) : 'produto';
      var resto = cs.filter(function (c) { return c.chave !== 'tipo'; }).map(function (c) { return c.natural; });
      return (tipo + ' ' + resto.join(' ')).trim();
    }

    // ---- refinamentos (chips com contagem, ex.: "2 ou 3 portas (8)") ----
    // S\u00f3 oferece op\u00e7\u00f5es que levam a pelo menos 1 produto e que realmente estreitam a lista.
    var ENUMS = ['medida_cama', 'tecnologia', 'resolucao', 'sistema', 'molas', 'tipo_fogao', 'tipo_ventilador', 'tipo_lavadora', 'tipo_bebedouro', 'tipo_ferro', 'publico', 'voltagem', 'portas', 'bocas', 'lugares', 'cadeiras', 'aro', 'gavetas'];
    function jaFiltrado(filtros, atr) {
      return Object.keys(filtros || {}).some(function (k) { return k === atr || (FAIXAS[k] && FAIXAS[k][0] === atr); });
    }
    function arred(v) {
      var passo = v < 300 ? 50 : v < 1000 ? 100 : v < 3000 ? 250 : v < 10000 ? 500 : 1000;
      return Math.max(passo, Math.round(v / passo) * passo);
    }
    function refinamentos(q, r) {
      var base = (r && r.exatos) || [];
      var N = base.length;
      if (N < 3) return [];
      var filtros = q.filtros || {};
      var t = q.tipo && tiposPorId[q.tipo];
      function contar(extra) {
        var f = {}; Object.keys(filtros).forEach(function (k) { f[k] = filtros[k]; }); Object.keys(extra).forEach(function (k) { f[k] = extra[k]; });
        var n = 0;
        base.forEach(function (it) { var av = avaliarProduto(it.p, f); if (!av.nao && !av.ni) n++; });
        return n;
      }
      function opcao(rotulo, extra) { var n = contar(extra); return n > 0 && n < N ? { rotulo: rotulo, filtros: extra, n: n } : null; }
      var grupos = [];
      // 0) fam\u00edlia: qual produto? (a categoria final de cada item, ex.: Escova secadora, Prancha, Secador)
      if (q.tipo && membrosDe[q.tipo]) {
        var porTipo = {};
        base.forEach(function (it) { if (it.p.tipo !== q.tipo) porTipo[it.p.tipo] = (porTipo[it.p.tipo] || 0) + 1; });
        var opsT = Object.keys(porTipo).filter(function (id) { return porTipo[id] < N; }).sort(function (x, y) { return porTipo[y] - porTipo[x]; })
          .map(function (id) { return { rotulo: nomeTipo(id, false), tipo: id, filtros: {}, n: porTipo[id] }; });
        if (opsT.length >= 2) grupos.push({ chave: 'tipo', titulo: 'Qual produto?', opcoes: opsT, peso: 120 });
      }
      // 1) pergunta-guia da categoria (ex.: Quantas portas?)
      if (t && t.guia && !jaFiltrado(filtros, t.guia.atributo)) {
        var ops = t.guia.opcoes.map(function (o) { return opcao(o[0], o[1]); }).filter(Boolean);
        if (ops.length >= 2) grupos.push({ chave: t.guia.atributo, titulo: t.guia.pergunta, opcoes: ops, peso: 100 });
      }
      // 2) pre\u00e7o em tr\u00eas faixas
      if (!filtros.preco_max && !filtros.preco_min && N >= 4) {
        var precos = base.map(function (it) { return it.av.v.pix; }).sort(function (a, b) { return a - b; });
        var a = arred(precos[Math.floor(N / 3)]), b = arred(precos[Math.floor(2 * N / 3)]);
        var opsP = [];
        if (a < b) {
          opsP = [opcao('At\u00e9 ' + brl(a).replace(',00', ''), { preco_max: a }), opcao(brl(a).replace(',00', '') + ' a ' + brl(b).replace(',00', ''), { preco_min: a, preco_max: b }), opcao('Acima de ' + brl(b).replace(',00', ''), { preco_min: b })];
        } else {
          opsP = [opcao('At\u00e9 ' + brl(a).replace(',00', ''), { preco_max: a }), opcao('Acima de ' + brl(a).replace(',00', ''), { preco_min: a })];
        }
        opsP = opsP.filter(Boolean);
        if (opsP.length >= 2) grupos.push({ chave: 'preco', titulo: 'Faixa de pre\u00e7o', opcoes: opsP, peso: 80 });
      }
      // 3) atributos de valores fixos (medida, tecnologia, voltagem, n\u00famero de portas...)
      var attrsTipo = t ? t.atributos : [];
      ENUMS.forEach(function (atr) {
        if (attrsTipo.indexOf(atr) < 0 || jaFiltrado(filtros, atr) || (t && t.guia && t.guia.atributo === atr)) return;
        var valores = {};
        base.forEach(function (it) { var v = it.p.a[atr]; if (v !== undefined && v !== null && v !== '') valores[v] = 1; });
        var lista = Object.keys(valores);
        if (lista.length < 2 || lista.length > 7) return;
        if (typeof base[0].p.a[atr] === 'number' || /^\d+$/.test(lista[0])) lista.sort(function (x, y) { return x - y; });
        var opsE = lista.map(function (v) {
          var val = /^\d+(\.\d+)?$/.test(v) ? Number(v) : v;
          var ext = {}; ext[atr] = val;
          var cq = chips({ filtros: ext })[0];
          return opcao(cq ? cq.rotulo.replace(/^(Medida|Voltagem): /, '') : String(v), ext);
        }).filter(Boolean);
        if (atr === 'voltagem') opsE = opsE.filter(function (o) { return o.filtros.voltagem !== 'Bivolt' || true; });
        if (opsE.length >= 2) grupos.push({ chave: atr, titulo: ROTULOS[atr] || atr, opcoes: opsE, peso: 60 - opsE.length });
      });
      // 4) sim/n\u00e3o (espelho, frost free, retr\u00e1til...)
      var boolOps = [];
      ['espelho', 'porta_correr', 'frost_free', 'inverter', 'retratil', 'reclinavel', 'acendimento'].forEach(function (atr) {
        if (attrsTipo.indexOf(atr) < 0 || filtros[atr] !== undefined) return;
        var ext = {}; ext[atr] = true;
        var o = opcao(chips({ filtros: ext })[0].rotulo, ext);
        if (o) boolOps.push(o);
      });
      if (boolOps.length) grupos.push({ chave: 'extras', titulo: 'Caracter\u00edsticas', opcoes: boolOps, peso: 50 });
      // 5) marca
      if (!filtros.marca) {
        var marcasR = {}, nomeMarca = {};
        base.forEach(function (it) { if (it.p.marca) { var km = it.p._marcaK; if (!marcasR[km]) nomeMarca[km] = grafiaMarca[km] || it.p.marca; marcasR[km] = (marcasR[km] || 0) + 1; } });
        var ml = Object.keys(marcasR).sort(function (x, y) { return marcasR[y] - marcasR[x]; }).map(function (km) { return nomeMarca[km]; });
        if (ml.length >= 2 && ml.length <= 10) {
          var opsM = ml.slice(0, 5).map(function (m) { return opcao(m, { marca: m }); }).filter(Boolean);
          if (opsM.length >= 2) grupos.push({ chave: 'marca', titulo: 'Marca', opcoes: opsM, peso: 40 });
        }
      }
      // 6) cor
      if (!filtros.cor) {
        var contCor = {};
        base.forEach(function (it) {
          var vistas = {};
          it.p.v.forEach(function (v) { var cn = norm(v.cor); CORES_BASE.forEach(function (c) { if (cn.indexOf(c) >= 0) vistas[c] = 1; }); });
          Object.keys(vistas).forEach(function (c) { contCor[c] = (contCor[c] || 0) + 1; });
        });
        var cl = Object.keys(contCor).sort(function (x, y) { return contCor[y] - contCor[x]; }).slice(0, 5);
        var opsC = cl.map(function (c) { return opcao(c.charAt(0).toUpperCase() + c.slice(1), { cor: c }); }).filter(Boolean);
        if (opsC.length >= 2) grupos.push({ chave: 'cor', titulo: 'Cor', opcoes: opsC, peso: 30 });
      }
      grupos.sort(function (x, y) { return y.peso - x.peso; });
      return grupos;
    }

    // ---- "Combina com": s\u00f3 depois de colocar no carrinho, e s\u00f3 com compatibilidade confirmada ----
    function regraCompat(p, tc) {
      var td = tiposPorId[tc] || { atributos: [] };
      var precisaMedida = td.atributos.indexOf('medida_cama') >= 0 && ['capa_colchao', 'cabeceira', 'colchao', 'base_box', 'cama_box'].indexOf(tc) >= 0;
      if (precisaMedida) {
        var med = p.a.medida_cama || (p.tipo === 'berco' ? 'Ber\u00e7o' : null);
        if (!med) return null;
        return { filtros: { medida_cama: med }, motivo: 'Medida ' + med };
      }
      if (p.tipo === 'smart_tv' && (tc === 'rack' || tc === 'painel' || tc === 'estante')) {
        if (!p.a.tela_pol) return null;
        return { filtros: { tv_min: p.a.tela_pol }, motivo: 'Para TV de ' + p.a.tela_pol + '"' };
      }
      if (p.tipo === 'smart_tv' && tc === 'suporte_tv') {
        if (!p.a.tela_pol) return null;
        return { filtros: { tv_min: p.a.tela_pol, tvmin_max: p.a.tela_pol }, motivo: 'Para TV de ' + p.a.tela_pol + '"' };
      }
      if ((p.tipo === 'rack' || p.tipo === 'painel' || p.tipo === 'estante') && tc === 'smart_tv') {
        if (!p.a.tv_ate_pol) return null;
        return { filtros: { tela_max: p.a.tv_ate_pol }, motivo: 'Cabe no m\u00f3vel (at\u00e9 ' + p.a.tv_ate_pol + '")' };
      }
      if (p.tipo === 'cooktop' && tc === 'balcao_cozinha') return { filtros: {}, teste: function (c) { return /cooktop/.test(norm(c.cat + ' ' + c.nome)); }, motivo: 'Balc\u00e3o para cooktop' };
      if (td.atributos.indexOf('medida_cama') >= 0 || ['rack', 'painel', 'estante', 'suporte_tv', 'smart_tv'].indexOf(tc) >= 0) return null;
      return { filtros: {}, motivo: '' };
    }
    // noCarrinho = produtos que o cliente j\u00e1 colocou no carrinho pelo chat (inclui o que acabou de entrar).
    // N\u00e3o sugere de novo um tipo que ele j\u00e1 tem (j\u00e1 escolheu a TV? o rack n\u00e3o sugere outra TV),
    // nem o que o produto j\u00e1 inclui ("Rack com Painel" n\u00e3o sugere painel; cama box j\u00e1 tem base e colch\u00e3o).
    var COBRE = { cama_box: ['base_box', 'colchao'] };
    function combinaCom(p, max, noCarrinho) {
      var t = tiposPorId[p.tipo];
      if (!t || !t.combina) return [];
      var tem = {}, ids = {}, nomes = [];
      [p].concat(noCarrinho || []).forEach(function (c) {
        tem[c.tipo] = 1; if (c.familia) tem[c.familia] = 1;
        (COBRE[c.tipo] || []).forEach(function (x) { tem[x] = 1; });
        ids[c.id] = 1; nomes.push(' ' + (c._nome || norm(c.nome)) + ' ');
      });
      var out = [];
      t.combina.forEach(function (tc) {
        if (tem[tc]) return;
        var td = tiposPorId[tc], termo = td && td.termos && td.termos[0] ? norm(td.termos[0]) : '';
        if (termo && nomes.some(function (n) { return n.indexOf(' ' + termo + ' ') >= 0; })) return;
        var regra = regraCompat(p, tc);
        if (!regra) return;
        var cand = produtos.filter(function (c) {
          if (c.tipo !== tc || ids[c.id]) return false;
          if (regra.teste && !regra.teste(c)) return false;
          var av = avaliarProduto(c, regra.filtros);
          return !av.nao && !av.ni;
        });
        cand.sort(function (a, b) { return (b.v[0].desc - a.v[0].desc) || (a.v[0].pix - b.v[0].pix); });
        if (cand[0]) out.push({ p: cand[0], av: avaliarProduto(cand[0], regra.filtros), motivo: regra.motivo });
      });
      return out.slice(0, max || 3);
    }

    // ---- compatibilidade entre dois produtos escolhidos (aviso no carrinho) ----
    // S\u00f3 onde h\u00e1 medida que precisa bater: cama/colch\u00e3o/cabeceira/capa (medida) e TV x m\u00f3vel/suporte (polegadas).
    // Retorna null quando n\u00e3o h\u00e1 rela\u00e7\u00e3o ou falta informa\u00e7\u00e3o (nesse caso o chat n\u00e3o afirma nada).
    var GRUPO_CAMA = ['cama_box', 'colchao', 'base_box', 'cabeceira', 'capa_colchao'];
    var MOVEIS_TV = ['rack', 'painel', 'estante'];
    function compatibilidade(a, b) {
      if (!a || !b || a.id === b.id) return null;
      if (GRUPO_CAMA.indexOf(a.tipo) >= 0 && GRUPO_CAMA.indexOf(b.tipo) >= 0 && a.tipo !== b.tipo) {
        var ma = a.a.medida_cama, mb = b.a.medida_cama;
        if (!ma || !mb) return null;
        return ma === mb ? { ok: true, motivo: 'mesma medida: ' + ma } : { ok: false, motivo: 'medidas diferentes: ' + ma + ' e ' + mb };
      }
      var tv = a.tipo === 'smart_tv' ? a : (b.tipo === 'smart_tv' ? b : null);
      if (!tv || !tv.a.tela_pol) return null;
      var m = tv === a ? b : a, pol = tv.a.tela_pol;
      if (MOVEIS_TV.indexOf(m.tipo) >= 0 && m.a.tv_ate_pol) {
        return pol <= m.a.tv_ate_pol ? { ok: true, motivo: 'TV de ' + pol + '" num m\u00f3vel para TVs de at\u00e9 ' + m.a.tv_ate_pol + '"' } : { ok: false, motivo: 'a TV tem ' + pol + '" e o m\u00f3vel \u00e9 para TVs de at\u00e9 ' + m.a.tv_ate_pol + '"' };
      }
      if (m.tipo === 'suporte_tv' && m.a.tv_ate_pol) {
        var min = m.a.tv_min_pol || 0, faixa = (min ? 'de ' + min + '" a ' : 'at\u00e9 ') + m.a.tv_ate_pol + '"';
        return pol >= min && pol <= m.a.tv_ate_pol ? { ok: true, motivo: 'TV de ' + pol + '" num suporte para TVs ' + faixa } : { ok: false, motivo: 'a TV tem ' + pol + '" e o suporte \u00e9 para TVs ' + faixa };
      }
      return null;
    }

    // ---- parecidos (para "comparar com parecidos" na p\u00e1gina do produto) ----
    function similares(p, max) {
      var cand = produtos.filter(function (c) {
        if (c.tipo !== p.tipo || c.id === p.id) return false;
        if (p.a.medida_cama && c.a.medida_cama !== p.a.medida_cama) return false;
        if (p.a.tela_pol && (!c.a.tela_pol || Math.abs(c.a.tela_pol - p.a.tela_pol) > 7)) return false;
        if (p.a.capacidade_litros && c.a.capacidade_litros && Math.abs(c.a.capacidade_litros - p.a.capacidade_litros) > p.a.capacidade_litros * 0.2) return false;
        if (p.a.bocas && c.a.bocas && c.a.bocas !== p.a.bocas) return false;
        return true;
      });
      var ref = p.v[0].pix;
      cand.sort(function (a, b) { return Math.abs(a.v[0].pix - ref) - Math.abs(b.v[0].pix - ref); });
      return cand.slice(0, max || 2);
    }

    // Aplica o r\u00f3tulo de um chip de refinamento: uma faixa com 2 chaves (ex.: portas_min + portas_max) vira um chip s\u00f3
    function aplicarRotulo(q, op) {
      if (op.tipo) { q.tipo = op.tipo; }
      var ks = Object.keys(op.filtros || {});
      if (!ks.length) return q;
      q.rotulos = q.rotulos || {}; q.vinculos = q.vinculos || {};
      ks.forEach(function (k, i) { q.rotulos[k] = i === 0 ? op.rotulo : ''; });
      q.vinculos[ks[0]] = ks;
      return q;
    }

    // ---- sugest\u00f5es enquanto digita (j\u00e1 com a corre\u00e7\u00e3o de digita\u00e7\u00e3o) ----
    function sugerirDigitacao(texto, estado) {
      var t = norm(texto);
      if (t.length < 3) return [];
      var out = [];
      var q = entender(texto, {});
      if (q.tipo && q.intencao === 'buscar') {
        var r = buscar(q);
        if (r.total_exatos) out.push({ texto: descreverPedido(q), consulta: q, n: r.total_exatos, corrigido: q.correcoes.length > 0 });
        var gs = refinamentos(q, r);
        if (gs[0]) gs[0].opcoes.slice(0, 3).forEach(function (op) {
          var nq = JSON.parse(JSON.stringify(q)); Object.keys(op.filtros).forEach(function (k) { nq.filtros[k] = op.filtros[k]; });
          aplicarRotulo(nq, op);
          out.push({ texto: descreverPedido(nq), consulta: nq, n: op.n });
        });
        return out.slice(0, 4);
      }
      var ult = t.split(' ').pop();
      if (ult.length >= 2) {
        var vistos = {};
        tax.tipos.forEach(function (td) {
          if (vistos[td.id]) return;
          var hit = norm(td.nome).indexOf(ult) === 0 || td.termos.some(function (w) { return norm(w).indexOf(ult) === 0; });
          if (!hit) return;
          var tq = { intencao: 'buscar', tipo: td.id, filtros: {}, ordenacao: 'relevancia', nao_reconhecidos: [], correcoes: [], texto: td.nome };
          var n = buscar(tq).total_exatos;
          if (n) { vistos[td.id] = 1; out.push({ texto: td.nome, consulta: tq, n: n }); }
        });
        out.sort(function (a, b) { return b.n - a.n; });
      }
      return out.slice(0, 4);
    }

    // ---- FAQ ----
    function responderFaq(id) {
      for (var i = 0; i < faq.length; i++) if (faq[i].id === id) return faq[i];
      return null;
    }

    // ---- ficha para compara\u00e7\u00e3o ----
    function atributosVisiveis(p, max) {
      var t = tiposPorId[p.tipo];
      var ordem = (t && t.atributos) || Object.keys(p.a);
      var out = [];
      ordem.forEach(function (k) {
        if (k === 'marca') return;
        var v = p.a[k];
        if (v === undefined || v === null || v === '' || v === false) return;
        out.push({ chave: k, rotulo: ROTULOS[k] || k, valor: valorFmt(k, v) });
      });
      return max ? out.slice(0, max) : out;
    }

    return {
      entender: entender, buscar: buscar, chips: chips, descreverPedido: descreverPedido, nomeTipo: nomeTipo, termoParaSite: termoParaSite, responderFaq: responderFaq, acharGlossario: acharGlossario,
      atributosVisiveis: atributosVisiveis, avaliarProduto: avaliarProduto, travaFinal: travaFinal, produto: function (id) { return porId[id]; },
      refinamentos: refinamentos, aplicarRotulo: aplicarRotulo, combinaCom: combinaCom, compatibilidade: compatibilidade, similares: similares, sugerirDigitacao: sugerirDigitacao, corrigirPalavra: corrigirPalavra, fonetica: fonetica,
      tipos: tiposPorId, produtos: produtos, brl: brl, norm: norm, responderPergunta: responderPergunta, alvosDaPergunta: alvosDaPergunta, VERBO_PLURAL: VERBO_PLURAL, preencher: preencher, sortear: sortear, ROTULOS: ROTULOS, valorFmt: valorFmt, atributoDoFiltro: atributoDoFiltro
    };
  }

  var API = { criar: criar, norm: norm, brl: brl };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.MotorAssistente = API;
})(typeof self !== 'undefined' ? self : this);

/* Montador do cat\u00e1logo dentro do chat (Assistente Loj\u00e3o).
 * L\u00ea o feed Google Shopping do pr\u00f3prio site (/xml/google-shopping) no navegador do cliente e monta o mesmo
 * cat\u00e1logo que gerador/gerar_catalogo.py montava (mesmas regras, mesmos atributos). \u00c9 uma tradu\u00e7\u00e3o linha a linha
 * do gerador em Python: qualquer mudan\u00e7a de regra deve ser feita nos dois e conferida com testes/comparar_catalogo.js.
 * Sem IA e sem adivinhar: atributo que n\u00e3o for encontrado fica ausente. */
(function (raiz) {
  'use strict';

  var G = 'http://base.google.com/ns/1.0';

  // ---------- utilidades com o mesmo comportamento do Python ----------
  // Espa\u00e7os que o Python considera em \s e strip() (str.isspace)
  var PYWS = '\\t\\n\\x0b\\x0c\\r\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000';
  var RX_WS = new RegExp('[' + PYWS + ']+', 'g');
  var RX_STRIP = new RegExp('^[' + PYWS + ']+|[' + PYWS + ']+$', 'g');
  function strip(s) { return String(s).replace(RX_STRIP, ''); }
  function nchars(s) { return Array.from(s).length; }
  function fatiar(s, n) { var a = Array.from(s); return a.length > n ? a.slice(0, n).join('') : s; }

  // Regex com \b e \w do Python (letras acentuadas, \u00ba, \u00aa contam como letra)
  var W = '[\\p{L}\\p{N}_]';
  var B = '(?:(?<=' + W + ')(?!' + W + ')|(?<!' + W + ')(?=' + W + '))';
  var cacheRx = {};
  function R(src, flags) {
    var k = (flags || '') + '\u0000' + src;
    if (!cacheRx[k]) cacheRx[k] = new RegExp(src.replace(/\\b/g, B).replace(/\\w/g, W), 'u' + (flags || ''));
    return cacheRx[k];
  }
  function busca(src, texto, flags) { return texto ? R(src, flags).exec(texto) : null; }
  function achaTodos(src, texto, flags) {
    var rx = R(src, 'g' + (flags || '')), out = [], m;
    rx.lastIndex = 0;
    while ((m = rx.exec(texto))) { out.push(m[1]); if (m.index === rx.lastIndex) rx.lastIndex++; }
    return out;
  }

  function norm(texto) {
    if (!texto) return '';
    var t = String(texto).toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, '');
    return strip(t.replace(RX_WS, ' '));
  }

  var ENT = { nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ordm: '\u00ba', ordf: '\u00aa', deg: '\u00b0', sup2: '\u00b2', sup3: '\u00b3',
    middot: '\u00b7', bull: '\u2022', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d',
    laquo: '\u00ab', raquo: '\u00bb', times: '\u00d7', reg: '\u00ae', copy: '\u00a9', trade: '\u2122', euro: '\u20ac', frac12: '\u00bd', frac14: '\u00bc', frac34: '\u00be',
    aacute: '\u00e1', eacute: '\u00e9', iacute: '\u00ed', oacute: '\u00f3', uacute: '\u00fa', Aacute: '\u00c1', Eacute: '\u00c9', Iacute: '\u00cd', Oacute: '\u00d3', Uacute: '\u00da',
    agrave: '\u00e0', Agrave: '\u00c0', acirc: '\u00e2', ecirc: '\u00ea', ocirc: '\u00f4', Acirc: '\u00c2', Ecirc: '\u00ca', Ocirc: '\u00d4', atilde: '\u00e3', otilde: '\u00f5',
    Atilde: '\u00c3', Otilde: '\u00d5', ccedil: '\u00e7', Ccedil: '\u00c7', uuml: '\u00fc', Uuml: '\u00dc', ntilde: '\u00f1', Ntilde: '\u00d1', shy: '\u00ad', zwj: '\u200d', zwnj: '\u200c' };
  // html.unescape do Python: entidades com nome e num\u00e9ricas (&#233; &#xe9;)
  function unescapeHtml(s) {
    if (s.indexOf('&') < 0) return s;
    return s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, function (m, e) {
      if (e[0] === '#') {
        var n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        if (!n || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return '\ufffd';
        if (n >= 0x80 && n <= 0x9f) { var cp = [0x20ac, 0x81, 0x201a, 0x192, 0x201e, 0x2026, 0x2020, 0x2021, 0x2c6, 0x2030, 0x160, 0x2039, 0x152, 0x8d, 0x17d, 0x8f, 0x90, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x2dc, 0x2122, 0x161, 0x203a, 0x153, 0x9d, 0x17e, 0x178]; n = cp[n - 0x80]; }
        return String.fromCodePoint(n);
      }
      return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : m;
    });
  }

  function limparHtml(texto) {
    if (!texto) return '';
    var t = unescapeHtml(texto);
    t = t.replace(/<\s*br\s*\/?\s*>/gi, '\n');
    t = t.replace(/<\/\s*(p|div|li|tr)\s*>/gi, '\n');
    t = t.replace(/<[^>]+>/g, ' ');
    t = t.replace(/&?#\d{3,5};/g, ' ');
    t = t.replace(/\u00a0/g, ' ');
    return t.split('\n').map(function (l) { return strip(l.replace(/[ \t]+/g, ' ')); }).filter(Boolean).join('\n');
  }

  var RE_PAR = /^([A-Za-z\u00c0-\u00fa][^:\n]{1,45}?)[\s]*:[\s]*([^\n]+)$/u;
  var RE_PAR_SEM = /^(N[\u00bao\u00b0]\s*de\s*Portas)\s*(\d[^\n]*)$/iu;
  function parsearFicha(textoLimpo) {
    var pares = [], intro = [];
    textoLimpo.split('\n').forEach(function (linha) {
      var m = RE_PAR.exec(linha) || RE_PAR_SEM.exec(linha);
      if (m && nchars(strip(m[2])) <= 120) {
        var chave = strip(m[1]).replace(/:+$/, ''), valor = strip(m[2]);
        if (['caracteristicas', 'especificacoes', 'dimensoes do produto', 'dimensoes'].indexOf(norm(chave)) >= 0) return;
        pares.push([chave, valor]);
      } else if (!pares.length && intro.length < 3 && nchars(linha) > 25) intro.push(linha);
    });
    return { pares: pares, intro: intro.join(' ') };
  }
  // Dicion\u00e1rio chave normalizada -> valor (primeira ocorr\u00eancia), na ordem em que aparece (como dict do Python)
  function fichaDict(pares) {
    var d = new Map();
    pares.forEach(function (kv) { var nk = norm(kv[0]); if (!d.has(nk)) d.set(nk, kv[1]); });
    return d;
  }
  function num(texto) {
    if (texto === null || texto === undefined) return null;
    var t = strip(strip(String(texto)).replace(/R\$/g, '').replace(/BRL/g, ''));
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    else if (t.indexOf(',') >= 0 && t.indexOf('.') < 0) t = t.replace(/,/g, '.');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return null;
    return Number(t);
  }
  // round() do Python (empate vai para o par)
  function pyRound(x) {
    var f = Math.floor(x), d = x - f;
    if (d === 0.5) return f % 2 === 0 ? f : f + 1;
    return Math.round(x);
  }
  function pyRound1(x) {
    var k = x * 20;
    if (Number.isInteger(k) && k % 2 !== 0) { var m = (k - 1) / 2; return (m % 2 === 0 ? m : m + 1) / 10; }
    return Number(x.toFixed(1));
  }

  // ---------- taxonomia (gerador/taxonomia.py) ----------
  var GENERICOS = ['eletroportateis', 'eletroportatil', 'eletrodomesticos', 'eletronicos', 'moveis', 'cozinha', 'acessorios', 'outros', 'diversos',
    'utilidades domesticas', 'esporte e lazer', 'telefonia', 'informatica', 'limpeza', 'climatizacao', 'beleza e saude', 'beleza',
    'cama mesa e banho', 'ferramentas', 'ofertas', 'promocao', 'promocoes', 'lancamentos', 'novidades', 'sala de estar', 'quarto',
    'sala de jantar', 'escritorio', 'area de servico', 'camping', 'audio', 'smartphones', 'bases'];
  function slug(texto) { return norm(texto).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }

  function Taxonomia(dados) {
    var self = this;
    this.tipos = dados.tipos;
    this.porId = {};
    this.tipos.forEach(function (t) { self.porId[t.id] = t; });
    this.familias = {};
    this.tipos.forEach(function (t) { if (t.familia) self.familias[t.familia] = true; });
    this.membros = {};
    Object.keys(this.familias).forEach(function (f) { self.membros[f] = self.tipos.filter(function (t) { return t.familia === f; }).map(function (t) { return t.id; }); });
    this.regras = [];
    this.tipos.forEach(function (t) { t.categorias.forEach(function (p) { self.regras.push([R(p, 'i'), t.id]); }); });
    var termos = [];
    this.tipos.forEach(function (t) {
      if (self.familias[t.id]) return;
      (t.termos || []).forEach(function (w) { var wn = norm(w); if (nchars(wn) >= 3) termos.push([wn, t.id]); });
    });
    // sorted(key=-len) do Python \u00e9 est\u00e1vel: empates mant\u00eam a ordem
    this.termosTitulo = termos.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return (nchars(b[0][0]) - nchars(a[0][0])) || (a[1] - b[1]); }).map(function (x) { return x[0]; });
    this.nomesOutros = {};
  }
  Taxonomia.prototype.familia = function (id) { var t = this.porId[id]; return t ? (t.familia || null) : null; };
  Taxonomia.prototype.peloTitulo = function (titulo, permitidos) {
    var tn = norm(titulo);
    for (var i = 0; i < this.termosTitulo.length; i++) {
      var termo = this.termosTitulo[i][0], tipo = this.termosTitulo[i][1];
      if (permitidos && permitidos.indexOf(tipo) < 0) continue;
      if (tn === termo || tn.indexOf(termo + ' ') === 0) return tipo;
    }
    return null;
  };
  Taxonomia.categoriaFinal = function (categoria) {
    var partes = (categoria || '').split('>').map(strip).filter(Boolean);
    for (var i = partes.length - 1; i >= 0; i--) if (GENERICOS.indexOf(norm(partes[i])) < 0) return partes[i];
    return partes.length ? partes[partes.length - 1] : '';
  };
  Taxonomia.prototype.classificar = function (categoria, titulo) {
    var self = this, cat = norm(categoria), achados = [];
    this.regras.forEach(function (r) { r[0].lastIndex = 0; if (r[0].test(cat) && achados.indexOf(r[1]) < 0) achados.push(r[1]); });
    var especificos = achados.filter(function (t) { return !self.familias[t]; });
    if (especificos.length) {
      var tipo = especificos[0], fam = this.familia(tipo);
      if (fam) { var irmao = this.peloTitulo(titulo, this.membros[fam]); if (irmao) return irmao; }
      return tipo;
    }
    if (achados.length) { var f = achados[0]; return this.peloTitulo(titulo, this.membros[f] || []) || f; }
    var pt = this.peloTitulo(titulo);
    if (pt) return pt;
    var final = Taxonomia.categoriaFinal(categoria);
    if (!final) return 'outro:sem_categoria';
    var id = 'outro:' + slug(final);
    this.nomesOutros[id] = final;
    return id;
  };
  Taxonomia.prototype.nome = function (id, plural) {
    var t = this.porId[id];
    if (t) return plural ? t.plural : t.nome;
    if (this.nomesOutros[id]) return this.nomesOutros[id];
    var s = id.replace('outro:', '').replace(/_/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  };
  Taxonomia.prototype.atributos = function (id) { var t = this.porId[id]; return t ? t.atributos : []; };

  // ---------- extratores (gerador/extratores.py) ----------
  var MEDIDAS_CAMA = [['super king', 'King'], ['king', 'King'], ['queen', 'Queen'], ['solteirao', 'Solteir\u00e3o'], ['solteiro', 'Solteiro'], ['viuva', 'Vi\u00fava'], ['casal', 'Casal'], ['berco', 'Ber\u00e7o'], ['infantil', 'Infantil']];
  var TIPOS_COM_MEDIDA_CAMA = ['cama_box', 'colchao', 'base_box', 'cabeceira', 'capa_colchao', 'guarda_roupa', 'beliche'];
  var TIPOS_LITROS_TITULO = ['freezer', 'frigobar', 'microondas', 'forno', 'fritadeira', 'liquidificador', 'panela_eletrica', 'chaleira', 'bebedouro'];
  var TIPOS_MOVEL_TV = ['rack', 'painel', 'estante', 'suporte_tv'];
  var MOVEIS = ['guarda_roupa', 'rack', 'painel', 'estante', 'cabeceira', 'mesa_jantar', 'cozinha_modulada', 'balcao_cozinha', 'armario_aereo', 'aparador', 'buffet', 'escrivaninha', 'comoda', 'cama_box', 'colchao', 'base_box', 'sofa', 'poltrona', 'penteadeira', 'sapateira', 'paneleiro', 'fruteira', 'armario_multiuso', 'cristaleira', 'mesa_cabeceira', 'berco', 'beliche', 'geladeira', 'freezer', 'fogao', 'lavadora', 'tanquinho'];
  var LARGURA_TITULO = ['guarda_roupa', 'rack', 'painel', 'estante', 'cabeceira', 'mesa_jantar', 'cozinha_modulada', 'balcao_cozinha', 'armario_aereo', 'aparador', 'buffet', 'escrivaninha', 'comoda'];
  function em(lista, x) { return lista.indexOf(x) >= 0; }

  // _busca do Python: primeiro texto que casa, sem diferenciar mai\u00fasculas
  function _busca(src) { for (var i = 1; i < arguments.length; i++) { var m = busca(src, arguments[i], 'i'); if (m) return m; } return null; }
  function valorFicha(ficha, chaves) {
    for (var i = 0; i < chaves.length; i++) for (var e of ficha) if (e[0].indexOf(chaves[i]) >= 0) return e[1];
    return null;
  }
  function inteiro(texto) { var m = /\d+/.exec(texto || ''); return m ? parseInt(m[0], 10) : null; }
  function decimal(texto) { var m = /\d+(?:[.,]\d+)?/.exec(texto || ''); return m ? parseFloat(m[0].replace(',', '.')) : null; }
  function get(map, k) { return map.has(k) ? map.get(k) : ''; }

  function normalizarVoltagem(texto) {
    var t = norm(texto || '');
    if (!t) return null;
    if (t.indexOf('bivolt') >= 0 || (t.indexOf('110') >= 0 && t.indexOf('220') >= 0) || (t.indexOf('127') >= 0 && t.indexOf('220') >= 0)) return 'Bivolt';
    var m = busca('\\b(110|127|220)\\s*v?\\b', t);
    return m ? m[1] + 'V' : null;
  }
  function voltagemDe(tn, ficha) {
    var v = valorFicha(ficha, ['voltagem', 'tensao']);
    var fontes = [v ? norm(v) : '', tn];
    for (var i = 0; i < fontes.length; i++) { var volt = normalizarVoltagem(fontes[i]); if (volt) return volt; }
    return null;
  }
  function medidaCama(cn, tn, titulo) {
    var fontes = [tn, cn];
    for (var i = 0; i < fontes.length; i++) for (var j = 0; j < MEDIDAS_CAMA.length; j++) if (busca('\\b' + MEDIDAS_CAMA[j][0] + '\\b', fontes[i])) return MEDIDAS_CAMA[j][1];
    var m = busca('(\\d{2,3})\\s*x\\s*(\\d{3})', titulo);
    if (m) {
      var larg = parseInt(m[1], 10);
      if (larg <= 60) return 'Ber\u00e7o';
      if (larg <= 88) return 'Solteiro';
      if (larg <= 100) return 'Solteir\u00e3o';
      if (larg <= 128) return 'Vi\u00fava';
      if (larg <= 140) return 'Casal';
      if (larg <= 160) return 'Queen';
      return 'King';
    }
    return null;
  }

  function extrair(tipo, titulo, categoria, ficha, marca, pares) {
    var a = {}, m, v, n, d;
    var tn = norm(titulo), cn = norm(categoria);
    var fv = new Map();
    ficha.forEach(function (val, k) { fv.set(k, norm(val)); });
    var partes = [];
    fv.forEach(function (val, k) { partes.push(k + ': ' + val); });
    var todo = tn + ' | ' + partes.join(' | ');
    var lista = pares && pares.length ? pares : Array.from(ficha.entries());

    if (marca) a.marca = strip(marca);
    var volt = voltagemDe(tn, ficha);
    if (volt) a.voltagem = volt;

    if (tipo === 'smart_tv') {
      m = _busca('(\\d{2,3})\\s*(?:"|\'\'|pol\\b|polegadas?)', tn) || busca('(\\d{2,3})', get(fv, 'tamanho de tela') || get(fv, 'tela') || '');
      if (m) a.tela_pol = parseInt(m[1], 10);
      var tec = 'LED', TECS = [['mini led', 'Mini LED'], ['mini-led', 'Mini LED'], ['qned', 'QNED'], ['qled', 'QLED'], ['oled', 'OLED']];
      for (var i = 0; i < TECS.length; i++) if (tn.indexOf(TECS[i][0]) >= 0 || get(fv, 'tipo de painel').indexOf(TECS[i][0]) >= 0 || get(fv, 'tecnologia').indexOf(TECS[i][0]) >= 0) { tec = TECS[i][1]; break; }
      a.tecnologia = tec;
      if (busca('\\b4k\\b|uhd|ultra hd', todo)) a.resolucao = '4K';
      else if (busca('full hd|1080', todo)) a.resolucao = 'Full HD';
      else if (busca('\\bhd\\b|720', todo)) a.resolucao = 'HD';
      var SOS = [['roku', 'Roku TV'], ['google tv', 'Google TV'], ['android', 'Android TV'], ['webos', 'webOS'], ['tizen', 'Tizen'], ['vidaa', 'VIDAA']];
      for (var s = 0; s < SOS.length; s++) if (todo.indexOf(SOS[s][0]) >= 0) { a.sistema = SOS[s][1]; break; }
    }

    if (em(TIPOS_MOVEL_TV, tipo)) {
      m = _busca('tvs?\\s*(?:de\\s*)?(\\d{2,3})\\s*(?:a|ate|at\u00e9)\\s*(\\d{2,3})', tn) || _busca('de\\s*(\\d{2,3})\\s*(?:a|ate|at\u00e9)\\s*(\\d{2,3})\\s*(?:polegadas|pol|")', tn);
      if (m) { a.tv_min_pol = parseInt(m[1], 10); a.tv_ate_pol = parseInt(m[2], 10); }
      else {
        m = _busca('tvs?\\s*(?:de\\s*)?(?:ate|at\u00e9)\\s*(\\d{2,3})', tn) || _busca('(?:ate|at\u00e9)\\s*(\\d{2,3})\\s*(?:polegadas|pol\\b|")', tn) || _busca('(\\d{2,3})\\s*(?:polegadas|pol\\b)', tn);
        if (m) a.tv_ate_pol = parseInt(m[1], 10);
        else {
          v = valorFicha(ficha, ['tv ate', 'suporta tv', 'tamanho da tv', 'tv']);
          if (v) { n = inteiro(v); if (n && n >= 20 && n <= 120) a.tv_ate_pol = n; }
        }
      }
    }

    if (em(TIPOS_COM_MEDIDA_CAMA, tipo)) { var med = medidaCama(cn, tn, titulo); if (med) a.medida_cama = med; }
    if (em(['cama_box', 'colchao', 'base_box'], tipo)) {
      if (todo.indexOf('molas ensacadas') >= 0 || todo.indexOf('mola ensacada') >= 0 || todo.indexOf('ensacad') >= 0) a.molas = 'Molas ensacadas';
      else if (todo.indexOf('bonnel') >= 0) a.molas = 'Molas Bonnel';
      else if (busca('\\bespuma\\b|\\bd\\d{2}\\b', todo)) a.molas = 'Espuma';
    }

    m = _busca('(\\d{1,2})\\s*portas?\\b', tn) || busca('(\\d{1,2})', valorFicha(fv, ['portas']) || '');
    if (m && !em(['smart_tv', 'smartphone', 'bicicleta'], tipo)) a.portas = parseInt(m[1], 10);
    m = _busca('(\\d{1,2})\\s*gavetas?\\b', tn) || busca('(\\d{1,2})', valorFicha(fv, ['gavetas']) || '');
    if (m) a.gavetas = parseInt(m[1], 10);
    m = _busca('(\\d{1,2})\\s*lugares\\b', tn);
    if (m && em(['sofa', 'poltrona'], tipo)) a.lugares = parseInt(m[1], 10);
    m = _busca('(\\d{1,2})\\s*cadeiras\\b', tn);
    if (m && tipo === 'mesa_jantar') a.cadeiras = parseInt(m[1], 10);
    else if (tipo === 'mesa_jantar' && tn.indexOf('cadeira') < 0) a.cadeiras = 0;
    if (em(['guarda_roupa', 'penteadeira', 'comoda', 'sapateira', 'cozinha_modulada', 'balcao_cozinha'], tipo)) {
      a.espelho = !!busca('com espelho|c/ espelho|\\bespelho\\b', tn) || todo.indexOf('espelho: sim') >= 0;
      if (tn.indexOf('sem espelho') >= 0) a.espelho = false;
    }
    if (tipo === 'guarda_roupa') a.porta_correr = !!busca('de correr|deslizante', tn);
    if (em(['sofa', 'poltrona'], tipo)) { a.retratil = todo.indexOf('retratil') >= 0; a.reclinavel = todo.indexOf('reclinavel') >= 0; }
    if (tipo === 'mesa_jantar') {
      var textosTampo = lista.filter(function (kv) { return norm(kv[0]).indexOf('tampo') >= 0; }).map(function (kv) { return norm(kv[1]); }).concat([tn]);
      var TAMPOS = [['vidro', 'Vidro'], ['granito', 'Granito'], ['marmore', 'M\u00e1rmore'], ['madeira', 'Madeira'], ['\\bmdf\\b', 'MDF'], ['\\bmdp\\b', 'MDP']];
      for (var t2 = 0; t2 < TAMPOS.length; t2++) if (textosTampo.some(function (t) { return busca(TAMPOS[t2][0], t); })) { a.tampo = TAMPOS[t2][1]; break; }
    }

    v = valorFicha(ficha, ['largura']);
    if (tipo === 'mesa_jantar') {
      var medidas = lista.filter(function (kv) { var k = norm(kv[0]); return k.indexOf('largura') >= 0 || k.indexOf('comprimento') >= 0; }).map(function (kv) { return decimal(kv[1]); });
      medidas = medidas.concat(achaTodos('(\\d{2,3})\\s*(?:x\\s*\\d{2,3}|cm\\b)', tn).map(parseFloat));
      medidas = medidas.filter(function (x) { return x && x >= 60 && x <= 400; });
      v = medidas.length ? String(Math.max.apply(null, medidas)) : null;
    }
    if (v && em(MOVEIS, tipo)) { d = decimal(v); if (d && d >= 20 && d <= 400) a.largura_cm = pyRound1(d); }
    if (!('largura_cm' in a)) {
      var m1 = _busca('(\\d{3})\\s*cm\\b', tn), m2 = m1 ? null : _busca('\\b(\\d)[.,](\\d)\\s*m\\b', tn);
      if ((m1 || m2) && em(LARGURA_TITULO, tipo)) a.largura_cm = m2 ? parseInt(m2[1], 10) * 100 + parseInt(m2[2], 10) * 10 : parseInt(m1[1], 10);
    }

    if (tipo === 'geladeira') {
      m = _busca('(\\d{3})\\s*(?:l\\b|litros)', tn);
      n = m ? parseInt(m[1], 10) : null;
      if (!n) { v = valorFicha(ficha, ['capacidade total', 'capacidade liquida total', 'capacidade bruta', 'volume total']); n = v ? inteiro(v) : null; }
      if (!('portas' in a)) {
        if (busca('duplex|inverse|french|side by side', tn)) a.portas = 2;
        else if (busca('\\b1 porta\\b', tn)) a.portas = 1;
      }
      if (n && n >= 50 && n <= 1000) a.capacidade_litros = n;
      a.frost_free = todo.indexOf('frost free') >= 0 || todo.indexOf('frostfree') >= 0;
      a.inverter = todo.indexOf('inverter') >= 0;
    } else if (em(TIPOS_LITROS_TITULO, tipo)) {
      m = _busca('(\\d{1,4}(?:[.,]\\d)?)\\s*(?:l\\b|litros)', tn);
      n = m ? decimal(m[1]) : null;
      if (n === null) { v = valorFicha(ficha, ['capacidade']); n = v ? decimal(v) : null; }
      if (n) a.capacidade_litros = n;
    }
    if (em(['lavadora', 'tanquinho'], tipo)) {
      m = _busca('(\\d{1,2}(?:[.,]\\d)?)\\s*kg\\b', tn);
      n = m ? decimal(m[1]) : null;
      if (n === null) { v = valorFicha(ficha, ['capacidade de lavagem', 'capacidade']); n = v ? decimal(v) : null; }
      if (n) a.capacidade_kg = n;
      if (cn.indexOf('automatica') >= 0 && cn.indexOf('semi') < 0) a.tipo_lavadora = 'Autom\u00e1tica';
      else if (cn.indexOf('semi') >= 0) a.tipo_lavadora = 'Semiautom\u00e1tica';
      else if (cn.indexOf('tanquinho') >= 0) a.tipo_lavadora = 'Tanquinho';
    }

    if (em(['fogao', 'cooktop'], tipo)) {
      m = _busca('(\\d)\\s*bocas?\\b', tn) || _busca('(\\d)\\s*bocas?\\b', cn) || busca('(\\d)', get(fv, 'numero de bocas') || get(fv, 'bocas') || get(fv, 'quantidade de bocas') || '');
      if (m) a.bocas = parseInt(m[1], 10);
      if (tipo === 'cooktop') a.tipo_fogao = 'Cooktop';
      else if (tn.indexOf('embutir') >= 0) a.tipo_fogao = 'De embutir';
      else if (tn.indexOf('eletrico') >= 0 || cn.indexOf('eletrico') >= 0) a.tipo_fogao = 'El\u00e9trico';
      else a.tipo_fogao = 'De piso';
      a.acendimento = todo.indexOf('acendimento automatico') >= 0;
    }

    m = _busca('(\\d{3,4})\\s*w\\b', tn) || busca('(\\d{3,4})\\s*w', get(fv, 'potencia') || '');
    if (m && !em(['smart_tv', 'smartphone'], tipo)) a.potencia_w = parseInt(m[1], 10);
    if (tipo === 'ventilador') {
      m = _busca('(\\d{2})\\s*cm\\b', tn);
      if (m) a.diametro_cm = parseInt(m[1], 10);
      var VS = [['coluna', 'Coluna'], ['parede', 'Parede'], ['mesa', 'Mesa'], ['teto', 'Teto'], ['torre', 'Torre']];
      for (var vi = 0; vi < VS.length; vi++) if (cn.indexOf(VS[vi][0]) >= 0 || busca('ventilador (?:de )?' + VS[vi][0], tn)) { a.tipo_ventilador = VS[vi][1]; break; }
    }
    if (tipo === 'bebedouro') {
      var tb = cn.indexOf('coluna') >= 0 || tn.indexOf('coluna') >= 0 ? 'Coluna' : (cn.indexOf('mesa') >= 0 || tn.indexOf('mesa') >= 0 ? 'Mesa' : null);
      if (tb) a.tipo_bebedouro = tb;
    }
    if (tipo === 'ferro') {
      var tf = cn.indexOf('vapor') >= 0 || tn.indexOf('vapor') >= 0 ? 'A vapor' : (cn.indexOf('seco') >= 0 || tn.indexOf('seco') >= 0 ? 'A seco' : null);
      if (tf) a.tipo_ferro = tf;
    }
    m = _busca('(\\d{1,2})\\s*velocidades', todo);
    if (m && tipo === 'liquidificador') a.velocidades = parseInt(m[1], 10);
    m = _busca('(\\d{1,2})\\s*pecas', tn);
    if (m && em(['panelas', 'faqueiro', 'cozinha_modulada'], tipo)) a.pecas = parseInt(m[1], 10);

    if (tipo === 'bicicleta') {
      m = _busca('aro\\s*(\\d{2})', tn) || busca('(\\d{2})', get(fv, 'aro') || '');
      if (m) a.aro = parseInt(m[1], 10);
      m = _busca('(\\d{1,2})\\s*marchas', todo);
      if (m) a.marchas = parseInt(m[1], 10);
      else if (todo.indexOf('sem marcha') >= 0 || (todo.indexOf('marcha') < 0 && ('aro' in a ? a.aro : 99) <= 20)) a.marchas = 0;
      a.publico = cn.indexOf('infantil') >= 0 || tn.indexOf('infantil') >= 0 ? 'Infantil' : 'Adulto';
    }

    if (em(['smartphone', 'cartao_memoria'], tipo)) {
      var gbs = achaTodos('(\\d{2,4})\\s*gb', tn).map(function (x) { return parseInt(x, 10); });
      if (gbs.length) a.armazenamento_gb = Math.max.apply(null, gbs);
      m = _busca('(\\d{1,2})\\s*gb\\s*(?:de\\s*)?ram', tn);
      if (m) a.memoria_gb = parseInt(m[1], 10);
      m = _busca('tela\\s*(\\d(?:[.,]\\d)?)', tn);
      if (m && tipo === 'smartphone') a.tela_pol = parseFloat(m[1].replace(',', '.'));
    }
    return a;
  }

  // ---------- leitura do feed (gerar_catalogo.ler_itens) ----------
  function filho(el, nome, ns) {
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.localName === nome && (ns ? c.namespaceURI === ns : !c.namespaceURI)) return c;
    return null;
  }
  function texto(el, nome, ns) { var x = el ? filho(el, nome, ns) : null; return x ? strip(x.textContent || '') : ''; }
  function lerItens(doc) {
    var lista = doc.getElementsByTagName('item'), itens = [];
    for (var i = 0; i < lista.length; i++) {
      var it = lista[i], inst = filho(it, 'installment', G);
      itens.push({
        titulo: texto(it, 'title'), link: texto(it, 'link'), descricao: texto(it, 'description'), foto: texto(it, 'image_link', G),
        de: num(texto(it, 'price', G)), pix: num(texto(it, 'sale_price', G)),
        parc_n: inst ? Math.trunc(num(texto(inst, 'months', G)) || 0) : 0, parc_v: inst ? num(texto(inst, 'amount', G)) : null,
        sku: texto(it, 'id', G), grupo: texto(it, 'item_group_id', G), marca: texto(it, 'brand', G), modelo: texto(it, 'model', G),
        categoria: texto(it, 'product_type', G), disponivel: ['in stock', 'in_stock', 'instock'].indexOf(norm(texto(it, 'availability', G))) >= 0,
        cor: texto(it, 'color', G), gtin: texto(it, 'gtin', G)
      });
    }
    return itens;
  }
  function decodificar(s) { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return s; } }
  function linkLimpo(link) {
    var m = /^([^:/?#]+):\/\/([^/?#]*)([^?#]*)(?:\?([^#]*))?/.exec(link) || [];
    var ref = '';
    (m[4] || '').split('&').some(function (par) {
      var i = par.indexOf('='); if (i < 0) return false;
      if (decodificar(par.slice(0, i)) === 'referenceId' && par.slice(i + 1)) { ref = decodificar(par.slice(i + 1)); return true; }
      return false;
    });
    var base = (m[1] || '') + '://' + (m[2] || '') + (m[3] || '');
    return [base + (ref ? '?referenceId=' + ref : ''), ref];
  }
  // Seguran\u00e7a: s\u00f3 vale link https do pr\u00f3prio site da loja (com ou sem www)
  function linkDaLoja(url, site) {
    var dominio = site.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0].toLowerCase();
    var m = /^([^:/?#]+):\/\/(?:[^@/?#]*@)?([^:/?#]*)/.exec(url);
    if (!m || m[1] !== 'https') return false;
    var host = m[2].toLowerCase();
    return host === dominio || host === 'www.' + dominio;
  }
  // Cache das p\u00e1ginas embutido no widget: { ref: { p: c\u00f3digo interno, v: voltagem marcada na p\u00e1gina } }
  function pagina(paginas, ref) { return (paginas && paginas[ref]) || null; }
  function voltagensDasPaginas(variantes, paginas) {
    var achadas = {}, n = 0, valores = [];
    variantes.forEach(function (v) {
      var pg = pagina(paginas, v.ref);
      if (!pg || pg.v === undefined || pg.v === null) return;
      var volt = normalizarVoltagem(pg.v);
      if (volt) { achadas[v.ref] = volt; if (valores.indexOf(volt) < 0) valores.push(volt); }
    });
    n = Object.keys(achadas).length;
    return { achadas: achadas, n: n, valores: valores };
  }

  function montar(itens, tax, correcoes, cfg, paginas) {
    var disponiveis = itens.filter(function (i) { return i.disponivel; });
    var grupos = new Map();
    disponiveis.forEach(function (it) { var k = it.grupo || ('sku-' + it.sku); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(it); });
    var produtos = [], marcasVistas = {}, descMax = cfg.gerador.desconto_maximo_pct;
    grupos.forEach(function (lista, gid) {
      var base = lista[0];
      var fp = parsearFicha(limparHtml(base.descricao)), pares = fp.pares, ficha = fichaDict(pares);
      var tipo = tax.classificar(base.categoria, base.titulo);
      var marcaN = norm(base.marca), marca = '';
      if (marcaN) { if (!(marcaN in marcasVistas)) marcasVistas[marcaN] = strip(base.marca); marca = marcasVistas[marcaN]; }
      var atributos = extrair(tipo, base.titulo, base.categoria, ficha, marca, pares);
      var variantes = [];
      lista.forEach(function (it) {
        var lr = linkLimpo(it.link), url = lr[0], ref = lr[1];
        if (!linkDaLoja(url, cfg.site)) return;
        var pix = it.pix ? it.pix : it.de, de = it.de || pix;
        if (!pix || pix <= 0) return;
        if (de && pix > de + 0.01) de = pix;
        var desc = de ? pyRound(100 * (1 - pix / de)) : 0, selo = desc >= 3;
        if (desc > descMax) selo = false;
        var v = { sku: it.sku, ref: ref, cor: it.cor, de: de, pix: pix, parc: [it.parc_n || 1, it.parc_v ? it.parc_v : pix], desc: selo ? desc : 0, url: url, foto: it.foto.indexOf('https://') === 0 ? it.foto : '' };
        var pg = pagina(paginas, ref);
        if (pg && pg.p) v.pid = pg.p;
        variantes.push(v);
      });
      if (!variantes.length) return;
      var usaVolt = tax.atributos(tipo).indexOf('voltagem') >= 0;
      if (usaVolt) {
        var vp = voltagensDasPaginas(variantes, paginas);
        if (vp.valores.length === 1 && vp.n === variantes.length) {
          if (atributos.voltagem && atributos.voltagem !== vp.valores[0]) delete atributos.voltagem; // cadastro divergente: n\u00e3o afirma nenhuma
          else atributos.voltagem = vp.valores[0];
        } else if (vp.valores.length > 1) {
          variantes.forEach(function (v) { if (vp.achadas[v.ref]) v.volt = vp.achadas[v.ref]; });
          delete atributos.voltagem;
        } else if (vp.valores.length && atributos.voltagem && !(vp.valores.length === 1 && vp.valores[0] === atributos.voltagem)) {
          delete atributos.voltagem;
        }
      }
      variantes.forEach(function (v) {
        var corr = correcoes[v.sku];
        if (corr) Object.keys(corr).forEach(function (k) { if (corr[k] === null) delete atributos[k]; else atributos[k] = corr[k]; });
      });
      var catPartes = base.categoria.split('>').map(strip).filter(Boolean);
      var prod = {
        id: gid, nome: base.titulo, tipo: tipo, cat: catPartes.slice(-2).join(' > '), marca: marca, modelo: base.modelo, a: atributos,
        ficha: pares.slice(0, 30), desc: fatiar(fp.intro, 240),
        v: variantes.map(function (v, i) { return [v, i]; }).sort(function (x, y) { return (x[0].pix - y[0].pix) || (x[1] - y[1]); }).map(function (x) { return x[0]; })
      };
      var familia = tax.familia(tipo);
      if (familia) prod.familia = familia;
      produtos.push(prod);
    });
    return { produtos: produtos, nEstoque: disponiveis.length };
  }

  // Cat\u00e1logo completo, no mesmo formato de publicado/catalog.json
  function montarCatalogo(itens, dados) {
    var cfg = dados.config, tax = new Taxonomia(dados.taxonomia);
    var r = montar(itens, tax, (dados.correcoes || {}).por_sku || {}, cfg, dados.paginas || {});
    if (!r.nEstoque || !r.produtos.length) throw new Error('feed sem itens com estoque');
    var tipos = {};
    r.produtos.forEach(function (p) {
      var t = tipos[p.tipo] || (tipos[p.tipo] = { nome: tax.nome(p.tipo), plural: tax.nome(p.tipo, true), n: 0 });
      t.n++;
      if (p.familia) {
        t.familia = p.familia;
        var f = tipos[p.familia] || (tipos[p.familia] = { nome: tax.nome(p.familia), plural: tax.nome(p.familia, true), n: 0 });
        f.grupo = true;
        if (f !== t) f.n++;
      }
    });
    var contagem = new Map();
    r.produtos.forEach(function (p) { p.v.forEach(function (v) { if (v.cor) contagem.set(v.cor, (contagem.get(v.cor) || 0) + 1); }); });
    var cores = Array.from(contagem.entries()).map(function (e, i) { return [e, i]; }).sort(function (a, b) { return (b[0][1] - a[0][1]) || (a[1] - b[1]); }).map(function (x) { return x[0][0]; });
    var marcas = [];
    r.produtos.forEach(function (p) { if (p.marca && marcas.indexOf(p.marca) < 0) marcas.push(p.marca); });
    marcas.sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
    return { gerado_em: new Date().toISOString().replace(/\.\d{3}Z$/, '+00:00'), fonte: cfg.feed_url, total_variantes: r.nEstoque, total_produtos: r.produtos.length,
      tipos: tipos, marcas: marcas, cores: cores, produtos: r.produtos };
  }
  function montarDoXml(xmlTexto, dados, Parser) {
    var P = Parser || raiz.DOMParser;
    var doc = new P().parseFromString(xmlTexto, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('feed ileg\u00edvel');
    return montarCatalogo(lerItens(doc), dados);
  }

  var api = { montarDoXml: montarDoXml, montarCatalogo: montarCatalogo, lerItens: lerItens, norm: norm, extrair: extrair, Taxonomia: Taxonomia, limparHtml: limparHtml, parsearFicha: parsearFicha, num: num };
  if (typeof window !== 'undefined') window.CatalogoLoja = api;
  else if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);

window.__ASSISTENTE_DADOS = {"config":{"nome_assistente":"Luizinho","loja":"Loj\u00e3o Rio do Peixe","site":"https://www.lojaoriodopeixe.com.br","feed_url":"https://www.lojaoriodopeixe.com.br/xml/google-shopping","aparencia":{"cor_primaria":"#004B9C","mascote_url":"data:image/webp;base64,UklGRmQ8AABXRUJQVlA4WAoAAAAQAAAAvwAAvwAAQUxQSKwTAAABDMdtIzmSSvlnPdtmzd07IiaA0pKpKbVl2jbMUHJixnKaRQGz6g1m2f8Jd+QG3JDTmVwbKpNIbdrS1UoZWlJStrbNkAR93/f/EZFVY9vG1rZtmztrO3MXxgXYs7O1sm2rHYOarOzIyH1ETIDv2rYtSZIkCeFAI8AIMAKBgCD+4zNQ8IcK37XW/aDLRJeIWfQ7IibAG23bpi3b2lY7xphzrdgIbvvYtm1j69i2bdu2jYh9bNvmtr13zNF7b7XVH2PE2ivWxu+ImABUM0zmlEKIMXXznPtZn3NEiKmbz/p+PutzSjHGEBBiiAGXMGMMAaGb9V3CCkOer1u3bp6xwjTrcwohxpQiEC5ZpJQCxv0+V779kY976Ye+9N0f/+qPf/7TH37z0x9s/dDrn/7gu1zngF0BIMTUdXl0yTHE2VIHAJuv/8DXfubn/z/btLrbT/zdV9/yiBtvBoB+aZZiDpcMQkoAwgF3fMFX/msas9RShlJLra21WsowDENp1NiP3vaCu12qB2LuLr5IAPxPSBnA8rWe9s2jTVLbvqi1WDMzo5tZa42kmZHWai1DaZJ06g9edLPdASQRIIdJZhZiBpZu8+Y/NkmtlEaa0ZrRuOpmrQxFEv/27jvsBlgMLlAaFk1sEpCu9ZI/uGSlNDPjjuW+Ap9wHzltstVikv70in1WAJKTHBhjCCkB+zz5f/4x5/j3DyqAVk53zrlIwCPjZ8w5/OrZlwJyzn24OGGMfQau/pqjNf3zM+Cg5p0d1Dz786dJJ7/t+kC3FC9WRgmzW370bKn8DJarewcLkhPQapWGT95+hhgv+shJMuC2X2+yRTHw+IRwfU5pVkqTf/tuQIwhsGZyo7ksAbvcTdVSm5lp+aklzY2sJn3tdsBs7gTBOlEiGYKwzR1/5jYYmxm/oNNIslTZ568NOOVWKwtBljC+4bu8MNuM7jSXx7Vh0ur5Ree9di/IZaqTUXEEHPVCXpxZWKTRuFbrkC02uo/caZX659mOYKxTDLnDgf81579feHgu4b2hlTr+TG29KlK+6CGBmIEH/Gf++fdArdlzPACbAA8uqTrliR0ywJqIHmK3hL0/LP/jcebdQMkhgHcDWySrkzFUK65tl0MfjBUhzXLEbf+u7XXUY9QpgAfWr9F0uLkO1gadeATMaPWQQoPuxUXbmzmfA6iMIUMVUhkusUs0F9YW4ptXRlA9TAn7blMrrTXVVAc3Je/HGENOqoBXy7WTZrXo6a2xAqshxz5/1mBGs94Bl3rHZMjFU+tLw1aT1ob88UGwWshx0S9acOy+k3Hp/IuzqkPGmzHGDuCEu5v9mWcuA1WD1MfwIvmPank+NiQJyFi5HGOoq5PnLmZYdb08pd7UM6Z52PUDqpZadc4NpPFjegFw+YwxKLdW9dFdEfpmS9hylIbKUrnvhTWGyIV19QwG6m5WtXULItgnT9j3hxpo3B+0SIAxdLgcP0MGS5WN+xxj2Ohsg368IYLYo4Qr/V4LjtuUeHXYSjwxxnjRJVp1CQKj06zolY0ReuTY4Z8ajEZ3d/g2K8C0Q6dANo7ZYmdjtAlb5Jc2QuwDjfSA7d5RaaRztfGBK2cuxxgn8IDWpbdmZjP59U0R3B8H0iK2fTMvjDuRcV9v4A1sAGsTzbjwV35hA7iehzjDpf+o8rIbstt893qjXlJxm0Rb6AebQy4vzbDPb7Vg1g15ZAznPmOMAVQrFfB6e9StLbRtl6zi+rz+O1oY8/54UftClipwx3Y3Y9EHOytNOX9ei0aS3AXm7SzH+Aia26BXwVgMKSngtapcs3mSNrlwyfIFDyGNZkXnY0wVApART9VgE8B9b4FdyYaBT/Laft0XLpZBMuKo1ipJ57NT3LwD29Amis669OkWMJUibvepN+7k1OTCrXniOMgHO81sJj8a3cpATOt/opdqz+gZ5lW0DW0yhUUvQxfWROzwFg0+cvXcTk03b7Oi1XZXpJ0kEsAMh5tZ1TaGik3AyXOWrZ7NQWPVfw8ISaSxMxJAwuVPZh25n3HQw28IuCz6TOyMFDoXwZjyVhXyFkCQAcQv0EosCz0Q0YTujdQMT9FA92azLYnrwfK26gMG59RmNHrjiZeT2zKQCrj66VYlVXkPb/hC7GDhgz5N1zKAFnb9nga6u9u/Xh28XuZ0tsFPgrG7EDL+Y748TMcmFQ4qqcI9awyQcd+tJX/8z94x74SEQ/6fsUg2AfbOJTxDTe7qHhP/6PXow2qF3OFj818u3M4YzlZvGc+oZt5Gds8Y7ZxrhLRqc9y2MjC3g8DgMJwqAx+La2CfWlibVCj6/E7oln+ilxiwaxxAFfPh7+4mbW5qpqx2D6RV6vAgVQ9uZ4wFnpwfUN31wv3Fot8th3SBxBhT2v13br3dJGOgeDLZ0K7HctwEmLPp4ZhHaZoQMh6v6s84vQP4MG/QFv7n3bvEKYiQw5b/uU2Zm5MHlB8OjF1ZOdn0SMzEKRhneIoqndyYLKrUFqPcC7KsPkOhTWtn9X/tmRztxZi3/MsbDXa8LTWfuMLPLJjsG8ppVY9EYiuaOjxRleR0J3a42mBT9QY+YkrcoO5k9V+vM2sFxbT+D17N+GC2aWqiYu84xzs2aN5ZTpJNh6KZBvfwyrVdLXqTvVl3bub5Fz+AWn1G1TcssQ2lfJQGd19bXr4lOMUPP2MMVfgMsuxOa4OAaxbnBPsSMFo9ErSFjBMFQ4YsB+OKVduUTier7kS7Hv85xyG6CX1AKyzHCriC7xhcUm6ZcyqddgDCCkLc/f9aeOeKONWetynmcuCpsRirwbiSCu2r1D96KNIKMg6dQ5z3wPB47mJ1bj8MVXD34d43Xw1djiFPpPDFOayb1tXD2pDHlqdaJY9g2ParYxZDGgXsd1JDmt4KePOmvaiCcupkC/Z1kKKXYxZCABBTONRfaN3jIAMUGTAu3Q0wWFzuyu2JI5t+tUsKAeOID+lHnXPewrDkaPIaH+CwLZe76635cE2kEABErP+fUMs7Y2gAA4shzwMfeRs2p7LqSehCjDHOcU+Zl5NzicvBQDS/MmVeBlaY2hJr2hZznHqjWpcun4jXEL4WQ7t0cqXOOaX5KQcihRhiWv6Z7Bp27vwQv1XhxuocMDRvVUcihxASLneuzLMMN+ZI6FADuFTJG+BTlqnAiZOAS0xa1ZvQJYQOR6pRe4LhkYFdAXz/UbncdBLL2fTTWUoIPd6oQpVbpibkkWJ4Oe3bVSc0mp99KeTYpfhdNQrvnrnjKvAAYMO6MUouHRkuI9l0GJZij72Om/AeJpeY3BLjo3TgXe4sei2WQ4cbt0Yq94hXcHd2AD8Ou0U5q76OPmQ8WHX0WBZXgXd2wPvxkWx4H82b/r4+hIzXXNTozAcO52dJuumcyyNmfEblIkUN7krxkXdAd7rfAjHOf74a3HF/4d1VfkN300ORsekEmdkX4ec+yy9Z9VJ0uNK5MmffY/CAb2lW9FFk3F7NuJZpC2e0W5LvQVb9KHR4gAov/PPcvV/G9NelHk/UsLbaw6917H4dXqhK957Q4vO7CexcU+2QwBmnkX7WVTLeOOEDgW+Q3FJ5OQZuGtebZHxoogdc5kMemJxDqE1OM94x49NTwAMQeyNcoh4FWwI8mQCenr2BTtJ1z4wvT5kPHMKZMeyDwDnnpRqv7rmuw1dQPQCH716kXPFRWjsY457BGyaaHpSxbaQ8GVsYgA7fA15+lngroGKejPVqXfXgKa4V8mR1TR51M+Pa6Hip6CFTvnY65fX8IlwzkEtVD+rwFVXSPclyi6nYyh0f3rlcDIAViter7tvhkxdoM3Dt697moUtNd53hnao0nm15aeC36wG4wfz2HV6iwkZO3IgwXI9hncI+hDMYtlqzTDD32nCzGZ6gYk0+MB0gbwZe/LjlpeUtptOv2OP+qmx8jO/Q+RVOZnKp9Q1NR+/R4zYkjT1Axfz09ml46S3jhr8sd7j0ubI1s2zV7Ja23buNW74TMjYfu4aSE8aVzh37Ft5Q9W6EkH+sRhpPSRPI59ctuT/3iu5VL0RI+JgGrtUVCx9aZ25eJHYN29HYdH/EDi/RgpTkGYpPem7emGyhu3u7PtIMR6iQmk+nPan0GcCBVODEznRKTp1yMPIM11rQ6JzzYbnpk1dMvB9m7m769XLKfdj0Pxm1Hse+4INEtbollHTTJ9CFEMNRqryY3NLiscBdQ1Zn8YG5W9Uz0SNkvFhlbSnfBbUPoDezm2GGkHBH2drqy/DSPKb2GM2q/rE+ZsSIfY+XXXgg9ozKRyaAx0NyNBXYRRZ9Djkghj5uVT0kjxn4KW3qxDFRH/EszGOIYQnPmdIe8xp8yub0UvUA460wDwA6XM9Ic+Zz4aYOA8/D2PfwWljTP9cjAggp9r/XwHwWcMPeAfYVGKCy6F2IGMeMl+mPTJ41xrhrdgHwm+bUvZAmEHGrJirjSd6fnPueWHNGHbNPiFMBu/11Dr9ufC+nNX0YfQhhhIRXz5fafEx1X/mlD5np3pjvKOKq/0wz7Bm/Olb++H93R8SOU/rvOQ7+Ba/+rTcgYoUJD5bRKZe/I/e53WH8PwZu/p83G3VXBayA36iRZPPnG6IlPeJVKo3u3aZ+jT5lsuliWCtFXO08H03vZvkdPlZONv/H6q42AGP4giq5Bv4CXVYXehESpsi4RTUjHfuAvwOS1U45RFOFPn9J1Yz2jTH+EoxFr0fydkRYwl3UGmfSJuBL9K56GHCg2VmXg3EKhi7Pf6Li034BVs8H5hRZ9XZkTZd73NEaZ+FvATyvnI2nXzZGU7uJMX9VNucMbQWcseSWeMit1S3NWW5Fb0IPdpFwi0IrgY+QvpxWKjzlkJgDrYPQhY/qZXPWp/jlZpZXPQs5BaqLebj6OfzYbLbj12fM1Kq/bIghBLCL3OOl8w9UfyN6oPk9kQLALhBT2vC/k8HfSfPw0qcwjzEEokvKcaha4wr+HpHuLlZ+ty0T0TXNY/6sJqq/DKeTPuhyRFuOEMKlT/Dm7nPOvww6nU3fTikEdE9Xh4drMFcljxm/gLrRrJ1zPSTaMoAIOX5WZWo+Jb4fajIOehqiid1RzpDSIcd4m+Ahc/obTKcXbe27KLPuJoYl3LWVpgqV3fbwgZU8q6m6G485EBEFphneoMXBseCrvOdhCa3xnogownyVJ3MljTbhd2UA9jCn2fxsvhENiiQDtvtSheYiy74KgPhko4s0zuQHza0QqcGhi1Y5rj5jMDapzZ7mTtb85gY0lmHmaYSnazBr5vkh4u5CHiY6m/+4E4IK+S8tvFOFzVj4JTGVplAXqhtc7l4rT0AECwLTum9q0Ui/Rx6j5pxD7YS4uSWdg56DoLLQh33/pOqkvgcqzTmbhWeBe1j1FgQSZYcOV/q/KpFmu5JNSXFJHUN1vq8Sryar1mx10Ke6XiidDNjl+zzrRnP3VZKxaTrIndCsM5Lc+xZm82MrWgIAsiSRYxz8e2400rVKM/eP2pEXxt5tCzP52TUVAov7r+PoP2mkc4pLz597zwG+14TN5Nc3gkPop+O02pqbuSv2WdimahtJDvmNreQke8IGRyxUzTjJZw3nnO2Yc+4zG/TGpohu/bGIe273amw0izF6ZHN7vDs5I11t0M83g9OIvlK2jLufpUZDm/CbuPug7++JRBL9ceZl3OZ0FUNmQJ20HWLVURsRrFcgSMeuH+ZZJ0mngaZ8wLxTPOt0klyYncs3j2ES+u/Y5qVcRmOGGn0ztkbOL+ab6AG0CnCMte9RbRPgnFP8Zk6y5p/PgbsTqgDoCG+WV5ObVrm3evN6Wh2aahy3Qe/sg0YkwSrQDA88WwNp446zPG3ODuW6mrZtiOQkwErIe9zwt2rNuAN40+Py4MHIQe35HRoziSSq2WHzR6VFpVZhswv2ZnNuaqnaVFsp+tttEEQQlV2KeOjJ+qG3wpyPmm2acy6qlEH6yH5IAfVljCPs+LBUzejudHNxDUFzs0+SlJPN8qdnAw2qbLIAe/SJqoNJ8kkb2Jvb60LNOZOSk3S5W63iHZtAHlgnmuQ45L2uYr5DQ+sZeKFqBmYcu9MW0i/vAiRapQSSmgN3+YVUbcpR5REDr3VwiSStmo5/2jo0wUmhysTEGLHLY/8jDcVIehnDqrvUmtWcs1JpGkl3Z6HOfdPBCDMCAOvUssvY+1n/kxZtSuesKXbbPJRrymhmrbq2v+eaQBcChjCmWcReLz5Wao2LMnsAIwUQVItIa9JZH7kWMJtlxEFACKkDDnjKHyX+vAZg6sxERc7xTi2bmesoJp385qsCqUsxhDAEBCgqASue9sRfUi2NpNHdXe4k6RfIViK5O6etNuX82jWbAclpIoaAoAhC8sagXd7yX0lWqtPokkYuXtAVOXfYapV04l2HjsCQAmlGDCxpBLYc+p6jJXkpzZv7aNp9B8ax0TnpbGUYXNJxH3zAAQCiQALk4PxXGcBeh37gjwtJVms1W4lPrdxabSZJ5a/vu//eAIJh2BVi1wFYf/2nf/k/RWMrtbZmZs5pM5qZ1VKqaTz8+3OPufZuAGazTHLYAIQQUgSATdd78Bu++d+Fdkwza82akdrxeX/96mseeN0NAGLOMQIAOXwA4myeMd5ypTs+9Y2f/NGfjz7tnGKusXM465R//O77H3jlo291hd0w7rqcQohpNPwTIcSY8nypw2Rev99lr3HTO9ztvkcecdh97n77G139kC3LAeOQuz6nGGIMCOGiAFZQOCCSKAAAUIEAnQEqwADAAD5pKJBFpCKhmawmhEAGhLYAZ7EF7D+u/U97z+0eifYn8d/af2J/cvdh1j9ZeZDzn/1fuR+df+g9U/6b9gP9Zf2K9bj9sfd1+4vqH/pX+C/a73jP+J6wf6//t/YC/oP98/9/thf8f2Rf219gr9lv/v7P//L/a34Pf6h/r//l/pv+P8hn87/tv/i/P/5APQA9Sj+Afv/3R/879GPjh+q8Kfxn6n/Nf2v90OZL1J5qfy78Ofwf8Z6P99/ym1AvyT+qf7fxO9vHa79jPYO99fr3/G+530mv9/0U+zPsBfrn/0PLD8JL8f/wfYA/nH9s/8v+S/xvw1f1v/3/zn+09PX6F/m//p/pfgK/nX9p/7/+G9t72Y/uN///dT/a//8utAtgORhoRT40QONagrf/aNdqxk/LPvdF7ypWUKRmYBgCtb99n546nYaHFKpY2rDfPG1W5jf//5jweOTgb8Rhes1/3z/EgeTAYOOuGEX9astvkewBqboGeVbevoXNdBd4ZYratqdZkvGwNlKJtxzqLgOwtp+Xn9GDD1plveaAMMyg6h994O8nOwvZkcb+6g9lnkjFmUKphFFtLLP00vdbpwkxQFI2A+F7cj2cNFgqqPsUe71gC4hmW7vdrroV7NXGCyW7P+6RS3gIZpEpp9ep7PvOUBv0FIYGVbg6dDU+T67XmvexrMDG+fVwetNidGMfdKbxUdNkvm6y0if94A526cBwgHofPNDHJZ9TE+9SYS5p7CxqZ0IY4+5kfycE76v8lCdUGmitGI1zggq4fCNfAuu7I/CPCCylr0KQpujIFsVdVN6JNOdgM6+Bj9+IDdV7BMnmLCPW9LU4bNX2qL/JK+L1CcayXZ4jgHpktSzghY7AofqFbc8OXt6fqidqV1lrgFS+uYFdreHYcMziNfW3T0Rznx3U5Ywi3t1txyUHC8+eynGSz+GyD4oZrQTMCFtQVkKvT3LFqTVgDuiFoCe2Fn0fuyIb95scNbNAbmA8GXtPYnbZuvE9h6frI3dsNcobyPK++/gPihPd/1qB4EOSFNaav89j9VRew5uTncKgwtOwr4CGe1sTfd5Gg4xepwkV+XpOuc+GH3C6lQ3aHx+NCD6ju0b9OWwM31ZMYmJD5Gb3QGUpmzTZSyP3e/e2gnH2Gh1u4w56+oIULivIUj7vzJbfhn2x7QNPeVuNLEuox2vXdHsN/G8OoAV9yG9094X9TVMZSJeZ4jY7KEZQA24yy6EVf5815kUXJuAomVwJ8Ldc8SQWGxdCJf9wy3d1ZFnuLkTdVklwxQFyoe9ENy23v72C7fSfxnXhnfDKESErbttPRLWaAVNFYn9KdY63gwGFUXMfFjG34U4/0e0iQfx+6iruszzaTHjNuzg1RgAA/v6lNiGyKCAgae6REMK32HmmdFi+FFbyawigBwbMFLKXKWPZwuR7FktWib8Mr1AmZLNAq5zwAazt9cE+011m28Kyr3Om6dpnlsMMXm4/lLRKHwMAO8doJ6tv7uxkrFXKtcoRpDo9F5jqmrVwpJFO3Qm5hGusFdlDQPK1vaqDa4vif5a0PllCVX7IhiYOseB2ThUkXfGmZBEvgvonoirliiEPa29CYm6vRor7c3gQ7k9pL2ZTQLbVeo754OV0HegMR0Yon2QbyK5lLdZIWVJOqyig4RXMaPxLEwQCj4/TM7jAnEvYpmhM4+senB0ze4/XhOfonjzWYbgpFrLXTfgxHHSb49Cu0XoxndGuA9dgCiKuWNpWomkGMiAfsLKLI33mjvwF/K7usb3fA2Ov/xLSnRtPijlBmFwWgK52n3P7lJO3NpJ/X5heYxdj5FFclS4Xtp/Qe0G2venkPfix919MZI7tBz9xT4ppJ5PHhU7NxeiXgEl0i/NpWoM0S5ZYc/OkaQodGUvEI2MabYzlBaepBmQnEdNUIrJqAVXeFJyW26QuFOnndnJhAH8aZF1KketvfksQ2FYpQzz/CfntmOehGbY3otez2bqmWt6vp8BrJ8HSJDplk/RsWAu01QiIGtguatutsDnOWwFvPNmOpc1e+fGw3hn3gxvlF4vTx2a5m1SLCpbGQfu20hQHgA48LGa/GMUUfy5eCyK9O4Fi4P5qtV2a2Dci78Kr/SvwTUPuImX7sE2P1/8GIBgHxBRWX3NHvZosKh5QoouVWxCQUMEuGtQ7gVxWzqeyaRa0ldYokOKVZow832qDQnvORlYL/DaFfkL/4xbUQ4P//DyrEsLzXleF8gsscoeMWcD67/LagReFgjnbGncKF1Y/DCn/wW0I+3P1tWwXMseoecTY0j/3uKVg6yA92x3zNVXbazQlLhroWIE8283gHz83Gm4ZEzVCiABp9JUimeEA/3IZ5uXSxlYUz93K1RrKM6LQKQww8uuRHMPu+OKuz3IGNtIJZjkNOzGDhFDt0ZN4JLze3maS+5/2dGSWfOjMtF0378XAg2RvtKcoFRQ3MB7V59VeGCnMYuvjY5789mtlBGbbt+gNFKXukxoWWfD4riyFXxlg4eCjJc0IU5Fby7jqWYEzVUz1MFu3hv7SRi/530FDMbam9vJpd5AL79GHvw5Jw6P4MOSw7FfgLBDp08oAWAGN1XkU9qyknksDk+3kiCIgIvyWuqZIMW7OBjPAvzLOszLYvXCLR62dYUXRAWhahnhnZlMWQnk09OBgBCEe9sA9h6ZqH8HADvaMosyZw2fpTMaF1I6S24WcigSQ9N66mC0fD5z52sBqR8/3vQxzc5H/EyuA+6hwg4VfewN4IZSQx389OYt1k98PuhbE9XieIeqrOIQ7mnJpx7whYjvx140VtaF8hnFoOa2jfwEeq1ccLM0N56XHvptHj2s6qKpqdIBt/ltn8etBzlXRClRYL1yleF9ZG3jivgRiJ0ACDuA9WRGefO93paW9pwSwErMBpDbF2psg+0QoALLCnZWeav0lNzxw/r30fNK6O2zGaM+DcZzRYZPvs7g468iWULEeicnH6MHXcBjo/KD+jmChgrzntr+6A/Ok1EQq5vkFyWA3wtH1JnNh00jbwY5dBVs+mwg+/C7GgN0RQ1bRWEhBqgbqVgOz+Sf2XgSGF0Q1LGmyG9nJ69mDPicX1HyJs/wqTGf8qnxaSs41uZ1ydCip/a0O52Od9mx3f1uBwUvJhFv4JgRKyxLDBQo8iAsOzra6m+v6Y0ohBG/z+o7czUZDynL8dbBOtxNHa5k1d6pKCVanNMQnobpxFQOu6+3kfRd/KdOGdYg93wSDuVKxGJNuZv6CCJeHUnqJSPOZlRdxPvB2e97o2DcSQAmEWa76EewHw+0xYDqjCym3UCAkLLk5qa39zzOo/qqfQ7PqlitTJTqwI9uUN/eBwkz5lMsz6koO9Itt61yA/Yo14Iv1Um9LKChDaptRtPG6TGRy738hg9XOha+F8i+uSPvq02jFe3oBVDHiB3AyPTxPSvHVDRb2Pony4QsM8LBg+h5mvf+xUun6OqqJ+xBA1ImPTWxHgGIBVv1a70u9bJwPCSpZM3m0RZYQqBRSCK7rKA7xEtOp36Sk5nP9CmT1u/wzcr/rgEKaWWke1rKIK3Q35RPuleSqoyGEDH1AYPDctuoD3aUUdHWy05DAiW+daPPBmzBcYixtME0fl1tEITDIXDr5aAcsB3hb4mNRE6z6mboRxaZmn5xALzY9zbFuyIM7ep5xckGSN0jqPTzB/tfL6hYfG7vEhYJIabdSdCuInaJFPuThCURgaE5rvCLulcctl6rx7cqQUMIekz2dsmx7K7UzFKKo44Z82WbKP+5Th40dELgVb2yCV72oeH/xQdq6Ag7ZNOBENpETBwtqO+lE9QkFM/1WIvN8anrbMqzP7pnCzi44vpNiGj6BHrTeIQgqDNq2GtdOdKJZlAT4JuvX0oQSTkaMlTB/IMACBEtVIG/h5+h3IzlfG0eGBbj0hsbBSdRbibET2SnK+jaHA10fi+Rj3Lu/dKmKdTqfB4LTS1mp/0JExPw1O1k6NaBvdJCrhcl1MpHF0vbOLhyFEgj9Lx+45S3Etwt+oXGcIS/5uP/v3iqI6eqvbQ2JzinsfNSDOzuxAYUw46DV2jDhwr9qofCrCzbNnsWzhDYf2OV6xmOHfBOaX3AUBzzRj0qHPMhepWfegKKSrjwoirW5MFw5J2zW1vmHyIau3xiumrmv09QsvZnUUEBEcCW/WHVPEvE02E4vi6im7Y28ARjfaE7NdnAQTDEaywntU5i5iN318lj+xwCNUjCdgHSDy+T+UbVYusEUO24WxIFqifR8Vxx+Fx9suXw2qz5qofSxTHRF8e+qbFKiDlCFV6nauMwiwUH4bG5p0D4VyTc2E3+M9qIOxr6Qg9W/iJMVjdI2cL1OxYKkvXhi2fJMOpTKLkFBfpLvd/9dPD6Dl5wo69FkUm9hSBhJsiGs3uJKcwt2CUVexybjK/7DDy1Aw2y/xM1kSdcJy1aGD/pTfaEE4Z5ecm3OcAszL8bR+RwnQq07v7iQMI6GGmstijvkTqu++l4Q0qH/Z6L/MsQhqFxWuWqb+6Nvix3vZSz2iGoYNB2Y/4mYbHVwhrdajvC2ICtJq5pCcGit98jhKdZSpKTFWZU7VVrBLtSb2AcFbu09ji4+HJUHlf5DfqWKO0TdnGGiC3y9GDpMNqzUn8cEkplqNL0g7PXJccfHhB+WMOyudN+hnEzEF9zfBKrIhPh/89clLSfEO1gHkaxJG95SqCWSmc7Xzkuqz9e6j3Uf6C8bw4IEcdWi/PNNfbd46Rzbqze5Z0gwYrHlk6775dvMA/xE5bbQUuwygwEjB2cvcHHZwUr7XyNIJ2WeiVUnfzawqEiDOhyABYbMa1dV6IdHnppGACMMA1Pr97Nx2x8CG0qXHsqugarfKAHHKUQFzl2Id/NV6zyo9M8qvUuZbEIr72SpaXxnYtGTiLbJGasJ3+EULqT8WB+w81NnAHvTgx4QanVlPvJc5omcLDBxao4NCdnw8wK+DJRZIc1lAfy5TEbEm0k5jFE3hwVIJoQrexeHTIbNUe/xCQYkcwKxJ0qUCdUrKoc71ktKMMo3y6kc7iRHyQlQkVpA00G4iqsYG1vzonn8ruEm/lvTOxutFo+Ru+So0EH9P/TgaE1D9OJugbErbybP+XP0haeNvVrNdEzdPIYqnAfiadxyAGBdASTiUUDQSdoGbHk40bd+HhsbABt/vb9KZmChK2yBg7w3lgDXCVTukA6L0WIQoPSUrE56p9B9rybteLjJU3YUs1m6oBcxaI4OTD3BPLEdrJg0jLSqO8C7NsDUEM0y4CevP0ZIrkEA+ifg9c3qVE4Gm7BThPdlRAwwKr5AaUEkar0oVqFlymlaVzk10fG7KH3uNOgQip9xT4gKebLfUb5/P0Bx0Xs2X/7Xg4OspM4OTOSZ4K5I49EapqMVNYCErfMkvD/tBQDds3wyBHpIVGPTflowITXXFdTQYze/QQc1OS1TC+Gl02ZLs6itG5w+wQ2z1BQ7drXSUb7WDkLakrhvL0BhXbVe59HNbxW00N1miHAeaA//GhO+wL/K9zUpjgnoKZn5blZ6DGl/bUvFAaLvMPdXIp02Ta5PUXAiXqTm3tIOcvj9GpWVi6+wMj79DtkncvqviijNXyLeqIAWsRHna2cIpTu3nmqC0LusPIJr5A4uqViR6F3dxr/w0dZJHoIj8rLv3y7caCgcmKe4Saw4DGzugHFKwMw/vZ6auwcBc3GSYpRjrma3RcQ3ysLEBzet9Y9lRPeakcPUMpLqeKz1WCULm7LVNUn6xMIbCseahelgviqBtl7m7NH1mHOlSVbXnsKIR/3pKaLLkQV16W6nbF00rN4j1SDPUUmY9xWr/ZuKFpcuMFsiCds1G6Y8JTi+Lpo7RVNwQFAdS++Pm3HQLHyzEb0vd/2kt1wMEBvvma5j3z1XZKIE7M9GH4Wm6zHhHZ9OHT7v6j/dwWELOrrIj/5+vOyuYUDQv8TpdVSsDBnZYiRYNDs40CxSv+PgsFlMMaKS9UvGGiC2Jk9zpPHmnUbVQyTkxEKJ/VSNBjECS2CLPn6P8xC54C+DidROh3fwJhkGKR8Lq8p6GUk7kR05fW09zphmc6tXjIPjL+I45FPiDHO7k/OWUbL8ZEs52E10RkzS1py3UGOAPmFf6+fLdqJ/j/TwDXi8gtS6A13sEpNzSa+5BpXUNg9qChREEevcjcGxJyVWtoxVmPIWKkGyeLifIAjcLfHE4W4y8meUBQRhhhOObLh9q5n3s7QGuo6QK+3W3869vZ7IgNzHaTiQ1EsQBgwUcqNWwQUr6LKMn6/E7iOVND36r0p0u9z/gG7sJt2jcDUDkGuObfLWRcdT3RnkeDAqQIGHHNxrLGoyCOIelWC2XN5qlpImCEhe5ZQD2VzBNgmUmxND6HOzwo7gzv/e264+jzjw4aBQINJn13NxhFur7LkGXlXkxEi2taiu64cDCnaM0NfG9yc4rtOVkO+LZUop3nf3IdxoIiEx2YRIfaPkDXHTsa8udaXJX5ZzYDdIOJoem9naaipoTfD7F3SoVXrT0KvrSA/BwdwELOjg2uarROBQ9ine/w5HNj39G9cE2MvNav3MkI1Kjb4XuH5+JQV9yWotsD0xIfkezr5PuZjSAHUj7D7885KHGe7ugGJMV3/42BgDETeUXAOQmKp26pvb+apzqg7g32Srji9SA+ChoUbZxwgNjc9xppog/1gVoqh4VVfPYPI4kbpMWqVFiOYqjcYNcaIRsZOo7hbTiog/kXcgAf4OlefFL2IvdWIGMg2+/ijttJFp8kCvxQtuRSTtDTttX0DefNmMUPM76XeX9mws/Fms9vzsKuMegY+iyC1Hc79D1p3EuKcxHjckmT10oNHERcL8h73iLCsPM/q0+ILXyayXt8KeAdOB//Myb9PjatGdtI4PIzTEIKxhDi/qMfeSqz10g+nmLZTk2hQQjES5vbnO+YcUX71DRjbyQ1YCQb7+/tn5d7tJ8nqkRLzR/f1LHljBFPeRQq47V40XAttCLihX/dk6u3F4qTf7cS/tXbFL1nHTBr3tVSl+nS8eBQA0M02wZebEX+A86LXGtJUeBBsStRARf4kWnwTjO/wnnRJ9RMMtBlesuDr1SWl7fFHDdAQP7yK4HKsIzt70coH1H/Ws9DztW4vmxE9DByS0c9ZOp5t0cgsFuoKzsbjnRRGM15r+lw1B4NuZZztfEAQTys29nErAjb2zMXx6HvK+KIpKQ7g33ARhsw0k6D9ap4Jy9PrJHlaIZ9SR9uIRB5QxuUWF71z5/TR1ezhh+LtPEYl0XNQ8Wb9oNCujQk0pXFskOm4FyDvfmwjmR5tc45SGQt4EYRb2udVL2z0btihJN6oGLjntkmNnfltgQTzNYCURxFz6K0ROdPhELAlzXHQml/0TJvfQ3HmVgF0ULmZwrBkOtkAeP/DtGMs6xSj4TjHau63R/sujRNnn3z/BddJGg1UWxkVOyznNDIzqlDKvYwL4sTk5HcyJ2YSWMmgNOx99gR1BwWtE5Wj36N0V5Qb4pny0HiKrUe8/hCUE6LyHxtp0SkgtKUhNEgf9IwE9dppMM6YTWk13oduE+CcVDYjyr+FJfntN+fncJYPanVMiSI0aMZCsWJsmcbzy3lIQXNB1a9Ijvy1AGjBnEGLxegM3zI4ux4t44DixPOzwbHsDfEqkNTgf/rYFCG1bANUwTn83lFzk4JHLf83tVeouOMXTc/6gL8uhMEKQRAcHzf2dQrUr0KTGmIIa8liSmPhUUKjH3peiUNkbx3PMLXWV93rI3FPCjjHwkiZiZt4d9X7p8kK8oqA8QfP2YmRwrOaLNLlqrOtjjuFPFkG4HcpFeAb0G2cQ7v2TXDfProI5RD78l57fQoUFdwbVf9+SBrxpg+fhOXhfDCggi2XgZ05Hczcg9YldKWaiBVGESIEECbCssRvzabJPEg0N9neDhipv1CAeFdcg5jhsBmHUHs43yvIa2e/xOeQ5w7rmq/stkATb5PYQYQAef+BdtnIvlBEVXjBS8qsSgtR2wi71/+8UYZXaeCOfEHEK802LV7hNT44GqvKSPhVX+AUtGIyhLa561fc9cI34TbzibabJJS+e+/upVMWPwoeg6MMGaV/Ul5StJpxqxnSx0WOqZwboj0Vr8fi43mfVRfXTEIa9YgrxdNnFMc3L3NJB4da2WFcWk9KP9IhZ57WVVxeelLCLVjuYyfHc0utEs+XtPvWnRqnlA/ppMns+83ZsUuzTVKIoNx7e0wGzEchqmYR2KguKTQ/gm/bRxn42ATNo0HiqUTMfXcFRLJbHF4aOdpK3Z2WP1CPX5tPqyunGXQv0/ZE+cy3xDIma9vbhKwWlMCNVxJErP43YGhEepiGpSDgpGLejRHHZLAqlg4GFKair9l/4rylTAWpM41PUH8dOcuYaZHPv8aDM4CTiWvijDYjBCMMOaDYcl9qnDZN01bbNqVPGd7uHFO/qxHymrSXVnayCdg3j2jCZz9vasErSj9PjCPkPoctkJQWpmX27h8DSl5JETpuCkeey8G+i2Z2xXYyqX6Cl/lhWdVw+DCJBEdwCxRIVqWpR62VHc3AHCbXcpFOizQZSmul8/qWuqUQwn+hpbZvUVKCJeMoql3NLWGNsE/jYZORYcqg1gUrMcCdTHr74Eo0WHNfYZcNNYkIcqex4qGhJG+bCogEmH4MpgyjBqpdGvxsLUUuXfe13zqOfHDGPEo7J1gSglS0be7YhfyZbugJgYS1FTs4Mk9eAmMF2NBsWYfyePpt6J1/c+mEG7DN+zyM6RCOGjYRTJzfEAVSPjpGqSBI39v0+ZeyInahW5E8EppeS6D0TqcEg/ke8stxmH6P3BLD+qEQsTJ7aDNrw6304D032qD1HezCh7MRdav9W3fhUZeGCLu5HXqjht0Kgs1veFK7RZ4xvEIyZUi5F2WTLuQ96EXn8V72RLav+ZHpuDlJ32nvXQ++2Ufneo3oHj2MqQvrlvZFVbHbg0Lmx0pldfHSkiRbY8xS96qdAOo73BBnBHWzS8HIOiMNiHTm6Xr9K8+jJVI2vI3bKpk7E1wnDtu4tsLyVykIizK4WXk2UUB1ij4uAxgn3tfK6lpkmoX26ZbciOXJOTpm8f3SPRKRSm5hAdp3jfn23LWM3N5PD7GawYcZFYdzohCIFCmBMMIG1g6JvcBKPr1lKK8SbBc870rgCB9bFIpOMwKYSrvNsVAnFkC1nx6G8tHEJRlPvyEYvsN3DoxHbAL4Yvw5pze7pVJWRlABlF3tw341JITsACjoThXxf/gtpz199Gj0zwiLQBG1NKIkpIFL3zlxpV129/g6+OccssEJj9kJ+2QvTeWrHPWDZsTKeykGokEfjef8ez2G58Cu97YmZ/GU3tVET1J4xc1X2elQGkxG5dZr7T9Q3auczy66bP62Tz7LyOwY6FIfCfDcn7oL5REnUkAb7TnqDOBJnfzpAp9Z57OAZvoyAozB2Vh5kd1MLcHp3UXvwSHCcm4JuaprVTlP7SQqkQjylzNC7TaCOEw6kjoSM04Diqh4BNOB3dLXZLRkXQA7krbImgjSIZ8bC8ebOJqlC0vCUvFWp9p3rbrK+o91ph9cfDPOo5ozYpzAu4JNxgoqxBzpM6sQyjDVBOSlczprDGOcj2ogeZdPA+Qq3llPMXaHTt1ehDvESpxjmmyxrfttnlt0Jj9T/+R0Ce6olFUOKkzKem+5icy60AZdcRZ8iLqGL85fqxwCWNvFjsTflsHGeDkwjKeOJPdmz3ugMf5R3Okz8GERPGNk6xUU+GFjFw4PjUMcCjkl2DSPVd4tgg4mORGYTwl3cWIrbtZLCpeNki9vzGhc9k0nOrwTZ9SZKtrmmQ+ADTeBwJ/tRNKsZfKTHDGys8ysFMDLmdSMfIP7dsv+bj+9oxVpsphxr6wJEIe9dvMRIisaYrJ+7UAUzqszhWq7D7FVIxzKwRqFq+zxHxBddA50LslGL2QoZGc68KKqj/wyTJp8X7qkf6l/QGgzxLj1xdhdjg0p3Pn4hozESxS1P4YrKJqy9zmdMtwlF83281HezA3KeGZATXAUlNBTaoAsTXFCG8qTa1qSw01C2SqoGd80ac5OSivO7qGCS+PWlzmnjAhkJbjxZOKLiqQWJsDb5w2qV2pWSunjnd+5MFsv2AhYzOaPtB6lqCDIbZxI+jn29ODpKrFLllG67wxS4Hlh15bm4+Cb2oFWhg0b+nYFSU7e/D29NTHxeZ2hY90mNjePWVH3Ivp2SiSrE/ROuhfHhiglx1uLoSAsJoGbUIv0GNPJh9dkUFujc2lPb/x+qakatncAAlYBmGlWKSqmP3CvS4N4gZVixH54gVm2A851s0FITk83cXTnHdMZXiGN20h9cbqZEUkqBQ4/v3vemgrUSwN7uQusulD9slMILet9U9n7Nci4TBKxkMi6UK7JWnhHk2kiHOSJIxnj0B/EBJYBz7l/n3FLkhQcRRfP3ODKEBZ9y7NgPdE+bhRT19Loh3nybCxrX0C2h4x6T6WaaYgUaXDFKwurRP1XRO9/RzCcQwk0sZmuHMc5q1FIgDzL9t04jwtmvkAfCU/7tL3koPCQI6xKPL643HnB8m3kCjbPs7/t8m5cxpy57EMQFbRR6svTX/g2oGSIVvphDcQQzpaVY3ssjwASbz3hTIczSu7jFY/5x1iR0n1uq5UVdppxevkUrY7lGZLQnP6zgU0NlMiX0gp+Lwrq6sXSLtYwg7XVz+IuYHtkTaFiDJlVtNS2vyan9Hw5W2jxvb1vN7+WrR7VNMuztFl/uf1P+0t1XJjbRfRwz7f9g3QkwcXpwSfoBaTpuSa+Jef/D7GXKnit7VDReZJe9/rC9uUrIfHEFc7wGOyqdhHuPLzFVelZO/SM4YHn3DEovgLwPSjI/YVVnuV7FM3/QtJK9QcP3vzouiBmgukE8HH8j4SH6raPPifcyXUnOCITDmfeaXmG8w3HUfNaAY7WT1BYfyfeWgbyQoUwcmhlT0OriN6zD27r7ijUnPEAxn99YWLRHZqcN9kYncTagP0BoU2xl+k+CQJtmhlVav4qGuRWfasqHsNnX3PUVSOGmpRMjklkaAVTAJWEV2j/883MOLc2mY32i3+ZBgK5+ydyT3uVfz2UfGrW5IF8PAbbzCQ9Tzoq6tb+Sly8jdbDU1CbqD4hU9HHSbDiVfhO7R7BDenGUQIOnk0JEcTRiZsq4ANAYXIbiZHfpCkP/rYtnUuwBBk4HDEPN+kbPuaOE/8NJhw1VX2LhFd7dHgkZwgWbSACc5y45SCorj8PW0qlRtDNVNxBzC43lLirV6uhgKsi7YEbMZH4tjPpKgfXLOSFQtzXFTHInyPJJaDJx+yCGvTzVmtBjq8AxfCo8SX8dPwxEEAmJQV5KZHDabm015MQ2raL0lXBkWMKqRgtziHD38/7ybQV2xB8gqOL44xl2cfUww0kW2YNJLUlwwiaPH06RDVM15cyNJk1Rm2LZmaDT52JAjNex6oNeYJzFy+4mq5PTCSu/cjlaEASScl8OIjcYELnynwZ2x80eVefwT6AbF6GvRO3dc//qK6lynEDT1y/zVySKNOYv93uq/mgAAgUt8MpB1Z34eEz/zW8aKjrkjUM3Bp2ZQ+D8JXSE61sI/3dTSZy7hJg+44zceHJAyhaQ77e2TA5yazp4gdaBHgXjVgKxrlYhEIDJd/+VW3kv73WFcps/UUPln3jG2PnYiCTZWbZlwcPeVmJMIeHk/yw7XeGW2VHx8Q20A62Dslyn/cAkbPHyPQAQrhBCB81/agAviQRgpYvJd+Pi6ozr6n1M3MkC1MEsdkrh0VGMcTogVyRNNw0P1dbYHZMzP7lMODY/x+/qvHMfrfYpghR81pzWz2GkOR9PGQKTs2KY/z5ljmBVGN7hthZcfr7oxI1gleaQHWaV/nrBi+hdPaoKpictj17pa/7xA6OU5K+wWgpllrwzaMfVXcP1gnPUPEe2OVxkQfauJ7K34kfwACsLjU2ccUr6YACGv33OhlDyihLjX0utSG1C3FjpyqXbWkO4gxiZGrbi/1jlSMU4IHB/XqyvC3Jus1y388O6jWoB8TYwJfD2gpACcrd9AqVSrf4GYvoKQFw0v/47OMtxfoiJEJ0Q1bkHGbqO88ubQtR9ZN6jzuce7wCQfm6RxUNV5rodCpN6xh3+w8eA5PjOj28yMnWucohCzczWpbFh6cM+s9WK+vhXwC3PORhqiwJfi8xLORktLIcODJJzfd9frDDewlCDrffe/nRxEbLJEtiqGB8O3B7mB6ZzkD+wJrNaThMzVleDkIs2SMIU1hrnU86QRGJI5ckkbbFghkKKsfII66LXkcQIT/lRg+sF+qhs5exiv6zBfe2MgKaxG5S1/hqCsWJd6Ored7F4AotSi9/ScWbaBs3QucU6l4IG0OaQ25dQsIn1l8bS0XslX6EGGOeJo//ZeFNMBHsZzclhfjf4tsA6l7n+LFruYdqnJ+0lMBJhtyPibOXyWHVMIx9V9AU4UYB9TzvHZa38PF+yJmF+NafI9OcLq3W+OUnxkUPxFdG8uqWp6K2lJvYQ12GDFGY9GSbIaaEieypFKnnp5feG1YJYlNow34O6WOToCwtRGwR/lkLdgzSatNk5JI6/t9JkGNQu3FFcpFt3BANiR+luGLeTCyttgDZHi20kq2qGg8dpMGHkJtpufLGTD/BMnY/zROe9wbYiaS4KrMV3JkgTTepDuE698fqyLqkmemjk4DxGIKDOjHDycY4WB+rrWr9wCWU6FhkRyakNm0/jsYfGzWCqeaadgXQyIE1fXAueahaG+rA+qrw88IdhcVhShfKUZYXQRytHSyDWz+pj8N+bOrFD+YRGzMf66jfl9ONsTvkVSwdiqRPXyWrmzcPLtUtUpKwCTwB0SibAmZpw6upjd55TiieHnUYnPgPx9QF+TcG2e8O2V+9hhHYJqPXHNbCSJJP9P0hzC9U94rraU1GnVsQfUWHaXjWp3DHWfsB/V68AD+c7ItzkLlEt8BlgycMy0gd/CE4Z39eTCnOH5LGd27yCjyOjPv2L+gMWhVU+aX9y4fUMOh0h/Xsg9Z3xtyqvUvOk6/kS11JrW4RvYpWLPW0h7iA1HRE4lO7BBtO9LSWPXM4S6C36izF7+gzifCXErkX9Ja3764OXPetU348OvuiAKMIOGrbIAf80egrCS31RQNUo+ESP8riCEURknhn6O7tmKPZrcs/yl/afQch6xZwoFWF6xvQ7PENhK3GFku4aoFjj9KjBPNyf7yKTariKQwundK3TAlMk/oKajpC8tBoUr7r7hN+vyX4m6NcxT5rDGWchr4xSkaiVa4Jy8hQhv6nDopHZqYWttmJ7Bvq8qz2H82x93aYOX+ms6+9832Ylxozyfj7aGS+5/xi+wYJTRG8KinGs/mu1Hf77BOdNxPruV60QVa8OlEcTb/G2m5GAVwiZ6x5rKzBegmxSFPs568sSRDak0URypq6il6wc3Lv2RyWm7L6VnccysJrf/mmAspAHE6SXZSoWFjdAJQeSOkEl7+HlMCMBQRvbjU/l6oHd8dXmREGF0FXp5LU4WBPkDgZgqrm5zq3x4Kbd0BvpVhNQ9HpJf0j1N/N+0sSYm9zYyiX80224DwCllHD0Ojc1Fkn+1J5V8MR5JPSLEp521/QV25bgvxDFJS0iOZIR77DRryDL478mgceTCW5aTWrrE9zDO7vIn40qcXZryJqiopI1sP8QTd4LVY9DTvqdfd/dxW2zcwQ1djewZRMeGn58BVnTgnRQQ+I/lGywPnkeTnRAf+Jzs0cVNNv9+X7m6OG1rU+v4nsvauO45pL0PDUEnzgv/ufElrePpDqbHBNmh/s3tGyeEoKz4b5O0BIyzCAA"},"fuso_horario":"America/Fortaleza","whatsapp":{"numero":"5583998274400","horario":"Segunda a sexta, 8h \u00e0s 18h; s\u00e1bado, 8h \u00e0s 12h"},"catalogo":{"feed":"/xml/google-shopping","cache_minutos":60,"pre_carregar_seg":3,"url":"catalog.json","idade_maxima_horas":3},"recursos":{"carrinho":true,"frete":true,"comparar":true,"simular_carrinho":true,"pedidos":true,"simular_pedidos":true,"autocompletar":true,"avaliacao":true,"lembrar_conversa":true,"preco_ao_vivo":true},"convite":{"ativo":true,"max_por_visita":2,"some_em_segundos":30,"produto":{"ativo":true,"segundos":15},"busca":{"ativo":true,"segundos":8},"retorno":{"ativo":true,"segundos":10},"geral":{"ativo":true,"segundos":20}},"cidade_loja":{"cidade":"Cajazeiras","uf":"PB","cep":"58900000"},"ativacao":{"parametro_teste":"assistente","valor_teste":"teste","aberto_para_todos":false},"gerador":{"buscar_product_id":true,"ler_paginas":true,"intervalo_entre_paginas_seg":1.2,"queda_maxima_itens_pct":20,"desconto_maximo_pct":60,"max_paginas_por_execucao":150,"revalidar_paginas_dias":7,"revalidar_por_execucao":40},"resultados":{"exatos_por_pagina":4,"alternativas":3,"combina_com":2,"grupos_refinar_visiveis":2},"suporte":{"gerar_protocolo":false,"prefixo_protocolo":"LRP"}},"textos":{"saudacao":["{cumprimento} Sou o {assistente} do {loja}. Me diga o que voc\u00ea procura, com tamanho, medida ou faixa de pre\u00e7o, que eu busco no nosso cat\u00e1logo.","{cumprimento} Aqui \u00e9 o {assistente}. Posso buscar m\u00f3veis, eletro e colch\u00f5es no cat\u00e1logo do {loja}. O que voc\u00ea procura?"],"atalhos_iniciais":["Ver ofertas","Cama box","Guarda-roupa","Geladeira","Fog\u00e3o","Ajuda com um pedido","Falar com vendedor"],"entendi":"Entendi:","exatos":["Encontrei {n} {plural} que atendem ao que voc\u00ea pediu.","Temos {n} {plural} do jeito que voc\u00ea pediu."],"exato_um":["Encontrei 1 {nome} que atende ao que voc\u00ea pediu."],"exatos_mais":"Mostrar mais {n}","sem_exatos":["N\u00e3o temos {pedido} no momento.","No momento n\u00e3o temos {pedido} em estoque."],"sem_exatos_alternativas":"Veja abaixo os mais pr\u00f3ximos do que voc\u00ea pediu. Cada um diz em que \u00e9 diferente.","alternativas_titulo":"Mais pr\u00f3ximos do que voc\u00ea pediu","combina_titulo":"Combina com o que voc\u00ea escolheu","diferenca_prefixo":"Diferen\u00e7a:","nao_informado":"confirme na p\u00e1gina do produto","nao_entendi":["N\u00e3o entendi o que voc\u00ea procura. Escolha uma categoria ou escreva o produto, por exemplo: \"cama box queen\" ou \"geladeira 220v\".","Desculpe, n\u00e3o reconheci esse pedido. Voc\u00ea pode escolher uma categoria abaixo ou falar com um vendedor."],"nao_entendi_parte":"N\u00e3o reconheci: {palavras}. Busquei s\u00f3 pelo restante.","ambiguo":"Voc\u00ea quis dizer qual destes?","guia":"Para acertar, me diga:","ofertas":["Estas s\u00e3o as maiores ofertas do momento, pelo desconto do pre\u00e7o \"De\" para o Pix."],"mais_vendidos_sem_dados":"Ainda n\u00e3o tenho o ranking de vendas por aqui, ent\u00e3o mostro as maiores ofertas do momento.","menor_preco":["Estes s\u00e3o os de menor pre\u00e7o no Pix."],"comparar":"Selecione at\u00e9 3 produtos nos cards e toque em \"Comparar\".","comparar_titulo":"Compara\u00e7\u00e3o","frete_pedir":"Para calcular o frete, me diga seu CEP (s\u00f3 n\u00fameros) ou sua cidade.","frete_produto":"Frete para {produto}:","frete_estimativa":"Estimativa para {cidade}-{uf}. O valor exato depende do seu CEP.","frete_cidade_nao_encontrada":"N\u00e3o encontrei essa cidade. Me diga o CEP (s\u00f3 n\u00fameros) ou escolha uma cidade da lista.","frete_qual_produto":"Para qual produto voc\u00ea quer calcular o frete? Toque em \"Calcular frete\" no card dele.","frete_indisponivel":"N\u00e3o consegui calcular o frete por aqui. Abra a p\u00e1gina do produto e informe seu CEP l\u00e1, ou fale com um vendedor.","frete_desligado":"O frete \u00e9 calculado na p\u00e1gina do produto: toque em \"Ver produto\" e informe seu CEP. Se preferir, um vendedor calcula pelo WhatsApp.","frete_sem_opcao":"O site n\u00e3o encontrou op\u00e7\u00e3o de entrega deste produto para o CEP {cep}. Confira o CEP ou fale com um vendedor.","frete_fora_site":"O c\u00e1lculo de frete s\u00f3 funciona dentro do site da loja. Abra o produto no site para calcular.","carrinho_ok":"Adicionado ao carrinho: {produto}.","carrinho_ir":"Ir para o carrinho","carrinho_escolher_variante":"Esse produto tem mais de uma op\u00e7\u00e3o. Qual voc\u00ea quer adicionar?","carrinho_falhou":"N\u00e3o consegui adicionar por aqui. Abra o produto no site e adicione por l\u00e1.","carrinho_fora_site":"Adicionar ao carrinho s\u00f3 funciona dentro do site da loja.","fab_titulo":"Fale com o {assistente}","convite_fechar":"Fechar","convite_produto_titulo":"Precisa de ajuda para comprar?","convite_produto_texto":"Mostro a ficha t\u00e9cnica, calculo o frete e chamo um vendedor.","convite_produto_texto_sem_frete":"Mostro a ficha t\u00e9cnica e chamo um vendedor.","convite_ficha":"Ficha t\u00e9cnica","convite_frete":"Calcular frete","convite_vendedor":"Falar com vendedor","convite_vendedor_resposta":"Claro! Toque no bot\u00e3o abaixo e um vendedor te atende pelo WhatsApp.","convite_busca_titulo":"Procurando {termo}?","convite_busca_texto":"Eu te ajudo a escolher pelo tamanho, pela voltagem e pelo pre\u00e7o.","convite_ver_opcoes":"Ver op\u00e7\u00f5es","convite_retorno_titulo":"Ainda decidindo?","convite_retorno_texto":"Voc\u00ea olhou: {produto}","convite_ver_de_novo":"Ver de novo","convite_parecidos":"Ver parecidos","convite_parecidos_bolha":"Ver {plural}","convite_geral_titulo":"Oi! Eu sou o {assistente}.","convite_geral_texto":"Posso te ajudar a encontrar o produto certo?","convite_ofertas":"Ver ofertas","convite_duvida":"Tirar uma d\u00favida","preco_atualizado":"Pre\u00e7o atualizado agora.","preco_mudou_acima":"O pre\u00e7o mudou para {valor}, acima de {limite} que voc\u00ea pediu.","preco_mudou_abaixo":"O pre\u00e7o mudou para {valor}, abaixo de {limite} que voc\u00ea pediu.","indisponivel_agora":"Indispon\u00edvel no site neste momento.","glossario_sem_resposta":"Ainda n\u00e3o tenho a explica\u00e7\u00e3o de {termo} aprovada pela loja. Um vendedor explica pelo WhatsApp.","glossario_ver_produtos":"Ver {plural} com {termo}","glossario_o_que_e":"O que \u00e9 {termo}?","guia_titulo":"Como escolher: {nome}","garantia_produto":"Pela ficha t\u00e9cnica de {produto} \u2014 {garantias}.","faq_ver_pagina":"Ver a p\u00e1gina completa","faq_sem_resposta":"Essa informa\u00e7\u00e3o eu n\u00e3o consigo confirmar por aqui. Fale com um vendedor pelo WhatsApp que ele te responde na hora.","whatsapp_botao":"Falar com vendedor no WhatsApp","whatsapp_msg":"Ol\u00e1! Estava no site do {loja} procurando {pedido} e queria ajuda.","whatsapp_msg_generica":"Ol\u00e1! Estava no site do {loja} e queria ajuda de um vendedor.","whatsapp_msg_duvida":"Ol\u00e1! Estava no site do {loja} e tenho uma d\u00favida: {duvida}","whatsapp_msg_pergunta":"Ol\u00e1! Estava no site do {loja} vendo {produto} e tenho uma d\u00favida: {pergunta}","pp_sim":"Sim, {verbo} {carac}.","pp_nao":"N\u00e3o, n\u00e3o {verbo} {carac}.","pp_ni":"A ficha t\u00e9cnica n\u00e3o informa se {verbo} {carac}. Um vendedor confirma pelo WhatsApp.","pp_varios":"Sobre \"{carac}\", nas op\u00e7\u00f5es que mostrei:","pp_item_sim":"sim","pp_item_nao":"n\u00e3o","pp_item_ni":"a ficha n\u00e3o informa","pp_muitos_sim":"Das {n} {plural} que mostrei, {k} {verbo} {carac}:","pp_muitos_nenhum":"Nenhuma das {n} {plural} que mostrei {verbo} {carac}.","pp_valor_ni":"A ficha t\u00e9cnica n\u00e3o informa {rotulo}. Um vendedor confirma pelo WhatsApp.","pp_valor_varios":"{rotulo} das {plural} que mostrei:","pp_valor_resumo":"{rotulo} das {n} {plural} que mostrei: {valores}.","pp_sem_info":"{n} sem a informa\u00e7\u00e3o na ficha","pp_e_mais":"E mais {n}. Toque em um produto para ver a ficha completa.","pp_ver_com":"Ver {plural} {carac}","pp_opcoes":"op\u00e7\u00f5es","pp_sem_produto":"Sobre qual produto? Me diga o nome ou o que voc\u00ea procura que eu busco.","catalogo_velho":"Os pre\u00e7os podem ter mudado desde a \u00faltima atualiza\u00e7\u00e3o. Confira o valor atual na p\u00e1gina do produto.","catalogo_falhou":"N\u00e3o consegui carregar o cat\u00e1logo agora. Tente de novo em instantes ou fale com um vendedor.","agradecimento":["De nada! Se precisar de mais alguma coisa, \u00e9 s\u00f3 chamar.","Por nada! Estou por aqui."],"cumprimento_periodo":{"bom dia":"Bom dia!","boa tarde":"Boa tarde!","boa noite":"Boa noite!"},"cumprimento_oi":"Oi, {periodo}!","cumprimento_ola":"Ol\u00e1, {periodo}!","periodo_tenha":{"bom dia":"um bom dia","boa tarde":"uma boa tarde","boa noite":"uma boa noite"},"saudacao_resposta":["{cumprimento} Em que posso ajudar? Me diga o produto, a medida ou a faixa de pre\u00e7o.","{cumprimento} O que voc\u00ea procura hoje? Pode escrever o produto, a medida ou a faixa de pre\u00e7o."],"saudacao_tudo_bem":"{cumprimento} Tudo certo por aqui! Em que posso ajudar? Me diga o produto, a medida ou a faixa de pre\u00e7o.","saudacao_meio":"{cumprimento} Se precisar de mais alguma coisa, \u00e9 s\u00f3 me dizer.","agradecimento_periodo":"Por nada! Tenha {periodo}.","despedida":["At\u00e9 logo! Se precisar, \u00e9 s\u00f3 chamar.","At\u00e9 mais! Estou por aqui quando precisar."],"despedida_periodo":"At\u00e9 logo! Tenha {periodo}.","confirmacao":["Combinado! Se quiser ver mais alguma coisa, \u00e9 s\u00f3 me dizer.","Certo! Estou por aqui se precisar."],"risada":"Haha! Se quiser, me diga o que voc\u00ea procura que eu busco no cat\u00e1logo.","presenca":"Estou aqui! Sou o {assistente}, o assistente virtual do {loja}. Me diga o que voc\u00ea procura.","sobre_bot":"Sou o {assistente}, o assistente virtual do {loja}. Eu busco produtos no nosso cat\u00e1logo, com o pre\u00e7o e o estoque do site. Se preferir falar com uma pessoa, toque no bot\u00e3o abaixo e um vendedor te atende no WhatsApp.","ver_produto":"Ver produto","adicionar_carrinho":"Adicionar ao carrinho","calcular_frete":"Calcular frete","ver_ficha":"Ficha t\u00e9cnica","remover_filtro":"Remover filtro {filtro}","ver_todos_site":"Ver todos no site","pix":"no Pix","parcelas":"ou {n}x de {valor} sem juros","cartao_1x":"","desconto_selo":"{pct}% OFF","cores":"{n} cores","atende_bivolt":"Bivolt","sobre_so_esses":["Sim. Hoje temos {n} {plural} em estoque que atendem ao que voc\u00ea pediu, e j\u00e1 est\u00e3o todos aqui em cima.","Isso mesmo: s\u00e3o {n} {plural} com estoque para esse pedido, todos mostrados acima."],"sobre_tem_mais":["Temos {n} {plural} com estoque para esse pedido. Mostrei {mostrados}; veja o restante abaixo."],"sobre_sem_filtro":"Se quiser ampliar, posso tirar algum filtro:","sobre_cores":"As cores dispon\u00edveis de cada produto aparecem no pr\u00f3prio card. Toque na cor para ver o pre\u00e7o dela.","sobre_um":["Sim. Hoje \u00e9 s\u00f3 esse {nome} que atende ao que voc\u00ea pediu."],"correcao":"Mostrando resultados para {corrigido}. Voc\u00ea escreveu \"{original}\".","carrinho_simulado":"Teste local: nada foi para um carrinho de verdade. No site, o produto entra no carrinho da loja.","continuar_comprando":"Continuar comprando","refinar_titulo":"Refinar","refinar_mais":"Mais filtros ({n})","refinar_menos":"Menos filtros","ordenar":"Ordenar:","ordenar_menor_preco":"Menor pre\u00e7o","ordenar_maior_desconto":"Maior desconto","limpar_filtros":"Limpar filtros","ver_sem":"Ver sem \"{filtro}\" ({n})","avaliacao_pergunta":"Essa resposta ajudou?","avaliacao_obrigado":"Obrigado pelo retorno!","avaliacao_motivo":"O que faltou?","avaliacao_motivos":["N\u00e3o era o produto","Faltou op\u00e7\u00e3o","Pre\u00e7o","N\u00e3o entendeu"],"contexto_produto":"Voc\u00ea est\u00e1 vendo {produto}. Posso ajudar com:","contexto_ficha":"Ficha t\u00e9cnica","contexto_cores":"Outras cores","contexto_parecidos":"Comparar com parecidos","contexto_frete":"Calcular frete","contexto_sem_parecidos":"N\u00e3o encontrei produtos parecidos com estoque para comparar.","cores_disponiveis":"Cores dispon\u00edveis de {produto}:","uma_cor":"Esse produto s\u00f3 tem a cor {cor} com estoque.","menu_recomecar":"Come\u00e7ar de novo","menu_letra_maior":"Letra maior","menu_letra_menor":"Letra menor","menu_vendedor":"Falar com vendedor","menu_carrinho":"Ver carrinho","expandir":"Expandir","reduzir":"Reduzir","recomecou":"Pronto, come\u00e7amos de novo.","comparar_bandeja_1":"1 produto selecionado. Escolha mais 1 ou 2.","comparar_bandeja_n":"{n} produtos para comparar","comparar_vagas":"cabe mais {n}","comparar_resumo":"Principais diferen\u00e7as:","zoom_fechar":"Fechar foto","foto_ampliar":"Ampliar foto","fab":"Ajuda","fab_continuar":"Continuar conversa","menu_tamanho_letra":"Tamanho da letra","sem_filtro":"Ver sem \"{filtro}\"","carrinho_simulado_itens":"Teste local: o carrinho \u00e9 simulado. Itens adicionados pelo chat: {itens}.","carrinho_escolher_cor":"Escolher a cor","escolha_cor":"Escolha a cor antes de adicionar.","sem_nome":["N\u00e3o encontrei {pedido} no nosso cat\u00e1logo."],"suporte_pergunta":"Claro, vou te ajudar. \u00c9 sobre o qu\u00ea?","suporte_assuntos":[["entrega","Entrega do pedido"],["troca","Troca ou devolu\u00e7\u00e3o"],["defeito","Defeito ou montagem"],["cancelamento","Cancelamento ou estorno"],["pagamento","Pagamento ou nota fiscal"],["outro","Outro assunto"]],"suporte_comprar":"Quero comprar um produto","suporte_comprar_resposta":"\u00d3timo! Me diga o que voc\u00ea procura ou escolha uma categoria:","suporte_pedido":"Se tiver o n\u00famero do pedido, digite aqui (s\u00f3 os n\u00fameros). Se n\u00e3o tiver, toque em \"N\u00e3o tenho o n\u00famero\".","suporte_sem_pedido":"N\u00e3o tenho o n\u00famero","suporte_protocolo_intro":"Pronto! Gerei o protocolo do seu atendimento. Toque em \"Enviar no WhatsApp\": a mensagem j\u00e1 vai com o protocolo e o assunto, \u00e9 s\u00f3 enviar.","suporte_pronto":"Pronto! Toque em \"Enviar no WhatsApp\": a mensagem j\u00e1 vai escrita com {itens}. \u00c9 s\u00f3 enviar.","suporte_titulo":"Atendimento pelo WhatsApp","suporte_acompanhar":"Acompanhar em Meus Pedidos","suporte_acompanhar_nota":"Mostra o rastreio da entrega. Precisa entrar na sua conta do site.","pedidos_consultando":"Consultando seus pedidos\u2026","pedidos_login":"Para eu mostrar seus pedidos e o rastreio da entrega, entre na sua conta do site. Depois do login, eu volto aqui com eles.","pedidos_entrar":"Entrar na minha conta","pedidos_vendedor":"Prefiro falar com um vendedor","pedidos_voltou":"Pronto, voc\u00ea entrou na sua conta.","pedidos_lista":"Estes s\u00e3o seus \u00faltimos pedidos:","pedidos_numero":"Pedido n\u00ba {numero}","pedidos_ver":"Ver pedido e rastreio","pedidos_falar":"Falar sobre este pedido","pedidos_falar_bolha":"Quero falar sobre o pedido {numero}","pedidos_abrir_todos":"Ver todos em Meus Pedidos","pedidos_nenhum":"N\u00e3o encontrei pedidos nesta conta. Se a compra foi feita com outro e-mail ou na loja f\u00edsica, um vendedor te ajuda.","pedidos_logado_sem_lista":"Voc\u00ea j\u00e1 est\u00e1 na sua conta. Seus pedidos e o rastreio da entrega ficam em Meus Pedidos:","pedidos_abrir":"Abrir Meus Pedidos","pedidos_restaurado":"Seus pedidos e o rastreio da entrega ficam em Meus Pedidos, na sua conta do site.","pedidos_simulado":"Teste local: pedidos de exemplo. No site, aparecem os pedidos de quem estiver logado.","pedidos_login_simulado":"Teste local: login simulado.","suporte_protocolo_titulo":"Protocolo de atendimento","suporte_copiar":"Copiar","suporte_copiado":"Copiado!","suporte_enviar_whatsapp":"Enviar no WhatsApp","suporte_whatsapp_msg":"Ol\u00e1! Vim do site do {loja} e preciso de ajuda.\nProtocolo: {protocolo}\nAssunto: {assunto}\nPedido: {pedido}\nResumo: {relato}","suporte_botao":"Preciso de ajuda com um pedido","suporte_ou_compra":"Voc\u00ea precisa de ajuda com um produto que comprou aqui, ou quer ver op\u00e7\u00f5es de {plural}?","suporte_ajuda_comprado":"Ajuda com minha compra","suporte_ver_opcoes":"Ver {plural}","adicionar_curto":"Adicionar","filtrar":"Filtrar e ordenar","carrinho_combina_ok":"\u2713 Combina com {produto}, que j\u00e1 est\u00e1 no carrinho ({motivo}).","carrinho_combina_alerta":"Aten\u00e7\u00e3o: {produto}, que j\u00e1 est\u00e1 no carrinho, n\u00e3o combina com este item ({motivo}). Confira antes de finalizar a compra.","numero_preco":"O n\u00famero {n} \u00e9 o pre\u00e7o m\u00e1ximo?","numero_sim_preco":"Sim, at\u00e9 {n} ({qtd})","numero_ignorar":"N\u00e3o, mostrar sem o n\u00famero","exatos_nome":["Encontrei {n} produtos com \"{palavras}\" no nome."]},"taxonomia":{"tipos":[{"id":"smart_tv","nome":"Smart TV","plural":"Smart TVs","categorias":["> televisor"],"termos":["tv","tvs","televisao","televisor","smart tv","smartv","smart"],"atributos":["tela_pol","tecnologia","resolucao","sistema","marca"],"guia":{"atributo":"tela_pol","pergunta":"Qual tamanho de tela voc\u00ea procura?","opcoes":[["At\u00e9 32\"",{"tela_max":32}],["40\" a 50\"",{"tela_min":40,"tela_max":50}],["55\" ou mais",{"tela_min":55}]]},"combina":["rack","painel","suporte_tv"]},{"id":"suporte_tv","nome":"Suporte para TV","plural":"Suportes para TV","categorias":["suporte para tv"],"termos":["suporte tv","suporte para tv","suporte de tv","suporte"],"atributos":["tv_min_pol","tv_ate_pol"]},{"id":"caixa_som","nome":"Caixa de som","plural":"Caixas de som","categorias":["> audio >"],"termos":["caixa de som","caixa amplificada","som","som portatil","caixinha"],"atributos":["potencia_w","marca"]},{"id":"cama_box","nome":"Cama box","plural":"Camas box","categorias":["> cama box >","> cama unibox"],"termos":["cama box","cama","camas","box","cama box conjugada","unibox","cama unibox"],"atributos":["medida_cama","molas","marca"],"guia":{"atributo":"medida_cama","pergunta":"Qual medida voc\u00ea procura?","opcoes":[["Solteiro",{"medida_cama":"Solteiro"}],["Solteir\u00e3o",{"medida_cama":"Solteir\u00e3o"}],["Casal",{"medida_cama":"Casal"}],["Queen",{"medida_cama":"Queen"}],["King",{"medida_cama":"King"}]]},"combina":["cabeceira","capa_colchao","travesseiro"]},{"id":"base_box","nome":"Base box","plural":"Bases box","categorias":["> bases >"],"termos":["base box","box bau","base com bau","base"],"atributos":["medida_cama","marca"],"combina":["colchao","cabeceira"]},{"id":"colchao","nome":"Colch\u00e3o","plural":"Colch\u00f5es","categorias":["> colchoes >"],"termos":["colchao","colchoes","colch\u00e3o"],"atributos":["medida_cama","molas","marca"],"guia":{"atributo":"medida_cama","pergunta":"Qual medida de colch\u00e3o?","opcoes":[["Solteiro",{"medida_cama":"Solteiro"}],["Casal",{"medida_cama":"Casal"}],["Queen",{"medida_cama":"Queen"}],["King",{"medida_cama":"King"}],["Ber\u00e7o",{"medida_cama":"Ber\u00e7o"}]]},"combina":["base_box","capa_colchao","travesseiro"]},{"id":"beliche","nome":"Beliche","plural":"Beliches","categorias":["> beliche"],"termos":["beliche","beliches","treliche"],"atributos":["marca"],"combina":["travesseiro"]},{"id":"capa_colchao","nome":"Capa de colch\u00e3o","plural":"Capas de colch\u00e3o","categorias":["capa de colchao"],"termos":["capa de colchao","protetor de colchao","capa colchao","protetor colchao"],"atributos":["medida_cama"]},{"id":"travesseiro","nome":"Travesseiro","plural":"Travesseiros","categorias":["> travesseiro"],"termos":["travesseiro","travesseiros"],"atributos":["marca"]},{"id":"cabeceira","nome":"Cabeceira","plural":"Cabeceiras","categorias":["> cabeceira"],"termos":["cabeceira","cabeceiras","cabeceira estofada"],"atributos":["medida_cama","largura_cm"],"combina":["cama_box"]},{"id":"guarda_roupa","nome":"Guarda-roupa","plural":"Guarda-roupas","categorias":["guarda-roupas"],"termos":["guarda-roupa","guarda roupa","guarda roupas","guarda-roupas","roupeiro","armario de roupa","guardaroupa","guardaroupas"],"atributos":["portas","gavetas","espelho","porta_correr","medida_cama","largura_cm","marca"],"guia":{"atributo":"portas","pergunta":"Quantas portas voc\u00ea procura?","opcoes":[["2 ou 3 portas",{"portas_max":3}],["4 a 6 portas",{"portas_min":4,"portas_max":6}],["7 ou mais",{"portas_min":7}]]},"combina":["comoda","mesa_cabeceira"]},{"id":"comoda","nome":"C\u00f4moda","plural":"C\u00f4modas","categorias":["> comoda$","comoda infantil"],"termos":["comoda","comodas","c\u00f4moda"],"atributos":["gavetas","portas","largura_cm"]},{"id":"mesa_cabeceira","nome":"Mesa de cabeceira","plural":"Mesas de cabeceira","categorias":["mesa de cabeceira"],"termos":["mesa de cabeceira","criado mudo","criado-mudo","mesinha de cabeceira","criado"],"atributos":["gavetas"]},{"id":"penteadeira","nome":"Penteadeira","plural":"Penteadeiras","categorias":["penteadeira"],"termos":["penteadeira","penteadeiras"],"atributos":["gavetas","espelho"]},{"id":"sapateira","nome":"Sapateira","plural":"Sapateiras","categorias":["sapateira"],"termos":["sapateira","sapateiras"],"atributos":["portas"]},{"id":"berco","nome":"Ber\u00e7o","plural":"Ber\u00e7os","categorias":["> berco"],"termos":["berco","ber\u00e7os","ber\u00e7o","bercos"],"atributos":["marca"],"combina":["colchao"]},{"id":"sofa","nome":"Sof\u00e1","plural":"Sof\u00e1s","categorias":["> sofa$","> sofa "],"termos":["sofa","sofas","sof\u00e1","estofado","estofados","sofa de canto","sofa cama"],"atributos":["lugares","retratil","reclinavel","largura_cm","marca"],"guia":{"atributo":"lugares","pergunta":"Para quantos lugares?","opcoes":[["2 lugares",{"lugares":2}],["3 lugares",{"lugares":3}],["4 ou mais",{"lugares_min":4}]]},"combina":["poltrona"]},{"id":"poltrona","nome":"Poltrona","plural":"Poltronas","categorias":["> poltrona"],"termos":["poltrona","poltronas","poltrona do papai"],"atributos":["reclinavel","marca"]},{"id":"rack","nome":"Rack","plural":"Racks","categorias":["> rack"],"termos":["rack","racks","rack com painel","rack para tv","rack pra tv"],"atributos":["tv_ate_pol","largura_cm","portas"],"guia":{"atributo":"tv_ate_pol","pergunta":"Para TV de at\u00e9 quantas polegadas?","opcoes":[["At\u00e9 42\"",{"tv_ate_pol":42}],["At\u00e9 55\"",{"tv_ate_pol":55}],["At\u00e9 65\"",{"tv_ate_pol":65}],["75\" ou mais",{"tv_ate_pol":75}]]},"combina":["smart_tv","painel"]},{"id":"painel","nome":"Painel para TV","plural":"Pain\u00e9is para TV","categorias":["> painel"],"termos":["painel","paineis","painel para tv","painel pra tv","painel de tv"],"atributos":["tv_ate_pol","largura_cm"],"guia":{"atributo":"tv_ate_pol","pergunta":"Para TV de at\u00e9 quantas polegadas?","opcoes":[["At\u00e9 42\"",{"tv_ate_pol":42}],["At\u00e9 55\"",{"tv_ate_pol":55}],["At\u00e9 65\"",{"tv_ate_pol":65}],["75\" ou mais",{"tv_ate_pol":75}]]},"combina":["smart_tv","rack"]},{"id":"estante","nome":"Estante","plural":"Estantes","categorias":["> estante"],"termos":["estante","estantes","estante home","home","home theater"],"atributos":["tv_ate_pol","largura_cm"],"combina":["smart_tv"]},{"id":"aparador","nome":"Aparador","plural":"Aparadores","categorias":["(^|> )aparador$","(^|> )aparadores$"],"termos":["aparador","aparadores"],"atributos":["largura_cm"]},{"id":"banqueta","nome":"Banqueta","plural":"Banquetas","categorias":["> banquetas"],"termos":["banqueta","banquetas","banco"],"atributos":[]},{"id":"mesa_jantar","nome":"Mesa de jantar","plural":"Mesas de jantar","categorias":["sala de jantar > jogo de mesa","sala de jantar > mesa"],"termos":["mesa de jantar","mesa com cadeiras","jogo de mesa","conjunto de mesa","sala de jantar","mesa e cadeiras"],"atributos":["cadeiras","largura_cm","tampo","marca"],"guia":{"atributo":"cadeiras","pergunta":"Com quantas cadeiras?","opcoes":[["4 cadeiras",{"cadeiras":4}],["6 cadeiras",{"cadeiras":6}],["8 cadeiras",{"cadeiras":8}],["S\u00f3 a mesa",{"cadeiras":0}]]},"combina":["buffet","cristaleira"]},{"id":"buffet","nome":"Buffet","plural":"Buffets","categorias":["> buffets"],"termos":["buffet","bufe","balcao de sala"],"atributos":["largura_cm"]},{"id":"cristaleira","nome":"Cristaleira","plural":"Cristaleiras","categorias":["> cristaleiras"],"termos":["cristaleira","cristaleiras"],"atributos":["largura_cm"]},{"id":"cozinha_modulada","nome":"Cozinha compacta","plural":"Cozinhas compactas","categorias":["cozinha compacta","cozinha completa","cozinhas moduladas"],"termos":["cozinha","cozinhas","cozinha compacta","cozinha completa","cozinha modulada","armario de cozinha","armario cozinha","armarios de cozinha","kit cozinha"],"atributos":["pecas","portas","largura_cm","marca"],"combina":["armario_aereo","paneleiro"]},{"id":"armario_aereo","nome":"Arm\u00e1rio a\u00e9reo","plural":"Arm\u00e1rios a\u00e9reos","categorias":["armario aereo"],"termos":["armario aereo","aereo","armario de parede"],"atributos":["portas","largura_cm"]},{"id":"balcao_cozinha","nome":"Balc\u00e3o de cozinha","plural":"Balc\u00f5es de cozinha","categorias":["balcao de cozinha","balcao para cooktop"],"termos":["balcao","balcao de cozinha","balcao cooktop","balcao para cooktop","balc\u00e3o","gabinete"],"atributos":["portas","gavetas","largura_cm"]},{"id":"paneleiro","nome":"Paneleiro","plural":"Paneleiros","categorias":["> paneleiro"],"termos":["paneleiro","paneleiros"],"atributos":["portas"]},{"id":"fruteira","nome":"Fruteira","plural":"Fruteiras","categorias":["> fruteira"],"termos":["fruteira","fruteiras"],"atributos":[]},{"id":"armario_multiuso","nome":"Arm\u00e1rio multiuso","plural":"Arm\u00e1rios multiuso","categorias":["armario multiuso"],"termos":["armario multiuso","multiuso","armario de area","armario area de servico","armario"],"atributos":["portas"]},{"id":"escrivaninha","nome":"Escrivaninha","plural":"Escrivaninhas","categorias":["escrivaninha"],"termos":["escrivaninha","escrivaninhas","mesa de escritorio","mesa de estudo","mesa para computador","mesa gamer","mesa pc"],"atributos":["gavetas","largura_cm"]},{"id":"cadeira_escritorio","nome":"Cadeira de escrit\u00f3rio","plural":"Cadeiras de escrit\u00f3rio","categorias":["cadeira giratoria","cadeira gamer"],"termos":["cadeira de escritorio","cadeira giratoria","cadeira gamer","cadeira escritorio"],"atributos":[]},{"id":"cadeira_plastico","nome":"Cadeira de pl\u00e1stico","plural":"Cadeiras de pl\u00e1stico","categorias":["cadeira de plastico"],"termos":["cadeira de plastico","cadeira plastica","cadeira"],"atributos":["marca"]},{"id":"mesa_plastico","nome":"Mesa de pl\u00e1stico","plural":"Mesas de pl\u00e1stico","categorias":["mesa de plastico"],"termos":["mesa de plastico","mesa plastica"],"atributos":["marca"]},{"id":"geladeira","nome":"Geladeira","plural":"Geladeiras","categorias":["> geladeira >"],"termos":["geladeira","geladeiras","refrigerador","refrigeradores"],"atributos":["capacidade_litros","portas","frost_free","voltagem","inverter","marca"],"guia":{"atributo":"capacidade_litros","pergunta":"Qual capacidade voc\u00ea procura?","opcoes":[["At\u00e9 350 L",{"litros_max":350}],["350 a 450 L",{"litros_min":350,"litros_max":450}],["Mais de 450 L",{"litros_min":450}]]}},{"id":"freezer","nome":"Freezer","plural":"Freezers","categorias":["> freezer >"],"termos":["freezer","freezers","frizer","freezer horizontal","congelador"],"atributos":["capacidade_litros","portas","voltagem","marca"]},{"id":"frigobar","nome":"Frigobar","plural":"Frigobares","categorias":["frigobar"],"termos":["frigobar","frigobares","mini geladeira"],"atributos":["capacidade_litros","voltagem"]},{"id":"fogao","nome":"Fog\u00e3o","plural":"Fog\u00f5es","categorias":["> fogao > fogao"],"termos":["fogao","fogoes","fog\u00e3o","fog\u00f5es","fogao a gas"],"atributos":["bocas","tipo_fogao","acendimento","voltagem","marca"],"guia":{"atributo":"bocas","pergunta":"Quantas bocas?","opcoes":[["4 bocas",{"bocas":4}],["5 bocas",{"bocas":5}],["6 bocas",{"bocas":6}]]}},{"id":"cooktop","nome":"Cooktop","plural":"Cooktops","categorias":["> cooktop"],"termos":["cooktop","cooktops","cook top","fogao cooktop"],"atributos":["bocas","voltagem","marca"],"combina":["balcao_cozinha"]},{"id":"forno","nome":"Forno el\u00e9trico","plural":"Fornos el\u00e9tricos","categorias":["> fornos >"],"termos":["forno","fornos","forno eletrico","forninho"],"atributos":["capacidade_litros","potencia_w","voltagem"]},{"id":"microondas","nome":"Micro-ondas","plural":"Micro-ondas","categorias":["micro-ondas"],"termos":["micro-ondas","microondas","micro ondas","micro"],"atributos":["capacidade_litros","voltagem","marca"]},{"id":"lavadora","nome":"Lavadora de roupas","plural":"Lavadoras de roupas","categorias":["lavadora automatica","lavadora semi-automatica"],"termos":["lavadora","lavadoras","maquina de lavar","maquina de lavar roupa","lava roupas","lava e seca","lavadora de roupas"],"atributos":["capacidade_kg","tipo_lavadora","voltagem","marca"],"guia":{"atributo":"capacidade_kg","pergunta":"Quantos kg de roupa?","opcoes":[["At\u00e9 10 kg",{"kg_max":10}],["11 a 14 kg",{"kg_min":11,"kg_max":14}],["15 kg ou mais",{"kg_min":15}]]}},{"id":"tanquinho","nome":"Tanquinho","plural":"Tanquinhos","categorias":["tanquinho"],"termos":["tanquinho","tanquinhos","lavadora tanquinho"],"atributos":["capacidade_kg","voltagem","marca"]},{"id":"ventilador","nome":"Ventilador","plural":"Ventiladores","categorias":["ventilador"],"termos":["ventilador","ventiladores"],"atributos":["tipo_ventilador","diametro_cm","potencia_w","voltagem","marca"],"guia":{"atributo":"tipo_ventilador","pergunta":"Qual tipo de ventilador?","opcoes":[["De mesa",{"tipo_ventilador":"Mesa"}],["De coluna",{"tipo_ventilador":"Coluna"}],["De parede",{"tipo_ventilador":"Parede"}]]},"familia":"eletroportatil"},{"id":"climatizador","nome":"Climatizador","plural":"Climatizadores","categorias":["climatizador"],"termos":["climatizador","climatizadores","ar condicionado","ar-condicionado"],"atributos":["voltagem","marca"]},{"id":"umidificador","nome":"Umidificador","plural":"Umidificadores","categorias":["umidificador"],"termos":["umidificador","umidificadores"],"atributos":["voltagem"],"familia":"eletroportatil"},{"id":"bebedouro","nome":"Bebedouro","plural":"Bebedouros","categorias":["bebedouro"],"termos":["bebedouro","bebedouros","purificador"],"atributos":["tipo_bebedouro","voltagem","marca"],"familia":"eletroportatil"},{"id":"liquidificador","nome":"Liquidificador","plural":"Liquidificadores","categorias":["liquidificador"],"termos":["liquidificador","liquidificadores","liqui"],"atributos":["potencia_w","capacidade_litros","velocidades","voltagem","marca"],"familia":"eletroportatil"},{"id":"fritadeira","nome":"Fritadeira el\u00e9trica (air fryer)","plural":"Fritadeiras el\u00e9tricas","categorias":["fritadeira"],"termos":["fritadeira","air fryer","airfryer","air frier","fritadeira eletrica","fritadeira sem oleo"],"atributos":["capacidade_litros","potencia_w","voltagem","marca"],"familia":"eletroportatil"},{"id":"grill","nome":"Grill e sanduicheira","plural":"Grills e sanduicheiras","categorias":["grill e sanduicheira"],"termos":["grill","sanduicheira","sanduicheiras","grill eletrico","chapa"],"atributos":["potencia_w","voltagem","marca"],"familia":"eletroportatil"},{"id":"panela_eletrica","nome":"Panela el\u00e9trica","plural":"Panelas el\u00e9tricas","categorias":["panela eletrica"],"termos":["panela eletrica","panela de arroz","panela de pressao eletrica","panela de press\u00e3o el\u00e9trica"],"atributos":["capacidade_litros","voltagem","marca"],"familia":"eletroportatil"},{"id":"multiprocessador","nome":"Multiprocessador","plural":"Multiprocessadores","categorias":["multiprocessador"],"termos":["multiprocessador","processador de alimentos","processador"],"atributos":["potencia_w","voltagem","marca"],"familia":"eletroportatil"},{"id":"batedeira","nome":"Batedeira","plural":"Batedeiras","categorias":["batedeira"],"termos":["batedeira","batedeiras"],"atributos":["potencia_w","voltagem","marca"],"familia":"eletroportatil"},{"id":"cafeteira","nome":"Cafeteira","plural":"Cafeteiras","categorias":["cafeteira"],"termos":["cafeteira","cafeteiras","maquina de cafe"],"atributos":["potencia_w","voltagem","marca"],"familia":"eletroportatil"},{"id":"espremedor","nome":"Espremedor de frutas","plural":"Espremedores de frutas","categorias":["espremedor"],"termos":["espremedor","espremedor de frutas","espremedor de laranja"],"atributos":["potencia_w","voltagem"],"familia":"eletroportatil"},{"id":"chaleira","nome":"Chaleira el\u00e9trica","plural":"Chaleiras el\u00e9tricas","categorias":["chaleira"],"termos":["chaleira","chaleira eletrica"],"atributos":["capacidade_litros","voltagem"],"familia":"eletroportatil"},{"id":"vaporizador","nome":"Vaporizador de roupas","plural":"Vaporizadores de roupas","familia":"eletroportatil","categorias":["vaporizador"],"termos":["vaporizador","vaporizadores","vaporizador de roupas","passadeira a vapor","higienizador a vapor"],"atributos":["potencia_w","voltagem","marca"]},{"id":"mixer","nome":"Mixer","plural":"Mixers","familia":"eletroportatil","categorias":["mixer"],"termos":["mixer","mixers","mixer de mao","misturador"],"atributos":["potencia_w","voltagem","marca"]},{"id":"eletroportatil","nome":"Eletroport\u00e1til","plural":"Eletroport\u00e1teis","categorias":["eletroportateis"],"termos":["eletroportatil","eletroportateis","eletro portatil","eletro portateis","portateis"],"atributos":["voltagem","marca"]},{"id":"ferro","nome":"Ferro de passar","plural":"Ferros de passar","categorias":["ferro de passar"],"termos":["ferro","ferro de passar","ferro de passar roupa"],"atributos":["tipo_ferro","potencia_w","voltagem","marca"],"familia":"eletroportatil"},{"id":"aspirador","nome":"Aspirador de p\u00f3","plural":"Aspiradores de p\u00f3","categorias":["aspirador"],"termos":["aspirador","aspirador de po","aspiradores"],"atributos":["potencia_w","voltagem"],"familia":"eletroportatil"},{"id":"extratora","nome":"Extratora","plural":"Extratoras","categorias":["extratora"],"termos":["extratora","higienizadora","lava sofa"],"atributos":["potencia_w","voltagem"],"familia":"eletroportatil"},{"id":"lavadora_pressao","nome":"Lavadora de alta press\u00e3o","plural":"Lavadoras de alta press\u00e3o","categorias":["lavadora de alta pressao"],"termos":["lavadora de alta pressao","lava jato","lavajato","wap","karcher"],"atributos":["potencia_w","voltagem"],"familia":"eletroportatil"},{"id":"bicicleta","nome":"Bicicleta","plural":"Bicicletas","categorias":["bicicleta"],"termos":["bicicleta","bicicletas","bike","bikes"],"atributos":["aro","marchas","publico","marca"],"guia":{"atributo":"aro","pergunta":"Qual aro?","opcoes":[["Infantil (aro 12 a 20)",{"aro_max":20}],["Aro 24 a 26",{"aro_min":24,"aro_max":26}],["Aro 29",{"aro":29}]]}},{"id":"smartphone","nome":"Smartphone","plural":"Smartphones","categorias":["smartphones"],"termos":["celular","celulares","smartphone","smartphones","telefone","motorola","samsung celular"],"atributos":["armazenamento_gb","memoria_gb","tela_pol","marca"],"combina":["fone","cartao_memoria"]},{"id":"fone","nome":"Fone de ouvido","plural":"Fones de ouvido","categorias":["fone de ouvido"],"termos":["fone","fones","fone de ouvido","headphone","headset"],"atributos":["marca"]},{"id":"cartao_memoria","nome":"Cart\u00e3o de mem\u00f3ria","plural":"Cart\u00f5es de mem\u00f3ria","categorias":["cartao de memoria"],"termos":["cartao de memoria","micro sd","microsd","cartao sd"],"atributos":["armazenamento_gb"]},{"id":"panelas","nome":"Jogo de panelas","plural":"Jogos de panelas","categorias":["panelas"],"termos":["panela","panelas","jogo de panelas","conjunto de panelas"],"atributos":["pecas","marca"]},{"id":"faqueiro","nome":"Faqueiro","plural":"Faqueiros","categorias":["faqueiro"],"termos":["faqueiro","talheres","jogo de talheres"],"atributos":["pecas","marca"]},{"id":"secador_cabelo","nome":"Secador de cabelo","plural":"Secadores de cabelo","familia":"beleza","categorias":["secador de cabelo"],"termos":["secador","secadores","secador de cabelo","secador de cabelos","secador profissional"],"atributos":["potencia_w","voltagem","marca"]},{"id":"escova_secadora","nome":"Escova secadora","plural":"Escovas secadoras","familia":"beleza","categorias":["escova secador","escova rotativa"],"termos":["escova secadora","escova secador","escovas secadoras","escova","escovas","escova rotativa","escova alisadora","escova de cabelo","escova modeladora"],"atributos":["potencia_w","voltagem","marca"]},{"id":"prancha","nome":"Prancha de cabelo","plural":"Pranchas de cabelo","familia":"beleza","categorias":["prancha"],"termos":["prancha","pranchas","prancha alisadora","prancha de cabelo","chapinha","chapinhas","chapa de cabelo","alisador de cabelo"],"atributos":["voltagem","marca"]},{"id":"cortador_cabelo","nome":"M\u00e1quina de cortar cabelo","plural":"M\u00e1quinas de cortar cabelo","familia":"beleza","categorias":["maquina de cortar cabelo","cortador de cabelo","aparador de"],"termos":["maquina de cortar cabelo","maquina de cabelo","maquina cabelo","maquina de corte","maquininha","cortador de cabelo","cortador","aparador de pelos","aparador de barba","barbeador","maquina de barbear"],"atributos":["voltagem","marca"]},{"id":"beleza","nome":"Cuidados pessoais","plural":"Cuidados pessoais","categorias":["beleza e saude","^beleza( >|$)"],"termos":["cuidados pessoais","cuidado pessoal","beleza","beleza e saude","produtos de beleza"],"atributos":["potencia_w","voltagem","marca"]},{"id":"ferramenta","nome":"Ferramenta el\u00e9trica","plural":"Ferramentas el\u00e9tricas","categorias":["ferramentas"],"termos":["furadeira","parafusadeira","ferramenta","ferramentas"],"atributos":["voltagem","marca"]}],"ambiguos":{"mesa":[["Mesa de jantar","mesa_jantar"],["Mesa de cabeceira","mesa_cabeceira"],["Escrivaninha","escrivaninha"],["Mesa de pl\u00e1stico","mesa_plastico"],["Ventilador de mesa","ventilador"]],"cama":[["Cama box","cama_box"],["Colch\u00e3o","colchao"],["Cabeceira","cabeceira"],["Beliche","beliche"]],"box":[["Cama box","cama_box"],["Base box","base_box"]],"armario":[["Cozinha compacta","cozinha_modulada"],["Arm\u00e1rio a\u00e9reo","armario_aereo"],["Arm\u00e1rio multiuso","armario_multiuso"],["Guarda-roupa","guarda_roupa"]],"cadeira":[["Cadeira de pl\u00e1stico","cadeira_plastico"],["Cadeira de escrit\u00f3rio","cadeira_escritorio"],["Mesa de jantar com cadeiras","mesa_jantar"]],"maquina":[["Lavadora de roupas","lavadora"],["Tanquinho","tanquinho"],["M\u00e1quina de cortar cabelo","cortador_cabelo"],["Cafeteira","cafeteira"]],"suporte":[["Suporte para TV","suporte_tv"]],"home":[["Estante home","estante"],["Rack","rack"]],"jogo":[["Mesa de jantar","mesa_jantar"],["Jogo de panelas","panelas"],["Faqueiro","faqueiro"]],"ar":[["Climatizador","climatizador"],["Ventilador","ventilador"]],"ferro":[["Ferro de passar","ferro"]]}},"sinonimos":{"termos":{"televisao":"tv","televisor":"tv","tv smart":"smart tv","refrigerador":"geladeira","frigorifico":"geladeira","guardaroupa":"guarda-roupa","guarda roupa":"guarda-roupa","guarda roupas":"guarda-roupa","guarda-roupas":"guarda-roupa","roupeiro":"guarda-roupa","armario de roupa":"guarda-roupa","sofa":"sofa","sof\u00e1":"sofa","estofado":"sofa","sofazinho":"sofa","celular":"smartphone","maquina de lavar":"lavadora","maquina de lavar roupa":"lavadora","lava roupas":"lavadora","lava-roupas":"lavadora","micro ondas":"micro-ondas","microondas":"micro-ondas","air fryer":"fritadeira","airfryer":"fritadeira","air frier":"fritadeira","fritadeira sem oleo":"fritadeira","criado mudo":"mesa de cabeceira","criado-mudo":"mesa de cabeceira","bike":"bicicleta","colch\u00e3o":"colchao","fogao":"fogao","frost":"frost free","frostfree":"frost free","frost-free":"frost free","mola ensacada":"molas ensacadas","retratil":"retratil","reclinavel":"reclinavel","lilas":"lil\u00e1s","off white":"off white","offwhite":"off white","bivolt":"bivolt","promocao":"ofertas","promocoes":"ofertas","promo\u00e7\u00e3o":"ofertas","desconto":"ofertas","oferta":"ofertas","barato":"mais barato","barata":"mais barato","zap":"whatsapp","vendedor":"atendente","atendimento":"atendente","humano":"atendente","quin":"queen","quen":"queen","queem":"queen","kin":"king","kim":"king","kingi":"king","boks":"box","boxe":"box","lava":"lavar","lugar":"lugares","cadeira":"cadeira","geladeria":"geladeira","raque":"rack","hack":"rack","rak":"rack","reque":"rack","camabox":"cama box","cama boxe":"cama box","guarda-roupa":"guarda-roupa","tevelisao":"televisao","ar frayer":"air fryer","airfrai":"air fryer","aifrai":"air fryer","air frai":"air fryer","airfrayer":"air fryer","liquinificador":"liquidificador","liquidificadora":"liquidificador","micro hondas":"micro-ondas","microonda":"micro-ondas","cochao":"colchao","coxao":"colchao","bilixe":"beliche","belixe":"beliche","branca":"branco","brancas":"branco","brancos":"branco","preta":"preto","pretas":"preto","pretos":"preto","vermelha":"vermelho","amarela":"amarelo","roxa":"roxo","dourada":"dourado","prateada":"prata","prateado":"prata","cinzas":"cinza","crianca":"infantil","criancas":"infantil","fullhd":"full hd","full-hd":"full hd","lava sofa":"extratora","lava-sofa":"extratora","espelhado":"com espelho","espelhada":"com espelho","espelhados":"com espelho","degelo manual":"sem frost free","cycle defrost":"sem frost free","deslizante":"de correr","deslizantes":"de correr","portas deslizantes":"portas de correr","porta deslizante":"porta de correr","smartv":"smart tv","semi automatica":"semiautomatica","semi-automatica":"semiautomatica","semi automatico":"semiautomatica","semi-automatico":"semiautomatica","semiautomatico":"semiautomatica","menina":"feminina","meninas":"feminina","de menina":"feminina"},"neutras":["a","acha","acham","achar","achei","acho","achou","adoro","agora","ai","ainda","ajuda","ajudar","ajude","alguem","algum","alguma","algumas","alguns","ambos","antes","apartamento","ape","apenas","aquela","aquelas","aquele","aqueles","aqui","as","assim","ate","at\u00e9","atendimento","atrasada","atrasado","atrasou","barata?","barato?","bastante","bem","boa","boa noite","boa tarde","boas","boleto","bom","bom dia","bonita","bonito","bons","cada","cancelamento","cancelar","casa","certeza","certo","chegaram","chegou","cinco","coisa","coisas","com","como","compra","compramos","comprando","comprar","compras","compre","comprei","compro","comprou","consegue","conseguir","consigo","conto","creio","custa","custam","custo","da","dali","daquela","daquele","daqui","das","de","defeito","demais","depois","dessa","dessas","desse","desses","desta","destas","deste","devolucao","devolver","disponiveis","disponivel","disser","disso","diz","dizem","dizer","do","dois","dos","duas","duvida","e","em","encontrar","entao","entrega","errada","errado","escolher","essa","essas","esse","esses","esta","estao","estara","estas","este","estes","estoque","estorno","estou","estragou","existe","existem","faco","faltando","familia","farei","favor","faz","fazer","feita","filha","filho","fizer","fomos","foram","fosse","gostaria","gostei","ha","havia","hoje","houve","houver","isso","isto","item","itens","ja","jeito","la","l\u00e1","legal","levar","lugar","mais","maneira","mas","me","melhor","melhores","mesma","mesmo","meu","minha","modelo","modelos","montador","mostra","mostrar","mostre","muita","muitas","muito","muitos","n","na","n\u00e3o","nao","nas","ne","n\u00e9","nessa","nesse","nisso","no","nos","nova","novas","novo","novos","numero","nunca","o","obrigada","obrigado","oi","ok","ola","olhando","olhar","onde","opcao","opcoes","os","ou","outra","outras","outro","outros","para","parcela","parcelas","parece","pedido","pedidos","pedir","pela","pelas","pelo","pelos","pense","pensei","penso","pila","pode","poder","poderia","pol","polegada","polegadas","por","por favor","porque","possa","posso","pouco","poucos","pra","precisa","precisam","preciso","preco","precos","pro","problema","problemas","procurando","procuro","produto","produtos","pronta","protocolo","puder","quais","qual","qualquer","quando","quanta","quantas","quanto","quantos","quarto","quatro","que","quebrada","quebrado","quebrou","queira","quem","queria","quero","quiser","rastreio","reais","real","recebi","reclamacao","reclamar","reembolso","sabe","saber","sala","seja","sem","sempre","senao","sendo","sequer","sera","serao","sim","sinto","so","s\u00f3","socorro","somente","status","suporte","ta","talvez","tambem","tanto","tem","temos","tempo","tens","ter","terei","tipo","to","top","tres","troca","trocar","tudo","um","uma","umas","unicamente","unidade","unidades","uns","usado","valeu","valor","valores","vcs","veio","veja","vende","vendem","venha","ver","voce","voces","algo","artigo","artigos","custe","custar","custando","saia","saindo","fique","ficar","valendo","nada","exceto","tirando","ser","menos","cima","baixo","pf","pfv","pfvr","plmds","pls","tiver","for","qualquer um","queria um","tenha","possui","possua","vem","nenhum","nenhuma","alguma coisa","size","marca","tamanho","modelo de","tipo de"],"comuns":["aberturas","aborto","abria","abril","abrir","abriu","acabemos","academia","acedido","aceitado","aceitando","aceito","aceitou","acelerado","acelerador","acendo","acerto","acertou","acessivel","acessorio","acolher","acomodar","acordados","adaga","aderir","adiar","admirador","admiradores","adorado","adoradores","adormecer","adormeceu","adorou","adotar","adquirido","adulta","adultos","aereos","afiar","africana","africano","agitado","agitar","agrado","agradou","agressao","aguarda","aguardam","aguardar","aguentado","aguento","aguentou","aguia","ajam","ajeitar","alas","alca","alcool","alega","alegado","aleijado","alfa","aliado","alimenta","alimentados","alimentam","alimentar","alimente","alimento","alimentou","alma","almas","altar","altas","alter","alteram","alterar","altere","alterei","alterou","alto","altos","aluno","alvos","amam","amarela","amarelas","amarelos","amendoas","amendoim","americanas","americanos","amiga","amiguinha","amplificador","amplificar","analisado","ancestrais","andamento","anjo","anos","anota","anotou","antenas","anterior","aorta","apagado","apagados","aparar","aparato","aparelho","apavorado","apelo","apoio","apoiou","apreensao","apressar","aproveito","aproveitou","apta","apuros","aquecedor","aquecer","aquecimento","aquisicao","arca","arco","arcos","arda","ardor","areas","areias","arena","arenas","ares","arma","armaram","armares","armas","armou","aroma","arqueiro","articulacao","asno","aspiracoes","aspirar","assar","assassina","assassinado","assassino","assassinou","assemelha","assenta","assentar","assente","assentes","assentos","assinas","assistido","assistindo","associado","assumiram","assunto","assuntos","atacadores","atear","atendas","atendedor","atendendo","atendeste","atendido","atento","atingiste","atira","atiras","ativa","atrai","atraia","atras","atreva","atrio","atriz","atropelar","aulas","auricular","autentica","autentico","automaticas","avaliado","avancada","avariado","aveia","aventura","aviao","avisado","avisados","avozinha","baba","bacia","baco","baile","baixinho","bala","balao","baleia","baleou","baliza","bambu","banca","bancadas","bancaria","bancos","bandidos","bando","banho","banqueiro","banqueiros","banquete","barao","baratas","baratos","barbas","barbearia","barbeiro","barcos","barra","barracao","barrar","baseia","bases","bastantes","baste","batata","bate","batedores","bati","batimentos","bebe","bebedeira","bebes","beco","becos","beija","beije","beijei","beijo","beijou","bela","belezas","belga","belissimo","berma","berros","bicos","bifes","bilhete","bilheteira","bilhetes","bilioes","birra","bloco","blocos","bloqueado","bloqueador","boazinha","boca","bodas","bofia","bolas","bolinhas","bolsa","bolsas","bolso","bolsos","bonzinho","bordas","borla","borrado","bosques","botas","braco","branca","brancos","brando","brasa","brasao","brinco","brincou","brinque","brinquei","britanica","britanicas","britanico","bufete","bufo","bule","buscas","cabe","cabecilha","cabecinha","cabeludo","caber","cabine","cacadeira","cacado","cacador","cacadores","cacam","cacar","cacas","cacou","cadeia","cadeias","cadela","cafes","cafetaria","cagar","caguei","caiam","caias","caida","caido","caimos","cair","caira","cairam","cairao","caisse","caiu","caixao","caixas","calao","calar","calares","calas","calcar","calcinhas","calcio","calcular","caldeira","caldeirao","cale","calhou","calma","calmas","calmos","calor","calos","camara","camareiro","camelo","camelos","caminhe","caminhei","camioneta","camisa","campas","campo","campos","campus","canal","cancao","cancela","cancelado","cancer","candeeiro","candeeiros","caneca","caneta","canja","cano","canos","cansa","cansar","cansas","canso","cansou","canta","cantamos","cantando","cantar","cantas","cante","cantei","cantes","canticos","cantil","cantinho","cantor","cantores","cantou","caozinho","capaz","capela","capta","captando","captar","captou","caranguejo","caras","cardiaca","careca","cargos","cargueiro","caril","carinho","carne","caro","caros","carrasco","carreira","carreiras","carrinha","carrinhas","carrinho","carro","carroca","carrocas","carros","carta","cartas","cartaz","carvao","casaco","casado","casam","casamento","casar","casarei","casco","case","casei","caseira","caseiro","caseiros","casinha","casinhas","casou","casta","castanha","castanhas","castanhos","castelos","casual","caucao","cavaleiro","cavalheiro","cavar","cave","caveira","cavidade","ceder","cedeu","cedo","cegueira","celula","celulas","cemiterio","cena","cenas","cento","centrais","centro","cerca","cercado","cercados","certa","certeiro","cervical","cessar","cesta","cestos","chacina","chale","chamam","chamamento","chamar","chamariam","chamas","chame","chamei","chamo","chamou","chanceler","chapas","charros","chata","chaves","chegaras","chegasses","cheirinho","cheques","chinesa","chorado","chove","chulo","chumbar","chumbei","chupa","chutar","chute","cidadaos","ciente","cientes","cinta","cinto","cintos","cinturao","cinzas","cirurgica","cirurgico","citado","citar","citou","clama","claque","clarao","claras","claros","classe","classes","classica","classico","classicos","clero","cloro","cobertas","cobertura","cobrador","cobre","cobrindo","cobrir","cobriu","codificado","coelhos","cofre","coiro","coisinha","coisinhas","coiso","coitados","colado","colados","colar","colcha","coldre","colega","coleira","colera","colheita","colheitas","colher","colheres","colina","colinas","colo","coloca","colon","colonia","colunas","coma","comas","combatem","combater","combates","combateu","combati","combato","combinado","comecaram","comecarao","comecaria","comedias","comem","comer","comera","cometo","comeu","comichao","comida","comidas","comissaria","compaixao","companhia","compara","comparacao","comparada","comparado","comparados","comparam","comparando","comparei","competidor","compilar","completado","completar","completas","complete","completei","completo","completos","completou","complexa","complexas","complexo","complica","complicar","compor","comporta","comportado","comportam","comportar","compositor","composta","comprador","compram","comprara","compraram","computadores","concebido","concedido","conceitos","concelho","concerto","concertos","concessao","concorda","concordado","concordam","concordar","concordas","concreto","condado","condados","condena","condenado","condicional","condiz","conduza","confessa","confessar","confesso","confessou","confiaram","confie","confiei","confinado","confirmado","confissao","conflito","confortar","conforto","confronto","confundas","congelada","congeladas","congelado","congelados","congelar","conhecera","conheceras","conhecias","conjunta","conjuntos","conquista","conquistado","conquistador","conquistar","conquistei","conquistou","consciente","conseguia","conseguias","conseguiu","conselho","consertar","conserto","conservacao","conservadores","conservar","conspiram","conspirar","conspirou","constitui","consulta","consultado","consultar","consultas","consulte","consultei","consultor","consultou","contacta","contactar","contactei","contactou","contado","contador","contam","contanto","contar","contaram","conte","contei","contentor","contexto","continha","continuou","contos","contou","contratei","convento","conversa","conversado","conversei","converter","converteu","convidados","convocada","convocado","cooperar","coordenar","copa","copiei","copiou","cordeiros","cordoes","coreano","cores","corno","corpinho","corpo","corredor","correia","correias","correio","correios","correm","correra","correram","correrem","correres","correria","corres","correta","correto","corretor","correu","corri","corria","corriam","corrido","corrigidas","corro","corroer","corroi","corta","cortada","cortadas","cortado","cortados","cortam","cortamos","cortando","cortaram","cortarei","cortarem","cortares","cortaria","cortas","cortei","cortejar","cortem","cortes","cortex","cortina","corto","cortou","corvo","coser","couro","couve","covil","coxas","coxear","cozer","cozinhado","cozinhados","cozinhar","cozinhava","cozinhei","cozinheira","cozinheiro","cozinho","cozinhou","creche","crente","cresce","crescemos","crescer","cresceu","cresci","crescidos","criada","criador","criados","criam","criando","criar","criem","cries","crime","crimes","criou","cripta","crise","crista","crueis","cruel","cruz","cruza","cruzado","cruzador","cruzados","cruzei","cruzou","cuidadosa","cuidadoso","cuidadosos","cuidam","cuidamos","cuidando","cuidar","cuidarao","cuidares","culinaria","culpa","culpado","culpados","culpe","culpo","culpou","culto","cumpram","cumpriram","cupoes","curado","curador","curou","curso","curta","curtas","curte","curti","curto","custado","custou","dariam","declare","decorador","decorrer","decurso","deduzo","degenerado","deixarei","deleite","demora","deparei","depressao","deprimido","deram","derradeira","desca","descam","descanso","descem","descendo","descer","desceu","descido","desco","desconfio","descontar","descontos","descrito","desculpar","desculpas","desenha","desgosto","designar","designer","designio","desmontar","despacho","despenhou","desporto","dessem","destaca","destinado","destreza","detalhe","detetar","devora","devorador","diesel","digitais","digitar","dirao","diriam","discordar","discos","discursar","discussao","discuto","dispenso","dispor","distante","distantes","disto","ditadores","doado","doador","dobrado","dorme","dormi","dotado","dourada","douradas","dourados","doutorado","drenar","duche","duelo","dupla","duplos","duque","durado","duradoura","duram","durao","durar","duvidado","economia","economias","economicas","economico","economicos","economizar","edicao","editar","editor","elastica","elegancia","elegante","eleita","eleito","eleitos","elementos","embater","embateu","emite","emocao","empacotar","empenhado","empenhar","empilhar","encantos","encerrado","endireitar","engenheiro","engracadas","enorme","ensine","ensinei","entendera","entra","envelhece","envenenou","enviasse","ergue","erguer","ergueu","errantes","errei","escola","escolares","escolas","escolhas","escolta","escondas","escorrer","escovar","escravas","escrevas","escritor","escritora","escritores","escritorios","escritura","escrituras","escudo","escura","escuras","escuta","escutas","escuteiro","esfaquear","esfolado","esforcado","esgotado","esmalte","espacos","espalhada","espalhado","espalhados","espalhando","espalhou","espancou","especado","especial","espelhos","esperada","esperado","esperando","esperares","esperma","espetado","espinho","esplendido","esplendor","esponja","esposa","espremer","esquecendo","esqueceram","esquecida","esquecido","esquecidos","esqueleto","esquerdo","esquiar","esquina","esquisito","essencia","essenciais","estacoes","estado","estalo","esteril","estilhaco","estimada","estimado","estimados","estofo","estojo","estomago","estouro","estourou","estreia","estreita","estrelas","estrutura","estrutural","estruturas","estuda","estudado","estudam","estudamos","estudando","estudante","estudantes","estudar","estudei","estudio","estudios","estudos","estudou","estufado","estupido","estupidos","estupor","evite","evitei","excede","excitante","excitantes","expressao","expressar","expulsar","exterior","externas","extrai","extras","faceis","faces","faceta","facial","falarei","falhares","falhou","falinhas","faltas","farinha","fartas","fases","fasquia","fazedor","fazei","fazeis","fazem","fazes","fazia","faziam","fechadura","fechaduras","feio","felicidades","feliz","femininas","feminino","femininos","fenda","fere","ferir","feriu","ferrao","ferrar","ferve","ferver","festa","festinha","ficaras","ficarias","filhas","filhos","filma","filme","filmei","filmes","filmou","filtro","finge","fingi","finos","fiquei","firma","firmes","fita","florescer","fluir","focar","focinho","foco","fofinho","foge","fogo","fogos","fogueira","fogueiras","folga","fome","fonte","fontes","forca","forcam","forcar","forcei","forcou","fordes","fores","forjar","forjou","formacao","formacoes","formal","formam","formar","formei","formos","formou","fornece","fornecedor","fornecer","forneceu","fornecido","forte","fortes","fossa","fosseis","fossem","fosses","fossil","fosso","foste","fotos","francesa","franqueza","fred","frente","frequentar","fresco","frescos","frio","frios","frita","fritas","fronteira","fronteiras","frota","fruta","frutos","fugas","fujam","fumam","fumar","fumei","fumes","fumou","funcionado","fundacao","fundacoes","fundar","furacoes","furar","furos","furto","fusao","gabinetes","gaita","gaivotas","gaja","gala","galho","galinhas","galos","game","ganancia","gancho","ganga","ganhem","ganho","ganhou","ganso","garanta","garante","garantem","garantias","garantida","garantido","garantir","garantiu","garganta","garrafa","garrafas","gases","gastem","gata","gema","gemer","gerado","gerador","geradores","golos","goma","gozem","grama","granadas","gratuito","gravada","gravadas","gravatas","grilo","gritaria","grosseiro","guardada","guardado","guardam","guardar","guardaria","guardas","guardava","guarde","guardei","guardia","guardiao","guardo","guardou","guerra","guerreira","gueto","hajam","harpa","haviam","helice","helio","herdei","hesitar","hesite","histerica","historia","historiador","historica","homem","homo","honoravel","honras","hoquei","horas","hordas","horizonte","horizontes","horror","hospedado","hotel","houvesse","humido","humor","ideia","ideias","ilhas","imensidao","imoveis","impede","impedi","impediram","impensavel","imperador","imperadores","imperio","imperios","importado","importas","impressao","incendiar","inchar","incomoda","incursoes","infancia","infantario","infantis","inferior","infernal","infiltrou","infinita","infinitas","infinitos","ingerir","ingeriu","inquerito","inserir","inspirado","inspirador","instante","instantes","instavel","intacto","inteiras","inteiro","inteiros","inteligencia","inteligentes","intensas","interagir","interessa","interessam","interessar","interesse","interessei","interesso","interessou","interface","interino","interiores","interminavel","interna","internada","internado","internar","internato","internet","internos","intervir","intrusos","inventar","inventei","inventor","invernos","inversao","investido","investidor","investigo","investigou","investir","investiu","iriam","isqueiro","italiana","janelas","janta","jantares","jarro","jaula","joga","jogam","jogar","jogares","jogos","jogou","jogue","joguei","jugo","jules","julga","julgam","julgamento","julgar","julgo","julgou","julgue","julguei","julguem","julho","juntam","juntar","jurei","jurou","laca","laia","lama","lamechas","lamentas","lamina","lancada","lancadas","lancamentos","lanternas","laranjas","largares","larva","lata","latao","lavado","lavador","lavam","lavas","lave","lavei","lavo","lavou","lavrador","leias","leilao","leite","leito","leitor","lenha","leque","lesse","leste","letal","letra","letras","leva","levam","levas","levei","liberta","libertam","libertar","liberte","libertei","libertem","liberto","libertou","licenciado","liceu","lidas","lidei","lider","ligares","ligas","ligue","liguei","lindo","linha","liquido","liras","litio","livro","livros","livrou","lixas","lixei","louvar","lutador","lutadora","lutares","luva","macia","macica","macio","madre","madrinha","madura","mafia","magia","malas","malha","malta","manchada","manchas","mandamento","mangueira","manha","mania","mantem","mantera","manterei","manterem","manteres","manteria","mantido","mantiver","manto","maozinha","maquinaria","maquinas","maquinista","marcadas","marcas","marcha","marcham","marchar","marciais","marechal","mares","margem","marginal","marijuana","marines","marinha","marinhas","marinhos","marmore","marquem","martelar","martin","martir","masculinas","masculino","masculinos","massa","massiva","mastro","matei","matou","medem","media","medias","medica","medida","medio","medir","medo","meia","meias","meiga","melao","melhorado","melhoria","melodias","memorial","memorias","memorizar","mendigos","menor","mentir","mentiu","mera","mercador","mercadores","meros","mesas","mesquinho","mestra","mestrado","meta","metal","metam","meteoros","meter","metermos","meteu","metia","metro","mexa","mexam","mexem","mexer","mexes","mexeu","mexia","mexicana","mexicano","mexido","mexidos","microfones","mijar","mijei","milha","milhao","milhar","milho","mimar","mina","minar","minoria","mirar","miseria","missa","missao","misseis","missil","misturada","misturado","misturados","misturam","misturar","misturas","mitos","miudo","mobilia","mocas","modernas","moderno","modernos","modo","modos","modulo","mola","moldar","molde","moldes","moles","molho","monologo","monta","monto","montou","morador","moras","morda","morde","morder","mordeu","morena","morou","morras","morres","morria","morro","morta","mortal","mortas","morte","mortes","mortinho","morto","mortos","mossa","mosteiro","motas","moteis","motel","moto","motos","movel","movem","mover","moveu","movimenta","movimentar","movimento","movimentos","muco","muda","mudam","mudar","mudas","mude","mudei","mudes","mudou","mulas","mulher","mulheres","multa","multado","multas","multidao","mumia","mundial","mundo","municoes","muro","murro","musa","mutantes","mutua","mutuo","nacao","nadam","nadar","nadinha","namoram","namorar","namorei","nasal","nata","natas","naturais","natureza","naval","nave","negam","negar","negou","nele","neves","ninho","niveis","nivel","nocao","nodulos","normal","notar","notario","notaveis","notificado","nove","novidades","observado","observador","obstante","ocorrer","ocorrera","ocorreu","ocultar","odeie","odeio","odiei","odiou","ofendido","oficio","oicam","olham","olhem","olhes","olho","olhos","olhou","olimpico","oliver","onda","operador","operadores","operam","operar","opressao","ordinaria","orquideas","ossos","oucam","ousou","ouviam","ouvida","ouvidos","ouvindo","ouvira","ouvisse","oxido","padrinho","pagam","pagamentos","pagao","pagar","paises","pancada","pancadas","panorama","panqueca","panquecas","papa","papao","papar","papas","parada","paradeiro","paralelo","param","parar","parara","parava","parceira","parcial","paredes","pares","parlamento","parta","partas","particular","partilham","partilhar","partilhe","partilhou","parvalhao","passado","passador","passageira","passageiro","passam","passara","passaram","passarao","passaras","passarei","passarem","passares","passaria","passaro","passaros","passas","passear","passeio","pastar","pasto","pastor","pata","patas","patinho","pauzinhos","pavao","pavio","peca","pecador","pecadores","pecam","pediu","pedra","pegamos","pegas","pegou","peito","peitorais","penal","penas","pendente","penis","pensou","perca","percam","percas","perco","perdao","perdedor","perdidas","perdidos","perito","perto","perturbar","pescador","pescadores","pescar","peso","pesos","pesquisou","pessoas","picador","picar","pico","picos","pilas","pimentos","pincas","pingo","pino","pinto","piora","piorar","pirata","pirataria","pisa","piscar","pise","pisei","pisos","pisou","pizzas","placa","plana","planeamento","planeei","planeias","planetas","plasma","plasticos","pocao","pocas","podio","poeta","poetas","polar","polir","polvo","pomar","ponho","ponta","pontas","ponteiro","pora","porao","porca","porcao","porcas","pores","poria","porquinhos","porra","portado","portador","portadora","portais","portal","portam","portao","portar","portares","porte","portei","porteiro","porto","portos","portou","portugues","posar","posicionar","possam","possas","possuo","posta","postal","postar","postas","posto","postou","potassio","potavel","potes","pouca","poucas","poupa","poupar","poupas","pousa","pousar","pouso","pousou","praca","praga","praia","pratas","prateleiras","pratica","praticado","praticam","praticar","praticas","praticava","praticou","pratiquei","prato","prece","precisado","precisando","precisao","preencha","preenche","preencher","preencheu","preenchi","pregar","prego","pregou","preguei","premio","premios","premir","premissa","prende","prendi","prendido","prensa","preocupados","presa","presas","presenciar","preso","presos","pressa","pressagio","pressiona","pressionar","prestado","prestam","prestar","presto","prestou","presuncao","preta","pretos","preve","previ","previsao","previsivel","prima","primario","primarios","primeiros","primo","princesas","principal","principe","prisao","privar","processado","processados","processar","procissao","procurada","procurado","procurador","procuradora","procuradores","procuramos","procurares","procurarmos","procuras","procuravas","procuremos","producao","produtor","professor","profissionais","proibir","proibiu","projeto","projetos","prometer","prometo","promissor","promotor","proporcao","proporcionar","propulsao","protecao","proteger","protegera","proteinas","protejo","protestar","protesto","protestos","provacao","proveito","provocado","provocados","provocam","provocar","pular","pulga","pulgas","pulmao","pulso","punho","punir","puras","purificacao","purificar","puser","putos","puxam","puxao","puxar","puxas","quadrado","quadrados","quebro","queda","queimado","queimados","queimadura","queimaduras","queimando","queimaram","queime","queimei","queimo","queimou","queiram","queiramos","queiras","queixa","quentes","quentinho","questao","quieta","quieto","quinta","quintal","quinto","quinze","quisessem","quisesses","quisto","quites","raca","racas","raiar","rameira","rameiras","rapaz","realizado","realizador","recado","recantos","receei","receios","recheio","reclusos","recorrer","recuperou","redondo","reflexao","reflexo","reflexos","refrigeracao","regulares","reinado","rejeitado","rejeitar","relativa","rendimento","repara","reparo","reparou","repressao","residuo","responda","restante","restantes","retrato","retratos","reverter","rezado","rezei","rifle","rima","ripadas","risada","robe","robo","rocar","rochas","rock","roda","rodar","rodas","rodear","rodeiam","roedor","rola","rolar","rolo","ronda","rosas","rota","rotas","roubam","roubar","roubas","roube","roubei","roubo","roubou","roupao","roxa","rugas","ruido","ruivo","rumar","rumor","rupias","rural","rusga","russa","russas","russo","sabonete","saca","safa","safas","saldo","sally","salte","saltei","salvadora","salve","salvei","sanduiches","sanguineo","sanguineos","sapatilhas","saquinho","sarah","sauda","secar","secas","seccao","seco","secou","secretario","sector","sectores","seda","seguidores","seios","seita","seiva","sela","selado","senado","senador","senadora","senadores","senha","senta","sentam","sentar","sente","sentei","sentem","sentes","senti","sentia","sentiam","sentidos","sentimento","sentir","sentiram","sentirao","sentiriam","sentiu","sento","sentou","sequela","sequencia","sequencias","seras","serviam","servicos","servido","servidor","servimos","servindo","servir","servirao","serviu","sessao","sesta","seta","setas","setor","severa","sexto","silenciar","similares","simulador","simular","sina","sinais","sinal","sinta","sintam","sites","sitio","soas","sobrinho","sociedade","socio","soda","sodio","sofra","soja","sola","solas","solta","soltas","solteira","solteiras","solteiros","soma","somas","sonho","sonhou","sopa","sopro","sorriem","sorrir","sorriu","sorteio","souber","souberam","sova","sozinha","sozinhas","sozinho","sozinhos","stressado","subas","subir","subiram","subiu","sugiro","sujas","sujeira","sumir","sumiu","supera","superam","superar","supoe","supor","suporta","suportam","suportar","suportas","suportei","suportes","suporto","suportou","suprema","supressao","suprimir","surda","surfistas","surgir","surgira","surgiram","surgiu","surja","surpreso","surra","suspeitam","suspeitar","suspeitei","suspeito","suspeitos","suspeitou","suspender","suspendeu","suspensa","suspensao","suspense","suspensos","sussurrar","sustento","susto","tambor","tampa","tampao","tango","tecer","tecidos","tecnologias","tecnologica","tecnologico","telas","telefona","telefonar","telefonas","telefonei","telefonema","telefones","telefonica","telefonico","telefono","telefonou","televisoes","teme","temido","tencionas","terem","terminaria","terramoto","tetas","tijolo","timido","tipos","tique","tirei","tirem","tiros","titular","titulos","tocha","tocou","tolera","tomaremos","tomei","tomem","tomou","toquei","toquem","toques","torce","torcer","torceu","torci","torcido","torne","tornei","torneio","tornem","torno","tornou","torradeira","torres","torto","tosse","tossir","totem","touca","toupeira","tournee","touro","trancada","trancou","tranquilo","transito","traseira","traseiras","traseiros","travessia","trazer","traziam","trazido","treinador","treinei","treino","treinos","treinou","trela","trem","tremem","tremer","tremor","treno","trepa","treze","triangular","tribos","triplicar","triplo","tropecar","tropecou","tropicais","troque","troquei","trouxeram","truque","tubo","tubos","tulipas","tumor","tunel","turba","turco","turno","tutor","uisque","ulcera","unido","universo","universos","ursos","usual","vacuo","vagamente","valentia","valera","valha","valia","valida","valorizam","valorizar","vaqueiro","vaqueiros","variacao","variar","variedade","variola","vazamento","vede","vegetal","velhice","velocidade","vence","vencedor","vencedora","venci","vencido","vendedora","vendedores","vendemos","vendendo","vender","vendermos","vendeu","vendi","vendiam","vendida","venhas","venia","ventilacao","verao","verba","verbo","verdes","vereador","verga","verificado","verme","vermelha","vermelhas","vermelhos","versao","versos","versus","vestidas","vestidos","vicio","vicios","video","vidros","viessem","viesses","vinde","vinha","vinhas","viola","violei","violenta","violentas","violento","violou","viro","virou","visao","visitante","visitantes","visor","vissem","visto","visuais","vitorias","viuvas","viuvo","viva","vizinha","vizinhas","voltado","voltasses","vosso","vulgares","whisky"]},"faq":{"perguntas":[{"id":"troca","gatilhos":["troca","trocar","devolucao","devolver","arrependimento","defeito"],"titulo":"Troca e devolu\u00e7\u00e3o","resposta":"Voc\u00ea pode pedir a troca ou a devolu\u00e7\u00e3o em at\u00e9 7 dias corridos depois de receber o produto, avisando a loja antes (por telefone, chat ou e-mail). O produto precisa voltar sem sinais de uso, na embalagem original ou similar, com a nota fiscal (DANFE), o manual e todos os acess\u00f3rios. A coleta \u00e9 feita no endere\u00e7o de entrega, com agendamento, e m\u00f3veis precisam estar desmontados. O valor volta na mesma forma de pagamento da compra.","link":"https://www.lojaoriodopeixe.com.br/pages/troca-e-devolucao","link_rotulo":"Ver a pol\u00edtica de troca","fonte":"P\u00e1gina Troca e Devolu\u00e7\u00e3o"},{"id":"garantia","gatilhos":["garantia","assistencia","assistencia tecnica"],"titulo":"Garantia","resposta":"A garantia do fabricante aparece na descri\u00e7\u00e3o de cada produto (por exemplo, \"Garantia do Fornecedor: 12 meses\"). Se o produto apresentar defeito em at\u00e9 7 dias corridos do recebimento, a loja faz a troca ou a devolu\u00e7\u00e3o. Depois disso, dentro da garantia, a loja informa a assist\u00eancia t\u00e9cnica autorizada mais pr\u00f3xima. Pelo C\u00f3digo de Defesa do Consumidor, a troca por defeito de fabrica\u00e7\u00e3o pode ser pedida em at\u00e9 90 dias do recebimento.","link":"https://www.lojaoriodopeixe.com.br/pages/troca-e-devolucao","link_rotulo":"Ver a pol\u00edtica de troca e garantia","fonte":"P\u00e1gina Troca e Devolu\u00e7\u00e3o (Produto com defeito; Troca por defeito) e descri\u00e7\u00e3o dos produtos"},{"id":"pagamento","gatilhos":["pagamento","parcelar","parcela","parcelas","cartao","cart\u00e3o","pix","boleto","juros","crediario","carne","carn\u00ea","a prazo"],"titulo":"Formas de pagamento","resposta":"No site voc\u00ea paga com cart\u00e3o de cr\u00e9dito, boleto ou Pix. No cart\u00e3o d\u00e1 para parcelar, com ou sem juros, conforme a condi\u00e7\u00e3o de cada produto, e o pedido passa por uma an\u00e1lise de at\u00e9 72 horas. O boleto \u00e9 \u00e0 vista, vence 3 dias depois do pedido e \u00e9 confirmado em at\u00e9 2 dias \u00fateis ap\u00f3s o pagamento. O pre\u00e7o no Pix aparece na p\u00e1gina de cada produto. Cart\u00e3o de outra pessoa s\u00f3 \u00e9 aceito se ela for parente do comprador.","link":"https://www.lojaoriodopeixe.com.br/pages/formas-de-pagamento","link_rotulo":"Ver as formas de pagamento","fonte":"P\u00e1gina Formas de Pagamento; Pix: selo 'Formas de pagamento' do rodap\u00e9 e pre\u00e7o 'no PIX' das p\u00e1ginas de produto"},{"id":"entrega","gatilhos":["prazo","entrega","entregam","demora","chega","transportadora"],"titulo":"Prazo de entrega","resposta":"O prazo de entrega \u00e9 contado em dias \u00fateis a partir da confirma\u00e7\u00e3o do pagamento e depende da forma de pagamento e da regi\u00e3o. Para ver o prazo e o valor para o seu CEP, use \"Calcular frete e prazo\" na p\u00e1gina do produto ou o carrinho. As entregas s\u00e3o de segunda a sexta, das 8h \u00e0s 17h (em algumas localidades tamb\u00e9m aos s\u00e1bados, das 8h \u00e0s 12h), e n\u00e3o podem ser agendadas. Entregamos em todo o Brasil, com algumas restri\u00e7\u00f5es que aparecem na hora da compra.","link":"https://www.lojaoriodopeixe.com.br/pages/prazo-de-entrega","link_rotulo":"Ver a pol\u00edtica de entrega","fonte":"P\u00e1gina Prazo de Entrega"},{"id":"montagem","gatilhos":["montagem","montar","montador","montado","monta","montam","instalacao","instalar","instala","instalam"],"titulo":"Montagem","resposta":"Nas compras pelo site, a entrega n\u00e3o inclui montagem, desmontagem nem instala\u00e7\u00e3o do produto. Tamb\u00e9m n\u00e3o \u00e9 feito transporte pela escada, por portas ou janelas, nem i\u00e7amento. Antes de comprar m\u00f3veis grandes, confira as medidas das portas e passagens da sua casa.","link":"https://www.lojaoriodopeixe.com.br/pages/termos-e-condicoes","link_rotulo":"Ver os termos de entrega","fonte":"P\u00e1gina Termos e Condi\u00e7\u00f5es (entrega) e dicas da p\u00e1gina Troca e Devolu\u00e7\u00e3o"},{"id":"loja_fisica","gatilhos":["loja fisica","endereco","onde fica","retirar","retirada","horario","funcionamento"],"titulo":"Loja f\u00edsica e retirada","resposta":"O Loj\u00e3o Rio do Peixe tem mais de 30 lojas f\u00edsicas na Para\u00edba, e os endere\u00e7os est\u00e3o na p\u00e1gina \"Nossas Lojas\". Dependendo do produto e do CEP, o c\u00e1lculo do frete mostra a op\u00e7\u00e3o de retirar gr\u00e1tis numa loja ou no Centro de Distribui\u00e7\u00e3o de Cajazeiras, com o prazo e o hor\u00e1rio de retirada. O atendimento online funciona de segunda a sexta, das 8h \u00e0s 18h. O hor\u00e1rio de cada loja f\u00edsica um vendedor confirma pelo WhatsApp.","link":"https://www.lojaoriodopeixe.com.br/pages/nossaslojas","link_rotulo":"Ver os endere\u00e7os das lojas","fonte":"P\u00e1ginas Sobre n\u00f3s e Nossas Lojas; rodap\u00e9 (hor\u00e1rio de atendimento); op\u00e7\u00f5es de retirada vistas no c\u00e1lculo de frete do site"},{"id":"nota_fiscal","gatilhos":["nota fiscal","nota","nf","cnpj","emite nota","emitem nota","emitir nota","danfe"],"titulo":"Nota fiscal","resposta":"A nota fiscal (DANFE) acompanha o produto na entrega. Guarde-a: ela \u00e9 a garantia do seu produto e \u00e9 necess\u00e1ria para troca ou devolu\u00e7\u00e3o. A loja online \u00e9 da LOJAO DE ELETRO-DOMESTICOS RIO DO PEIXE LTDA, CNPJ 35.570.969/0028-00.","link":"","link_rotulo":"","fonte":"P\u00e1ginas Prazo de Entrega e Troca e Devolu\u00e7\u00e3o; rodap\u00e9 do site (raz\u00e3o social e CNPJ)"},{"id":"cupom","gatilhos":["cupom","cupons","cupom de desconto","vale presente","vale-presente","codigo promocional","codigo de desconto"],"titulo":"Vale-presente e cupons","resposta":"A loja n\u00e3o vende cupons nem vale-presentes: eles chegam por e-mail para quem tem cadastro no site (no anivers\u00e1rio e para quem aceita receber ofertas). Para usar, coloque o produto no carrinho e digite o c\u00f3digo na tela de pagamento; o desconto \u00e9 confirmado ao fechar o pedido. Cada cupom vale uma vez, alguns n\u00e3o valem para todos os produtos ou formas de pagamento, e a validade vem no e-mail do cupom.","link":"https://www.lojaoriodopeixe.com.br/pages/vale-presente-e-cupons","link_rotulo":"Ver as regras dos cupons","fonte":"P\u00e1gina Vale presente e cupons"}]},"cidades_cep":{"cidades":[{"cidade":"Cajazeiras","uf":"PB","cep":"58900000","cep_unico":true},{"cidade":"Sousa","uf":"PB","cep":"58800000","cep_unico":true},{"cidade":"Pombal","uf":"PB","cep":"58840000","cep_unico":true},{"cidade":"Patos","uf":"PB","cep":"58700000","cep_unico":false},{"cidade":"S\u00e3o Jo\u00e3o do Rio do Peixe","uf":"PB","cep":"58910000","cep_unico":true},{"cidade":"Catol\u00e9 do Rocha","uf":"PB","cep":"58884000","cep_unico":true},{"cidade":"Uira\u00fana","uf":"PB","cep":"58915000","cep_unico":true},{"cidade":"Bonito de Santa F\u00e9","uf":"PB","cep":"58960000","cep_unico":true},{"cidade":"Monte Horebe","uf":"PB","cep":"58950000","cep_unico":true},{"cidade":"S\u00e3o Jos\u00e9 de Piranhas","uf":"PB","cep":"58940000","cep_unico":true},{"cidade":"Nazarezinho","uf":"PB","cep":"58817000","cep_unico":true},{"cidade":"Mariz\u00f3polis","uf":"PB","cep":"58815000","cep_unico":true},{"cidade":"Santa Helena","uf":"PB","cep":"58925000","cep_unico":true},{"cidade":"Triunfo","uf":"PB","cep":"58920000","cep_unico":true},{"cidade":"Bernardino Batista","uf":"PB","cep":"58905000","cep_unico":true},{"cidade":"Po\u00e7o de Jos\u00e9 de Moura","uf":"PB","cep":"58908000","cep_unico":true},{"cidade":"Cachoeira dos \u00cdndios","uf":"PB","cep":"58935000","cep_unico":true},{"cidade":"Carrapateira","uf":"PB","cep":"58945000","cep_unico":true},{"cidade":"Ipaumirim","uf":"CE","cep":"63970000","cep_unico":true},{"cidade":"Juazeiro do Norte","uf":"CE","cep":"63010000","cep_unico":false},{"cidade":"Ic\u00f3","uf":"CE","cep":"63430000","cep_unico":true},{"cidade":"Pau dos Ferros","uf":"RN","cep":"59900000","cep_unico":true},{"cidade":"Campina Grande","uf":"PB","cep":"58400000","cep_unico":false},{"cidade":"Jo\u00e3o Pessoa","uf":"PB","cep":"58010000","cep_unico":false}]},"destaques":{"por_tipo":{},"mais_vendidos":[]},"correcoes":{"por_sku":{}},"glossario":{"termos":[{"termo":"Consumo de energia (kWh/m\u00eas)","sinonimos":["kwh","consumo de energia","quanto gasta de energia","consumo mensal"],"resposta":"\u00c9 a quantidade de energia el\u00e9trica que o aparelho consome em um m\u00eas, nas condi\u00e7\u00f5es de teste informadas. Ajuda a comparar o gasto de energia entre modelos de capacidade semelhante. O consumo real varia com o uso, a temperatura e a instala\u00e7\u00e3o.","tipos_nomes":["Ventilador","Lavadora de roupas","Liquidificador","Geladeira"]},{"termo":"Selo Procel e classe de efici\u00eancia energ\u00e9tica","sinonimos":["procel","selo procel","classe a","classifica\u00e7\u00e3o energ\u00e9tica","efici\u00eancia energ\u00e9tica","gasta pouca energia"],"resposta":"O selo Procel destaca produtos eficientes quando aplic\u00e1vel; a classe energ\u00e9tica informa a efici\u00eancia na etiqueta do Inmetro. Ajuda a escolher um aparelho que aproveita melhor a energia. Compare modelos da mesma categoria e capacidade, usando etiquetas da mesma escala.","tipos_nomes":["Fog\u00e3o","Geladeira","Lavadora de roupas","Freezer"]},{"termo":"Capacidade bruta e capacidade l\u00edquida","sinonimos":["capacidade bruta","capacidade l\u00edquida","litragem","litros"],"resposta":"A capacidade bruta \u00e9 o volume total interno; a l\u00edquida \u00e9 o espa\u00e7o \u00fatil dispon\u00edvel para guardar alimentos. A capacidade l\u00edquida ajuda a saber quanto cabe de verdade. Compare sempre o mesmo tipo de capacidade.","tipos_nomes":["Geladeira","Freezer","Bebedouro"]},{"termo":"Inverter","sinonimos":["compressor inverter","eco inverter","tecnologia inverter","motor inverter"],"resposta":"\u00c9 uma tecnologia que ajusta a velocidade do motor ou compressor conforme a necessidade. Pode economizar energia e manter a temperatura mais est\u00e1vel, com menos ru\u00eddo. A economia depende do modelo, uso e ambiente.","tipos_nomes":["Geladeira","Freezer","Climatizador"]},{"termo":"G\u00e1s refrigerante (R600a, R32, R410A)","sinonimos":["r600a","r32","r410a","g\u00e1s refrigerante","fluido refrigerante"],"resposta":"\u00c9 o fluido que circula pelo sistema para transportar calor e refrigerar o aparelho. Cada sistema \u00e9 projetado para trabalhar com um fluido espec\u00edfico, buscando bom desempenho. N\u00e3o troque nem complete o g\u00e1s por conta pr\u00f3pria; procure um t\u00e9cnico habilitado.","tipos_nomes":["Freezer","Bebedouro","Geladeira","Climatizador"]},{"termo":"Frost Free","sinonimos":["frostfree","frost-free","frost free","degelo autom\u00e1tico","n\u00e3o forma gelo"],"resposta":"\u00c9 um sistema de degelo autom\u00e1tico que evita o ac\u00famulo de gelo nas paredes do freezer. Dispensa o descongelamento manual de rotina e facilita a limpeza. Mantenha as sa\u00eddas de ar livres e siga o manual de limpeza.","tipos_nomes":["Geladeira"]},{"termo":"Porta revers\u00edvel","sinonimos":["porta revers\u00edvel","inverter a porta","mudar o lado da porta"],"resposta":"\u00c9 uma porta que pode ter o lado de abertura alterado, quando o modelo permite. Facilita encaixar o aparelho no espa\u00e7o da cozinha. Confirme se o modelo permite a invers\u00e3o e quem deve executar o servi\u00e7o.","tipos_nomes":["Geladeira","Freezer"]},{"termo":"Compartimento extra frio","sinonimos":["extra frio","compartimento extra frio","gaveta extra fria"],"resposta":"\u00c9 uma \u00e1rea da geladeira que trabalha em temperatura mais baixa que o restante do refrigerador. Ajuda a manter bebidas e alimentos adequados a esse compartimento mais frios. N\u00e3o substitui necessariamente o freezer; siga a indica\u00e7\u00e3o de armazenamento.","tipos_nomes":["Geladeira"]},{"termo":"Freezer dupla a\u00e7\u00e3o e tripla a\u00e7\u00e3o","sinonimos":["dupla a\u00e7\u00e3o","tripla a\u00e7\u00e3o","conservador","cervejeira","vira geladeira"],"resposta":"S\u00e3o modos que permitem usar o aparelho como freezer ou conservador; alguns oferecem uma terceira faixa de temperatura. D\u00e1 flexibilidade para guardar congelados ou resfriados conforme a necessidade. As fun\u00e7\u00f5es e temperaturas variam; nem todo modelo tem modo cervejeira.","tipos_nomes":["Freezer"]},{"termo":"Duplex","sinonimos":["geladeira duplex","duas portas"],"resposta":"\u00c9 uma geladeira com duas portas e freezer separado, geralmente na parte superior. Permite acessar o refrigerador sem abrir o freezer. Confira a litragem de cada compartimento e o espa\u00e7o para abrir as portas.","tipos_nomes":["Geladeira"]},{"termo":"Congelamento r\u00e1pido (Super Freeze)","sinonimos":["super freeze","congelamento r\u00e1pido","fast freeze"],"resposta":"\u00c9 uma fun\u00e7\u00e3o que intensifica temporariamente a refrigera\u00e7\u00e3o do freezer. Ajuda a congelar alimentos rec\u00e9m-colocados mais rapidamente. Respeite a capacidade de congelamento e a dura\u00e7\u00e3o indicada no manual.","tipos_nomes":["Freezer","Geladeira"]},{"termo":"Bebedouro com compressor e bebedouro eletr\u00f4nico","sinonimos":["refrigera\u00e7\u00e3o por compressor","refrigera\u00e7\u00e3o eletr\u00f4nica","pastilha peltier","gela de verdade"],"resposta":"O compressor utiliza um circuito de refrigera\u00e7\u00e3o; o eletr\u00f4nico normalmente usa uma pastilha termoel\u00e9trica. O compressor costuma atender melhor ao consumo frequente de \u00e1gua gelada; o eletr\u00f4nico pode ser suficiente para uso leve. Compare a capacidade de refrigera\u00e7\u00e3o e a temperatura ambiente prevista.","tipos_nomes":["Bebedouro"]},{"termo":"Umidificador ultrass\u00f4nico","sinonimos":["ultrass\u00f4nico","n\u00e9voa","umidificador ultrass\u00f4nico"],"resposta":"\u00c9 um aparelho que usa vibra\u00e7\u00f5es ultrass\u00f4nicas para transformar \u00e1gua em n\u00e9voa fina. Ajuda a aumentar a umidade em ambientes secos. Use a \u00e1gua indicada no manual, limpe o reservat\u00f3rio e evite umidade excessiva.","tipos_nomes":["Umidificador"]},{"termo":"Inverse","sinonimos":["geladeira inverse","freezer embaixo","freezer em baixo"],"resposta":"\u00c9 uma geladeira com o refrigerador em cima e o freezer embaixo. Deixa os alimentos mais usados ao alcance das m\u00e3os, sem precisar se abaixar tanto. Confira o espa\u00e7o para abrir as gavetas inferiores.","tipos_nomes":["Geladeira"]},{"termo":"Ar-condicionado Split Hi-Wall","sinonimos":["split","hi wall","high wall","evaporadora","condensadora","unidade interna","unidade externa"],"resposta":"\u00c9 um ar-condicionado dividido em unidade interna de parede e unidade externa. Climatiza o ambiente com parte do ru\u00eddo do equipamento ficando do lado de fora. Precisa de instala\u00e7\u00e3o adequada por profissional qualificado.","tipos_nomes":["Climatizador"]},{"termo":"BTUs","sinonimos":["btu","btus","quantos btus"],"resposta":"BTU/h indica a capacidade de refrigera\u00e7\u00e3o ou aquecimento do ar-condicionado. Ajuda a escolher a capacidade adequada ao tamanho e \u00e0s condi\u00e7\u00f5es do ambiente. Considere sol, pessoas, equipamentos e isolamento, n\u00e3o apenas a metragem.","tipos_nomes":["Climatizador"]},{"termo":"Ciclo frio e ciclo quente e frio","sinonimos":["quente e frio","s\u00f3 frio","ciclo frio","ciclo"],"resposta":"O ciclo frio apenas refrigera; o quente e frio tamb\u00e9m pode aquecer o ambiente. O quente e frio \u00e9 \u00fatil em regi\u00f5es com varia\u00e7\u00f5es de temperatura. Confirme as fun\u00e7\u00f5es na ficha t\u00e9cnica do modelo.","tipos_nomes":["Climatizador"]},{"termo":"Pot\u00eancia em watts (W)","sinonimos":["watts","pot\u00eancia","w","quanto mais watts"],"resposta":"Watts indicam a pot\u00eancia el\u00e9trica informada para o aparelho. Ajudam a comparar modelos semelhantes e dimensionar a instala\u00e7\u00e3o el\u00e9trica. Mais watts n\u00e3o garantem melhor desempenho nem informam sozinhos o consumo mensal.","tipos_nomes":["Fog\u00e3o","Liquidificador","Ventilador","Fritadeira el\u00e9trica (air fryer)"]},{"termo":"Revestimento antiaderente","sinonimos":["antiaderente","n\u00e3o gruda","teflon"],"resposta":"\u00c9 uma camada que reduz a ader\u00eancia de alimentos ou tecidos \u00e0 superf\u00edcie. Facilita a limpeza e, nas panelas, pode reduzir a necessidade de \u00f3leo. Evite utens\u00edlios abrasivos e siga as instru\u00e7\u00f5es de uso e temperatura.","tipos_nomes":["Grill e sanduicheira","Jogo de panelas","Fritadeira el\u00e9trica (air fryer)","Ferro de passar"]},{"termo":"A\u00e7o inox (mesa inox)","sinonimos":["inox","a\u00e7o inox","mesa inox","inox 430"],"resposta":"\u00c9 um tipo de a\u00e7o resistente \u00e0 corros\u00e3o, usado em mesas de fog\u00e3o e outros componentes. Tem acabamento f\u00e1cil de limpar e boa resist\u00eancia no uso cotidiano. Pode riscar ou manchar; evite palha de a\u00e7o e produtos inadequados.","tipos_nomes":["Fog\u00e3o","Liquidificador","Fritadeira el\u00e9trica (air fryer)","Multiprocessador"]},{"termo":"Acendimento autom\u00e1tico","sinonimos":["acendimento autom\u00e1tico","acende sozinho","acendedor"],"resposta":"\u00c9 um sistema que gera uma fa\u00edsca el\u00e9trica para acender o queimador. Facilita acender o fog\u00e3o sem f\u00f3sforo ou isqueiro. Siga o manual e nunca insista no acendimento se sentir cheiro de g\u00e1s.","tipos_nomes":["Fog\u00e3o","Cooktop"]},{"termo":"Fun\u00e7\u00e3o pulsar","sinonimos":["pulsar","fun\u00e7\u00e3o pulsar","pulse"],"resposta":"\u00c9 uma fun\u00e7\u00e3o que aciona o aparelho em intervalos curtos, enquanto o comando \u00e9 acionado ou conforme o programa. Ajuda a controlar a textura e processar ingredientes em etapas. Respeite o tempo m\u00e1ximo de funcionamento e os ingredientes permitidos.","tipos_nomes":["Liquidificador","Multiprocessador","Batedeira"]},{"termo":"Trempe","sinonimos":["trempe","trempes","grade do fog\u00e3o"],"resposta":"\u00c9 a grade que fica sobre os queimadores e sustenta as panelas. Ajuda a manter a panela est\u00e1vel durante o preparo. Use panelas de tamanho adequado e encaixe as grades corretamente.","tipos_nomes":["Fog\u00e3o","Cooktop"]},{"termo":"Forno com visor, luz e limpa f\u00e1cil","sinonimos":["visor do forno","luz no forno","forno limpa f\u00e1cil","autolimpante"],"resposta":"O visor e a luz ajudam a acompanhar o preparo; o limpa f\u00e1cil \u00e9 um acabamento que facilita a limpeza. Permite observar o alimento sem abrir tanto o forno e facilita a manuten\u00e7\u00e3o. Nem todo forno limpa f\u00e1cil \u00e9 autolimpante; siga o manual.","tipos_nomes":["Fog\u00e3o"]},{"termo":"Timer e desligamento autom\u00e1tico","sinonimos":["timer","temporizador","desligamento autom\u00e1tico","desliga sozinho"],"resposta":"O timer controla o tempo; o desligamento autom\u00e1tico interrompe a fun\u00e7\u00e3o quando previsto pelo modelo. Ajuda a controlar o preparo ou ciclo com praticidade. Alguns timers apenas avisam; confirme se o aparelho realmente desliga.","tipos_nomes":["Fritadeira el\u00e9trica (air fryer)","Lavadora de roupas","Cafeteira","Panela el\u00e9trica"]},{"termo":"Copo de vidro e copo de pl\u00e1stico (SAN)","sinonimos":["copo de vidro","copo san","copo de acr\u00edlico","copo de pl\u00e1stico","jarra"],"resposta":"S\u00e3o jarras de vidro ou pl\u00e1stico r\u00edgido, como SAN, usadas para processar alimentos. O vidro tende a reter menos odores; o pl\u00e1stico costuma ser mais leve. Vidro pode quebrar com impacto ou choque t\u00e9rmico; confirme se aceita l\u00edquidos quentes.","tipos_nomes":["Liquidificador","Multiprocessador"]},{"termo":"Mesa de vidro temperado","sinonimos":["mesa de vidro","vidro temperado","fog\u00e3o de vidro"],"resposta":"\u00c9 uma superf\u00edcie de vidro tratado para ter maior resist\u00eancia mec\u00e2nica e t\u00e9rmica. Tem visual moderno e superf\u00edcie lisa, f\u00e1cil de limpar. N\u00e3o \u00e9 inquebr\u00e1vel; evite impactos, choques t\u00e9rmicos e panelas fora do tamanho indicado.","tipos_nomes":["Fog\u00e3o","Cooktop"]},{"termo":"Air fryer (fritadeira sem \u00f3leo)","sinonimos":["air fryer","airfryer","ar frayer","fritadeira sem \u00f3leo","fritadeira el\u00e9trica"],"resposta":"\u00c9 uma fritadeira el\u00e9trica que cozinha por circula\u00e7\u00e3o de ar quente. Permite preparar alimentos crocantes usando pouco ou nenhum \u00f3leo adicionado. N\u00e3o sobrecarregue o cesto e siga os tempos e temperaturas do manual.","tipos_nomes":["Fritadeira el\u00e9trica (air fryer)"]},{"termo":"Revestimento cer\u00e2mico","sinonimos":["cer\u00e2mica","cer\u00e2mico","revestimento cer\u00e2mico"],"resposta":"\u00c9 uma camada de material cer\u00e2mico aplicada \u00e0 superf\u00edcie de panelas ou aparelhos de beleza. Pode facilitar a limpeza em panelas e ajudar a distribuir o calor em aparelhos de beleza. As propriedades variam; evite abrasivos e calor acima do recomendado.","tipos_nomes":["Jogo de panelas","Prancha de cabelo","Secador de cabelo"]},{"termo":"Queimador tripla chama","sinonimos":["tripla chama","queimador tripla chama","boca tripla"],"resposta":"\u00c9 um queimador com tr\u00eas regi\u00f5es ou an\u00e9is de chama. Ajuda a aquecer panelas maiores e preparar alimentos que pedem mais calor. Use panelas compat\u00edveis e n\u00e3o deixe as chamas ultrapassarem o fundo.","tipos_nomes":["Fog\u00e3o","Cooktop"]},{"termo":"Panela compat\u00edvel com indu\u00e7\u00e3o e lava-lou\u00e7as","sinonimos":["indu\u00e7\u00e3o","lava-lou\u00e7as","fog\u00f5es compat\u00edveis"],"resposta":"S\u00e3o panelas pr\u00f3prias para funcionar em fog\u00e3o de indu\u00e7\u00e3o ou para lavagem em m\u00e1quina, conforme indica\u00e7\u00e3o. Permitem aproveitar esses equipamentos sem usar utens\u00edlios inadequados. As duas compatibilidades s\u00e3o independentes; confira a ficha e o manual.","tipos_nomes":["Jogo de panelas"]},{"termo":"Micro-ondas: grill, descongelar e tira odor","sinonimos":["micro-ondas com grill","descongelar","tira odor"],"resposta":"Grill ajuda a dourar; descongelar ajusta o ciclo para alimentos congelados; tira odor ajuda a reduzir cheiros internos. Oferece mais op\u00e7\u00f5es de preparo e manuten\u00e7\u00e3o. Nem todo modelo tem as tr\u00eas fun\u00e7\u00f5es; use recipientes apropriados a cada modo.","tipos_nomes":["Micro-ondas"]},{"termo":"N\u00edveis de \u00e1gua e programas de lavagem","sinonimos":["n\u00edveis de \u00e1gua","programas de lavagem","enx\u00e1gue"],"resposta":"Os n\u00edveis ajustam a quantidade de \u00e1gua e os programas definem o ciclo conforme o tecido e a sujeira. Ajudam a lavar de forma adequada sem desperdi\u00e7ar \u00e1gua desnecessariamente. Respeite a carga m\u00e1xima e as etiquetas das roupas.","tipos_nomes":["Lavadora de roupas","Tanquinho"]},{"termo":"Filtro de fiapos","sinonimos":["filtro de fiapos"],"resposta":"\u00c9 um componente que ret\u00e9m parte dos fiapos soltos durante a lavagem. Ajuda a reduzir res\u00edduos nas roupas e na \u00e1gua. Limpe o filtro conforme o manual; ele n\u00e3o elimina todos os fiapos.","tipos_nomes":["Lavadora de roupas","Tanquinho"]},{"termo":"Ferro a vapor e ferro a seco","sinonimos":["ferro a vapor","ferro a seco","vapor"],"resposta":"O ferro a vapor usa calor e vapor de \u00e1gua; o ferro a seco usa apenas a base aquecida. O vapor facilita desamassar muitos tecidos; o seco \u00e9 simples para pe\u00e7as adequadas. Confira a etiqueta do tecido e use a \u00e1gua indicada no manual.","tipos_nomes":["Ferro de passar"]},{"termo":"Centrifuga\u00e7\u00e3o","sinonimos":["centrifuga\u00e7\u00e3o","centr\u00edfuga","centrifuga","seca a roupa"],"resposta":"\u00c9 a etapa em que o cesto gira rapidamente para retirar \u00e1gua das roupas. Reduz a umidade e facilita a secagem no varal. N\u00e3o seca completamente; distribua a carga e respeite os limites do aparelho.","tipos_nomes":["Lavadora de roupas"]},{"termo":"Vaporizador de roupas","sinonimos":["vaporizador","higienizador","passadeira a vapor"],"resposta":"\u00c9 um aparelho que libera vapor para ajudar a desamassar tecidos. \u00c9 pr\u00e1tico para passar roupas no cabide e dar retoques. N\u00e3o use sobre roupas vestidas e confirme os tecidos permitidos; higieniza\u00e7\u00e3o depende do modelo.","tipos_nomes":["Vaporizador de roupas"]},{"termo":"Lavadora de alta press\u00e3o: libras e PSI","sinonimos":["libras","psi","press\u00e3o","lava-jato","lavajato"],"resposta":"PSI significa libras-for\u00e7a por polegada quadrada e mede a press\u00e3o da \u00e1gua. Ajuda a comparar a for\u00e7a do jato em lavadoras de alta press\u00e3o. Compare press\u00e3o de trabalho e vaz\u00e3o; nunca direcione o jato para pessoas ou instala\u00e7\u00f5es el\u00e9tricas.","tipos_nomes":["Lavadora de alta press\u00e3o"]},{"termo":"N\u00famero de p\u00e1s (3, 6 e 8 p\u00e1s)","sinonimos":["6 p\u00e1s","3 p\u00e1s","8 p\u00e1s","h\u00e9lice"],"resposta":"\u00c9 a quantidade de p\u00e1s que comp\u00f5em a h\u00e9lice do ventilador. O desenho das p\u00e1s influencia a distribui\u00e7\u00e3o do vento. Mais p\u00e1s n\u00e3o significam necessariamente mais vento; compare vaz\u00e3o e ru\u00eddo.","tipos_nomes":["Ventilador"]},{"termo":"Vaz\u00e3o de ar (m\u00b3/h)","sinonimos":["vaz\u00e3o","m3/h","quanto vento"],"resposta":"\u00c9 o volume de ar movimentado pelo ventilador em uma hora. Ajuda a comparar quanto vento modelos semelhantes conseguem movimentar. N\u00e3o indica sozinho o alcance do vento ou a capacidade de resfriar.","tipos_nomes":["Ventilador"]},{"termo":"Ventilador turbo e silencioso","sinonimos":["turbo","silencioso","motor turbo"],"resposta":"Turbo costuma indicar um modo ou projeto de maior ventila\u00e7\u00e3o; silencioso indica foco na redu\u00e7\u00e3o de ru\u00eddo. Ajuda a escolher entre vento intenso e conforto ac\u00fastico. Nenhum ventilador \u00e9 totalmente silencioso; compare vaz\u00e3o e decib\u00e9is quando dispon\u00edveis.","tipos_nomes":["Ventilador"]},{"termo":"Oscila\u00e7\u00e3o","sinonimos":["oscilante","oscila\u00e7\u00e3o","gira de um lado para o outro"],"resposta":"\u00c9 o movimento autom\u00e1tico que direciona o ventilador para os lados. Distribui o vento por uma \u00e1rea maior. Confira se \u00e9 poss\u00edvel travar a dire\u00e7\u00e3o e n\u00e3o force o mecanismo.","tipos_nomes":["Ventilador"]},{"termo":"MDF","sinonimos":["mdf","madeira mdf"],"resposta":"\u00c9 um painel produzido com fibras de madeira prensadas com resina. Tem superf\u00edcie uniforme, boa para detalhes, recortes e acabamentos. MDF comum n\u00e3o \u00e9 imperme\u00e1vel; proteja da umidade e respeite as cargas.","tipos_nomes":["Mesa de jantar","Guarda-roupa","Cozinha compacta","Arm\u00e1rio a\u00e9reo"]},{"termo":"MDP","sinonimos":["mdp","aglomerado"],"resposta":"\u00c9 um painel formado por part\u00edculas de madeira prensadas em camadas. Funciona bem em pe\u00e7as retas, como laterais e prateleiras, quando bem dimensionado. MDP comum n\u00e3o \u00e9 imperme\u00e1vel; evite \u00e1gua acumulada e sobrecarga.","tipos_nomes":["Guarda-roupa","Cozinha compacta","Painel para TV","Mesa de jantar"]},{"termo":"Pintura UV","sinonimos":["pintura uv","uv"],"resposta":"\u00c9 uma pintura que recebe cura por luz ultravioleta durante a fabrica\u00e7\u00e3o. Oferece acabamento uniforme e pode melhorar a resist\u00eancia superficial. N\u00e3o significa que o m\u00f3vel seja \u00e0 prova de \u00e1gua, riscos ou sol.","tipos_nomes":["Guarda-roupa","Cozinha compacta","Mesa de jantar","Balc\u00e3o de cozinha"]},{"termo":"Corredi\u00e7a telesc\u00f3pica","sinonimos":["corredi\u00e7a","corredi\u00e7a telesc\u00f3pica","trilho da gaveta"],"resposta":"\u00c9 um trilho com segmentos deslizantes, normalmente com esferas, que permite maior abertura da gaveta. Facilita alcan\u00e7ar objetos no fundo e proporciona abertura suave. Respeite a carga indicada e n\u00e3o force a gaveta.","tipos_nomes":["Cozinha compacta","Guarda-roupa","C\u00f4moda","Balc\u00e3o de cozinha"]},{"termo":"Peso m\u00e1ximo suportado (prateleira, gaveta, tampo)","sinonimos":["peso m\u00e1ximo","quanto peso aguenta","peso suportado"],"resposta":"\u00c9 o limite de carga indicado para cada parte do m\u00f3vel. Ajuda a guardar objetos com seguran\u00e7a sem danificar a estrutura. Distribua o peso e n\u00e3o some limites de pe\u00e7as como se fossem uma carga \u00fanica.","tipos_nomes":["Mesa de jantar","Guarda-roupa","Cozinha compacta","Estante"]},{"termo":"Dobradi\u00e7a com amortecedor","sinonimos":["dobradi\u00e7a","amortecedor","fecha devagar","fechamento suave"],"resposta":"\u00c9 uma dobradi\u00e7a com mecanismo que desacelera a porta no final do fechamento. Reduz batidas e ru\u00eddos, tornando o uso mais confort\u00e1vel. N\u00e3o force a porta e mantenha as ferragens ajustadas.","tipos_nomes":["Cozinha compacta","Guarda-roupa","Arm\u00e1rio a\u00e9reo","Rack"]},{"termo":"Escala de brilho: alto brilho, semibrilho e fosco","sinonimos":["alto brilho","semibrilho","fosco","brilho"],"resposta":"Alto brilho reflete mais luz; semibrilho tem reflexo moderado; fosco tem pouco reflexo. Permite escolher o visual que combina com o ambiente. Marcas e riscos podem aparecer de formas diferentes conforme o acabamento.","tipos_nomes":["Mesa de jantar","Painel para TV","Guarda-roupa","Cozinha compacta"]},{"termo":"Nicho, maleiro e cabideiro","sinonimos":["nicho","maleiro","cabideiro"],"resposta":"Nicho \u00e9 um espa\u00e7o para objetos; maleiro guarda volumes maiores; cabideiro recebe roupas em cabides. Ajuda a organizar roupas e objetos de acordo com o uso. Confira as medidas internas e o peso suportado.","tipos_nomes":["Guarda-roupa","Estante","Cozinha compacta","Rack"]},{"termo":"Fita de borda (PVC)","sinonimos":["fita de borda","borda pvc","pvc"],"resposta":"\u00c9 uma fita aplicada nas bordas do painel, muitas vezes feita de PVC. Melhora o acabamento e ajuda a proteger as bordas contra desgaste. N\u00e3o torna o m\u00f3vel imperme\u00e1vel; evite \u00e1gua parada.","tipos_nomes":["Mesa de jantar","Guarda-roupa","Estante","Painel para TV"]},{"termo":"Montagem: sistema e complexidade","sinonimos":["complexidade da montagem","sistema de montagem","dif\u00edcil de montar"],"resposta":"\u00c9 a forma de unir as pe\u00e7as e o n\u00edvel de dificuldade para montar o m\u00f3vel. Ajuda a planejar ferramentas, espa\u00e7o e necessidade de montador. Siga o manual e fa\u00e7a as fixa\u00e7\u00f5es de seguran\u00e7a indicadas.","tipos_nomes":["Cozinha compacta","Escrivaninha","Guarda-roupa","Painel para TV"]},{"termo":"P\u00e9s niveladores e sapatas","sinonimos":["p\u00e9s niveladores","sapatas","nivelar"],"resposta":"P\u00e9s niveladores permitem ajustar a altura; sapatas s\u00e3o pe\u00e7as de apoio ou prote\u00e7\u00e3o na base. Ajudam na estabilidade e podem proteger o piso. Nem toda sapata \u00e9 regul\u00e1vel; nivele conforme o manual.","tipos_nomes":["Geladeira","Mesa de jantar","Escrivaninha","Lavadora de roupas"]},{"termo":"HDF e fundo do m\u00f3vel","sinonimos":["hdf","fundo do m\u00f3vel","duratex"],"resposta":"HDF \u00e9 um painel de fibras de alta densidade; pode ser utilizado no fundo de m\u00f3veis e gavetas. Ajuda a fechar compartimentos e pode contribuir para a estabilidade do conjunto. O fundo nem sempre suporta carga ou fixa\u00e7\u00e3o de objetos; evite umidade.","tipos_nomes":["Guarda-roupa","Estante","Rack","Arm\u00e1rio a\u00e9reo"]},{"termo":"Passa-cabos e painel ripado","sinonimos":["passa cabos","painel ripado","ripado"],"resposta":"Passa-cabos \u00e9 uma abertura para organizar fios; painel ripado tem faixas ou relevos decorativos. Deixa os cabos mais organizados e valoriza o visual do ambiente. Confira a passagem dos conectores e n\u00e3o bloqueie a ventila\u00e7\u00e3o dos aparelhos.","tipos_nomes":["Estante","Painel para TV","Rack","C\u00f4moda"]},{"termo":"Porta basculante","sinonimos":["basculante","porta basculante","abre para cima"],"resposta":"\u00c9 uma porta que abre por rota\u00e7\u00e3o, normalmente para cima em arm\u00e1rios a\u00e9reos. Facilita o acesso em determinados espa\u00e7os e layouts. Deixe folga para abertura e confirme o mecanismo de sustenta\u00e7\u00e3o.","tipos_nomes":["Cozinha compacta","Estante"]},{"termo":"BP (baixa press\u00e3o)","sinonimos":["bp","baixa press\u00e3o","revestimento bp"],"resposta":"\u00c9 um revestimento feito com papel impregnado de resina, prensado sobre o painel. Proporciona acabamento decorativo e facilita a limpeza cotidiana. N\u00e3o \u00e9 imperme\u00e1vel; evite abrasivos e exposi\u00e7\u00e3o prolongada \u00e0 \u00e1gua.","tipos_nomes":["Mesa de jantar","Balc\u00e3o de cozinha","Cozinha compacta"]},{"termo":"Pintura laca","sinonimos":["laca","pintura em laca","laqueado"],"resposta":"\u00c9 um acabamento de pintura que cria uma superf\u00edcie lisa e uniforme, fosca ou brilhante. Valoriza a apar\u00eancia do m\u00f3vel e permite diferentes cores e estilos. Pode riscar ou lascar com impactos; use limpeza suave.","tipos_nomes":["Mesa de jantar","Paneleiro","Painel para TV"]},{"termo":"Rod\u00edzios","sinonimos":["rod\u00edzio","rod\u00edzios","rodinhas"],"resposta":"S\u00e3o pequenas rodas instaladas na base do m\u00f3vel. Facilitam deslocar o m\u00f3vel para reorganizar o espa\u00e7o ou limpar. Use travas quando dispon\u00edveis e respeite a carga e o piso indicados.","tipos_nomes":["Estante","Escrivaninha","Fruteira"]},{"termo":"Puxador cava","sinonimos":["puxador cava","cava","sem puxador"],"resposta":"\u00c9 uma abertura ou rebaixo na pr\u00f3pria pe\u00e7a que funciona como puxador. Oferece visual discreto e reduz pe\u00e7as salientes. Confira se a pega \u00e9 confort\u00e1vel e mantenha a cava limpa.","tipos_nomes":["Guarda-roupa","Rack"]},{"termo":"Prote\u00e7\u00e3o UV","sinonimos":["prote\u00e7\u00e3o uv","n\u00e3o desbota"],"resposta":"\u00c9 um tratamento destinado a reduzir os efeitos da radia\u00e7\u00e3o ultravioleta no material. Pode ajudar a preservar a cor e o acabamento por mais tempo. N\u00e3o impede todo desbotamento nem torna o produto pr\u00f3prio para \u00e1rea externa.","tipos_nomes":["Mesa de jantar","Rack"]},{"termo":"Torre quente","sinonimos":["torre quente","nicho para forno e micro-ondas"],"resposta":"\u00c9 um arm\u00e1rio com nichos destinados a eletrodom\u00e9sticos como forno e micro-ondas. Organiza os aparelhos em uma altura pr\u00e1tica e libera espa\u00e7o de bancada. Confira se o aparelho permite embutimento, medidas, ventila\u00e7\u00e3o e instala\u00e7\u00e3o el\u00e9trica.","tipos_nomes":["Balc\u00e3o de cozinha"]},{"termo":"Tecido linho","sinonimos":["linho"],"resposta":"\u00c9 um tecido de fibras naturais ou uma mistura com apar\u00eancia e textura de linho. Tem visual elegante e toque caracter\u00edstico, combinando com v\u00e1rios estilos de m\u00f3veis. Confira a composi\u00e7\u00e3o e as instru\u00e7\u00f5es de limpeza; nem todo tecido linho \u00e9 100% natural.","tipos_nomes":["Mesa de jantar","Cama box","Cabeceira"]},{"termo":"Courino (corino) e tecido sint\u00e9tico","sinonimos":["courino","corino","couro sint\u00e9tico","couro ecol\u00f3gico"],"resposta":"Courino \u00e9 um revestimento sint\u00e9tico que imita a apar\u00eancia do couro; outros tecidos sint\u00e9ticos podem ter diferentes texturas. O courino costuma ser f\u00e1cil de limpar e os tecidos sint\u00e9ticos oferecem op\u00e7\u00f5es de acabamento. Evite calor, sol direto e produtos agressivos; couro sint\u00e9tico n\u00e3o \u00e9 couro natural.","tipos_nomes":["Mesa de jantar","Cabeceira","Cadeira de escrit\u00f3rio"]},{"termo":"Sof\u00e1 e poltrona reclin\u00e1veis e retr\u00e1teis","sinonimos":["retr\u00e1til","reclin\u00e1vel","poltrona do papai"],"resposta":"O retr\u00e1til permite estender o assento; o reclin\u00e1vel permite inclinar o encosto. Oferece posi\u00e7\u00f5es mais confort\u00e1veis para descansar ou assistir TV. Me\u00e7a o espa\u00e7o com o m\u00f3vel totalmente aberto e confira o mecanismo.","tipos_nomes":["Poltrona","Sof\u00e1"]},{"termo":"Pist\u00e3o (classe 3, classe 4)","sinonimos":["pist\u00e3o","classe do pist\u00e3o","classe 3","classe 4"],"resposta":"\u00c9 o cilindro que permite regular a altura da cadeira, com classes que indicam caracter\u00edsticas de resist\u00eancia conforme a especifica\u00e7\u00e3o. Facilita ajustar a cadeira \u00e0 altura do usu\u00e1rio e da mesa. A classe do pist\u00e3o n\u00e3o define sozinha a carga m\u00e1xima da cadeira; respeite a ficha t\u00e9cnica.","tipos_nomes":["Cadeira de escrit\u00f3rio","Penteadeira"]},{"termo":"Base estrela e mecanismo relax","sinonimos":["base estrela","mecanismo relax","fun\u00e7\u00e3o balan\u00e7o","reclino"],"resposta":"A base estrela sustenta a cadeira em v\u00e1rios pontos; o mecanismo relax permite inclinar ou balan\u00e7ar o conjunto. Ajuda na estabilidade e permite variar a posi\u00e7\u00e3o ao sentar. Confira travas, ajustes e limite de peso; n\u00e3o incline al\u00e9m do permitido.","tipos_nomes":["Cadeira de escrit\u00f3rio"]},{"termo":"Percintas","sinonimos":["percinta","percintas"],"resposta":"S\u00e3o tiras de sustenta\u00e7\u00e3o instaladas sob o assento ou encosto do estofado. Ajudam a distribuir o peso e d\u00e3o elasticidade ao assento. O conforto e a durabilidade dependem tamb\u00e9m da espuma, estrutura e montagem.","tipos_nomes":["Poltrona","Sof\u00e1"]},{"termo":"Tecido suede","sinonimos":["suede","suedine"],"resposta":"\u00c9 um tecido com superf\u00edcie aveludada e toque macio, geralmente sint\u00e9tico. Oferece conforto e apar\u00eancia aconchegante. Pode marcar conforme o sentido das fibras; limpe de acordo com o fabricante.","tipos_nomes":["Cama box"]},{"termo":"Tecido veludo","sinonimos":["veludo"],"resposta":"\u00c9 um tecido de superf\u00edcie com pelos curtos que cria toque macio e efeito de brilho. D\u00e1 um acabamento sofisticado e confort\u00e1vel ao estofado. Pode marcar com o uso; evite esfregar e siga as instru\u00e7\u00f5es de limpeza.","tipos_nomes":["Sof\u00e1"]},{"termo":"Medidas: solteiro, solteir\u00e3o, casal, queen e king","sinonimos":["solteiro","solteir\u00e3o","casal","queen","king","vi\u00fava","medida da cama"],"resposta":"S\u00e3o tamanhos de colch\u00e3o: solteiro geralmente 88 x 188 cm, solteir\u00e3o 96 x 203 cm, casal 138 x 188 cm, queen 158 x 198 cm e king 193 x 203 cm. Permitem escolher o espa\u00e7o de descanso conforme o n\u00famero de pessoas e o tamanho do quarto. As medidas podem variar, especialmente no solteir\u00e3o; confira colch\u00e3o, base e roupa de cama.","tipos_nomes":["Cama box","Colch\u00e3o","Cabeceira","Capa de colch\u00e3o"]},{"termo":"Densidade da espuma (D20, D23, D28, D33, D45)","sinonimos":["densidade","d20","d23","d26","d28","d33","d45"],"resposta":"A densidade indica a massa de espuma por metro c\u00fabico; D33, por exemplo, corresponde \u00e0 densidade nominal de 33 kg/m\u00b3. Ajuda a escolher uma espuma adequada ao peso e \u00e0 altura do usu\u00e1rio. Densidade n\u00e3o \u00e9 o mesmo que firmeza ou limite de peso; consulte a tabela do fabricante.","tipos_nomes":["Cama box","Colch\u00e3o","Cadeira de escrit\u00f3rio","Poltrona"]},{"termo":"Colch\u00e3o de espuma","sinonimos":["colch\u00e3o de espuma","espuma"],"resposta":"\u00c9 um colch\u00e3o cuja sustenta\u00e7\u00e3o \u00e9 feita principalmente por camadas de espuma. Oferece op\u00e7\u00f5es de conforto e densidade para diferentes necessidades. Escolha pela indica\u00e7\u00e3o de peso e altura, n\u00e3o apenas pela densidade mais alta.","tipos_nomes":["Cama box","Colch\u00e3o","Travesseiro"]},{"termo":"Suporte de peso por pessoa","sinonimos":["suporte de peso","quanto peso aguenta","peso por pessoa"],"resposta":"\u00c9 o peso m\u00e1ximo indicado pelo fabricante para cada usu\u00e1rio do colch\u00e3o ou da cama. Ajuda a escolher um conjunto adequado ao peso de cada pessoa. Confira separadamente o limite da base e do colch\u00e3o; n\u00e3o some os pesos por pessoa sem verificar a especifica\u00e7\u00e3o.","tipos_nomes":["Cama box","Colch\u00e3o"]},{"termo":"Molas ensacadas (pocket)","sinonimos":["molas ensacadas","molas individuais","pocket"],"resposta":"S\u00e3o molas revestidas individualmente em bolsas de tecido, que se movimentam com maior independ\u00eancia. Reduzem a transfer\u00eancia de movimentos entre os lados do colch\u00e3o. Confira o peso suportado e as camadas de conforto, pois variam entre modelos.","tipos_nomes":["Cama box","Colch\u00e3o"]},{"termo":"Tecido jacquard e malha","sinonimos":["jacquard","malha"],"resposta":"Jacquard \u00e9 um tecido com desenhos formados na trama; malha \u00e9 um tecido mais flex\u00edvel, feito com la\u00e7adas. O jacquard oferece textura e acabamento; a malha tende a se adaptar melhor \u00e0 superf\u00edcie. A composi\u00e7\u00e3o e a ventila\u00e7\u00e3o variam; siga as instru\u00e7\u00f5es de conserva\u00e7\u00e3o.","tipos_nomes":["Cama box","Colch\u00e3o","Travesseiro"]},{"termo":"N\u00edvel de conforto (macio, intermedi\u00e1rio, firme)","sinonimos":["n\u00edvel de conforto","firme","macio","intermedi\u00e1rio","extra firme"],"resposta":"\u00c9 a sensa\u00e7\u00e3o de maciez ou firmeza ao deitar no colch\u00e3o. Ajuda a escolher o conforto de acordo com a prefer\u00eancia e o suporte necess\u00e1rio. O mais firme n\u00e3o \u00e9 necessariamente o melhor; confira a indica\u00e7\u00e3o de peso e experimente quando poss\u00edvel.","tipos_nomes":["Cama box","Colch\u00e3o","Travesseiro"]},{"termo":"Pillow top","sinonimos":["pillow top","pillow"],"resposta":"\u00c9 uma camada extra de conforto na parte superior do colch\u00e3o. Pode proporcionar uma sensa\u00e7\u00e3o mais acolhedora sem alterar a finalidade da estrutura de suporte. Confira a firmeza do conjunto e a altura necess\u00e1ria para o len\u00e7ol.","tipos_nomes":["Cama box","Colch\u00e3o"]},{"termo":"Fibra siliconizada","sinonimos":["fibra siliconizada","fibra"],"resposta":"\u00c9 uma fibra sint\u00e9tica tratada para oferecer toque mais macio e facilitar o deslizamento entre fibras. Proporciona volume e aconchego em travesseiros e estofados. Pode perder volume com o tempo; siga as instru\u00e7\u00f5es de lavagem e secagem.","tipos_nomes":["Travesseiro","Cama box","Sof\u00e1"]},{"termo":"Anti\u00e1caro, antial\u00e9rgico e hipoalerg\u00eanico","sinonimos":["anti\u00e1caro","antial\u00e9rgico","hipoalerg\u00eanico"],"resposta":"S\u00e3o caracter\u00edsticas destinadas a reduzir a presen\u00e7a de \u00e1caros ou a chance de rea\u00e7\u00f5es al\u00e9rgicas, conforme o tratamento informado. Podem ser \u00fateis para quem procura materiais e cuidados que reduzam a exposi\u00e7\u00e3o a certos al\u00e9rgenos. N\u00e3o garantem aus\u00eancia de alergias nem substituem limpeza regular; confira a indica\u00e7\u00e3o do fabricante.","tipos_nomes":["Travesseiro","Cama box"]},{"termo":"One face e dupla face","sinonimos":["one face","dupla face","dois lados"],"resposta":"One face indica uso de um lado; dupla face indica que os dois lados foram projetados para uso. O one face facilita a rotina, enquanto a dupla face permite alternar superf\u00edcies quando indicado. N\u00e3o vire modelos de uso unilateral; siga as orienta\u00e7\u00f5es de rota\u00e7\u00e3o e conserva\u00e7\u00e3o.","tipos_nomes":["Capa de colch\u00e3o","Travesseiro"]},{"termo":"Viscoel\u00e1stico (NASA)","sinonimos":["viscoel\u00e1stico","nasa","espuma nasa"],"resposta":"\u00c9 uma espuma que se molda gradualmente ao corpo com press\u00e3o e calor e retorna lentamente ao formato original. Pode distribuir a press\u00e3o e oferecer sensa\u00e7\u00e3o de aconchego. A firmeza e a resposta ao calor variam; escolha a altura adequada no caso de travesseiros.","tipos_nomes":["Travesseiro"]},{"termo":"Box ba\u00fa","sinonimos":["box ba\u00fa","ba\u00fa","cama ba\u00fa"],"resposta":"\u00c9 uma base de cama com compartimento interno de armazenamento e tampo que abre. Aproveita o espa\u00e7o sob o colch\u00e3o para guardar roupas de cama e objetos. Confira o peso admitido no tampo, o espa\u00e7o de abertura e o mecanismo; mantenha crian\u00e7as afastadas durante o uso.","tipos_nomes":["Base box"]},{"termo":"Wi-Fi e Bluetooth","sinonimos":["wifi","wi-fi","bluetooth"],"resposta":"Wi-Fi conecta o aparelho a redes sem fio; Bluetooth conecta dispositivos pr\u00f3ximos, como fones e caixas de som. Permite acessar servi\u00e7os de internet ou conectar acess\u00f3rios sem cabos, conforme o aparelho. Confira quais fun\u00e7\u00f5es e vers\u00f5es s\u00e3o compat\u00edveis; ter Bluetooth n\u00e3o garante conex\u00e3o com todo acess\u00f3rio.","tipos_nomes":["Caixa de som","Smart TV","Smartphone","Fone de ouvido"]},{"termo":"HDMI e USB","sinonimos":["hdmi","usb","entrada hdmi"],"resposta":"HDMI transmite \u00e1udio e v\u00eddeo digitais; USB conecta acess\u00f3rios ou m\u00eddias e pode fornecer energia. Facilita ligar consoles, computadores, pen drives e outros dispositivos compat\u00edveis. Nem toda entrada USB reproduz arquivos ou carrega aparelhos; confira as fun\u00e7\u00f5es das portas.","tipos_nomes":["Caixa de som","Smart TV","Smartphone"]},{"termo":"Full HD e HD","sinonimos":["full hd","hd","1080p","720p"],"resposta":"HD geralmente indica resolu\u00e7\u00e3o de cerca de 720p ou 1366 x 768; Full HD corresponde a 1920 x 1080 pixels. Full HD exibe mais detalhes, especialmente em telas maiores e conte\u00fados compat\u00edveis. A qualidade tamb\u00e9m depende da fonte, dist\u00e2ncia e painel.","tipos_nomes":["Smart TV","Smartphone"]},{"termo":"Processador","sinonimos":["processador","octa core","quad core"],"resposta":"\u00c9 o componente que executa as tarefas e processa as informa\u00e7\u00f5es do aparelho. Um bom conjunto de processamento ajuda na fluidez de aplicativos, menus e jogos. Mais n\u00facleos n\u00e3o garantem mais velocidade; compare o conjunto de hardware e software.","tipos_nomes":["Smartphone","Smart TV"]},{"termo":"Padr\u00e3o VESA","sinonimos":["vesa","padr\u00e3o vesa","fura\u00e7\u00e3o da tv"],"resposta":"\u00c9 o padr\u00e3o de dist\u00e2ncia, em mil\u00edmetros, entre os furos de fixa\u00e7\u00e3o na parte traseira da TV. Ajuda a escolher um suporte compat\u00edvel com a televis\u00e3o. Confira tamb\u00e9m peso, parafusos, dimens\u00f5es e tipo de parede.","tipos_nomes":["Suporte para TV"]},{"termo":"Suporte fixo, inclin\u00e1vel e articulado","sinonimos":["suporte fixo","inclin\u00e1vel","articulado"],"resposta":"O fixo mant\u00e9m a TV junto \u00e0 parede; o inclin\u00e1vel ajusta o \u00e2ngulo vertical; o articulado permite mover e girar a tela. Permite escolher a posi\u00e7\u00e3o de visualiza\u00e7\u00e3o conforme o ambiente. Verifique VESA, peso, alcance, parede e instala\u00e7\u00e3o indicada.","tipos_nomes":["Suporte para TV"]},{"termo":"Pot\u00eancia RMS","sinonimos":["rms","watts rms","pot\u00eancia rms"],"resposta":"\u00c9 a pot\u00eancia de \u00e1udio informada em watts RMS, usada como refer\u00eancia de pot\u00eancia efetiva em condi\u00e7\u00f5es de medi\u00e7\u00e3o. Ajuda a comparar a pot\u00eancia de caixas de som quando os crit\u00e9rios de teste s\u00e3o semelhantes. Volume e qualidade tamb\u00e9m dependem da sensibilidade, distor\u00e7\u00e3o e projeto ac\u00fastico.","tipos_nomes":["Caixa de som"]},{"termo":"HDR e Dolby","sinonimos":["hdr","hdr10","dolby vision","dolby audio","dolby atmos"],"resposta":"HDR amplia a faixa de brilho e contraste do conte\u00fado; Dolby oferece tecnologias como Dolby Vision para imagem e Dolby Audio ou Atmos para som. Pode tornar filmes e s\u00e9ries mais envolventes quando o conte\u00fado e os equipamentos s\u00e3o compat\u00edveis. Confirme o formato suportado; a presen\u00e7a do recurso n\u00e3o garante o mesmo desempenho em todos os aparelhos.","tipos_nomes":["Smart TV"]},{"termo":"LED, QLED e Mini LED","sinonimos":["led","qled","mini led","oled"],"resposta":"LED \u00e9 uma TV LCD iluminada por LEDs; QLED usa pontos qu\u00e2nticos para melhorar a reprodu\u00e7\u00e3o de cores; Mini LED usa LEDs menores na ilumina\u00e7\u00e3o. QLED pode melhorar as cores e Mini LED pode melhorar o controle de contraste, dependendo do painel. QLED e Mini LED podem coexistir; OLED \u00e9 outra tecnologia, com pixels que emitem luz pr\u00f3pria.","tipos_nomes":["Smart TV"]},{"termo":"Taxa de atualiza\u00e7\u00e3o (60 Hz, 120 Hz)","sinonimos":["taxa de atualiza\u00e7\u00e3o","60hz","120hz","hz"],"resposta":"\u00c9 a quantidade de atualiza\u00e7\u00f5es da imagem por segundo; 60 Hz s\u00e3o 60 e 120 Hz s\u00e3o 120 atualiza\u00e7\u00f5es por segundo. Taxas maiores podem deixar movimentos e rolagens mais fluidos. Confira a taxa nativa e a compatibilidade com o conte\u00fado, jogo e conex\u00e3o.","tipos_nomes":["Smart TV","Smartphone"]},{"termo":"Sistema da Smart TV (Roku TV, Google TV, VIDAA)","sinonimos":["roku tv","google tv","android tv","vidaa","sistema da tv"],"resposta":"S\u00e3o sistemas que organizam aplicativos, menus e fun\u00e7\u00f5es inteligentes da TV. Permitem acessar streaming e outros servi\u00e7os de maneira pr\u00e1tica. A disponibilidade de aplicativos varia por sistema, regi\u00e3o e modelo.","tipos_nomes":["Smart TV"]},{"termo":"Mem\u00f3ria RAM e armazenamento","sinonimos":["mem\u00f3ria ram","ram","armazenamento","mem\u00f3ria interna","gb"],"resposta":"RAM \u00e9 a mem\u00f3ria usada nas tarefas em andamento; armazenamento guarda aplicativos, fotos, arquivos e o sistema. Mais RAM pode ajudar na multitarefa e mais armazenamento permite guardar mais conte\u00fado. Parte do armazenamento \u00e9 ocupada pelo sistema; RAM virtual n\u00e3o equivale \u00e0 RAM f\u00edsica.","tipos_nomes":["Smartphone","Smart TV"]},{"termo":"Homologa\u00e7\u00e3o Anatel","sinonimos":["anatel","homologa\u00e7\u00e3o anatel"],"resposta":"\u00c9 a aprova\u00e7\u00e3o da Anatel para produtos de telecomunica\u00e7\u00f5es sujeitos \u00e0 homologa\u00e7\u00e3o. Indica atendimento aos requisitos aplic\u00e1veis para comercializa\u00e7\u00e3o e uso no Brasil. N\u00e3o \u00e9 uma garantia de desempenho ou qualidade geral; confira a homologa\u00e7\u00e3o do modelo.","tipos_nomes":["Smartphone","Smart TV"]},{"termo":"Espelhamento de tela","sinonimos":["espelhamento","espelhar o celular","screen mirroring"],"resposta":"\u00c9 um recurso que exibe na TV a tela de um celular ou outro aparelho compat\u00edvel. Facilita mostrar fotos, v\u00eddeos e apresenta\u00e7\u00f5es em uma tela maior. Depende do protocolo e dos aparelhos; alguns aplicativos restringem o espelhamento.","tipos_nomes":["Smart TV"]},{"termo":"Dual SIM, 4G, 5G e NFC","sinonimos":["dual sim","dois chips","4g","5g","nfc"],"resposta":"Dual SIM permite usar duas linhas; 4G e 5G s\u00e3o gera\u00e7\u00f5es de rede m\u00f3vel; NFC \u00e9 comunica\u00e7\u00e3o por aproxima\u00e7\u00e3o. Oferece op\u00e7\u00f5es de conectividade, uso de linhas e pagamentos por aproxima\u00e7\u00e3o quando compat\u00edveis. Confira se o modelo suporta cada recurso; 5G depende de cobertura e NFC de aplicativos e servi\u00e7os.","tipos_nomes":["Smartphone"]},{"termo":"Cart\u00e3o microSD: classe 10, U1 e U3","sinonimos":["microsd","cart\u00e3o de mem\u00f3ria","classe 10","u1","u3"],"resposta":"S\u00e3o classifica\u00e7\u00f5es de velocidade m\u00ednima de grava\u00e7\u00e3o do cart\u00e3o: classe 10 e U1 indicam 10 MB/s, U3 indica 30 MB/s. Ajudam a escolher um cart\u00e3o para fotos e grava\u00e7\u00e3o de v\u00eddeos conforme a necessidade. Confira a capacidade e a classe aceitas pelo aparelho; n\u00e3o confunda com velocidade m\u00e1xima anunciada.","tipos_nomes":["Smartphone","Cart\u00e3o de mem\u00f3ria"]},{"termo":"Fun\u00e7\u00e3o TWS","sinonimos":["tws","true wireless","parear duas caixas"],"resposta":"Em caixas de som, TWS permite conectar sem fio duas unidades compat\u00edveis, geralmente para reprodu\u00e7\u00e3o est\u00e9reo. Ajuda a ampliar a experi\u00eancia sonora usando duas caixas. Confira os modelos que podem ser pareados e as fun\u00e7\u00f5es dispon\u00edveis.","tipos_nomes":["Caixa de som"]},{"termo":"4K (Ultra HD)","sinonimos":["4k","uhd","ultra hd"],"resposta":"\u00c9 a resolu\u00e7\u00e3o Ultra HD de 3840 x 2160 pixels, com quatro vezes a quantidade de pixels do Full HD. Pode mostrar mais detalhes em telas maiores e conte\u00fados de alta resolu\u00e7\u00e3o. A qualidade depende tamb\u00e9m do conte\u00fado, dist\u00e2ncia, painel e conex\u00e3o.","tipos_nomes":["Smart TV"]},{"termo":"Turmalina, cer\u00e2mica e tit\u00e2nio","sinonimos":["turmalina","tit\u00e2nio","cer\u00e2mica","placas de cer\u00e2mica"],"resposta":"S\u00e3o materiais usados em placas ou revestimentos de aparelhos de cabelo: cer\u00e2mica, mineral turmalina e tit\u00e2nio. Podem ajudar na distribui\u00e7\u00e3o de calor, no deslizamento ou na redu\u00e7\u00e3o de eletricidade est\u00e1tica, conforme o projeto. N\u00e3o eliminam danos por calor; use temperatura adequada e siga o manual.","tipos_nomes":["Escova secadora","Prancha de cabelo","Secador de cabelo"]},{"termo":"\u00cdons (tecnologia i\u00f4nica)","sinonimos":["\u00edons","i\u00f4nico","tecnologia i\u00f4nica","anti-frizz"],"resposta":"\u00c9 uma tecnologia que libera \u00edons, geralmente negativos, durante o uso. Pode ajudar a reduzir a eletricidade est\u00e1tica e o frizz em alguns tipos de cabelo. O resultado varia conforme o cabelo e o aparelho; n\u00e3o substitui cuidados contra o calor.","tipos_nomes":["Escova secadora","Prancha de cabelo","Secador de cabelo"]},{"termo":"Jato de ar frio","sinonimos":["jato frio","ar frio","bot\u00e3o de ar frio"],"resposta":"\u00c9 uma fun\u00e7\u00e3o que libera ar sem aquecimento ativo ou com temperatura reduzida. Ajuda a finalizar o penteado e a resfriar os fios ap\u00f3s a modelagem. A temperatura do jato depende do aparelho e das condi\u00e7\u00f5es de uso.","tipos_nomes":["Escova secadora","Secador de cabelo"]},{"termo":"Aro (tamanho da roda)","sinonimos":["aro","aro 29","aro 26","aro 20","aro 16","aro 12"],"resposta":"\u00c9 a medida nominal do tamanho da roda da bicicleta, geralmente expressa em polegadas. Ajuda a escolher uma bicicleta adequada ao porte do ciclista e ao tipo de terreno. O tamanho do quadro e a altura do selim tamb\u00e9m s\u00e3o essenciais para o ajuste.","tipos_nomes":["Bicicleta"]},{"termo":"Marchas e c\u00e2mbio (Shimano)","sinonimos":["marchas","c\u00e2mbio","shimano","21 marchas"],"resposta":"As marchas ajustam a rela\u00e7\u00e3o entre pedalada e movimento da roda; Shimano \u00e9 uma marca de componentes de c\u00e2mbio. Facilitam subidas, trechos planos e diferentes ritmos de pedalada. Mais marchas n\u00e3o garantem melhor desempenho; confira os componentes e mantenha a regulagem.","tipos_nomes":["Bicicleta"]},{"termo":"Quadro de a\u00e7o carbono e de alum\u00ednio","sinonimos":["a\u00e7o carbono","alum\u00ednio","quadro"],"resposta":"S\u00e3o materiais usados na estrutura da bicicleta; a\u00e7o carbono costuma ser mais pesado e alum\u00ednio geralmente mais leve. Permitem escolher entre diferentes caracter\u00edsticas de peso, resist\u00eancia e uso. A durabilidade depende do projeto e da manuten\u00e7\u00e3o; proteja o a\u00e7o contra corros\u00e3o.","tipos_nomes":["Bicicleta"]},{"termo":"Suspens\u00e3o","sinonimos":["suspens\u00e3o","amortecedor da bike"],"resposta":"\u00c9 um sistema que absorve parte dos impactos e irregularidades do terreno. Pode melhorar o conforto e o controle em pisos irregulares. A suspens\u00e3o exige manuten\u00e7\u00e3o e deve ser adequada ao peso e ao tipo de pedalada.","tipos_nomes":["Bicicleta"]},{"termo":"Mandril e rota\u00e7\u00e3o revers\u00edvel","sinonimos":["mandril","revers\u00edvel","impacto","furadeira de impacto"],"resposta":"O mandril prende a broca ou ponta; a rota\u00e7\u00e3o revers\u00edvel permite girar nos dois sentidos. Facilita trocar acess\u00f3rios e, em ferramentas compat\u00edveis, retirar parafusos. Confira di\u00e2metro do mandril, tipo de broca e modo de uso; impacto \u00e9 um recurso separado.","tipos_nomes":["Ferramenta el\u00e9trica"]},{"termo":"Freio V-Brake","sinonimos":["v-brake","vbrake"],"resposta":"\u00c9 um freio em que sapatas pressionam as laterais do aro da roda. \u00c9 simples, leve e costuma ter manuten\u00e7\u00e3o pr\u00e1tica. Pode perder efici\u00eancia com o aro molhado ou sujo; mantenha sapatas e cabos regulados.","tipos_nomes":["Bicicleta"]},{"termo":"Freio a disco","sinonimos":["freio a disco"],"resposta":"\u00c9 um freio que utiliza pastilhas para pressionar um disco ligado \u00e0 roda. Pode proporcionar frenagem consistente, inclusive em condi\u00e7\u00f5es \u00famidas, conforme o sistema. Precisa de ajuste e manuten\u00e7\u00e3o; n\u00e3o contamine disco ou pastilhas com \u00f3leo.","tipos_nomes":["Bicicleta"]},{"termo":"Parafusadeira: bateria Li-ion, volts e torque","sinonimos":["li-ion","bateria de l\u00edtio","torque","volts"],"resposta":"Li-ion \u00e9 uma bateria de \u00edons de l\u00edtio; volts indicam a tens\u00e3o; torque mede a for\u00e7a de rota\u00e7\u00e3o. Ajuda a escolher uma ferramenta para o tipo de parafuso e material, com mobilidade sem fio. Compare torque, autonomia e acess\u00f3rios; tens\u00e3o maior n\u00e3o garante desempenho superior.","tipos_nomes":["Ferramenta el\u00e9trica"]},{"termo":"Garantia do fornecedor (fabricante)","sinonimos":["garantia do fornecedor","garantia do fabricante"],"resposta":"\u00c9 a garantia contratual oferecida pelo fabricante ou fornecedor nas condi\u00e7\u00f5es informadas para o produto. Ajuda a entender a cobertura adicional oferecida para eventuais defeitos. Consulte o termo de garantia e a ficha do produto; ela n\u00e3o substitui os direitos legais do consumidor.","tipos_nomes":["Cozinha compacta","Guarda-roupa","Mesa de jantar","Cama box"]},{"termo":"Bivolt","sinonimos":["bivolt","bivolt autom\u00e1tico","110 e 220"],"resposta":"\u00c9 um aparelho projetado para funcionar em redes de 127 V e 220 V, dentro da faixa informada. Facilita o uso em locais com tens\u00f5es diferentes. Pode ser autom\u00e1tico ou ter chave seletora; confira antes de ligar e use tomada adequada.","tipos_nomes":["Fog\u00e3o","Freezer","Caixa de som","Prancha de cabelo"]},{"termo":"Selo e registro Inmetro","sinonimos":["inmetro","selo inmetro","certificado inmetro"],"resposta":"O selo ou registro indica conformidade com requisitos aplic\u00e1veis do Inmetro quando exigidos para aquela categoria. Ajuda a identificar produtos avaliados ou registrados conforme crit\u00e9rios t\u00e9cnicos aplic\u00e1veis. N\u00e3o significa que todo produto tenha o mesmo tipo de certifica\u00e7\u00e3o; confira a informa\u00e7\u00e3o espec\u00edfica do modelo.","tipos_nomes":["Liquidificador","Jogo de panelas","Lavadora de alta press\u00e3o","Climatizador"]}],"diferencas":[{"titulo":"MDF x MDP","lados":["MDF","MDP"],"sinonimos":["mdf","mdp"],"resposta":"MDF \u00e9 feito de fibras de madeira e facilita recortes e detalhes; MDP \u00e9 feito de part\u00edculas e funciona bem em pe\u00e7as retas. Escolha MDF para detalhes e acabamentos usinados; MDP para estruturas retas bem dimensionadas. Avalie tamb\u00e9m espessura e ferragens."},{"titulo":"Frost Free x degelo manual","lados":["Frost Free","degelo manual"],"sinonimos":["frost free","degelo manual","cycle defrost"],"resposta":"Frost Free faz o degelo automaticamente; o manual exige remover o gelo periodicamente, enquanto Cycle Defrost pode ter degelo parcial autom\u00e1tico. Frost Free para quem busca praticidade; degelo manual ou parcial para quem aceita realizar essa manuten\u00e7\u00e3o."},{"titulo":"Inverter x convencional","lados":["Inverter","convencional"],"sinonimos":["inverter","convencional","comum"],"resposta":"O Inverter ajusta a velocidade do motor ou compressor; o convencional normalmente liga e desliga em ciclos. Inverter para quem prioriza efici\u00eancia e temperatura est\u00e1vel; convencional para quem busca simplicidade. Compare a etiqueta de energia."},{"titulo":"Duplex x Inverse x uma porta","lados":["Duplex","Inverse","uma porta"],"sinonimos":["duplex","inverse","uma porta"],"resposta":"Duplex tem duas portas, normalmente com freezer acima; Inverse tem freezer abaixo; uma porta costuma reunir o refrigerador e um compartimento interno. Uma porta para necessidades menores; duplex para separar congelados; Inverse para facilitar o acesso aos alimentos do dia a dia."},{"titulo":"Freezer horizontal x freezer vertical","lados":["Freezer horizontal","freezer vertical"],"sinonimos":["freezer horizontal","freezer vertical"],"resposta":"O horizontal abre por cima e favorece grandes volumes; o vertical abre pela frente e normalmente tem prateleiras ou gavetas. Horizontal para estoque volumoso; vertical para organizar itens e aproveitar melhor a \u00e1rea do piso."},{"titulo":"Fog\u00e3o de piso x fog\u00e3o de embutir x cooktop","lados":["Fog\u00e3o de piso","fog\u00e3o de embutir","cooktop"],"sinonimos":["fog\u00e3o de piso","fog\u00e3o de embutir","cooktop"],"resposta":"O fog\u00e3o de piso \u00e9 independente; o de embutir exige nicho apropriado; o cooktop \u00e9 instalado na bancada e n\u00e3o tem forno integrado. Piso para instala\u00e7\u00e3o mais simples; embutir para cozinha planejada; cooktop para quem prefere separar a \u00e1rea de preparo e o forno."},{"titulo":"GLP x GN (g\u00e1s de botij\u00e3o x g\u00e1s encanado)","lados":["GLP","GN"],"sinonimos":["glp","gn","g\u00e1s de botij\u00e3o","g\u00e1s encanado","g\u00e1s natural"],"resposta":"GLP \u00e9 o g\u00e1s liquefeito usado em botij\u00f5es ou redes centralizadas; GN \u00e9 o g\u00e1s natural fornecido por rede. Escolha conforme o g\u00e1s dispon\u00edvel no im\u00f3vel; confirme a compatibilidade e solicite convers\u00e3o autorizada, se necess\u00e1ria."},{"titulo":"Lavadora autom\u00e1tica x semiautom\u00e1tica x tanquinho","lados":["Lavadora autom\u00e1tica","semiautom\u00e1tica","tanquinho"],"sinonimos":["lavadora autom\u00e1tica","semiautom\u00e1tica","semi autom\u00e1tica","tanquinho"],"resposta":"A autom\u00e1tica realiza as etapas de lavagem, enx\u00e1gue e centrifuga\u00e7\u00e3o conforme o programa; a semiautom\u00e1tica exige interven\u00e7\u00f5es, e o tanquinho \u00e9 um tipo comum de semiautom\u00e1tica. Autom\u00e1tica para praticidade; semiautom\u00e1tica ou tanquinho para quem prefere controlar as etapas. Confira se h\u00e1 centrifuga\u00e7\u00e3o."},{"titulo":"Ferro a vapor x ferro a seco","lados":["Ferro a vapor","ferro a seco"],"sinonimos":["ferro a vapor","ferro a seco"],"resposta":"O ferro a vapor usa calor e vapor; o seco usa apenas a base aquecida. Vapor para tecidos compat\u00edveis e amassados mais dif\u00edceis; seco para quem prefere um aparelho simples ou tecidos que n\u00e3o aceitam vapor."},{"titulo":"Ventilador de coluna x de mesa x de parede","lados":["Ventilador de coluna","de mesa","de parede"],"sinonimos":["ventilador de coluna","ventilador de mesa","ventilador de parede"],"resposta":"O de coluna fica no piso, o de mesa sobre uma superf\u00edcie e o de parede \u00e9 fixado em altura. Coluna para mobilidade; mesa para uso pr\u00f3ximo; parede para liberar espa\u00e7o no ch\u00e3o e na bancada."},{"titulo":"Molas ensacadas x molas comuns (bonnel) x espuma","lados":["Molas ensacadas","molas comuns","espuma"],"sinonimos":["molas ensacadas","bonnel","molas comuns","espuma"],"resposta":"Ensacadas se movimentam mais independentemente; Bonnel s\u00e3o interligadas; espuma sustenta o corpo sem molas. Ensacadas para reduzir a transfer\u00eancia de movimentos; Bonnel para quem prefere resposta mais conjunta; espuma para quem busca densidade adequada ao peso."},{"titulo":"Pillow top x euro top","lados":["Pillow top","euro top"],"sinonimos":["pillow top","euro top"],"resposta":"Ambos s\u00e3o camadas superiores de conforto; o Pillow Top costuma ter apar\u00eancia de camada sobreposta, enquanto o Euro Top costuma ficar integrado ao contorno. Escolha pelo conforto real, altura e suporte do colch\u00e3o, pois os nomes n\u00e3o definem sozinhos a firmeza."},{"titulo":"Cama box conjugada x base box x box ba\u00fa","lados":["Cama box conjugada","base box","box ba\u00fa"],"sinonimos":["cama box conjugada","base box","box ba\u00fa","conjugado"],"resposta":"Conjugada une colch\u00e3o e base numa pe\u00e7a; base box \u00e9 a estrutura separada; box ba\u00fa tem espa\u00e7o interno para guardar objetos. Conjugada para praticidade; base separada para trocar o colch\u00e3o independentemente; ba\u00fa para aproveitar espa\u00e7o de armazenamento."},{"titulo":"Solteiro x solteir\u00e3o x casal x queen x king","lados":["Solteiro","solteir\u00e3o","casal","queen","king"],"sinonimos":["solteiro","solteir\u00e3o","casal","queen","king"],"resposta":"Solteiro geralmente mede 88 x 188 cm; solteir\u00e3o 96 x 203 cm; casal 138 x 188 cm; queen 158 x 198 cm; king 193 x 203 cm. Solteiro ou solteir\u00e3o para uma pessoa; casal para quartos menores; queen ou king para mais espa\u00e7o. Confirme as medidas do modelo."},{"titulo":"LED x QLED x Mini LED","lados":["LED","QLED","Mini LED"],"sinonimos":["led","qled","mini led"],"resposta":"LED usa ilumina\u00e7\u00e3o por LEDs; QLED adiciona pontos qu\u00e2nticos; Mini LED usa LEDs menores para controlar melhor a ilumina\u00e7\u00e3o. LED para uso geral; QLED para quem prioriza cores; Mini LED para quem busca melhor contraste. As tecnologias podem coexistir."},{"titulo":"4K x Full HD x HD","lados":["4K","Full HD","HD"],"sinonimos":["4k","full hd","hd"],"resposta":"HD tem menos pixels; Full HD tem 1920 x 1080; 4K tem 3840 x 2160 pixels. HD para telas pequenas e uso b\u00e1sico; Full HD para uso intermedi\u00e1rio; 4K para telas maiores e conte\u00fado compat\u00edvel."},{"titulo":"Rack x painel x estante home","lados":["Rack","painel","estante home"],"sinonimos":["rack","painel","estante home"],"resposta":"Rack \u00e9 um m\u00f3vel baixo; painel \u00e9 uma pe\u00e7a vertical para TV; estante home combina \u00e1reas de apoio e armazenamento. Rack para apoiar aparelhos; painel para liberar espa\u00e7o; estante home para organizar mais objetos."},{"titulo":"Porta de correr x porta de abrir","lados":["Porta de correr","porta de abrir"],"sinonimos":["porta de correr","porta de abrir"],"resposta":"A porta de correr desliza lateralmente; a de abrir gira em dobradi\u00e7as. Correr para quartos com pouca folga frontal; abrir para quem tem espa\u00e7o e prefere acesso mais amplo ao interior."},{"titulo":"Cozinha compacta x cozinha modulada","lados":["Cozinha compacta","cozinha modulada"],"sinonimos":["cozinha compacta","cozinha modulada"],"resposta":"Compacta costuma reunir pe\u00e7as em uma composi\u00e7\u00e3o definida; modulada permite combinar m\u00f3dulos conforme o espa\u00e7o. Compacta para uma solu\u00e7\u00e3o mais simples; modulada para adaptar a cozinha a diferentes medidas e necessidades."},{"titulo":"Bebedouro com compressor x bebedouro eletr\u00f4nico","lados":["Bebedouro com compressor","bebedouro eletr\u00f4nico"],"sinonimos":["bebedouro com compressor","bebedouro eletr\u00f4nico"],"resposta":"Compressor usa circuito de refrigera\u00e7\u00e3o e costuma recuperar a temperatura mais rapidamente; eletr\u00f4nico usa geralmente uma pastilha termoel\u00e9trica. Compressor para uso frequente ou v\u00e1rias pessoas; eletr\u00f4nico para consumo leve, conforme a capacidade e o ambiente."},{"titulo":"Bivolt x 127V x 220V","lados":["Bivolt","127V","220V"],"sinonimos":["bivolt","127v","220v","110v"],"resposta":"Bivolt funciona em ambas as tens\u00f5es indicadas; 127 V e 220 V fixos exigem rede correspondente. Escolha a tens\u00e3o da tomada; bivolt facilita mudan\u00e7as de local, mas verifique se h\u00e1 chave seletora."},{"titulo":"Freio V-Brake x freio a disco","lados":["Freio V-Brake","freio a disco"],"sinonimos":["v-brake","freio a disco"],"resposta":"V-Brake pressiona o aro; freio a disco pressiona um disco ligado \u00e0 roda. V-Brake para uso urbano simples e manuten\u00e7\u00e3o pr\u00e1tica; disco para condi\u00e7\u00f5es variadas e maior exig\u00eancia de frenagem, conforme o sistema."},{"titulo":"Quadro de a\u00e7o carbono x alum\u00ednio","lados":["Quadro de a\u00e7o carbono","alum\u00ednio"],"sinonimos":["a\u00e7o carbono","alum\u00ednio"],"resposta":"A\u00e7o carbono costuma ser mais pesado; alum\u00ednio geralmente reduz o peso do quadro. A\u00e7o para quem prioriza um projeto simples e robusto; alum\u00ednio para quem valoriza menor peso. Avalie a bicicleta completa."},{"titulo":"Antiaderente x cer\u00e2mico","lados":["Antiaderente","cer\u00e2mico"],"sinonimos":["antiaderente","cer\u00e2mico","cer\u00e2mica"],"resposta":"Antiaderente \u00e9 a propriedade de reduzir ader\u00eancia; cer\u00e2mico \u00e9 um tipo de material ou revestimento que tamb\u00e9m pode ser antiaderente. Escolha pela facilidade de limpeza, compatibilidade com o fog\u00e3o e cuidados de uso, n\u00e3o apenas pelo nome do revestimento."},{"titulo":"Copo de vidro x copo de pl\u00e1stico (SAN)","lados":["Copo de vidro","copo de pl\u00e1stico"],"sinonimos":["copo de vidro","copo de pl\u00e1stico","copo san"],"resposta":"Vidro costuma reter menos odores e \u00e9 mais pesado; SAN \u00e9 um pl\u00e1stico r\u00edgido geralmente mais leve. Vidro para quem prioriza limpeza e menor reten\u00e7\u00e3o de odores; SAN para quem prefere manuseio leve. Confira resist\u00eancia t\u00e9rmica."},{"titulo":"Garantia do fornecedor x garantia estendida","lados":["Garantia do fornecedor","garantia estendida"],"sinonimos":["garantia do fornecedor","garantia estendida"],"resposta":"A garantia do fornecedor \u00e9 a cobertura contratual informada para o produto; a estendida \u00e9 uma cobertura adicional contratada separadamente, normalmente por seguro. A primeira deve ser consultada na ficha e no termo; a estendida pode interessar a quem deseja cobertura adicional, se dispon\u00edvel, ap\u00f3s ler as condi\u00e7\u00f5es."}],"guias":[{"titulo":"Geladeira","tipos":["geladeira"],"resposta":"Como refer\u00eancia, 1 a 2 pessoas podem come\u00e7ar por 240 a 350 L; 3 a 4 por 350 a 450 L; 5 ou mais por 450 L ou mais. Ajuste conforme compras e espa\u00e7o para congelados. Frost Free facilita a rotina; degelo manual pode atender quem aceita descongelar periodicamente. Compare tamb\u00e9m o consumo. Me\u00e7a largura, altura e profundidade, folgas de ventila\u00e7\u00e3o, abertura das portas e caminho da entrega, incluindo elevador e corredores."},{"titulo":"Freezer","tipos":["freezer"],"resposta":"Horizontal para estoque volumoso; vertical para quem precisa de acesso organizado e tem menos \u00e1rea de piso. Para casa, cerca de 100 a 250 L pode atender usos comuns; para com\u00e9rcio, 300 L ou mais pode ser um ponto de partida. Dimensione conforme estoque, giro e temperatura exigida."},{"titulo":"Fog\u00e3o e cooktop","tipos":["fogao","cooktop"],"resposta":"Quatro bocas atendem muitas rotinas dom\u00e9sticas; cinco bocas ajudam quem cozinha v\u00e1rios pratos ou usa panelas grandes. Confira GLP ou GN, dimens\u00f5es do nicho ou piso, ventila\u00e7\u00e3o, alimenta\u00e7\u00e3o el\u00e9trica e instala\u00e7\u00e3o por profissional qualificado."},{"titulo":"Micro-ondas","tipos":["microondas"],"resposta":"At\u00e9 20 L costuma atender aquecimento de por\u00e7\u00f5es pequenas; 25 a 32 L \u00e9 vers\u00e1til para fam\u00edlias e recipientes maiores. Confira tamb\u00e9m as dimens\u00f5es internas."},{"titulo":"Lavadora e tanquinho","tipos":["lavadora","tanquinho"],"resposta":"Para 1 a 2 pessoas, 8 a 10 kg costuma atender; para 3 a 4, 11 a 13 kg; para fam\u00edlias maiores, 14 kg ou mais. Considere volume de roupas e pe\u00e7as grandes. Autom\u00e1tica para praticidade; semiautom\u00e1tica e tanquinho para quem aceita acompanhar etapas. Confira se o modelo centrifuga."},{"titulo":"Ar-condicionado e climatizador","tipos":["climatizador"],"resposta":"Como estimativa inicial, 9.000 BTU/h para cerca de 9 a 12 m\u00b2, 12.000 para 13 a 18 m\u00b2 e 18.000 para 19 a 27 m\u00b2. Sol, p\u00e9-direito, pessoas e equipamentos exigem c\u00e1lculo espec\u00edfico; climatizador n\u00e3o equivale a ar-condicionado. Para split, procure instalador qualificado e confira tens\u00e3o, circuito el\u00e9trico, local da unidade externa e drenagem. Climatizadores port\u00e1teis normalmente n\u00e3o exigem esse tipo de instala\u00e7\u00e3o."},{"titulo":"Ventilador","tipos":["ventilador"],"resposta":"Mesa para uso pr\u00f3ximo, coluna para direcionar vento com mobilidade e parede para liberar espa\u00e7o. 30 cm para uso pr\u00f3ximo; 40 cm para ambientes comuns; 50 cm para quem precisa de maior circula\u00e7\u00e3o. Compare vaz\u00e3o e ru\u00eddo."},{"titulo":"Bebedouro","tipos":["bebedouro"],"resposta":"Garraf\u00e3o inferior facilita a troca sem levantar tanto peso; superior costuma ser simples de usar. Compressor para consumo frequente e eletr\u00f4nico para demanda leve."},{"titulo":"Air fryer","tipos":["fritadeira"],"resposta":"Como ponto de partida, 2 a 3 L para 1 a 2 pessoas, 4 a 5 L para 3 a 4 e 6 L ou mais para fam\u00edlias maiores. Considere a capacidade \u00fatil do cesto e as por\u00e7\u00f5es."},{"titulo":"Liquidificador e multiprocessador","tipos":["liquidificador","multiprocessador"],"resposta":"Para sucos leves, modelos de cerca de 400 a 600 W podem atender; para uso mais intenso, 700 W ou mais pode ajudar. Para gelo e massas, confirme se o fabricante permite e considere l\u00e2minas, torque e capacidade."},{"titulo":"Smart TV","tipos":["smart_tv"],"resposta":"Como refer\u00eancia, 32 a 43 polegadas para cerca de 1,2 a 2 m, 50 a 55 para 2 a 2,5 m e 65 para 2,5 a 3 m. Ajuste pela resolu\u00e7\u00e3o e prefer\u00eancia. Roku TV costuma ter menus diretos; Google TV e VIDAA tamb\u00e9m podem ser simples, dependendo do usu\u00e1rio. Confira os aplicativos desejados."},{"titulo":"Celular","tipos":["smartphone"],"resposta":"Para mensagens e uso b\u00e1sico, 4 GB de RAM e 64 a 128 GB de armazenamento podem atender; para multitarefa e mais fotos, prefira 6 a 8 GB de RAM e 128 a 256 GB. Jogos exigentes tamb\u00e9m dependem do processador."},{"titulo":"Cama box e colch\u00e3o","tipos":["cama_box","colchao","base_box"],"resposta":"Solteiro ou solteir\u00e3o para uma pessoa; casal para dois com espa\u00e7o limitado; queen ou king para mais liberdade. Me\u00e7a quarto, circula\u00e7\u00e3o e passagem. Escolha a firmeza pela prefer\u00eancia e a densidade pela tabela de peso e altura do fabricante. Para casais, confira o limite por pessoa e a base. Molas ensacadas ajudam a reduzir movimentos entre os lados; espuma oferece op\u00e7\u00f5es de densidade e conforto. Bonnel tamb\u00e9m pode atender quem prefere uma resposta mais conjunta."},{"titulo":"Travesseiro","tipos":["travesseiro"],"resposta":"De lado, prefira altura que preencha o espa\u00e7o entre ombro e cabe\u00e7a; de costas, altura intermedi\u00e1ria; de bru\u00e7os, um mais baixo costuma ser adequado. Escolha mantendo o pesco\u00e7o confort\u00e1vel."},{"titulo":"Guarda-roupa","tipos":["guarda_roupa"],"resposta":"Para solteiro, 2 a 4 portas podem atender; para casal, 4 a 6 ou mais ajudam na divis\u00e3o. Confira espa\u00e7o interno, gavetas e cabideiros, n\u00e3o s\u00f3 o n\u00famero de portas. Me\u00e7a a parede, altura do teto, rodap\u00e9s, espa\u00e7o de montagem e abertura das portas, al\u00e9m do caminho at\u00e9 o quarto. Correr para pouca folga na frente; abrir para quem tem espa\u00e7o e prefere acesso mais amplo ao interior."},{"titulo":"Cozinha compacta e modulada","tipos":["cozinha_modulada","armario_aereo","balcao_cozinha","paneleiro"],"resposta":"Me\u00e7a paredes, altura, pontos de \u00e1gua, g\u00e1s e tomadas, eletrodom\u00e9sticos, portas e janelas. Confira folgas e ventila\u00e7\u00e3o. Compacta para quem busca composi\u00e7\u00e3o definida; modulada para quem quer adaptar m\u00f3dulos ao espa\u00e7o e aos eletrodom\u00e9sticos."},{"titulo":"Rack, painel e estante","tipos":["rack","painel","estante","suporte_tv"],"resposta":"Compare a largura e profundidade reais da TV e dos p\u00e9s com o tampo, al\u00e9m do peso m\u00e1ximo e polegadas indicadas. Para fixa\u00e7\u00e3o, confira VESA, suporte e estrutura do m\u00f3vel ou parede."},{"titulo":"Mesa de jantar","tipos":["mesa_jantar"],"resposta":"Quatro lugares para salas menores; seis para fam\u00edlias e espa\u00e7os m\u00e9dios; oito ou mais para salas amplas. Procure deixar cerca de 75 a 90 cm livres ao redor, quando poss\u00edvel. Vidro para visual leve e limpeza f\u00e1cil, MDF para acabamento vers\u00e1til e granito para quem valoriza superf\u00edcie de pedra resistente. Confira peso, estrutura e cuidados de cada material."},{"titulo":"Sof\u00e1 e poltrona","tipos":["sofa","poltrona"],"resposta":"Me\u00e7a largura, profundidade fechado e aberto, dist\u00e2ncia da parede, espa\u00e7o de circula\u00e7\u00e3o e passagem da entrega. Para crian\u00e7as ou pets, procure tecido de trama fechada, resistente e f\u00e1cil de limpar, conforme o fabricante. Nenhum tecido \u00e9 totalmente \u00e0 prova de manchas ou arranh\u00f5es."},{"titulo":"Cadeira de escrit\u00f3rio","tipos":["cadeira_escritorio"],"resposta":"Priorize ajuste de altura, apoio lombar, assento adequado, base est\u00e1vel e carga compat\u00edvel. Ajuste a cadeira \u00e0 mesa e fa\u00e7a pausas regulares."},{"titulo":"Bicicleta","tipos":["bicicleta"],"resposta":"Aros 12 a 16 costumam atender crian\u00e7as menores, 20 crian\u00e7as maiores, 24 pr\u00e9-adolescentes e 26 a 29 muitos adultos. Confirme altura, entrepernas, tamanho do quadro e capacidade de alcan\u00e7ar os controles. Sem marchas pode atender trajetos planos e curtos; com marchas facilita subidas e percursos variados."},{"titulo":"Ber\u00e7o","tipos":["berco"],"resposta":"Use colch\u00e3o firme, plano e exatamente compat\u00edvel com as medidas internas e instru\u00e7\u00f5es do ber\u00e7o, sem folgas ou acess\u00f3rios soltos. A convers\u00e3o em mini cama s\u00f3 se aplica a modelos pr\u00f3prios e deve seguir os limites e etapas do fabricante."}],"faq_extra":[{"id":"loja_voces_tem_crediario_ou_carne_como_funcio","titulo":"Voc\u00eas t\u00eam credi\u00e1rio ou carn\u00ea? Como funciona?","gatilhos":["credi\u00e1rio","carn\u00ea","crediario","carne","credi\u00e1rio pr\u00f3prio"],"resposta":"Para confirmar se h\u00e1 credi\u00e1rio ou carn\u00ea na sua unidade e quais s\u00e3o as condi\u00e7\u00f5es de contrata\u00e7\u00e3o, consulte um de nossos vendedores."},{"id":"loja_o_preco_do_site_vale_na_loja_fisica","titulo":"O pre\u00e7o do site vale na loja f\u00edsica?","gatilhos":["pre\u00e7o da loja","mesmo pre\u00e7o na loja","pre\u00e7o na loja f\u00edsica"],"resposta":"As condi\u00e7\u00f5es do site e da loja f\u00edsica podem ser diferentes. Consulte um vendedor da unidade para confirmar a oferta aplic\u00e1vel."},{"id":"loja_da_para_pagar_parte_no_pix_e_parte_no_ca","titulo":"D\u00e1 para pagar parte no Pix e parte no cart\u00e3o, ou usar dois cart\u00f5es?","gatilhos":["dois cart\u00f5es","pagar com dois cart\u00f5es","parte no pix"],"resposta":"Consulte as op\u00e7\u00f5es dispon\u00edveis no fechamento da compra; para combinar formas de pagamento, confirme com um vendedor antes de finalizar."},{"id":"loja_a_loja_instala_ar_condicionado_fogao_ou_","titulo":"A loja instala ar-condicionado, fog\u00e3o ou outros produtos? Tem custo?","gatilhos":["instala\u00e7\u00e3o","instala o ar","voc\u00eas instalam"],"resposta":"A instala\u00e7\u00e3o depende do produto e da disponibilidade do servi\u00e7o na sua regi\u00e3o. Consulte um vendedor para confirmar se h\u00e1 atendimento e as condi\u00e7\u00f5es; instala\u00e7\u00f5es de g\u00e1s e ar-condicionado exigem profissional qualificado."},{"id":"loja_a_loja_tem_montador_a_montagem_e_cobrada","titulo":"A loja tem montador? A montagem \u00e9 cobrada?","gatilhos":["montador","voc\u00eas montam","montagem \u00e9 cobrada","montagem paga"],"resposta":"Consulte um vendedor para confirmar a disponibilidade de montador, a cobertura na sua cidade e as condi\u00e7\u00f5es da montagem do produto escolhido."},{"id":"loja_tem_entrega_no_mesmo_dia_ou_entrega_expr","titulo":"Tem entrega no mesmo dia ou entrega expressa em alguma cidade?","gatilhos":["entrega no mesmo dia","entrega r\u00e1pida","entrega expressa","chega hoje"],"resposta":"Informe sua cidade e o produto desejado a um vendedor para consultar as modalidades de entrega dispon\u00edveis para sua regi\u00e3o."},{"id":"loja_a_loja_recolhe_o_produto_velho_na_entreg","titulo":"A loja recolhe o produto velho na entrega?","gatilhos":["recolhe o velho","recolhem o velho","recolhe a velha","recolhem a velha","recolhe o usado","recolhem o usado","recolhe a usada","recolhem a usada","recolhe o antigo","recolhem o antigo","leva o velho","levam o velho","leva a velha","levam a velha","leva o usado","levam o usado","leva o antigo","levam o antigo","descarte do usado","descarte do velho","recolhimento"],"resposta":"N\u00e3o. A loja n\u00e3o recolhe produtos velhos ou usados na entrega."},{"id":"loja_comprei_no_site_posso_trocar_numa_loja_f","titulo":"Comprei no site: posso trocar numa loja f\u00edsica?","gatilhos":["trocar na loja f\u00edsica","troca na loja"],"resposta":"Entre em contato com o atendimento do site com o n\u00famero do pedido para receber as orienta\u00e7\u00f5es sobre a troca e verificar se ela pode ser realizada em uma unidade f\u00edsica."},{"id":"loja_tem_garantia_estendida_como_contratar","titulo":"Tem garantia estendida? Como contratar?","gatilhos":["garantia estendida","estender a garantia"],"resposta":"Consulte um vendedor para verificar se existe oferta de garantia estendida para o produto escolhido e conhecer as condi\u00e7\u00f5es antes de contratar."},{"id":"loja_vende_para_empresa_nota_com_cnpj","titulo":"Vende para empresa (nota com CNPJ)?","gatilhos":["nota com cnpj","nota no cnpj","compra para empresa","compra com cnpj","comprar com cnpj","compra no cnpj","comprar no cnpj","faturar no cnpj","faturamento no cnpj","vende para empresa","vendem para empresa","venda para empresa","para empresa","para minha empresa","pessoa jur\u00eddica","pj"],"resposta":"Sim, vendemos para empresas (pessoa jur\u00eddica), com nota no CNPJ. Para fazer o pedido, fale com um dos nossos atendentes."}]},"paginas":{"003324022115339133531":{"p":"PDS24022111243820033","v":"220V"},"006924022112071318630":{"p":"PDS24022112064020069"},"007424022111190023616":{"p":"PDS24022111182620074"},"020624083020304461250":{"p":"PDS24083020293150206","v":"Bivolt"},"032424022113130324626":{"p":"PDS24022113130030324","v":"Bivolt"},"032524022115305838347":{"p":"PDS24022115300840325"},"032524022115321232782":{"p":"PDS24022115300840325"},"043424090919392612878":{"p":"PDS24090919397920434","v":"220V"},"056424022111384920027":{"p":"PDS24022111384020564","v":"220V"},"057524022111363820517":{"p":"PDS24022111367120575"},"069524022111287223757":{"p":"PDS24022111292720695","v":"Bivolt"},"087024022112488825041":{"p":"PDS24022021010970870"},"090924022111331925530":{"p":"PDS24022111342020909"},"104224050213168257570":{"p":"PDS24050213169061042"},"104224050213180154445":{"p":"PDS24050213169061042"},"105024090413194559014":{"p":"PDS24090413189661050","v":"220V"},"106924090418260776811":{"p":"PDS24090418259481069","v":"220V"},"121624022113041636637":{"p":"PDS24022113045121216"},"131524022111499024437":{"p":"PDS24022111508021315"},"132724022111461922889":{"p":"PDS24022111460421327"},"132724022113187728351":{"p":"PDS24022111460421327"},"139124022112569029172":{"p":"PDS24022112564431391","v":"220V"},"145224022112112320853":{"p":"PDS24022112107321452"},"168724022112351723478":{"p":"PDS24022111331621687"},"168724050820234405545":{"p":"PDS24022111331621687"},"1726604866747127":{"p":"1726604866731126"},"1726604872226128":{"p":"1726604866731126"},"17267673696209":{"p":"17267673696188","v":"220V"},"17268407832982":{"p":"17268407832911","v":"Bivolt"},"1727122542883248":{"p":"1727122542876247"},"1727122547337250":{"p":"1727122542876247"},"172721169598537":{"p":"172721169598336","v":"220V"},"172721170429638":{"p":"172721169598336","v":"220V"},"172721171110439":{"p":"172721169598336","v":"220V"},"172806131445630":{"p":"172806131445229","v":"220V"},"172806168719234":{"p":"PDS24022111374327141","v":"220V"},"172806169140535":{"p":"PDS24022111374327141","v":"220V"},"17285719708925":{"p":"17285719708464"},"17285719851686":{"p":"17285719708464"},"172891598350213":{"p":"172891598349712","v":"220V"},"172928536466037":{"p":"172928536465636","v":"Bivolt"},"172928537662539":{"p":"172928537661738","v":"Bivolt"},"172928583397324":{"p":"172928583397123","v":"220V"},"1730200674281245":{"p":"1730200674277244","v":"220V"},"173107141953876":{"p":"173107141517398"},"1731417601017159":{"p":"PDS24022111425119290"},"1731417810384160":{"p":"PDS24022112573426512"},"1731417824780138":{"p":"1731417824777137","v":"220V"},"1731417856051163":{"p":"1731417856046162","v":"220V"},"1732889112710161":{"p":"1732889112694160","v":"Bivolt"},"1732982959337516":{"p":"1732982959334515","v":"220V"},"173392950840419":{"p":"PDS24032719029179037"},"173403483816355":{"p":"173403482623553"},"1734618556213514":{"p":"PDS24050413313838973"},"1734957365553306":{"p":"1734957365549305"},"173557063991731":{"p":"173557063991530"},"173557064594922":{"p":"173557063991530"},"1735844801126413":{"p":"1735844801124412","v":"220V"},"1735848058544437":{"p":"1735848058541436"},"1735907710601538":{"p":"PDS24022112506933249"},"173679992884814688":{"p":"173679992884614687","v":"220V"},"1736972855379128":{"p":"1736972855374127","v":"220V"},"17375770146125785":{"p":"PDS24022111367120575"},"17387844268741894":{"p":"17387844268721893","v":"220V"},"173878739665320":{"p":"173878739664919","v":"220V"},"1740080128684291":{"p":"PDS24090413170059378"},"17412692443614529":{"p":"17412692443584528","v":"220V"},"17416402217502058":{"p":"17416402217472057"},"17422228978161109":{"p":"17422228978141108","v":"220V"},"17423221565061383":{"p":"17423221564811382","v":"220V"},"17423889518953059":{"p":"17423889518913058","v":"220V"},"1742566848345265":{"p":"1742566848343264","v":"220V"},"174258015372790":{"p":"174258015372589"},"1742585132388108":{"p":"1742585132380107"},"1742588340007137":{"p":"1742588339978136"},"1742588990672119":{"p":"1742588990669118"},"17430812995403085":{"p":"17430812995373084"},"1743192821467246":{"p":"1743192821466245"},"1743260609889587":{"p":"1743260605505615"},"17437922864383716":{"p":"17437922864173715","v":"220V"},"17437922976213718":{"p":"17437922975863717","v":"220V"},"17437923097921478":{"p":"17437923097891477","v":"220V"},"174414869621476":{"p":"174414869621275"},"174414870130273":{"p":"174414869621275"},"174490889726590":{"p":"174490889726389","v":"220V"},"17453471346161405":{"p":"17453471346031404","v":"220V"},"17453471438131492":{"p":"17453471438111491","v":"220V"},"17453471548691494":{"p":"17453471548661493","v":"220V"},"17453471835321496":{"p":"17453471835301495","v":"220V"},"17462219934671376":{"p":"17462219934611375"},"17465557117914215":{"p":"PDS24022021035774345"},"17465672717074332":{"p":"17465672717054331","v":"220V"},"174674287169577":{"p":"PDS24022113134528962"},"17480126847471183":{"p":"17480126847451182"},"17480126939591184":{"p":"17480126847451182"},"174930225381656":{"p":"174930225381455"},"174930225822757":{"p":"174930225381455"},"174947777800211":{"p":"PDS24050314227856767"},"17494806645834":{"p":"17494806645813"},"1749911464282107":{"p":"1749911464279106","v":"220V"},"17500843896552":{"p":"17500843896451","v":"220V"},"175008609041915":{"p":"175008609041614","v":"220V"},"175017246183935":{"p":"175017246183634","v":"220V"},"175027544766296":{"p":"175027544765995","v":"Bivolt"},"1750428750280355":{"p":"1750428750277354"},"1750428758678356":{"p":"1750428750277354"},"1750447078711451":{"p":"1750447068236449","v":"Bivolt"},"1750453578921496":{"p":"1750453563060493","v":"Bivolt"},"1750860953029171":{"p":"1750860953019170","v":"Bivolt"},"17513204193311187":{"p":"17513204193281186"},"17527628619554":{"p":"17527628619523"},"17543413774192175":{"p":"17543413774172174","v":"220V"},"1754491355761416":{"p":"1754491355753415","v":"220V"},"1755350337814580":{"p":"1755350337812579"},"1755358839853647":{"p":"1755358839851646"},"17556053930771559":{"p":"17556053930751558"},"17556954732992052":{"p":"17556954732962051"},"1755713300492139":{"p":"1755713300490138"},"1755714814340156":{"p":"1755714814338155"},"1755723362953217":{"p":"1755723362951216"},"1755799416945526":{"p":"1755799416942525"},"1755799422664558":{"p":"1755799416942525"},"1756413807125604":{"p":"1756413807123603","v":"Bivolt"},"1756413814423663":{"p":"1756413807123603","v":"Bivolt"},"17570813581726":{"p":"17570813581695","v":"Bivolt"},"17570813640267":{"p":"17570813581695","v":"Bivolt"},"1757354986422113":{"p":"1757354986417112"},"1757354992501114":{"p":"1757354986417112"},"175762202692562":{"p":"175762202692461","v":"220V"},"175768886427378":{"p":"175768886427177","v":"220V"},"1757773455733519":{"p":"1757773451563569"},"1758629147657313":{"p":"PDS24022111386619522"},"1758630754534325":{"p":"PDS24022112042817635"},"1758635214517343":{"p":"PDS24022021070975137"},"1758651509892551":{"p":"PDS24022111302025074"},"1758743292607766":{"p":"PDS24022111264529159"},"1758898388628266":{"p":"173107141517398"},"1758920491714442":{"p":"PDS24022111338424467"},"1759242214686965":{"p":"PDS24022112090624663"},"1759243944612972":{"p":"17372038247052021"},"1759245258887990":{"p":"1759245253250988"},"175977968208815":{"p":"175977968208614","v":"Bivolt"},"176010586673386":{"p":"176010586673185","v":"220V"},"1760125387561104":{"p":"1760125387559103","v":"220V"},"1760186775843246":{"p":"1760186775841245","v":"220V"},"1760554102862472":{"p":"1760554102859471"},"1760554107947441":{"p":"1760554102859471"},"176064812481023":{"p":"176064812480722","v":"220V"},"1760972039124928":{"p":"1760972039092927","v":"220V"},"17623740089481166":{"p":"1761403324617100","v":"Bivolt"},"1762891734329527":{"p":"1762891727834525","v":"220V"},"17640120177654369":{"p":"17640120177634368","v":"220V"},"1764019200196219":{"p":"1764019200194218","v":"Bivolt"},"17640192065344401":{"p":"1764019200194218","v":"Bivolt"},"1764274503386369":{"p":"1764274503380368","v":"Bivolt"},"176427461406214":{"p":"PDS24022112107321452"},"176427736662461":{"p":"176427736662160"},"176427775778533":{"p":"1750969597696489"},"1764361087892101":{"p":"1764361087890100"},"176468171168734":{"p":"176468171168533","v":"220V"},"176485924010935":{"p":"176485924010434","v":"220V"},"1764861223824189":{"p":"1764861223820188","v":"220V"},"17652273096199":{"p":"17652273096168"},"17652273172808":{"p":"17652273172777"},"17652274000632":{"p":"17652274000601"},"17652887997044":{"p":"17652887997013"},"176531347267117":{"p":"176531347266916"},"176540167098880":{"p":"176540167098279"},"176540172300465":{"p":"176540167098279"},"176548748504640":{"p":"176548747847017"},"17655459727151":{"p":"PDS24022112554628235"},"17655531461877":{"p":"17655531461846"},"17656379935457":{"p":"176064812480722","v":"220V"},"176583164286834":{"p":"176583164286433","v":"220V"},"176589577020112":{"p":"176589577019911","v":"220V"},"17659827482991800":{"p":"17659827482971799","v":"220V"},"176615321959610":{"p":"17661532195939"},"17661532256447":{"p":"17661532195939"},"176616933819816":{"p":"1766169325446129"},"1766171699993138":{"p":"1766171699990137"},"176617173080025":{"p":"1766171699990137"},"1766172649139142":{"p":"1766172649137141"},"1766172654732143":{"p":"1766172649137141"},"1766498842247208":{"p":"PDS24022113124932280"},"1766500798553226":{"p":"PDS24022111491319836"},"1766754403237538":{"p":"PDS24022021031863586"},"176805522699751":{"p":"176805522699450","v":"220V"},"176962216088410":{"p":"17696221608799","v":"220V"},"176987034351961":{"p":"176987034351660","v":"220V"},"1770901245412104":{"p":"1770901245058103","v":"220V"},"1770927323728411":{"p":"1770927323723410","v":"220V"},"177159897775640":{"p":"177159897775339"},"177159898180237":{"p":"177159897775339"},"17719628881538":{"p":"17719628881507","v":"220V"},"177196739008914":{"p":"177196739008613","v":"220V"},"177263740685447":{"p":"177263740685246"},"177273622732010":{"p":"17727362273159"},"1772828340922296":{"p":"1772828340920295","v":"220V"},"17730830821671":{"p":"1772567747344166","v":"220V"},"17731485384222":{"p":"17731485384181","v":"Bivolt"},"17731485469941":{"p":"17731485384181","v":"Bivolt"},"177317032398032":{"p":"177317032397731","v":"Bivolt"},"177325524561132":{"p":"17696221608799","v":"220V"},"177325806661736":{"p":"177325806661535","v":"220V"},"17733221876623":{"p":"17733221876592"},"17733236978367":{"p":"17733236978346"},"177332767516421":{"p":"177332767516220","v":"220V"},"17739289957512":{"p":"17739289957471"},"17739320188032":{"p":"17739320188011"},"17739320243893":{"p":"17739320188011"},"17739320382165":{"p":"17739320382134","v":"220V"},"17739321197187":{"p":"17739321197176","v":"220V"},"1774466593032118":{"p":"1774466593029117"},"1774466599164100":{"p":"1774466593029117"},"1774471233998133":{"p":"1774471225714110"},"1774904156842167":{"p":"1774904156839166"},"177505468980137":{"p":"177505468979836"},"177626350189821":{"p":"177626350189520","v":"220V"},"17762883039235":{"p":"17762883039204","v":"220V"},"17764379228378":{"p":"17764379228337"},"17764379854333":{"p":"17764379228337"},"17764589698883":{"p":"17764589698842","v":"Bivolt"},"17764606354716":{"p":"17764606354675","v":"Bivolt"},"177652936249024":{"p":"177652936248823"},"17766938412952":{"p":"17766938412911"},"177670848049212":{"p":"177670848048911"},"17768657399976":{"p":"17768657399945","v":"220V"},"17768705201358":{"p":"17768705201317"},"17768705275962":{"p":"17768705201317"},"177697808100248":{"p":"PDS24022021034969957"},"177703539473171":{"p":"PDS24022112145226669"},"177703540350367":{"p":"PDS24022021057666819"},"177703541211072":{"p":"PDS24022021079775148"},"177703542044373":{"p":"PDS24022115383533433"},"177703543771774":{"p":"PDS24022111271622418"},"1777128310987403":{"p":"1777128306007387"},"1777133370266390":{"p":"1777133370262389"},"17774752281914":{"p":"PDS24022112019422723"},"177757996931881":{"p":"177757996931780"},"177757997516359":{"p":"177757996931780"},"177758001916883":{"p":"177758001916782"},"177758121813784":{"p":"PDS24022112019422723"},"17779033192082":{"p":"17779033192051","v":"220V"},"17779081366415":{"p":"17779081366384"},"1777928573864115":{"p":"1777928573862114"},"17780791073082":{"p":"17780791073051"},"177809830280121":{"p":"17739289957471"},"177816743905151":{"p":"177816743904950"},"177818830932674":{"p":"177818830932173"},"17782481873405":{"p":"17782481873374"},"177826770812038":{"p":"1778267701256117"},"1778338529741130":{"p":"1778338529739129"},"1778338534207131":{"p":"1778338529739129"},"177852994581697":{"p":"177852994581496"},"1778591978670197":{"p":"1778591978667196","v":"220V"},"17787917545887":{"p":"17787917545846","v":"220V"},"177885764429523":{"p":"177885764429222"},"177945067550560":{"p":"PDS24022111460421327"},"17794827040699":{"p":"17794827040658"},"177948271060765":{"p":"17794827040658"},"17799054386282":{"p":"17799054386231","v":"220V"},"17804119804512":{"p":"17804119804481","v":"220V"},"17804345743402":{"p":"17804345743371"},"178075857379354":{"p":"178075857376353","v":"Bivolt"},"17809297550692":{"p":"17809297550671","v":"Bivolt"},"178118057476942":{"p":"178118057476841","v":"220V"},"178118554750711":{"p":"178118554750310","v":"220V"},"17815565162822":{"p":"17815565162801","v":"Bivolt"},"1781644078755272":{"p":"1781644078752271","v":"Bivolt"},"1781708879413289":{"p":"1781708879408288"},"1781804555201245":{"p":"1781804555200244"},"1781820111670407":{"p":"1781820111668406"},"17822478447212":{"p":"17822478447191"},"178239794515439":{"p":"178239794515238"},"178240132479442":{"p":"178240132479141"},"178240133367343":{"p":"178240132479141"},"178242305104348":{"p":"178242305104147","v":"220V"},"1782483901577247":{"p":"1782483901570246","v":"220V"},"1782483912763246":{"p":"1782483912761245","v":"220V"},"1782486099342268":{"p":"1782486099339267","v":"220V"},"17828512650652":{"p":"17828512650601"},"17828512702331":{"p":"17828512650601"},"17828512832263":{"p":"17828512782082"},"17828539639768":{"p":"17828539497539"},"178516016004863":{"p":"178516016004662","v":"220V"},"17857777677004":{"p":"17857777676963"},"178578893926823":{"p":"17857777676963"},"178578894625224":{"p":"17857777676963"},"178578895066115":{"p":"17857777676963"},"178579237673426":{"p":"178579237673125","v":"Bivolt"},"178602897270675":{"p":"178602897270474","v":"220V"},"178602897784876":{"p":"178602897270474","v":"220V"},"1786107595012116":{"p":"1786107595010115","v":"220V"},"1786135341554128":{"p":"1786135341552127"},"1786192838489140":{"p":"1786192838487139","v":"220V"},"1786374050723175":{"p":"1786374050722174"},"178647976665119":{"p":"178647976664918"},"178648231516527":{"p":"PDS24022111287525635"},"178662678687355":{"p":"178662678687054","v":"220V"},"178662679163745":{"p":"178662678687054","v":"220V"},"178664542581015":{"p":"17646879921101353"},"178674116553333":{"p":"178674116553132","v":"Bivolt"},"178680603543551":{"p":"178680603543350"},"178680604022639":{"p":"178680603543350"},"1787145853837103":{"p":"1787145853836102","v":"220V"},"17871712909182":{"p":"17871712909151","v":"220V"},"178733228412929":{"p":"172833119687017"},"178786446450076":{"p":"178786446449675"},"178793266981384":{"p":"178793266981083"},"1788210659703135":{"p":"1788210659701134"},"1788210666446136":{"p":"1788210659701134"},"17882721180592":{"p":"17882721180481"},"17882733486342":{"p":"17882733486321","v":"220V"},"178829653205512":{"p":"178829653205211","v":"220V"},"17883607169652":{"p":"17883607169611"},"178844801194933":{"p":"178844801194732","v":"Bivolt"},"179009011697444":{"p":"179009011697143"},"179011033646112":{"p":"179011033645911"},"179011175313849":{"p":"179011175313448"},"179017240316434":{"p":"179017240316333"},"179017242553070":{"p":"179017242552669"},"179017476237214":{"p":"179017476236913"},"179019713072826":{"p":"179019713072525"},"179019751432629":{"p":"179019751431928"},"179019852230457":{"p":"179019852230356"},"179019891204059":{"p":"179019891203858"},"179028287423718":{"p":"179028287423517","v":"220V"},"179028288625212":{"p":"179028288624811","v":"220V"},"17906937691008":{"p":"17906937690977","v":"Bivolt"},"17907995708021":{"p":"PDS24090619483058767"},"179103909090429":{"p":"179103909090028"},"179121313481660":{"p":"179121313481359","v":"Bivolt"},"179129809149696":{"p":"179129809149395"},"179129809858788":{"p":"179129809858487"},"17913201751117":{"p":"17913201751096"},"1791924227126108":{"p":"1791924227124107","v":"220V"},"179242238088718":{"p":"179242238088117"},"179250423590313":{"p":"179250423589912","v":"220V"},"179304910341723":{"p":"179304910341422"},"179313284055947":{"p":"179313284055646"},"179313766415750":{"p":"179313766415449"},"179313772277252":{"p":"179313772277051"},"179313778048754":{"p":"179313778048453"},"179330367172492":{"p":"179330367172291"},"17934541224704":{"p":"PDS24022112139528089"},"17934563749425":{"p":"179345637045813"},"179371261797432":{"p":"17513193098701182"},"17937388644768":{"p":"17937388644737","v":"Bivolt"},"17937952041439":{"p":"17877470281423","v":"220V"},"179397091393014":{"p":"1781820111668406"},"179424749126848":{"p":"179424749126747","v":"220V"},"179424749781840":{"p":"179424749126747","v":"220V"},"17944012070262":{"p":"17944012070251"},"17944313990092":{"p":"17944313990051","v":"Bivolt"},"179458380607561":{"p":"179458380607060","v":"220V"},"179483831057313":{"p":"179483831056912","v":"Bivolt"},"17948628093942":{"p":"17948628093901","v":"220V"},"179510012254018":{"p":"179510012253717","v":"220V"},"179510012329221":{"p":"179510012329020","v":"220V"},"179510014799020":{"p":"179510014798819","v":"Bivolt"},"179512097670630":{"p":"PDS24022021034969957"},"17951220764327":{"p":"PDS24022112145226669"},"179512265372831":{"p":"PDS24022021057666819"},"17954356163879":{"p":"17954356163848"},"17954356244953":{"p":"17954356163848"},"17954432014248":{"p":"17954432014217"},"17954432070544":{"p":"17954432014217"},"179544579866312":{"p":"179544579866011"},"179544580539813":{"p":"179544579866011"},"179546351133530":{"p":"17794827040658"},"17954686302331":{"p":"PDS24090620056858514"},"179546863504024":{"p":"PDS24090620056858514"},"179554885166372":{"p":"179554885166171","v":"220V"},"179555508632795":{"p":"179555508632594","v":"220V"},"17957249987878":{"p":"17957249987867"},"17957250059089":{"p":"17957249987867"},"17957250461418":{"p":"17957250461387"},"179572505384210":{"p":"17957250461387"},"179572523485815":{"p":"179572523485614"},"179572524126710":{"p":"179572523485614"},"17957252535136":{"p":"17957252535085"},"17957252608067":{"p":"17957252535085"},"179580339128117":{"p":"179580339127916","v":"Bivolt"},"179581464289719":{"p":"179581464289518"},"179581466136014":{"p":"179581466135713"},"179581469268116":{"p":"179581469267815"},"179587818060729":{"p":"179587818060528","v":"Bivolt"},"17960514282192":{"p":"17960514282121"},"17960690280565":{"p":"17960690280504","v":"Bivolt"},"17961338022642":{"p":"17961338022611","v":"Bivolt"},"17961367629702":{"p":"17961367629671","v":"Bivolt"},"17961562740736":{"p":"17961562740695","v":"220V"},"179639583077010":{"p":"17963958307689","v":"220V"},"17964057491872":{"p":"17964057491841","v":"Bivolt"},"17964097875634":{"p":"17964097875593"},"179667784025814":{"p":"179667784025213"},"179667786470315":{"p":"179667784025213"},"179667786972216":{"p":"179667784025213"},"190924022111308122270":{"p":"PDS24022111300221909"},"192824022111490825470":{"p":"PDS24022111498421928"},"232724022115359840009":{"p":"PDS24022115358432327"},"241824090619495962304":{"p":"PDS24022111271622418"},"269124022021062167652":{"p":"PDS24022021052372691"},"269124022113256127701":{"p":"PDS24022021052372691"},"270224022113173527743":{"p":"PDS24022113175622702","v":"220V"},"272924022111470718530":{"p":"PDS24022111465122729","v":"220V"},"298924050213553868374":{"p":"PDS24050213560872989","v":"Bivolt"},"308924042221076924230":{"p":"PDS24042221072423089"},"317724022112510826149":{"p":"PDS24022112504423177"},"317824022112389226821":{"p":"PDS24022112380233178","v":"220V"},"319924022115389538963":{"p":"PDS24022115389933199","v":"Bivolt"},"328924022113241232032":{"p":"PDS24022113236433289","v":"220V"},"335324022113073627715":{"p":"PDS24022113074333353","v":"220V"},"336724022021049160408":{"p":"PDS24022021038873367","v":"220V"},"336724022111372818520":{"p":"PDS24022021038873367","v":"220V"},"341424022112090130135":{"p":"PDS24022112090723414"},"343324052221287611589":{"p":"PDS24022115383533433"},"344024090418209379782":{"p":"PDS24022113243923440"},"353424022115314236716":{"p":"PDS24022115306533534","v":"220V"},"358524022112015718306":{"p":"PDS24022112009823585"},"358624022112156930884":{"p":"PDS24022021031863586"},"363724022111577124301":{"p":"PDS24022111564523637","v":"Bivolt"},"367124022111527720072":{"p":"PDS24022111527623671","v":"220V"},"367124022112131626728":{"p":"PDS24022111527623671","v":"220V"},"375524022021030764277":{"p":"PDS24022021025173755"},"375524022113131925435":{"p":"PDS24022021025173755"},"377724022112193827920":{"p":"PDS24022112200623777","v":"220V"},"386924022111562429151":{"p":"PDS24022111574823869","v":"220V"},"386924022112404322132":{"p":"PDS24022111574823869","v":"220V"},"388224022115380132504":{"p":"PDS24022115374733882"},"398624022113007734171":{"p":"PDS24022113007433986","v":"220V"},"401924022111360724620":{"p":"PDS24022111359024019"},"401924022113249922584":{"p":"PDS24022111359024019"},"404424022111230325304":{"p":"PDS24022111230824044"},"404424090617253848057":{"p":"PDS24022111230824044"},"413724090619574153039":{"p":"PDS24090619583064137"},"413724090619589859884":{"p":"PDS24090619583064137"},"420524022111585427150":{"p":"PDS24022111581324205","v":"220V"},"428724022111463023689":{"p":"PDS24022111454524287","v":"Bivolt"},"429724031412109821719":{"p":"PDS24031412112624297"},"452924083020228561852":{"p":"PDS24083020234654529"},"482924022020578869975":{"p":"PDS24022020576474829","v":"220V"},"482924022111320721476":{"p":"PDS24022020576474829","v":"220V"},"489524091212549051298":{"p":"PDS24091212540054895","v":"220V"},"502924022111240727431":{"p":"PDS24022111243525029"},"502924090620349861087":{"p":"PDS24022111243525029"},"514824090618270056415":{"p":"PDS24022021079775148"},"521424090614572934001":{"p":"PDS24022113222125214"},"546724022113066434468":{"p":"PDS24022113066625467"},"550624041120439677796":{"p":"PDS24041120446975506"},"550624041120444374248":{"p":"PDS24041120446975506"},"574924022113124524613":{"p":"PDS24022113124825749"},"583324090913462594635":{"p":"PDS24090913465895833"},"587424022112215422516":{"p":"PDS24022112213425874","v":"Bivolt"},"597824022111389323041":{"p":"PDS24022111389925978"},"599024022113060630731":{"p":"PDS24022113066625990"},"601524050213441863098":{"p":"PDS24050213439956015"},"601524050213442369044":{"p":"PDS24050213439956015"},"605124022112106424315":{"p":"PDS24022112105626051"},"605124050214104665288":{"p":"PDS24022112105626051"},"612424042214305201625":{"p":"PDS24042214304406124","v":"220V"},"614224022112314330283":{"p":"PDS24022112306926142","v":"220V"},"619724022112147328238":{"p":"PDS24022112148026197","v":"220V"},"622224022113078526044":{"p":"PDS24022113078226222","v":"220V"},"637824031412115218759":{"p":"PDS24031412113826378","v":"220V"},"638624032520454105690":{"p":"PDS24032520454796386","v":"Bivolt"},"638624032520456206360":{"p":"PDS24032520454796386","v":"Bivolt"},"641424022111441523176":{"p":"PDS24022111451126414","v":"220V"},"649924022112492117800":{"p":"PDS24022112494126499","v":"220V"},"649924022113256824011":{"p":"PDS24022112494126499","v":"220V"},"650124022112433727163":{"p":"PDS24022112432626501"},"650124022113119427520":{"p":"PDS24022112432626501"},"651224022115358629794":{"p":"PDS24022112573426512"},"652724040414128353970":{"p":"PDS24040414136346527","v":"Bivolt"},"652724040414130545157":{"p":"PDS24040414136346527","v":"Bivolt"},"653424050214109557641":{"p":"PDS24022111360026534"},"654524042514353959589":{"p":"PDS24042514342966545","v":"Bivolt"},"654524042514353967877":{"p":"PDS24042514342966545","v":"Bivolt"},"656524022113212927489":{"p":"PDS24022113122726565"},"657224022111519622095":{"p":"PDS24022111523816572","v":"Bivolt"},"657224022112008128801":{"p":"PDS24022111523816572","v":"Bivolt"},"666924022113161632238":{"p":"PDS24022112145226669"},"668824083020220753651":{"p":"PDS24022111258626688"},"670824022115370341752":{"p":"PDS24022115374136708","v":"220V"},"673024022113083527333":{"p":"PDS24022113091926730","v":"220V"},"674124042313325285966":{"p":"PDS24042313324986741","v":"Bivolt"},"674624022111499425488":{"p":"PDS24022111499626746"},"675924090617357454961":{"p":"PDS24090617357156759","v":"220V"},"676724050314226753185":{"p":"PDS24050314227856767"},"681924022021059866520":{"p":"PDS24022021057666819"},"683124022111324923472":{"p":"PDS24022111321926831"},"683124022112364928798":{"p":"PDS24022111321926831"},"683124022112416823730":{"p":"PDS24022111321926831"},"683324022021044770477":{"p":"PDS24022021043276833","v":"220V"},"686624022111391425300":{"p":"PDS24022020584666866"},"686624022112431223122":{"p":"PDS24022020584666866"},"687224041820443082553":{"p":"PDS24041820440986872","v":"220V"},"687224041820449675719":{"p":"PDS24041820440986872","v":"220V"},"701324051714442365036":{"p":"PDS24051714443767013"},"701324051714447267268":{"p":"PDS24051714443767013"},"713324022113207227616":{"p":"PDS24022113210227133","v":"220V"},"713924022112551429182":{"p":"PDS24022112551727139","v":"220V"},"714124022111377031643":{"p":"PDS24022111374327141","v":"220V"},"726624022111212418648":{"p":"PDS24022111214517266","v":"220V"},"739024022113082723271":{"p":"PDS24022113089017390","v":"220V"},"739024090614999838794":{"p":"PDS24090614998037390","v":"220V"},"739024090615000748611":{"p":"PDS24090614998037390","v":"220V"},"762324090621034465387":{"p":"PDS24090621032067623"},"762324090621038760160":{"p":"PDS24090621032067623"},"776624022111499024969":{"p":"PDS24022111506717766"},"790224022112196818431":{"p":"PDS24022021086867902"},"795724022112573625439":{"p":"PDS24022112564527957"},"798424022021064264265":{"p":"PDS24022021071467984"},"798424022111306928837":{"p":"PDS24022021071467984"},"802624041020361188341":{"p":"PDS24041020318488026"},"811324022113136224455":{"p":"PDS24022113139228113","v":"Bivolt"},"815324022111386723317":{"p":"PDS24022111380318153"},"820724040111329080970":{"p":"PDS24040111331678207","v":"Bivolt"},"820724040111337374017":{"p":"PDS24040111331678207","v":"Bivolt"},"823524022112552223738":{"p":"PDS24022112554628235"},"824024051720995784242":{"p":"PDS24051720993678240","v":"220V"},"826924050820236510672":{"p":"PDS24050820235308269","v":"220V"},"831124022111557217582":{"p":"PDS24022111317018311"},"851424090620054966616":{"p":"PDS24090620056858514"},"852624022112320525709":{"p":"PDS24022112313628526","v":"Bivolt"},"866324022112471729805":{"p":"PDS24022112480528663","v":"Bivolt"},"869524022113194929777":{"p":"PDS24022113191028695"},"875724022111398122518":{"p":"PDS24022111391328757"},"880624022021063767189":{"p":"PDS24022021070268806"},"885224022021034370777":{"p":"PDS24022021022668852","v":"Bivolt"},"885724050213227169628":{"p":"PDS24022111534328857"},"895824091011311979282":{"p":"PDS24091011320268958","v":"220V"},"897324050413318434296":{"p":"PDS24050413313838973"},"903724032719036878259":{"p":"PDS24032719029179037"},"909624022112333520762":{"p":"PDS24022112330029096","v":"Bivolt"},"914024022111406125302":{"p":"PDS24022111402929140","v":"220V"},"914624022112562624469":{"p":"PDS24022112552429146"},"915924050211579259389":{"p":"PDS24022111264529159"},"918424090620471364706":{"p":"PDS24090620464759184"},"918424090620475265328":{"p":"PDS24090620464759184"},"929024022111428315752":{"p":"PDS24022111425119290"},"937824090413177460400":{"p":"PDS24090413170059378"},"945724090614559731840":{"p":"PDS24090614551139457","v":"220V"},"950124090619508059985":{"p":"PDS24090619512859501","v":"220V"},"950824083020172157912":{"p":"PDS24083020172749508","v":"220V"},"952224022111387422824":{"p":"PDS24022111386619522"},"957124022111299323592":{"p":"PDS24022111294219571","v":"220V"},"958924022111373421391":{"p":"PDS24022111369919589","v":"220V"},"960324022111188023024":{"p":"PDS24022111192019603","v":"Bivolt"},"960524022115362129768":{"p":"PDS24022115367339605"},"960524090619512358166":{"p":"PDS24022115367339605"},"985524083020272950378":{"p":"PDS24083020261959855"},"987124022112010126735":{"p":"PDS24022111256919871"},"987124090617396148808":{"p":"PDS24022111256919871"},"990224042313290782803":{"p":"PDS24042313298479902"},"993024022112023023272":{"p":"PDS24022112030229930","v":"220V"},"995724022111337424966":{"p":"PDS24022021034969957"}},"versao":"20261208132514"};
/* Interface do Assistente Loj\u00e3o (widget). Depende de MotorAssistente (motor.js) e de window.__ASSISTENTE_DADOS
 * (injetado por gerador/montar_widget.py). Sem IA: tudo que aparece vem do cat\u00e1logo e dos textos aprovados. */
(function () {
  'use strict';
  var D = window.__ASSISTENTE_DADOS;
  if (!D || !window.MotorAssistente) return;
  var cfg = D.config, T = D.textos, REC = cfg.recursos || {}, RES = cfg.resultados || {};

  // ---------- ativa\u00e7\u00e3o ----------
  var chaveAtivo = 'assistente_lojao_ativo', chaveEstado = 'assistente_lojao_estado';
  var params = new URLSearchParams(location.search);
  var ativo = cfg.ativacao.aberto_para_todos || params.get(cfg.ativacao.parametro_teste) === cfg.ativacao.valor_teste;
  try { if (ativo) sessionStorage.setItem(chaveAtivo, '1'); else ativo = sessionStorage.getItem(chaveAtivo) === '1'; } catch (e) { /* sem storage */ }
  if (!ativo || document.getElementById('assistente-lojao-host')) return;

  // ---------- utilidades ----------
  var restaurando = false;
  var scriptUrl = (document.currentScript && document.currentScript.src) || (document.querySelector('script[src*="widget.js"]') || {}).src || location.href;
  var dominioLoja = cfg.site.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '');
  var dentroDoSite = location.hostname.replace(/^www\./, '') === dominioLoja;
  var toque = window.matchMedia ? window.matchMedia('(pointer: coarse)') : { matches: false };
  // Layout de tela cheia: celular em p\u00e9, ou celular/tablet deitado com pouca altura
  function mobile() { return window.innerWidth <= 520 || (window.innerHeight <= 520 && toque.matches); }

  function h(tag, attrs, filhos) {
    var el = document.createElement(tag);
    // Foto que n\u00e3o carrega (site fora do ar, link quebrado) some, em vez de mostrar o \u00edcone quebrado com o nome
    if (tag === 'img') { el.addEventListener('error', function () { el.style.visibility = 'hidden'; }); el.addEventListener('load', function () { el.style.visibility = ''; }); }
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v);
    });
    (filhos || []).forEach(function (f) { if (f) el.appendChild(typeof f === 'string' ? document.createTextNode(f) : f); });
    return el;
  }
  var ICONES = {
    carrinho: '<path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L20.5 8H6.1"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
    expandir: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    reduzir: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    menu: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    lupa: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/>',
    filtro: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    esq: '<path d="M15 5l-7 7 7 7"/>',
    dir: '<path d="M9 5l7 7-7 7"/>',
    joia: '<path d="M7 11v9H4v-9h3zm0 0l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H18a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 17 20H7"/>',
    naojoia: '<path d="M7 13V4H4v9h3zm0 0l4 7c1.5 0 2.5-1 2.2-2.6L12.6 14H18a2 2 0 0 0 2-2.3l-1-6A2 2 0 0 0 17 4H7"/>',
    enviar: '<path d="M4 12l16-8-6 16-2.5-6.5L4 12z"/>'
  };
  function icone(nome) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[nome] + '</svg>'; }
  function brl(v) { return MotorAssistente.brl(v); }
  // R\u00f3tulo da op\u00e7\u00e3o: a cor e, quando cada op\u00e7\u00e3o do produto tem uma voltagem, a voltagem (ex.: "Branco \u00b7 220V")
  function rotuloVar(vv) { return [vv.cor, vv.volt].filter(Boolean).join(' \u00b7 ') || ('SKU ' + vv.sku); }
  function txt(chave, vars) {
    var m = T[chave];
    if (Array.isArray(m)) m = m[Math.floor(Math.random() * m.length)];
    return String(m || '').replace(/\{(\w+)\}/g, function (_, k) { return vars && vars[k] !== undefined ? vars[k] : ''; });
  }
  function ga(evento, dados) {
    if (restaurando) return;
    try { window.dataLayer = window.dataLayer || []; var d = { event: 'assistente_' + evento }; Object.keys(dados || {}).forEach(function (k) { d[k] = dados[k]; }); window.dataLayer.push(d); } catch (e) { /* ignora */ }
  }
  function anonimizar(t) { return String(t).replace(/\d{8,}/g, '[num]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').slice(0, 120); }
  function utm(url) { return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'utm_source=assistente&utm_medium=chat'; }
  function fmtParcelas(v) {
    if (v.parc[0] > 1) return txt('parcelas', { n: v.parc[0], valor: brl(v.parc[1]) });
    return T.cartao_1x ? txt('cartao_1x', { valor: brl(v.parc[1]) }) : '';
  }
  function copiar(o) { return JSON.parse(JSON.stringify(o)); }
  // Consulta derivada de outra j\u00e1 respondida (refinar, ordenar, tirar filtro): n\u00e3o repete corre\u00e7\u00e3o nem FAQ
  function derivar(q) { var nq = copiar(q); nq.correcoes = []; nq.nao_reconhecidos = []; nq.refinou = true; nq.faq = null; nq.candidatos = null; nq.suporte_possivel = null; return nq; }
  function lerEstado() { try { return JSON.parse(sessionStorage.getItem(chaveEstado) || '{}') || {}; } catch (e) { return {}; } }
  function gravarEstado(parcial) {
    if (restaurando || !REC.lembrar_conversa) return;
    try { var e = lerEstado(); Object.keys(parcial).forEach(function (k) { e[k] = parcial[k]; }); sessionStorage.setItem(chaveEstado, JSON.stringify(e)); } catch (err) { /* ignora */ }
  }
  // Dentro do site o link abre na mesma aba e a conversa continua na p\u00e1gina nova (chat fechado, para n\u00e3o cobrir a p\u00e1gina).
  // Fora do site (teste local) abre outra aba. Ctrl/Cmd+clique continua abrindo em outra aba.
  function abrirLink(url, ev) {
    if (ev && (ev.ctrlKey || ev.metaKey || ev.shiftKey)) return;
    if (ev) ev.preventDefault();
    if (dentroDoSite) { gravarEstado({ aberto: false }); location.href = url; }
    else window.open(url, '_blank', 'noopener');
  }

  // ---------- estilos (Shadow DOM) ----------
  var host = h('div', { id: 'assistente-lojao-host' });
  var raiz = host.attachShadow({ mode: 'open' });
  aplicarTema(host, cfg.aparencia && cfg.aparencia.cor_primaria);
  // Cor principal do config (aparencia.cor_primaria). As outras tonalidades saem dela, sempre com contraste de leitura:
  // texto sobre a cor fica branco (ou escuro, se a cor for clara) e o tom de texto escurece at\u00e9 ler bem no fundo claro.
  function aplicarTema(el, hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return;
    var n = parseInt(m[1], 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255];
    function mix(alvo, p) { return c.map(function (x) { return Math.round(x + (alvo - x) * p); }); }
    function cor(rgb) { return '#' + rgb.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
    function lum(rgb) { return rgb.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }).reduce(function (s, x, i) { return s + x * [0.2126, 0.7152, 0.0722][i]; }, 0); }
    function contraste(a, b) { var la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); }
    var suave = mix(255, 0.9), texto = mix(0, 0.22);
    for (var p = 0.22; contraste(texto, suave) < 4.5 && p < 0.9; p += 0.08) texto = mix(0, p);
    var legivel = contraste(c, [255, 255, 255]) >= 4.5; // a cor serve como texto no fundo branco (pre\u00e7o, links)?
    var v = { '--acc': cor(c), '--ok': cor(legivel ? c : texto), '--accf': legivel ? '#fff' : '#1b1e22', '--acct': cor(texto),
      '--accs': cor(suave), '--accb': cor(mix(255, 0.7)), '--accb2': cor(mix(255, 0.6)) };
    Object.keys(v).forEach(function (k) { el.style.setProperty(k, v[k]); });
  }
  var MOBILE = '(max-width:520px),(max-height:520px) and (pointer:coarse)';
  raiz.innerHTML = '<style>' +
    ':host{all:initial;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:15px;line-height:1.4;color:#1b1e22;--acc:#004b9c;--accf:#fff;--accs:#e6edf5;--acct:#003a7a;--accb:#b3c9e1;--accb2:#99b7d7;--line:#dde2e8;--bg:#fff;--bg2:#f4f6f9;--fg:#1b1e22;--fg2:#565f6b;--tag:#ffcf33;--ok:#004b9c;--err:#b3261e;--z:1;--card-w:216px;--foto-h:136px}' +
    '*{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;cursor:pointer;color:inherit}a{color:inherit}' +
    'button:focus-visible,a:focus-visible,textarea:focus-visible,input:focus-visible,label:focus-within{outline:3px solid var(--acc);outline-offset:2px}' +
    '.fab{position:fixed;right:20px;bottom:20px;z-index:2147483000;min-width:56px;height:56px;padding:0 22px;border-radius:28px;background:var(--acc);color:var(--accf);border:0;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15.5px}.fab.x{width:56px;padding:0}.fab.x svg{width:24px;height:24px}' +
    '.painel{position:fixed;right:20px;bottom:88px;z-index:2147483000;width:min(480px,calc(100vw - 32px));height:min(740px,calc(100vh - 108px));background:var(--bg);border:1px solid var(--line);border-radius:18px;box-shadow:0 16px 48px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden}' +
    '.painel.aberto{display:flex}' +
    '.painel.max{right:24px;bottom:24px;width:min(1120px,calc(100vw - 48px));height:calc(100vh - 48px);--foto-h:176px}' +
    /* cabe\u00e7alho */
    '.cab{position:relative;display:flex;align-items:center;gap:4px;padding:8px 6px 8px 12px;border-bottom:1px solid var(--line);background:var(--bg)}.cab .av{width:34px;height:34px;border-radius:50%;background:var(--acc);color:var(--accf);display:grid;place-items:center;font-weight:800;font-size:13px;flex:none;margin-right:6px}.cab .av.masc{overflow:hidden;background:var(--accs)}.cab .av.masc img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.cab .ti{min-width:0}.cab h2{margin:0;font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cab p{margin:0;font-size:12px;color:var(--fg2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cab .sp{flex:1}' +
    '.ib{position:relative;border:0;background:transparent;width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:var(--fg);flex:none}.ib:hover{background:var(--bg2)}.ib[aria-pressed="true"]{background:var(--accs);color:var(--acct)}' +
    '.badge{position:absolute;top:3px;right:2px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:var(--acc);color:var(--accf);font-size:10.5px;font-weight:800;display:grid;place-items:center;line-height:1;border:2px solid var(--bg)}' +
    '.menu{position:absolute;right:8px;top:calc(100% + 4px);z-index:5;min-width:240px;background:var(--bg);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.18);padding:6px;display:none}.menu.ab{display:block}' +
    '.menu>button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:11px 12px;border-radius:8px;font-size:14px}.menu>button:hover{background:var(--bg2)}.menu hr{border:0;border-top:1px solid var(--line);margin:4px 0}' +
    '.menu .zr{display:flex;align-items:center;gap:6px;padding:6px 6px 6px 12px;font-size:14px}.menu .zr span{flex:1}.menu .zr button{width:38px;height:36px;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-weight:700;font-size:13px}.menu .zr button:hover{background:var(--bg2)}.menu .zr output{min-width:42px;text-align:center;font-size:12.5px;color:var(--fg2)}' +
    /* conversa */
    '.log{position:relative;flex:1;min-height:0;overflow-y:auto;padding:12px 14px 14px;display:flex;flex-direction:column;gap:10px;background:var(--bg);overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.log>*{flex-shrink:0;zoom:var(--z)}' +
    '.msg{max-width:88%;white-space:pre-wrap;word-wrap:break-word}.msg.u{align-self:flex-end;background:var(--fg);color:#fff;padding:8px 13px;border-radius:16px 16px 4px 16px}.msg.b{align-self:flex-start}.msg.e{color:var(--err);font-size:14px}.msg.nota{font-size:13px;color:var(--fg2)}.msg.nota b{color:var(--fg)}' +
    /* resultado: frase curta + filtros aplicados */
    '.rh{display:flex;flex-direction:column;gap:6px;align-self:stretch}.rh .rt{margin:0}' +
    '.chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.chip{display:inline-flex;align-items:center;gap:2px;background:var(--accs);border:1px solid var(--accb);border-radius:999px;padding:1px 3px 1px 11px;font-size:13px}.chip button{border:0;background:transparent;width:26px;height:26px;border-radius:50%;font-size:15px;line-height:1;color:var(--fg2)}.chip button:hover{color:var(--err);background:#fff}' +
    '.chips .limpa{border:0;background:transparent;font-size:12.5px;color:var(--fg2);text-decoration:underline;padding:4px}' +
    '.faixa{align-self:stretch;display:flex;flex-direction:column;gap:6px}.faixa .ft{font-size:12.5px;font-weight:700;color:var(--fg2)}' +
    '.fops{display:flex;flex-wrap:wrap;gap:6px}.rch.mais{border-style:dashed;color:var(--acct)}' +
    '.rch{flex:none;border:1px solid #cfd6df;background:var(--bg);border-radius:999px;padding:7px 12px;font-size:13.5px;white-space:nowrap}.rch:hover{border-color:var(--acc);background:var(--accs)}.rch .n{color:var(--fg2)}.rch[aria-pressed="true"]{background:var(--accs);border-color:var(--acc);color:var(--acct);font-weight:600}' +
    /* cards */
    '.carr{position:relative;align-self:stretch}' +
    '.cards{--n:2;display:flex;gap:10px;overflow-x:auto;padding:1px 0 4px;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.cards::-webkit-scrollbar{display:none}' +
    '.card{position:relative;flex:0 0 calc((100% - (var(--n) - 1) * 10px) / var(--n));min-width:0;scroll-snap-align:start;scroll-snap-stop:always;border:1px solid var(--line);border-radius:14px;background:var(--bg);display:flex;flex-direction:column;overflow:hidden;container-type:inline-size}' +
    '.seta{position:absolute;top:calc(var(--foto-h) / 2 - 18px);z-index:2;width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:rgba(255,255,255,.97);box-shadow:0 2px 10px rgba(0,0,0,.2);display:grid;place-items:center;color:var(--fg);padding:0}.seta:hover{background:var(--accs)}.seta.ant{left:-8px}.seta.prox{right:-8px}' +
    '.pag{font-size:12px;color:var(--fg2);text-align:center;margin-top:2px}' +
    '.painel.max .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));overflow:visible;scroll-snap-type:none}.painel.max .seta,.painel.max .pag{display:none}' +
    '.card .foto{height:var(--foto-h);width:100%;background:var(--bg2);position:relative;display:flex;align-items:center;justify-content:center;border:0;padding:0;cursor:zoom-in;flex:none}.card .foto img{max-width:100%;max-height:100%;object-fit:contain}' +
    '.selo{position:absolute;top:8px;left:8px;background:var(--tag);color:#2a2100;font-weight:800;font-size:12px;padding:2px 7px;border-radius:6px}' +
    '.card .foto .lupa{position:absolute;right:8px;bottom:8px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.94);display:grid;place-items:center;color:var(--fg);box-shadow:0 1px 4px rgba(0,0,0,.18)}.card .foto .lupa svg{width:17px;height:17px}.card .foto:hover .lupa{background:var(--acc);color:var(--accf)}' +
    '.card .cmpchk{position:absolute;top:7px;right:7px;z-index:1;display:flex;align-items:center;gap:5px;padding:4px 8px 4px 6px;border-radius:999px;background:rgba(255,255,255,.95);border:1px solid var(--line);font-size:11.5px;font-weight:600;color:var(--fg2);cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.12)}' +
    '.card .cmpchk:has(input:checked){background:var(--accs);border-color:var(--acc);color:var(--acct)}.cmpchk input{width:14px;height:14px;margin:0;accent-color:var(--acc)}' +
    '.card .corpo{padding:9px 11px 11px;display:flex;flex-direction:column;gap:5px;flex:1;min-width:0}' +
    '.card .nome{all:unset;cursor:pointer;font-weight:600;font-size:13.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em}.card .nome:hover{color:var(--acct)}.card .nome:focus-visible{outline:3px solid var(--acc);outline-offset:2px}' +
    '.motivo{align-self:flex-start;font-size:11.5px;font-weight:700;color:var(--acct);background:var(--accs);border-radius:6px;padding:2px 7px}' +
    '.preco{display:flex;flex-direction:column;min-width:0}.de{font-size:12px;color:var(--fg2);text-decoration:line-through;line-height:1.25}.pix{font-weight:800;font-size:19px;color:var(--ok);line-height:1.25}.pix small{font-weight:500;font-size:12px;color:var(--fg2)}.parc{font-size:12px;color:var(--fg2);line-height:1.3}' +
    '.atrs{display:flex;gap:4px;flex-wrap:wrap}.atr{font-size:11px;background:var(--bg2);border:1px solid var(--line);border-radius:6px;padding:1px 6px;color:var(--fg2);max-width:100%;overflow-wrap:anywhere}.atr.ok{border-color:var(--accb2);background:var(--accs);color:var(--acct)}' +
    '.vars{display:flex;gap:4px;flex-wrap:wrap;border-radius:8px;padding:1px}.var{font-size:11.5px;border:1px solid var(--line);border-radius:6px;padding:4px 8px;background:var(--bg);max-width:100%;overflow-wrap:anywhere}.var.sel{border-color:var(--acc);background:var(--accs);font-weight:600}.var.mais{border-style:dashed;color:var(--acct)}' +
    '.escolha{font-size:12px;font-weight:600;color:#7a4b00}.vars.alerta{outline:2px solid #ffcf33;outline-offset:1px}' +
    '.dif{font-size:12px;color:#7a4b00;background:#fff6dc;border:1px solid #ffe29a;border-radius:8px;padding:5px 8px}' +
    '.acoes{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;gap:6px;padding-top:3px}.acoes.um{grid-template-columns:1fr}' +
    '.btn{display:block;text-align:center;text-decoration:none;font-weight:700;font-size:13px;border-radius:10px;padding:9px 6px;border:1px solid var(--line);background:var(--bg);color:var(--fg);line-height:1.25}.btn.p{background:var(--acc);color:var(--accf);border-color:var(--acc)}.btn:hover{filter:brightness(.96)}.btn:disabled{opacity:.6;cursor:wait}' +
    '@container (max-width:214px){.acoes{grid-template-columns:1fr}.card .nome{-webkit-line-clamp:3;min-height:3.9em}}@container (max-width:165px){.pix{font-size:17px}.card .cmpchk span{display:none}}' +
    '.lk{background:transparent;border:0;color:var(--acc);font-size:12.5px;font-weight:600;text-decoration:underline;padding:2px 0;text-align:left}' +
    '.msg.compat{color:var(--acct);background:var(--accs);border:1px solid var(--accb);border-radius:10px;padding:8px 11px;font-size:13.5px;max-width:100%}.msg.alerta{color:#6b3f00;background:#fff3cd;border:1px solid #f5c84c;border-radius:10px;padding:8px 11px;font-size:13.5px;max-width:100%}' +
    '.sec{font-weight:800;font-size:13px;color:var(--fg2);text-transform:uppercase;letter-spacing:.04em}' +
    '.sugs{display:flex;flex-wrap:wrap;gap:7px}.sug{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--bg);border-radius:999px;padding:7px 13px;font-size:13.5px;font-weight:500;text-decoration:none}.sug:hover{background:var(--bg2)}.sug svg{width:16px;height:16px}.sug.wa{border-color:#25d366;color:#0b5f33;font-weight:700}.sug.p{background:var(--acc);border-color:var(--acc);color:var(--accf);font-weight:700}.sug.p:hover{filter:brightness(.95)}' +
    '.fb{display:flex;align-items:center;gap:2px;font-size:12px;color:var(--fg2)}.fb .ib{width:32px;height:32px}.fb .ib svg{width:17px;height:17px}.fb>span{margin-right:4px}' +
    '.frete{font-size:13px;background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:8px 10px;align-self:stretch}.frete .op{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)}.frete .fi{display:flex;flex-direction:column;min-width:0}.frete .fn{font-weight:700}.frete .fz{color:var(--fg)}.frete .fd{color:var(--fg2);font-size:12px}.frete .fp{text-align:right;white-space:nowrap}.frete .fp s{display:block;color:var(--fg2);font-size:12px}.frete .op:last-child{border:0}.frete .est{color:#7a4b00;font-size:12px;margin-top:4px}' +
    '.barra{display:none;padding:9px 14px;border-top:1px solid var(--line);box-shadow:0 -6px 16px rgba(0,0,0,.06);background:var(--bg2);font-size:13px;align-items:center;gap:8px;flex-wrap:wrap}.barra.ab{display:flex}.barra .sp{flex:1}.barra .vg{color:var(--fg2)}.barra .btn{padding:8px 14px}' +
    /* composer + sugest\u00f5es enquanto digita */
    '.comp{position:relative;border-top:1px solid var(--line);padding:10px 12px;display:flex;gap:8px;align-items:flex-end;background:var(--bg)}.comp textarea{flex:1;min-width:0;resize:none;border:1px solid var(--line);background:var(--bg2);border-radius:18px;padding:10px 14px;font:inherit;font-size:calc(15px * var(--z));max-height:120px;min-height:44px;color:inherit}' +
    '.comp .env{border:0;border-radius:999px;height:44px;padding:0 16px;font-weight:700;background:var(--acc);color:var(--accf);display:flex;align-items:center;gap:6px;flex:none}' +
    '@media(max-width:380px){.comp .env span{display:none}.comp .env{width:44px;padding:0;justify-content:center}}' +
    '.ac{position:absolute;left:12px;right:12px;bottom:calc(100% + 6px);background:var(--bg);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.16);padding:6px;display:none;z-index:4;max-height:50vh;overflow:auto}.ac.ab{display:block}' +
    '.ac .ti{font-size:11.5px;color:var(--fg2);padding:4px 10px}.ac button{display:flex;width:100%;justify-content:space-between;gap:12px;border:0;background:transparent;padding:10px;border-radius:8px;font-size:14px;text-align:left}.ac button[aria-selected="true"],.ac button:hover{background:var(--accs)}.ac .n{color:var(--fg2);font-size:12.5px;white-space:nowrap}' +
    '.aviso{font-size:12px;color:#7a4b00;background:#fff6dc;border:1px solid #ffe29a;border-radius:8px;padding:6px 8px;align-self:stretch}' +
    /* protocolo de atendimento */
    '.prot{align-self:stretch;border:1px solid var(--accb);background:var(--accs);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px}' +
    '.prot .pt{font-size:11.5px;font-weight:800;color:var(--acct);text-transform:uppercase;letter-spacing:.06em}' +
    '.prot .pn{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.prot .pn b{font-size:21px;font-weight:800;letter-spacing:.03em;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--fg)}' +
    '.prot .pn button{border:1px solid var(--accb2);background:var(--bg);border-radius:8px;padding:5px 10px;font-size:12.5px;font-weight:600}.prot .pn button:hover{background:var(--bg2)}' +
    '.prot dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:13px}.prot dt{color:var(--fg2)}.prot dd{margin:0;word-break:break-word}' +
    '.prot .wa{display:flex;align-items:center;justify-content:center;background:#25d366;color:#053b1d;font-weight:800;font-size:14.5px;border-radius:10px;padding:12px;text-decoration:none;margin-top:4px}.prot .wa:hover{filter:brightness(.95)}' +
    '.peds{display:flex;flex-direction:column;gap:8px;align-self:stretch}.ped{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg);display:flex;flex-direction:column;gap:4px}' +
    '.ped-l1{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.ped-l1 b{font-size:14px}.ped-st{font-size:12px;font-weight:700;color:var(--acct);background:var(--accs);border-radius:999px;padding:2px 9px}' +
    '.ped-l2{font-size:12.5px;color:var(--fg2);overflow-wrap:anywhere}.ped-ac{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin-top:4px}' +
    '.prot .alt{display:flex;align-items:center;justify-content:center;border:1px solid var(--accb2);background:var(--bg);color:var(--acct);font-weight:700;font-size:14px;border-radius:10px;padding:10px;text-decoration:none}.prot .alt:hover{background:var(--bg2)}.prot .altn{font-size:12px;color:var(--fg2);text-align:center;margin-top:-2px}' +
    '.pensando{color:var(--fg2);font-size:13px}.srl{position:absolute;left:-9999px}' +
    /* janelas (compara\u00e7\u00e3o, detalhes, filtros) */
    'dialog{border:0;padding:0;background:var(--bg);color:var(--fg);box-shadow:0 24px 64px rgba(0,0,0,.35);overflow:hidden}dialog:not([open]){display:none}dialog::backdrop{background:rgba(14,20,30,.6)}' +
    'dialog[open]{display:flex;flex-direction:column;animation:dIn .18s ease-out}@keyframes dIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}' +
    '.jc{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 18px;border-bottom:1px solid var(--line);flex:none}.jc h3{flex:1;min-width:0;margin:0;font-size:16px;font-weight:800;line-height:1.3}.jc p{margin:2px 0 0;font-size:13px;color:var(--fg2)}' +
    '.dx{border:0;background:var(--bg2);width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--fg);flex:none}.dx:hover{background:var(--line)}' +
    /* compara\u00e7\u00e3o */
    '.cmp{margin:auto;width:min(960px,calc(100vw - 32px));max-height:min(88vh,880px);border-radius:20px}' +
    '.cmp-opts{display:flex;align-items:center;gap:8px;padding:10px 20px;border-bottom:1px solid var(--line);font-size:13px;color:var(--fg2);flex-wrap:wrap;flex:none}.cmp-tog{display:inline-flex;gap:8px;align-items:center;cursor:pointer}' +
    '.cmp-res{padding:10px 20px;border-bottom:1px solid var(--line);font-size:13.5px;background:var(--accs);color:var(--acct);flex:none}' +
    '.cmp-corpo{overflow:auto;flex:1;min-height:0;-webkit-overflow-scrolling:touch}' +
    '.cmp table{border-collapse:separate;border-spacing:0;width:100%;font-size:14px;table-layout:fixed}' +
    '.cmp col.rot{width:150px}.cmp th,.cmp td{padding:12px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}' +
    '.cmp thead th{position:sticky;top:0;background:var(--bg);z-index:2;font-weight:600}' +
    '.cmp tbody th{position:sticky;left:0;background:var(--bg2);z-index:1;font-size:12.5px;font-weight:600;color:var(--fg2)}' +
    '.cmp thead th:first-child{left:0;z-index:3}' +
    '.cmp-prod{display:flex;flex-direction:column;gap:8px}.cmp-prod .f{height:120px;width:100%;border-radius:12px;background:var(--bg2);display:flex;align-items:center;justify-content:center;overflow:hidden;border:0;padding:0;cursor:zoom-in}.cmp-prod .f img{max-width:100%;max-height:100%;object-fit:contain}' +
    '.cmp-prod .n{font-size:14px;line-height:1.3;font-weight:600;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:3.9em}' +
    '.cmp-prod .rm{border:0;background:transparent;color:var(--fg2);font-size:12px;text-decoration:underline;padding:0;align-self:flex-start}.cmp-prod .rm:hover{color:var(--err)}' +
    '.cmp .preco .pix{font-size:20px}.cmp td.melhor{background:var(--accs)}.cmp td.melhor .tag{display:block;margin-top:4px;font-size:11px;font-weight:700;color:var(--acct)}' +
    '.cmp tr.difere th{color:var(--fg);box-shadow:inset 3px 0 0 var(--acc)}.cmp.so-dif tr.igual{display:none}.cmp td.ni{color:var(--fg2);font-style:italic}' +
    '.cmp-rodape{padding:12px 20px;border-top:1px solid var(--line);font-size:12px;color:var(--fg2);flex:none}' +
    '@media(max-width:640px){.cmp{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;margin:0}.cmp col.rot{width:104px}.cmp th,.cmp td{padding:10px}.cmp table{font-size:13px;min-width:calc(104px + var(--n) * 150px)}.cmp-prod .f{height:88px}}' +
    /* detalhes do produto */
    '.det{margin:auto;width:min(900px,calc(100vw - 32px));height:min(88vh,760px);border-radius:18px}' +
    '.dt-corpo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);flex:1;min-height:0}' +
    '.dt-gal{display:flex;flex-direction:column;border-right:1px solid var(--line);min-height:0;background:#fff}' +
    '.zi{flex:1;min-height:0;background:#fff;display:flex;align-items:center;justify-content:center;overflow:auto;cursor:zoom-in;position:relative}.zi img{max-width:100%;max-height:100%;object-fit:contain}.zi.perto{display:block;cursor:zoom-out}.zi.perto img{max-width:none;max-height:none;width:220%}' +
    '.zd{font-size:12px;color:var(--fg2);padding:6px 16px 0;flex:none}.zth{display:flex;gap:8px;padding:8px 14px 12px;overflow-x:auto;flex:none}.zth button{flex:0 0 56px;height:56px;border:2px solid var(--line);border-radius:10px;background:#fff;padding:2px}.zth button[aria-pressed="true"]{border-color:var(--acc)}.zth img{width:100%;height:100%;object-fit:contain}' +
    '.dt-info{overflow:auto;padding:16px 18px 20px;display:flex;flex-direction:column;gap:12px;min-height:0}.dt-info .pix{font-size:24px}' +
    '.dt-acoes{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dt-acoes .btn{padding:11px 8px;font-size:14px}.dt-acoes .cmpchk{grid-column:1/-1;display:flex;gap:8px;align-items:center;justify-content:center;min-height:38px;border:1px dashed var(--line);border-radius:10px;font-size:13px;font-weight:600;color:var(--fg2);cursor:pointer}.dt-acoes .cmpchk:has(input:checked){border-style:solid;border-color:var(--acc);background:var(--accs);color:var(--acct)}' +
    '.dt-sec h4{margin:0 0 6px;font-size:12px;font-weight:800;color:var(--fg2);text-transform:uppercase;letter-spacing:.05em}.dt-sec dl{margin:0;display:grid;grid-template-columns:minmax(0,42%) 1fr;gap:5px 12px;font-size:13px}.dt-sec dt{color:var(--fg2)}.dt-sec dd{margin:0;word-break:break-word}' +
    '@media(max-width:700px),(max-height:520px) and (pointer:coarse){.det{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;margin:0}.dt-corpo{display:block;overflow:auto}.dt-gal{border-right:0;border-bottom:1px solid var(--line)}.dt-gal .zi{height:38dvh;min-height:200px;flex:none}.dt-info{overflow:visible}}' +
    /* filtros */
    '.fil{margin:auto;width:min(520px,calc(100vw - 32px));max-height:min(80vh,720px);border-radius:18px}' +
    '.fil-corpo{overflow:auto;padding:14px 18px 20px;display:flex;flex-direction:column;gap:16px;min-height:0}.fil-g{display:flex;flex-direction:column;gap:8px}.fil-g h4{margin:0;font-size:13px;font-weight:700;color:var(--fg2)}.fil-g .ops{display:flex;flex-wrap:wrap;gap:6px}' +
    '@media' + MOBILE + '{.fil{width:100vw;max-width:100vw;margin:auto 0 0;border-radius:18px 18px 0 0;max-height:85dvh;padding-bottom:env(safe-area-inset-bottom)}}' +
    /* telas: vem por \u00faltimo para valer sobre as regras de base */
    '@media(min-width:1600px) and (min-height:900px){.painel{width:500px}}' +
    '@media(max-height:700px){:host{--foto-h:112px}}@media(max-height:650px){:host{--foto-h:96px}.card .corpo{padding:8px 10px 10px;gap:4px}.pag{display:none}.card .atrs .atr:nth-child(n+3){display:none}}@media(max-height:580px){:host{--foto-h:84px}}' +
    '@media' + MOBILE + '{.painel,.painel.max{top:0;right:0;bottom:auto;left:0;width:100vw;max-width:100vw;height:100dvh;max-height:none;border-radius:0;border:0;box-shadow:none}' +
    '.fab{right:14px;bottom:14px}.ib.exp{display:none}:host{--card-w:min(214px,60vw);--foto-h:124px}.card .btn{padding:9px 4px;font-size:12.5px}.cab{padding-top:calc(8px + env(safe-area-inset-top))}' +
    '.comp{padding-bottom:calc(10px + env(safe-area-inset-bottom))}.comp textarea{font-size:max(16px,calc(15px * var(--z)))}.chip button{width:30px;height:30px}}' +
    '@media(max-width:340px){.cards{--n:1}}' +
    '@media(max-height:520px) and (pointer:coarse){.cab p{display:none}.pag{display:none}.seta{top:calc(50% - 18px)}.card{flex-direction:row}.card .foto{width:112px;height:auto;min-height:100%}.card .cmpchk{top:auto;bottom:6px;left:6px;right:auto}.card .foto .lupa{display:none}.card .corpo{padding:8px 10px;gap:4px}.card .atrs{display:none}.card .nome{min-height:0}.comp{padding-top:6px;padding-bottom:6px}.comp textarea{min-height:40px;padding:8px 12px}.comp .env{height:40px}}' +
    /* bot\u00e3o com o mascote, convite e avisos novos */
    '.fab.masc{width:64px;min-width:64px;height:64px;padding:0;border-radius:50%;background:transparent;box-shadow:0 6px 20px rgba(0,0,0,.28)}.fab.masc img{width:100%;height:100%;border-radius:50%;display:block;pointer-events:none}.fab.masc .pt{position:absolute;top:1px;right:1px;width:15px;height:15px;border-radius:50%;background:#e53935;border:2px solid #fff}' +
    '.painel.cm{bottom:96px}' +
    '.conv{position:fixed;right:20px;bottom:96px;z-index:2147483000;width:max-content;max-width:min(300px,calc(100vw - 40px));background:#fff;color:#1b1e22;border:1px solid var(--line);border-radius:16px 16px 4px 16px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:12px 36px 12px 14px;font-size:14px;line-height:1.35;animation:lj-sobe .45s ease-out both}' +
    '.conv .ca{display:block;width:100%;text-align:left;border:0;background:transparent;padding:0;color:inherit;font:inherit;cursor:pointer}.conv .ct{font-weight:800;margin:0 0 2px}.conv .cd{margin:0;color:var(--fg2);font-size:13.5px}' +
    '.conv .cb{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}.conv .cb button{border:1px solid var(--accb);background:var(--accs);color:var(--acct);border-radius:999px;padding:6px 11px;font-size:13px;font-weight:600}.conv .cb button:hover{border-color:var(--acc)}' +
    '.conv .cx{position:absolute;top:4px;right:4px;width:30px;height:30px;border:0;background:transparent;border-radius:50%;font-size:18px;line-height:1;color:var(--fg2)}.conv .cx:hover{background:var(--bg2)}' +
    '.fab.pula{animation:lj-pula 1.1s ease-out 1}' +
    '@keyframes lj-sobe{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes lj-pula{0%,100%{transform:none}25%{transform:translateY(-9px)}45%{transform:none}62%{transform:translateY(-4px)}80%{transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.conv,.fab.pula{animation:none}}' +
    '@media (max-width:520px){.conv{right:12px;bottom:84px;max-width:calc(100vw - 24px)}.fab.masc{width:58px;min-width:58px;height:58px}}' +
    '.preco .vivo{font-size:11.5px;color:var(--fg2);white-space:normal}.preco .vivo.alerta{color:var(--err);font-weight:600}' +
    '.msg.pp div{margin:2px 0}.msg.pp b{font-weight:700}' +
    '.msg .gt{font-weight:800}.dt-sec .gi{border:0;background:transparent;color:var(--acct);font-size:13px;padding:0 4px;cursor:pointer}.dt-sec .gl{display:block;margin-top:4px;padding:6px 8px;border-radius:8px;background:var(--accs);color:var(--fg);font-size:12.5px}' +
    '</style>';

  // ---------- estrutura ----------
  var salvo = lerEstado();
  var fab = h('button', { class: 'fab', type: 'button', 'aria-label': 'Abrir ' + cfg.nome_assistente, 'aria-expanded': 'false', text: (salvo.historico && salvo.historico.length ? T.fab_continuar : T.fab) || 'Ajuda' });
  var painel = h('div', { class: 'painel', role: 'dialog', 'aria-label': cfg.nome_assistente });
  var log = h('div', { class: 'log', 'aria-live': 'polite' });
  var barra = h('div', { class: 'barra' });
  var ta = h('textarea', { rows: '1', placeholder: 'Pergunte sobre um produto\u2026', maxlength: '500', 'aria-label': 'Mensagem', 'aria-autocomplete': 'list', 'aria-controls': 'ac-lista', enterkeyhint: 'send' });
  var ac = h('div', { class: 'ac', id: 'ac-lista', role: 'listbox', 'aria-label': 'Sugest\u00f5es' });
  var btnEnviar = h('button', { type: 'button', class: 'env', 'aria-label': 'Enviar', html: icone('enviar') + '<span>Enviar</span>' });
  var btnCarrinho = h('button', { type: 'button', class: 'ib', 'aria-label': T.menu_carrinho, title: T.menu_carrinho, html: icone('carrinho') });
  var badge = h('span', { class: 'badge', hidden: 'hidden', 'aria-hidden': 'true' });
  btnCarrinho.appendChild(badge);
  var btnExp = h('button', { type: 'button', class: 'ib exp', 'aria-pressed': 'false' });
  var btnMenu = h('button', { type: 'button', class: 'ib', 'aria-label': 'Mais op\u00e7\u00f5es', title: 'Mais op\u00e7\u00f5es', 'aria-haspopup': 'true', 'aria-expanded': 'false', html: icone('menu') });
  var btnFechar = h('button', { type: 'button', class: 'ib', 'aria-label': 'Fechar', title: 'Fechar', html: icone('fechar') });
  var menu = h('div', { class: 'menu', 'aria-label': 'Op\u00e7\u00f5es' });
  // Avatar do topo: o mascote (se a foto n\u00e3o carregar, ficam as iniciais)
  var avCab = h('div', { class: 'av', 'aria-hidden': 'true', text: 'LR' });
  if (cfg.aparencia && cfg.aparencia.mascote_url) {
    var imCab = h('img', { src: cfg.aparencia.mascote_url, alt: '', decoding: 'async', fetchpriority: 'low' });
    imCab.addEventListener('error', function () { avCab.classList.remove('masc'); avCab.textContent = 'LR'; });
    avCab.textContent = ''; avCab.classList.add('masc'); avCab.appendChild(imCab);
  }
  painel.appendChild(h('div', { class: 'cab' }, [
    avCab,
    h('div', { class: 'ti' }, [h('h2', { text: cfg.nome_assistente }), h('p', { text: cfg.loja })]),
    h('div', { class: 'sp' }),
    REC.carrinho ? btnCarrinho : null, btnExp, btnMenu, btnFechar, menu
  ]));
  painel.appendChild(log);
  painel.appendChild(barra);
  painel.appendChild(h('div', { class: 'comp' }, [ac, ta, btnEnviar]));
  var dlg = h('dialog', { class: 'cmp', 'aria-labelledby': 'cmp-titulo' });
  var detDlg = h('dialog', { class: 'det', 'aria-label': 'Detalhes do produto' });
  var filDlg = h('dialog', { class: 'fil', 'aria-label': 'Filtros' });
  raiz.appendChild(fab); raiz.appendChild(painel); raiz.appendChild(dlg); raiz.appendChild(detDlg); raiz.appendChild(filDlg);
  [dlg, detDlg, filDlg].forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });
  document.body.appendChild(host);

  // ---------- estado ----------
  var motor = null, catalogo = null, catalogoVelho = false;
  var estado = { consulta: null, comparar: [], produtoFoco: null, esperandoFrete: null, esperandoPedido: null, carregando: null, mostrados: 0, carrinho: [], historico: [], contextoMostrado: false, ancora: null, foco: null };
  var aberto = false, maximizado = !!salvo.max, zoom = salvo.zoom || 1;
  painel.style.setProperty('--z', zoom);

  function alternar(abrir, auto) {
    aberto = abrir === undefined ? !aberto : abrir;
    painel.classList.toggle('aberto', aberto);
    atualizarFab();
    travarRolagemPagina();
    ajustarViewport();
    gravarEstado({ aberto: aberto });
    if (aberto) {
      if (!auto) ga('chat_aberto');
      fecharConvite(false); clearTimeout(convTimer);
      var cv = lerConv(); if (!cv.abriu) { cv.abriu = true; gravarConv(cv); }
      carregar().then(function () { if (!auto && !mobile()) ta.focus(); });
    }
    else { fecharMenu(); fecharAc(); }
  }
  fab.addEventListener('click', function () { alternar(); });
  btnFechar.addEventListener('click', function () { alternar(false); fab.focus(); });
  // Bot\u00e3o flutuante: "Ajuda" (ou "Continuar conversa") com o chat fechado; aberto, vira um \u00d7 (some no celular e no modo expandido)
  // Bot\u00e3o com a arte do mascote (aparencia.mascote_url); sem arte, ou se ela n\u00e3o carregar, volta ao bot\u00e3o com texto
  var MASCOTE = (cfg.aparencia && cfg.aparencia.mascote_url) || '';
  function atualizarFab() {
    fab.hidden = aberto && (mobile() || maximizado);
    fab.setAttribute('aria-expanded', String(aberto));
    if (aberto) { fab.classList.remove('masc'); fab.classList.add('x'); fab.innerHTML = icone('fechar'); fab.setAttribute('aria-label', 'Fechar ' + cfg.nome_assistente); fab.removeAttribute('title'); return; }
    var tem = estado.historico.length || (!motor && salvo.historico && salvo.historico.length);
    fab.classList.remove('x');
    if (MASCOTE) {
      fab.classList.add('masc'); painel.classList.add('cm');
      fab.innerHTML = '';
      var im = h('img', { src: MASCOTE, alt: '', decoding: 'async', fetchpriority: 'low' });
      im.addEventListener('error', function () { MASCOTE = ''; painel.classList.remove('cm'); atualizarFab(); });
      fab.appendChild(im);
      if (tem) fab.appendChild(h('span', { class: 'pt', 'aria-hidden': 'true' }));
      fab.setAttribute('aria-label', (tem ? (T.fab_continuar || 'Continuar conversa') + ' com ' : 'Abrir ') + cfg.nome_assistente);
      fab.title = txt('fab_titulo', { assistente: cfg.nome_assistente });
      return;
    }
    fab.classList.remove('masc'); fab.removeAttribute('title');
    fab.textContent = (tem ? T.fab_continuar : T.fab) || 'Ajuda';
    fab.setAttribute('aria-label', 'Abrir ' + cfg.nome_assistente);
  }
  // ---------- convite: bal\u00e3o ao lado do bot\u00e3o ----------
  // Na p\u00e1gina do produto ("Precisa de ajuda para comprar?"), na busca do site ("Procurando geladeira?"), para quem volta depois
  // de olhar produtos ("Ainda decidindo?") e um cumprimento geral. Uma vez por p\u00e1gina, no m\u00e1ximo convite.max_por_visita por
  // visita; some ao fechar no \u00d7, ao abrir o chat e depois de convite.some_em_segundos. Os produtos vistos ficam s\u00f3 nesta aba.
  var CONV = cfg.convite || {}, chaveConv = 'assistente_lojao_convite', convEl = null, convTimer = null, convSome = null;
  function lerConv() { try { return JSON.parse(sessionStorage.getItem(chaveConv) || '{}') || {}; } catch (e) { return {}; } }
  function gravarConv(o) { try { sessionStorage.setItem(chaveConv, JSON.stringify(o)); } catch (e) { /* ignora */ } }
  function paginaDeProdutoUrl() { return dentroDoSite ? /^\/produtos\//.test(location.pathname) : !!params.get('referenceId'); }
  function termoBuscaSite() {
    if (dentroDoSite && !/^\/search/.test(location.pathname)) return '';
    // O site usa /search?term=...; a p\u00e1gina de teste aceita ?q=
    var q = String(params.get('term') || params.get('q') || '').replace(/\s+/g, ' ').trim();
    return q.length >= 2 && q.length <= 60 ? q : '';
  }
  function curto(x, n) { x = String(x || ''); if (x.length <= n) return x; var c = x.slice(0, n), i = c.lastIndexOf(' '); return (i > n * 0.6 ? c.slice(0, i) : c) + '\u2026'; }
  function registrarVisto() {
    if (!paginaDeProdutoUrl()) return;
    var c = lerConv(), h1 = document.querySelector('h1');
    var item = { url: location.href, ref: params.get('referenceId') || '', nome: dentroDoSite ? ((h1 && h1.textContent) || document.title || '').replace(/\s+/g, ' ').trim().slice(0, 120) : '' };
    c.vistos = [item].concat((c.vistos || []).filter(function (x) { return x.url !== item.url; })).slice(0, 5);
    gravarConv(c);
  }
  function fecharConvite(porCliente) {
    clearTimeout(convSome);
    if (convEl) { convEl.remove(); convEl = null; }
    if (porCliente) { var c = lerConv(); c.fechado = true; gravarConv(c); }
  }
  function abrirComAcao(fn) {
    fecharConvite(false);
    if (!aberto) alternar(true);
    carregar().then(function () { if (motor && fn) fn(); });
  }
  function mostrarConvite(tipo, titulo, texto, botoes) {
    if (aberto || convEl) return;
    var c = lerConv();
    if (c.fechado || c.abriu || (c.mostrados || 0) >= (CONV.max_por_visita || 2)) return;
    c.mostrados = (c.mostrados || 0) + 1; gravarConv(c);
    var corpo = h('button', { type: 'button', class: 'ca', onclick: function () { ga('convite_clicado', { tipo: tipo, acao: 'balao' }); abrirComAcao(null); } },
      [h('p', { class: 'ct', text: titulo }), texto ? h('p', { class: 'cd', text: texto }) : null]);
    var bts = h('div', { class: 'cb' });
    (botoes || []).forEach(function (b) { bts.appendChild(h('button', { type: 'button', text: b.rotulo, onclick: function () { ga('convite_clicado', { tipo: tipo, acao: b.id }); b.acao(); } })); });
    convEl = h('div', { class: 'conv', role: 'dialog', 'aria-label': titulo }, [corpo, (botoes || []).length ? bts : null,
      h('button', { type: 'button', class: 'cx', 'aria-label': T.convite_fechar || 'Fechar', text: '\u00d7', onclick: function () { ga('convite_fechado', { tipo: tipo }); fecharConvite(true); } })]);
    raiz.appendChild(convEl);
    fab.classList.remove('pula'); void fab.offsetWidth; fab.classList.add('pula');
    ga('convite_mostrado', { tipo: tipo });
    if (CONV.some_em_segundos > 0) convSome = setTimeout(function () { fecharConvite(false); }, CONV.some_em_segundos * 1000);
  }
  function agendarConvite() {
    if (!CONV.ativo || aberto) return;
    var c = lerConv();
    if (c.fechado || c.abriu || (c.mostrados || 0) >= (CONV.max_por_visita || 2)) return;
    var termo = termoBuscaSite(), vistos = (c.vistos || []).filter(function (x) { return x.url !== location.href; }), plano = null;
    function cfgDe(k) { return CONV[k] || {}; }
    if (paginaDeProdutoUrl()) { if (cfgDe('produto').ativo !== false) plano = { seg: cfgDe('produto').segundos || 15, mostrar: conviteProduto }; }
    else if (termo && cfgDe('busca').ativo !== false) plano = { seg: cfgDe('busca').segundos || 8, mostrar: function () { conviteBusca(termo); } };
    else if (vistos.length && cfgDe('retorno').ativo !== false) plano = { seg: cfgDe('retorno').segundos || 10, mostrar: function () { conviteRetorno(vistos[0]); } };
    else if (cfgDe('geral').ativo !== false) plano = { seg: cfgDe('geral').segundos || 20, mostrar: conviteGeral };
    if (!plano) return;
    var falta = plano.seg;
    // conta s\u00f3 o tempo com a aba vis\u00edvel
    (function tique() {
      convTimer = setTimeout(function () {
        if (aberto) return;
        if (document.visibilityState !== 'hidden') falta--;
        if (falta <= 0) plano.mostrar(); else tique();
      }, 1000);
    })();
  }
  function conviteProduto() {
    var bts = [{ id: 'ficha', rotulo: T.convite_ficha, acao: function () { abrirComAcao(function () { var f = estado.produtoFoco; if (f && f.daPagina) mostrarFicha(f.p, f.v); }); } }];
    if (REC.frete) bts.push({ id: 'frete', rotulo: T.convite_frete, acao: function () { abrirComAcao(function () { var f = estado.produtoFoco; if (f && f.daPagina) { bolhaUsuario(T.contexto_frete); pedirFrete(f.p, f.v); } }); } });
    bts.push({ id: 'vendedor', rotulo: T.convite_vendedor, acao: function () { abrirComAcao(function () { var f = estado.produtoFoco; bolhaUsuario(T.convite_vendedor); addMsg('b', T.convite_vendedor_resposta); botaoWhats(f && f.daPagina ? f.p.nome : null); }); } });
    mostrarConvite('produto', T.convite_produto_titulo, REC.frete ? T.convite_produto_texto : T.convite_produto_texto_sem_frete, bts);
  }
  function conviteBusca(termo) {
    mostrarConvite('busca', txt('convite_busca_titulo', { termo: curto(termo, 40) }), T.convite_busca_texto,
      [{ id: 'opcoes', rotulo: T.convite_ver_opcoes, acao: function () { abrirComAcao(function () { enviar(termo); }); } }]);
  }
  function produtoDoVisto(item) {
    var achado = null;
    if (motor) motor.produtos.some(function (p) { return p.v.some(function (v) { var ok = !!item.ref && v.ref === item.ref; if (!ok) { try { ok = new URL(v.url).pathname === new URL(item.url).pathname; } catch (e) { ok = false; } } if (ok) achado = p; return ok; }); });
    return achado;
  }
  function conviteRetorno(item) {
    function mostrar(nome) {
      mostrarConvite('retorno', T.convite_retorno_titulo, txt('convite_retorno_texto', { produto: curto(nome, 60) }), [
        { id: 'ver', rotulo: T.convite_ver_de_novo, acao: function () { fecharConvite(false); location.href = item.url; } },
        { id: 'parecidos', rotulo: T.convite_parecidos, acao: function () { abrirComAcao(function () {
          var p = produtoDoVisto(item); if (!p) return;
          var plural = motor.nomeTipo(p.tipo, true);
          acaoConsulta({ intencao: 'buscar', tipo: p.tipo, filtros: {}, ordenacao: 'relevancia', nao_reconhecidos: [], correcoes: [], texto: plural }, txt('convite_parecidos_bolha', { plural: plural.toLowerCase() }));
        }); } }]);
    }
    if (item.nome) { mostrar(item.nome); return; }
    carregar().then(function () { var p = produtoDoVisto(item); if (p) mostrar(p.nome); });
  }
  function conviteGeral() {
    mostrarConvite('geral', txt('convite_geral_titulo', { assistente: cfg.nome_assistente }), T.convite_geral_texto, [
      { id: 'ofertas', rotulo: T.convite_ofertas, acao: function () { abrirComAcao(function () { enviar(T.convite_ofertas); }); } },
      { id: 'duvida', rotulo: T.convite_duvida, acao: function () { abrirComAcao(function () { if (!mobile()) ta.focus(); }); } }]);
  }

  // Celular: a p\u00e1gina de tr\u00e1s n\u00e3o rola junto com o chat
  var overflowAntes = null;
  function travarRolagemPagina() {
    var de = document.documentElement;
    if (aberto && mobile()) { if (overflowAntes === null) { overflowAntes = de.style.overflow; de.style.overflow = 'hidden'; } }
    else if (overflowAntes !== null) { de.style.overflow = overflowAntes; overflowAntes = null; }
  }
  // Celular com teclado aberto: o chat ocupa s\u00f3 a \u00e1rea vis\u00edvel, para a caixa de texto n\u00e3o ficar atr\u00e1s do teclado
  function ajustarViewport() {
    var vv = window.visualViewport;
    if (!aberto || !mobile() || !vv) { painel.style.height = ''; painel.style.top = ''; return; }
    var noFim = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    painel.style.height = Math.round(vv.height) + 'px';
    painel.style.top = Math.round(vv.offsetTop) + 'px';
    if (noFim) log.scrollTop = log.scrollHeight;
  }
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', ajustarViewport); window.visualViewport.addEventListener('scroll', ajustarViewport); }
  // Tela estreita: texto de ajuda mais curto na caixa de mensagem
  function ajustarPlaceholder() { ta.placeholder = window.innerWidth < 360 ? 'Pergunte aqui\u2026' : 'Pergunte sobre um produto\u2026'; }
  ajustarPlaceholder();
  window.addEventListener('resize', function () { atualizarFab(); travarRolagemPagina(); ajustarViewport(); ajustarPlaceholder(); atualizarCarrosseis(); });

  // Mant\u00e9m na tela o mesmo trecho da conversa quando o layout muda (letra maior, expandir)
  function manterPosicao(fn) {
    var topo = log.getBoundingClientRect().top, ref = null, off = 0;
    for (var i = 0; i < log.children.length; i++) { var r = log.children[i].getBoundingClientRect(); if (r.bottom > topo + 1) { ref = log.children[i]; off = r.top - topo; break; } }
    fn();
    if (ref) log.scrollTop += (ref.getBoundingClientRect().top - topo) - off;
  }

  // Expandir: painel grande com os cards em grade (no celular o chat j\u00e1 ocupa a tela toda)
  function aplicarMax() {
    painel.classList.toggle('max', maximizado);
    btnExp.setAttribute('aria-pressed', String(maximizado));
    btnExp.setAttribute('aria-label', maximizado ? T.reduzir : T.expandir);
    btnExp.title = maximizado ? T.reduzir : T.expandir;
    btnExp.innerHTML = icone(maximizado ? 'reduzir' : 'expandir');
    atualizarFab();
  }
  aplicarMax();
  btnExp.addEventListener('click', function () { manterPosicao(function () { maximizado = !maximizado; aplicarMax(); }); atualizarCarrosseis(); gravarEstado({ max: maximizado }); ga('expandir', { ativo: maximizado }); });

  // Menu: come\u00e7ar de novo, tamanho da letra, carrinho, vendedor
  function fecharMenu() { menu.classList.remove('ab'); btnMenu.setAttribute('aria-expanded', 'false'); }
  function montarMenu() {
    menu.innerHTML = '';
    function item(rot, fn) { menu.appendChild(h('button', { type: 'button', text: rot, onclick: function () { fecharMenu(); fn(); } })); }
    item(T.menu_recomecar, recomecar);
    var pct = h('output', { 'aria-live': 'polite', text: Math.round(zoom * 100) + '%' });
    function passo(d) { mudarZoom(d); pct.textContent = Math.round(zoom * 100) + '%'; }
    menu.appendChild(h('div', { class: 'zr', role: 'group', 'aria-label': T.menu_tamanho_letra }, [
      h('span', { text: T.menu_tamanho_letra }),
      h('button', { type: 'button', 'aria-label': T.menu_letra_menor, title: T.menu_letra_menor, text: 'A\u2212', onclick: function () { passo(-1); } }),
      pct,
      h('button', { type: 'button', 'aria-label': T.menu_letra_maior, title: T.menu_letra_maior, text: 'A+', onclick: function () { passo(1); } })
    ]));
    if (REC.carrinho) item(T.menu_carrinho, irCarrinho);
    if (cfg.whatsapp && cfg.whatsapp.numero) {
      menu.appendChild(h('hr'));
      item(T.menu_vendedor, function () { ga('whatsapp', { origem: 'menu' }); window.open(linkWhats(estado.consulta && motor ? motor.descreverPedido(estado.consulta) : null), '_blank', 'noopener'); });
    }
  }
  btnMenu.addEventListener('click', function (e) {
    e.stopPropagation();
    if (menu.classList.contains('ab')) { fecharMenu(); return; }
    montarMenu(); menu.classList.add('ab'); btnMenu.setAttribute('aria-expanded', 'true');
    var primeiro = menu.querySelector('button'); if (primeiro) primeiro.focus();
  });
  raiz.addEventListener('click', function (e) { if (menu.classList.contains('ab') && !menu.contains(e.target) && e.target !== btnMenu) fecharMenu(); });
  painel.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('ab')) { fecharMenu(); btnMenu.focus(); }
    else if (ac.classList.contains('ab')) fecharAc();
  });
  function mudarZoom(d) {
    var passos = [0.9, 1, 1.15, 1.3, 1.5];
    var i = passos.indexOf(zoom); if (i < 0) i = 1;
    zoom = passos[Math.max(0, Math.min(passos.length - 1, i + d))];
    manterPosicao(function () { painel.style.setProperty('--z', zoom); });
    gravarEstado({ zoom: zoom });
    ga('tamanho_letra', { zoom: zoom });
  }

  btnCarrinho.addEventListener('click', irCarrinho);
  function irCarrinho() {
    ga('ver_carrinho');
    if (!dentroDoSite && REC.simular_carrinho) {
      var itens = estado.carrinho.map(function (i) { return i.nome; });
      novaResposta(null);
      addMsg('b nota', itens.length ? txt('carrinho_simulado_itens', { itens: itens.join('; ') }) : T.carrinho_simulado);
      return;
    }
    abrirLink(dentroDoSite ? '/cart' : cfg.site + '/cart');
  }
  // O n\u00famero s\u00f3 aparece no teste local (carrinho simulado). No site, o carrinho real pode ter outros itens,
  // ent\u00e3o o chat n\u00e3o mostra uma contagem que pode divergir da loja.
  function atualizarBadge() {
    var n = estado.carrinho.length, mostrar = n > 0 && !dentroDoSite;
    badge.hidden = !mostrar; badge.textContent = n;
    btnCarrinho.setAttribute('aria-label', T.menu_carrinho + (mostrar ? ' (' + n + ')' : ''));
  }

  // ---------- cat\u00e1logo ----------
  // Dentro do site: o chat l\u00ea o feed de produtos do pr\u00f3prio site (cfg.catalogo.feed) e monta o cat\u00e1logo aqui mesmo
  // (widget/catalogo.js, as mesmas regras do gerador em Python). O resultado fica guardado no navegador por
  // cfg.catalogo.cache_minutos, para as pr\u00f3ximas p\u00e1ginas n\u00e3o baixarem de novo. Fora do site (teste local), usa o
  // catalog.json gerado pelo Python (cfg.catalogo.url).
  var chaveCatalogo = 'assistente_lojao_catalogo', promessaCatalogo = null;
  function usaFeed() { return dentroDoSite && cfg.catalogo.feed && window.CatalogoLoja; }
  function catalogoGuardado() {
    try {
      var g = JSON.parse(localStorage.getItem(chaveCatalogo) || 'null');
      if (g && g.versao === D.versao && Date.now() - g.t < (cfg.catalogo.cache_minutos || 60) * 60e3 && g.c && g.c.produtos) return g.c;
    } catch (e) { /* sem storage ou guardado ileg\u00edvel */ }
    return null;
  }
  function guardarCatalogo(c) {
    try { localStorage.setItem(chaveCatalogo, JSON.stringify({ versao: D.versao, t: Date.now(), c: c })); }
    catch (e) { try { localStorage.removeItem(chaveCatalogo); } catch (e2) { /* ignora */ } }
  }
  function obterCatalogo() {
    if (promessaCatalogo) return promessaCatalogo;
    if (usaFeed()) {
      var g = catalogoGuardado();
      if (g) return (promessaCatalogo = Promise.resolve(g));
      promessaCatalogo = fetch(cfg.catalogo.feed, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('feed ' + r.status); return r.text(); }).then(function (xml) {
        var c = window.CatalogoLoja.montarDoXml(xml, D);
        guardarCatalogo(c);
        return c;
      });
    } else {
      var url = cfg.catalogo.url;
      if (!/^https?:/.test(url)) url = new URL(url, scriptUrl).href;
      promessaCatalogo = fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    }
    promessaCatalogo.catch(function () { promessaCatalogo = null; });
    return promessaCatalogo;
  }
  // Baixa o cat\u00e1logo em segundo plano alguns segundos depois de a p\u00e1gina abrir: quando o cliente abre o chat, j\u00e1 est\u00e1 pronto
  function preCarregarCatalogo() {
    if (!usaFeed() || catalogoGuardado()) return;
    var ir = function () { obterCatalogo().catch(function () { /* tenta de novo quando o chat abrir */ }); };
    setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(ir, { timeout: 4000 }); else ir(); }, (cfg.catalogo.pre_carregar_seg || 3) * 1000);
  }

  function carregar() {
    if (motor) return Promise.resolve();
    if (estado.carregando) return estado.carregando;
    var p = h('div', { class: 'pensando', text: 'Carregando cat\u00e1logo\u2026' });
    log.appendChild(p);
    estado.carregando = obterCatalogo().then(function (c) {
      catalogo = c;
      (estado.avisoFalha || []).forEach(function (n) { if (n && n.parentNode) n.remove(); }); estado.avisoFalha = null;
      motor = MotorAssistente.criar({ catalogo: c, taxonomia: D.taxonomia, sinonimos: D.sinonimos, textos: T, config: cfg, faq: D.faq, destaques: D.destaques, cidades: D.cidades_cep, glossario: D.glossario });
      var idade = (Date.now() - Date.parse(c.gerado_em)) / 36e5;
      catalogoVelho = isNaN(idade) || idade > cfg.catalogo.idade_maxima_horas;
      p.remove();
      detectarProdutoDaPagina();
      if (!restaurar()) saudar(naPaginaDeProduto());
      mostrarContextoProduto();
      retomarPedidos();
    }).catch(function (err) {
      p.remove();
      if (!motor) {
        // Nova tentativa que falhou de novo: troca o aviso anterior em vez de repetir
        (estado.avisoFalha || []).forEach(function (n) { if (n && n.parentNode) n.remove(); });
        var antes = log.children.length;
        addMsg('e', T.catalogo_falhou); botaoWhats(null);
        estado.avisoFalha = [].slice.call(log.children, antes);
      }
      estado.carregando = null;
      try { console.warn('[assistente]', err); } catch (e) { /* ignora */ }
    });
    return estado.carregando;
  }

  // ---------- render ----------
  // Cada resposta tem uma \u00e2ncora (a pergunta do cliente) e um foco (a fileira de produtos).
  // A rolagem mostra a resposta a partir da pergunta, mas sempre com os produtos INTEIROS na tela:
  // se n\u00e3o couber tudo, a frase sobe e os cards ficam completos.
  function novaResposta(ancora) { estado.ancora = ancora || null; estado.foco = null; }
  function rolar() {
    var a = estado.ancora && estado.ancora.isConnected ? estado.ancora : null;
    var f = estado.foco && estado.foco.isConnected ? estado.foco : null;
    var lr = log.getBoundingClientRect(), st = log.scrollTop;
    function pos(el, fim) { var r = el.getBoundingClientRect(); return st + (fim ? r.bottom : r.top) - lr.top; }
    var maxScroll = log.scrollHeight - log.clientHeight;
    var alvo = maxScroll;
    if (a) { var topo = pos(a) - 8; if (log.scrollHeight - topo > log.clientHeight) alvo = topo; }
    if (f) {
      var minimo = pos(f, true) + 10 - log.clientHeight, maximo = pos(f) - 10;
      if (alvo < minimo) alvo = minimo;
      if (alvo > maximo) alvo = maximo;
    }
    log.scrollTop = Math.max(0, Math.min(alvo, maxScroll));
  }
  // "bom dia, quero uma geladeira": a primeira fala da resposta come\u00e7a com o mesmo cumprimento ("Bom dia! Encontrei...")
  var prefixo = '';
  function comPrefixo(texto) { var p = prefixo; prefixo = ''; return p ? p + ' ' + texto : texto; }
  function addMsg(cls, texto) { var d = h('div', { class: 'msg ' + cls, text: cls === 'b' ? comPrefixo(texto) : texto }); log.appendChild(d); rolar(); return d; }
  function bolhaUsuario(texto) { novaResposta(null); estado.ancora = addMsg('u', texto); return estado.ancora; }
  function addSec(titulo) { log.appendChild(h('div', { class: 'sec', text: titulo })); }
  function addSugs(lista) {
    if (!lista || !lista.length) return null;
    var row = h('div', { class: 'sugs' });
    lista.forEach(function (s) {
      var b = h('button', { type: 'button', class: 'sug' + (s.classe ? ' ' + s.classe : '') });
      if (s.icone) b.innerHTML = icone(s.icone);
      b.appendChild(document.createTextNode(s.rotulo));
      b.addEventListener('click', function () { if (!s.manter) row.remove(); s.acao(b); });
      row.appendChild(b);
    });
    log.appendChild(row); rolar();
    return row;
  }
  // Bot\u00f5es de a\u00e7\u00e3o ficam s\u00f3 na \u00faltima resposta (os cards e textos continuam no hist\u00f3rico)
  function limparSugs() { log.querySelectorAll('.sugs,.fb,.faixa').forEach(function (n) { n.remove(); }); fecharAc(); }
  // Busca do pr\u00f3prio site: o par\u00e2metro \u00e9 "term" (/search?term=cama); "q" o site ignora e mostra outra lista
  function urlBuscaSite(termo) { return utm(cfg.site + '/search?term=' + encodeURIComponent(termo)); }
  // Resposta que manda falar com algu\u00e9m da loja ganha o bot\u00e3o do WhatsApp
  var RX_FALAR_COM = /vendedor|atendiment|atendente/i;
  function linkWhats(pedido, msgPronta) {
    var msg = msgPronta || (pedido ? txt('whatsapp_msg', { loja: cfg.loja, pedido: pedido }) : txt('whatsapp_msg_generica', { loja: cfg.loja }));
    return 'https://wa.me/' + cfg.whatsapp.numero + '?text=' + encodeURIComponent(msg);
  }
  function botaoWhats(pedido, msgPronta) {
    if (!cfg.whatsapp || !cfg.whatsapp.numero) return;
    var a = h('a', { class: 'sug wa', href: linkWhats(pedido, msgPronta), target: '_blank', rel: 'noopener', text: T.whatsapp_botao, onclick: function () { ga('whatsapp', { pedido: anonimizar(pedido || '') }); } });
    log.appendChild(h('div', { class: 'sugs' }, [a])); rolar();
  }

  // Frase curta do resultado + filtros aplicados (cada um com \u00d7) + "Limpar filtros"
  function semRotulo(c) { return txt('sem_filtro', { filtro: c.rotulo }); }
  function addCabecalho(q, texto) {
    var box = h('div', { class: 'rh' }, [h('p', { class: 'rt', text: comPrefixo(texto) })]);
    var cs = motor.chips(q).filter(function (c) { return c.chave !== 'tipo'; });
    if (cs.length) {
      var row = h('div', { class: 'chips', role: 'group', 'aria-label': T.entendi });
      cs.forEach(function (c) {
        var ch = h('span', { class: 'chip', text: c.rotulo });
        var rot = txt('remover_filtro', { filtro: c.rotulo });
        ch.appendChild(h('button', { type: 'button', 'aria-label': rot, title: rot, text: '\u00d7', onclick: function () { removerFiltro(q, c); } }));
        row.appendChild(ch);
      });
      if (q.tipo && cs.length >= 2) row.appendChild(h('button', { type: 'button', class: 'limpa', text: T.limpar_filtros, onclick: function () {
        var nq = derivar(q); nq.filtros = {}; nq.rotulos = {}; nq.vinculos = {};
        ga('limpar_filtros'); acaoConsulta(nq, T.limpar_filtros);
      } }));
      box.appendChild(row);
    }
    log.appendChild(box); rolar();
    return box;
  }
  function semFiltro(q, c) {
    var nq = derivar(q);
    if (c.chave === 'tipo') { nq.tipo = null; nq.filtros = {}; nq.rotulos = {}; nq.vinculos = {}; return nq; }
    (c.junto || [c.chave]).forEach(function (k) { delete nq.filtros[k]; if (nq.rotulos) delete nq.rotulos[k]; if (nq.vinculos) delete nq.vinculos[k]; });
    return nq;
  }
  function removerFiltro(q, c) {
    var nq = semFiltro(q, c);
    ga('remover_filtro', { filtro: c.chave });
    if (!nq.tipo && !Object.keys(nq.filtros).length && !(nq.palavras_nome && nq.palavras_nome.length)) { limparSugs(); bolhaUsuario(semRotulo(c)); saudar(); return; }
    acaoConsulta(nq, semRotulo(c));
  }
  // Bot\u00f5es "Ver sem X (n)": s\u00f3 os que levam a mais produtos do que j\u00e1 temos
  function sugestoesSemFiltro(q, minimo) {
    var out = [];
    motor.chips(q).forEach(function (c) {
      if (c.chave === 'tipo') return;
      var nq = semFiltro(q, c), tot = motor.buscar(nq).total_exatos;
      if (tot > minimo) out.push({ rotulo: txt('ver_sem', { filtro: c.rotulo, n: tot }), acao: function () { ga('ver_sem', { filtro: c.chave, n: tot }); acaoConsulta(nq, semRotulo(c)); } });
    });
    return out;
  }

  // ---------- refinar: op\u00e7\u00f5es com a quantidade de produtos (ex.: "2 ou 3 portas (8)", "Escova secadora (2)") ----------
  function aplicarOpcao(q, g, op, fechar) {
    var nq = derivar(q);
    Object.keys(op.filtros || {}).forEach(function (k) { nq.filtros[k] = op.filtros[k]; });
    motor.aplicarRotulo(nq, op);
    ga('refinar', { grupo: g.chave, opcao: op.rotulo, n: op.n });
    if (fechar) fechar();
    acaoConsulta(nq, op.rotulo);
  }
  function botaoOpcao(q, g, op, fechar) {
    return h('button', { type: 'button', class: 'rch', 'aria-label': op.rotulo + ', ' + op.n + (op.n === 1 ? ' produto' : ' produtos'), onclick: function () { aplicarOpcao(q, g, op, fechar); } },
      [op.rotulo + ' ', h('span', { class: 'n', text: '(' + op.n + ')' })]);
  }
  // Uma linha s\u00f3, acima dos produtos: a pergunta principal da categoria (rola para o lado se n\u00e3o couber)
  function addFaixa(q, g, r, grupos) {
    var ops = h('div', { class: 'fops' }), LIM = 6;
    var lista = g.opcoes.length > LIM ? g.opcoes.slice(0, LIM - 1) : g.opcoes;
    lista.forEach(function (op) { ops.appendChild(botaoOpcao(q, g, op)); });
    if (g.opcoes.length > lista.length) ops.appendChild(h('button', { type: 'button', class: 'rch mais', text: '+' + (g.opcoes.length - lista.length) + ' op\u00e7\u00f5es', onclick: function () { abrirFiltros(q, r, grupos); } }));
    var faixa = h('div', { class: 'faixa', role: 'group', 'aria-label': g.titulo }, [h('span', { class: 'ft', text: g.titulo }), ops]);
    log.appendChild(faixa); rolar();
    return faixa;
  }
  // Todos os filtros e a ordena\u00e7\u00e3o numa janela (n\u00e3o empurra os produtos da conversa)
  function abrirFiltros(q, r, grupos) {
    filDlg.innerHTML = '';
    var plural = q.tipo ? motor.nomeTipo(q.tipo, true).toLowerCase() : 'produtos';
    function fechar() { filDlg.close(); }
    filDlg.appendChild(h('div', { class: 'jc' }, [
      h('div', { style: 'flex:1;min-width:0' }, [h('h3', { text: 'Filtrar ' + r.exatos.length + ' ' + plural }), h('p', { text: 'Cada op\u00e7\u00e3o mostra quantos produtos sobram.' })]),
      h('button', { type: 'button', class: 'dx', 'aria-label': 'Fechar filtros', html: icone('fechar'), onclick: fechar })
    ]));
    var corpo = h('div', { class: 'fil-corpo' });
    grupos.forEach(function (g) {
      var ops = h('div', { class: 'ops' });
      g.opcoes.forEach(function (op) { ops.appendChild(botaoOpcao(q, g, op, fechar)); });
      corpo.appendChild(h('div', { class: 'fil-g' }, [h('h4', { text: g.titulo }), ops]));
    });
    if (q.intencao !== 'ofertas' && q.intencao !== 'mais_vendidos') {
      var ord = h('div', { class: 'ops' });
      [['relevancia', 'Relev\u00e2ncia'], ['menor_preco', T.ordenar_menor_preco], ['maior_desconto', T.ordenar_maior_desconto]].forEach(function (o) {
        var ativa = (q.ordenacao || 'relevancia') === o[0];
        ord.appendChild(h('button', { type: 'button', class: 'rch', 'aria-pressed': String(ativa), text: o[1], onclick: function () {
          if (ativa) { fechar(); return; }
          var nq = derivar(q); nq.ordenacao = o[0];
          ga('ordenar', { ordem: o[0] });
          fechar(); acaoConsulta(nq, T.ordenar + ' ' + o[1].toLowerCase());
        } }));
      });
      corpo.appendChild(h('div', { class: 'fil-g' }, [h('h4', { text: T.ordenar.replace(/:$/, '') }), ord]));
    }
    filDlg.appendChild(corpo);
    filDlg.showModal();
    ga('filtros_abertos', { grupos: grupos.length });
  }

  // ---------- detalhes do produto (foto ampliada, cores, caracter\u00edsticas e ficha t\u00e9cnica) ----------
  function abrirDetalhes(p, vIni, op) {
    op = op || {};
    var v = vIni || p.v[0], escolheu = p.v.length === 1 || !!op.escolheu;
    focarProduto(p, v);
    detDlg.innerHTML = '';
    function fechar() { detDlg.close(); }
    // galeria: uma foto por cor
    var fotos = [];
    p.v.forEach(function (x) { if (x.foto && !fotos.some(function (f) { return f.src === x.foto; })) fotos.push({ src: x.foto, v: x }); });
    var img = h('img', { src: v.foto || (fotos[0] && fotos[0].src) || '', alt: p.nome });
    var area = h('div', { class: 'zi', title: 'Toque para aproximar' }, [img]);
    area.addEventListener('click', function (e) {
      var perto = area.classList.toggle('perto');
      if (perto) { var r = area.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height; requestAnimationFrame(function () { area.scrollLeft = fx * area.scrollWidth - r.width / 2; area.scrollTop = fy * area.scrollHeight - r.height / 2; }); }
    });
    var thumbs = h('div', { class: 'zth' });
    function marcarThumb() { thumbs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-src') === img.getAttribute('src'))); }); }
    if (fotos.length > 1) fotos.forEach(function (f) {
      thumbs.appendChild(h('button', { type: 'button', 'data-src': f.src, 'aria-label': 'Foto' + (f.v.cor ? ' ' + f.v.cor : ''), title: f.v.cor || '', onclick: function () { escolherVariante(f.v); } }, [h('img', { src: f.src, alt: '' })]));
    });
    var gal = h('div', { class: 'dt-gal' }, [area, h('p', { class: 'zd', text: 'Toque na foto para aproximar.' }), fotos.length > 1 ? thumbs : null]);
    // informa\u00e7\u00f5es
    var info = h('div', { class: 'dt-info' });
    if (op.motivo) info.appendChild(h('span', { class: 'motivo', text: op.motivo }));
    var preco = h('div', { class: 'preco' });
    info.appendChild(preco);
    var aviso = h('div', { class: 'escolha', hidden: 'hidden', text: T.escolha_cor });
    var vars = null;
    if (p.v.length > 1) {
      vars = h('div', { class: 'vars', role: 'group', 'aria-label': 'Cores', style: 'flex-wrap:wrap' });
      p.v.forEach(function (vv) { vars.appendChild(h('button', { type: 'button', class: 'var', 'data-sku': vv.sku, text: rotuloVar(vv), onclick: function () { escolherVariante(vv); } })); });
      info.appendChild(h('div', {}, [h('div', { class: 'dt-sec' }, [h('h4', { text: 'Cor' })]), aviso, vars]));
    }
    var acoes = h('div', { class: 'dt-acoes' });
    var btnCar = REC.carrinho ? h('button', { type: 'button', class: 'btn p', text: T.adicionar_carrinho }) : null;
    var ver = h('a', { class: 'btn', href: utm(v.url), text: T.ver_produto });
    ver.addEventListener('click', function (e) { ga('ver_produto', { sku: v.sku, origem: 'detalhes' }); abrirLink(utm(v.url), e); });
    if (btnCar) btnCar.addEventListener('click', function () {
      if (!escolheu) { aviso.hidden = false; vars.classList.add('alerta'); var b0 = vars.querySelector('.var'); if (b0) b0.focus(); return; }
      fechar(); adicionarCarrinho(p, v, null);
    });
    if (btnCar) acoes.appendChild(btnCar);
    acoes.appendChild(ver);
    if (REC.comparar) {
      var cb = h('input', { type: 'checkbox', 'data-cmp': p.id });
      cb.checked = estado.comparar.some(function (x) { return x.id === p.id; });
      cb.addEventListener('change', function () { marcarComparar(p, cb.checked); sincronizarChecks(p.id, cb.checked); });
      acoes.appendChild(h('label', { class: 'cmpchk' }, [cb, 'Comparar com outros']));
    }
    info.appendChild(acoes);
    if (op.diferenca) info.appendChild(h('div', { class: 'dif', text: T.diferenca_prefixo + ' ' + op.diferenca }));
    var atrs = motor.atributosVisiveis(p);
    if (atrs.length || p.marca) {
      var dl = h('dl');
      if (p.marca) { dl.appendChild(h('dt', { text: 'Marca' })); dl.appendChild(h('dd', { text: p.marca })); }
      atrs.forEach(function (a) { dl.appendChild(h('dt', { text: a.rotulo })); dl.appendChild(ddComGlossario(a.rotulo, a.valor)); });
      info.appendChild(h('div', { class: 'dt-sec' }, [h('h4', { text: 'Caracter\u00edsticas' }), dl]));
    }
    var secFicha = null;
    if ((p.ficha || []).length) {
      var dlf = h('dl');
      p.ficha.forEach(function (par) { dlf.appendChild(h('dt', { text: par[0] })); dlf.appendChild(ddComGlossario(par[0], par[1])); });
      secFicha = h('div', { class: 'dt-sec' }, [h('h4', { text: T.ver_ficha }), dlf]);
      info.appendChild(secFicha);
    }
    function escolherVariante(vv) {
      v = vv; escolheu = true; aviso.hidden = true; if (vars) vars.classList.remove('alerta');
      if (vv.foto) { img.src = vv.foto; area.classList.remove('perto'); }
      atualizar();
      conferirPreco(vv, function (r) { aplicarPrecoVivo(vv, r); if (vv === v) atualizar(); });
      if (op.sync) op.sync(vv);
    }
    function atualizar() {
      preco.innerHTML = '';
      if (catalogoVelho && !v._vivo) preco.appendChild(h('div', { class: 'parc', text: T.catalogo_velho }));
      else {
        if (v.desc >= 3) preco.appendChild(h('div', {}, [h('span', { class: 'de', text: 'De ' + brl(v.de) }), ' ', h('span', { class: 'selo', style: 'position:static;font-size:11px;padding:1px 6px', text: txt('desconto_selo', { pct: v.desc }) })]));
        preco.appendChild(h('div', { class: 'pix', html: brl(v.pix) + ' <small>' + T.pix + '</small>' }));
        var pc = fmtParcelas(v); if (pc) preco.appendChild(h('div', { class: 'parc', text: pc, style: 'white-space:normal' }));
      }
      if (vars) vars.querySelectorAll('.var').forEach(function (b) { var s = b.getAttribute('data-sku') === v.sku && escolheu; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', String(s)); });
      ver.href = utm(v.url);
      if (btnCar) btnCar.hidden = !podeCarrinho(v) || !!v._indisp;
      marcarThumb();
    }
    atualizar();
    var vAberta = v;
    conferirPreco(v, function (r) { aplicarPrecoVivo(vAberta, r); if (vAberta === v) atualizar(); });
    detDlg.appendChild(h('div', { class: 'jc' }, [h('h3', { text: p.nome }), h('button', { type: 'button', class: 'dx', 'aria-label': 'Fechar detalhes', html: icone('fechar'), onclick: fechar })]));
    detDlg.appendChild(h('div', { class: 'dt-corpo' }, [gal, info]));
    detDlg.showModal();
    if (op.ficha && secFicha) secFicha.scrollIntoView({ block: 'start' });
    ga('detalhes', { sku: v.sku });
  }

  // ---------- pre\u00e7o conferido na p\u00e1gina do produto (s\u00f3 dentro do site) ----------
  // O cat\u00e1logo \u00e9 refeito a cada hora a partir do feed. Dentro do site, o chat confere o pre\u00e7o de cada card na pr\u00f3pria p\u00e1gina
  // do produto (a mesma que o cliente abre; ~35 KB cada, 2 por vez, guardada por 10 minutos) e mostra o valor de agora.
  var precoVivo = { cache: {}, fila: [], ativos: 0 };
  // L\u00ea a \u00e1rea de pre\u00e7o da p\u00e1gina: referenceId (tem de ser a cor pedida), "De" riscado, pre\u00e7o no Pix e parcelas
  function lerPrecoDaPagina(html, ref) {
    var mRef = /id="referenceId"\s+value="([^"]*)"/.exec(html);
    if (!mRef || (ref && mRef[1] !== ref)) return null;
    var i = html.indexOf('product-container__price-container');
    var bloco = i >= 0 ? html.slice(i, i + 4000) : '';
    function num(x) { return x ? parseFloat(x.replace(/\./g, '').replace(',', '.')) : null; }
    var RS = 'R\\$(?:&nbsp;|\\s|\\u00a0)*([\\d.]+,\\d{2})';
    var de = new RegExp('product-container__oldprice[^>]*>\\s*' + RS).exec(bloco);
    var pix = new RegExp('product-container__price"[^>]*>\\s*<h4>\\s*' + RS).exec(bloco);
    var parc = new RegExp('at[\u00e9e]\\s+(\\d+)x\\s+de\\s+' + RS).exec(bloco);
    if (!pix) return i >= 0 && /indispon[i\u00ed]vel|esgotad|avise-me/i.test(html.slice(Math.max(0, i - 2000), i + 6000)) ? { indisponivel: true } : null;
    var pp = num(pix[1]);
    return { pix: pp, de: de ? num(de[1]) : pp, parc: parc ? [parseInt(parc[1], 10), num(parc[2])] : [1, pp] };
  }
  function precoNaPropriaPagina(v) {
    try {
      var inp = document.getElementById('referenceId'), box = document.querySelector('.product-container__price-container');
      if (inp && box && inp.value === v.ref) return lerPrecoDaPagina('<input type="hidden" id="referenceId" value="' + v.ref + '" />' + box.outerHTML, v.ref);
    } catch (e) { /* ignora */ }
    return null;
  }
  function conferirPreco(v, cb) {
    if (!dentroDoSite || !REC.preco_ao_vivo || !v || !v.url) return;
    var c = precoVivo.cache[v.sku];
    if (c && Date.now() - c.t < 10 * 60e3) { if (c.r) cb(c.r); return; }
    var local = precoNaPropriaPagina(v);
    if (local) { precoVivo.cache[v.sku] = { t: Date.now(), r: local }; cb(local); return; }
    precoVivo.fila.push({ v: v, cb: cb });
    processarPrecos();
  }
  function processarPrecos() {
    while (precoVivo.ativos < 2 && precoVivo.fila.length) {
      var it = precoVivo.fila.shift(), c = precoVivo.cache[it.v.sku];
      if (c && Date.now() - c.t < 10 * 60e3) { if (c.r) it.cb(c.r); continue; }
      precoVivo.ativos++;
      (function (it) {
        var u = it.v.url;
        try { var x = new URL(it.v.url); u = x.pathname + x.search; } catch (e) { /* usa o endere\u00e7o inteiro */ }
        fetch(u, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (html) {
          var r = html ? lerPrecoDaPagina(html, it.v.ref) : null;
          precoVivo.cache[it.v.sku] = { t: Date.now(), r: r };
          if (r) it.cb(r);
        }).catch(function () { /* fica o pre\u00e7o do cat\u00e1logo */ }).then(function () { precoVivo.ativos--; processarPrecos(); });
      })(it);
    }
  }
  // Grava o pre\u00e7o lido na variante (vale para o resto da conversa, inclusive filtros) e diz se mudou
  function aplicarPrecoVivo(v, r) {
    if (r.indisponivel) { if (!v._indisp) ga('indisponivel_agora', { sku: v.sku }); v._indisp = true; return true; }
    var mudou = Math.abs(r.pix - v.pix) > 0.009 || Math.abs(r.de - v.de) > 0.009 || r.parc[0] !== v.parc[0] || Math.abs(r.parc[1] - v.parc[1]) > 0.009;
    if (mudou) {
      ga('preco_atualizado', { sku: v.sku, antes: v.pix, agora: r.pix });
      v.pix = r.pix; v.de = r.de; v.parc = r.parc; v.desc = r.de > r.pix ? Math.round(100 * (1 - r.pix / r.de)) : 0;
    }
    v._vivo = Date.now();
    return mudou;
  }

  // ---------- gloss\u00e1rio: explica\u00e7\u00f5es aprovadas pela loja (dados/glossario.md) ----------
  function addMsgTermo(titulo, texto) {
    var d = h('div', { class: 'msg b' }, [h('span', { class: 'gt', text: titulo + ': ' }), texto]);
    log.appendChild(d); rolar(); return d;
  }
  function responderGlossario(q) {
    var g = q.glossario || {}, termos = g.termos || [], respondidos = termos.filter(function (x) { return x.resposta; });
    ga('glossario', { termos: termos.map(function (x) { return x.termo; }).join(', ').slice(0, 100), diferenca: g.dif ? g.dif.titulo : '', respondido: !!((g.dif && g.dif.resposta) || respondidos.length) });
    if (g.dif && g.dif.resposta) addMsgTermo(g.dif.titulo, g.dif.resposta);
    else if (respondidos.length) respondidos.forEach(function (x) { addMsgTermo(x.termo, x.resposta); });
    else {
      var nomes = g.dif ? g.dif.titulo : termos.map(function (x) { return x.termo; }).join(', ');
      addMsg('b', txt('glossario_sem_resposta', { termo: nomes }));
      botaoWhats(null);
      return;
    }
    // Bot\u00e3o para ver os produtos que t\u00eam essa caracter\u00edstica (s\u00f3 se a busca entende o termo e acha produtos)
    var sugs = [];
    (g.dif ? [] : respondidos.slice(0, 1)).forEach(function (x) {
      var nomeTermo = x.termo.replace(/\(.*?\)/g, '').trim();
      (x.tipos_nomes || []).slice(0, 2).forEach(function (nomeTipo) {
        var id = Object.keys(catalogo.tipos).filter(function (k) { return catalogo.tipos[k].nome === nomeTipo; })[0];
        if (!id) return;
        var texto, rotulo, tq = motor.entender(nomeTermo, {});
        if (tq.intencao === 'buscar' && tq.tipo === id && !Object.keys(tq.filtros || {}).length && !(tq.nao_reconhecidos || []).length) {
          // O termo \u00e9 o pr\u00f3prio produto ("o que \u00e9 air fryer?"): oferece ver esses produtos
          texto = nomeTermo;
          rotulo = txt('convite_parecidos_bolha', { plural: catalogo.tipos[id].plural.toLowerCase() });
        } else {
          // O termo \u00e9 uma caracter\u00edstica ("inverter"): s\u00f3 se a busca entende e vira filtro
          texto = catalogo.tipos[id].nome.replace(/\(.*?\)/g, '').trim() + ' ' + nomeTermo;
          tq = motor.entender(texto, {});
          if (tq.intencao !== 'buscar' || tq.tipo !== id || (tq.nao_reconhecidos || []).length || !Object.keys(tq.filtros || {}).length) return;
          rotulo = txt('glossario_ver_produtos', { plural: catalogo.tipos[id].plural.toLowerCase(), termo: nomeTermo });
        }
        if (!motor.buscar(tq).total_exatos) return;
        if (sugs.some(function (s0) { return s0.rotulo === rotulo; })) return;
        sugs.push({ rotulo: rotulo, acao: function () { tq.texto = texto; acaoConsulta(tq, rotulo); } });
      });
    });
    addSugs(sugs);
  }
  // Linha da ficha com termo explicado no gloss\u00e1rio: um "i" mostra a explica\u00e7\u00e3o ali mesmo
  function ddComGlossario(rotulo, valor) {
    var dd = h('dd', { text: valor });
    if (!motor || !motor.acharGlossario) return dd;
    var termos = motor.acharGlossario(rotulo + ' ' + valor, true);
    if (!termos.length) return dd;
    var caixa = null;
    var bt = h('button', { type: 'button', class: 'gi', 'aria-label': txt('glossario_o_que_e', { termo: termos[0].termo }), title: txt('glossario_o_que_e', { termo: termos[0].termo }), text: '\u24d8', onclick: function () {
      if (caixa) { caixa.remove(); caixa = null; return; }
      caixa = h('span', { class: 'gl' }, termos.map(function (x) { return h('span', {}, [h('b', { text: x.termo + ': ' }), x.resposta + ' ']); }));
      dd.appendChild(caixa);
      ga('glossario_ficha', { termo: termos[0].termo });
    } });
    dd.appendChild(document.createTextNode(' '));
    dd.appendChild(bt);
    return dd;
  }

  // ---------- pergunta sobre o produto da conversa ("ele \u00e9 inverter?", "qual a voltagem?") ----------
  // O produto \u00e9 o que o cliente abriu, p\u00f4s no carrinho ou pediu frete depois da \u00faltima lista; sen\u00e3o, os da \u00faltima lista.
  function focarProduto(p, v) { estado.focoConversa = { p: p, v: v, t: Date.now() }; }
  function botaoWhatsPergunta(p, pergunta) { botaoWhats(null, txt('whatsapp_msg_pergunta', { loja: cfg.loja, produto: p.nome, pergunta: pergunta })); }
  function responderPerguntaProduto(q) {
    var pg = q.pergunta, itens = motor.alvosDaPergunta(estado), pergunta = (q.texto || '').trim();
    ga('pergunta_produto', { modo: pg.modo, campo: pg.campo || '', produtos: itens.length });
    if (!itens.length) {
      if (pg.refino) { responderBusca(pg.refino); return; }
      addMsg('b', T.pp_sem_produto); return;
    }
    var plural = estado.consulta && estado.consulta.tipo ? motor.nomeTipo(estado.consulta.tipo, true).toLowerCase() : T.pp_opcoes;
    if (pg.modo === 'valor') {
      if (itens.length > 3) {
        var conta = {}, ordem = [], semInfo = 0;
        itens.forEach(function (it) {
          var vs = motor.responderPergunta(it.p, it.v, pg).valores || [];
          if (!vs.length) { semInfo++; return; }
          var k = vs[0].valor; if (!(k in conta)) { conta[k] = 0; ordem.push(k); } conta[k]++;
        });
        if (ordem.length && ordem.length <= 6) {
          ordem.sort(function (a, b) { return conta[b] - conta[a]; });
          addMsg('b', txt('pp_valor_resumo', { rotulo: pg.rotulo.charAt(0).toUpperCase() + pg.rotulo.slice(1), n: itens.length, plural: plural,
            valores: ordem.map(function (k) { return k + ' (' + conta[k] + ')'; }).join(', ') + (semInfo ? '; ' + txt('pp_sem_info', { n: semInfo }) : '') }));
          return;
        }
      }
      var lista = itens.slice(0, 4), faltou = false, linhas = [];
      lista.forEach(function (it) {
        var vals = motor.responderPergunta(it.p, it.v, pg).valores || [];
        var txtV = vals.map(function (x) { return x.rotulo + ': ' + x.valor; }).join('; ');
        if (!txtV) faltou = true;
        linhas.push({ it: it, txt: txtV });
      });
      if (lista.length === 1) {
        var l0 = linhas[0];
        if (l0.txt) { addMsg('b', l0.txt + '.'); addMsg('b nota', curto(l0.it.p.nome, 90)); }
        else if (pg.campo === 'garantia') { responderFaq({ faq: 'garantia', texto: pergunta }); return; }
        else { addMsg('b', txt('pp_valor_ni', { rotulo: pg.rotulo })); botaoWhatsPergunta(l0.it.p, pergunta); return; }
      } else {
        addMsg('b', txt('pp_valor_varios', { rotulo: pg.rotulo.charAt(0).toUpperCase() + pg.rotulo.slice(1), plural: plural }));
        var caixa = h('div', { class: 'msg b pp' }, linhas.map(function (l) { return h('div', {}, [h('b', { text: curto(l.it.p.nome, 60) + ': ' }), l.txt || T.pp_item_ni]); }));
        log.appendChild(caixa); rolar();
        if (itens.length > lista.length) addMsg('b nota', txt('pp_e_mais', { n: itens.length - lista.length }));
        if (faltou && pg.campo === 'garantia') { responderFaq({ faq: 'garantia', texto: pergunta }); return; }
      }
      return;
    }
    // sim ou n\u00e3o ("ele \u00e9 inverter?")
    var carac = pg.carac || pg.termo || '';
    if (itens.length > 3) {
      if (pg.refino) { responderBusca(pg.refino); return; }
      var sim = itens.filter(function (it) { return motor.responderPergunta(it.p, it.v, pg).res === 'sim'; });
      if (sim.length) {
        addMsg('b', txt('pp_muitos_sim', { n: itens.length, plural: plural, k: sim.length, verbo: (sim.length > 1 ? motor.VERBO_PLURAL[pg.verbo] : pg.verbo) || pg.verbo, carac: carac }));
        addCards(sim.slice(0, 6).map(function (it) { return { p: it.p, av: { v: it.v } }; }), { semComparar: true });
      } else addMsg('b', txt('pp_muitos_nenhum', { n: itens.length, plural: plural, verbo: pg.verbo, carac: carac }));
      return;
    }
    var resps = itens.map(function (it) { return { it: it, r: motor.responderPergunta(it.p, it.v, pg) }; });
    var algumNi = resps.some(function (x) { return x.r.res === 'ni'; }), algumNao = resps.some(function (x) { return x.r.res === 'nao'; });
    if (resps.length === 1) {
      var x = resps[0], chave = x.r.res === 'sim' ? 'pp_sim' : x.r.res === 'nao' ? 'pp_nao' : 'pp_ni';
      if (x.r.res === 'ni' && /garantia/.test(MotorAssistente.norm(carac))) { responderFaq({ faq: 'garantia', texto: pergunta }); return; }
      addMsg('b', txt(chave, { verbo: pg.verbo, carac: carac }));
      addMsg('b nota', curto(x.it.p.nome, 90) + (x.r.evid ? ' \u00b7 ' + x.r.evid : ''));
    } else {
      addMsg('b', txt('pp_varios', { carac: carac }));
      var cx = h('div', { class: 'msg b pp' }, resps.map(function (y) {
        var res = y.r.res === 'sim' ? T.pp_item_sim : y.r.res === 'nao' ? T.pp_item_nao : T.pp_item_ni;
        return h('div', {}, [h('b', { text: curto(y.it.p.nome, 60) + ': ' }), res + (y.r.evid && y.r.res !== 'ni' ? ' (' + y.r.evid + ')' : '')]);
      }));
      log.appendChild(cx); rolar();
    }
    // N\u00e3o tem ou n\u00e3o informa: oferece os que t\u00eam (se a loja tiver) e o vendedor
    var sugs = [];
    if ((algumNao || algumNi) && pg.refino) {
      var rr = motor.buscar(pg.refino);
      if (rr.total_exatos > 0) {
        var rot = txt('pp_ver_com', { plural: plural, carac: carac });
        sugs.push({ rotulo: rot, acao: function () { acaoConsulta(pg.refino, rot); } });
      }
    }
    addSugs(sugs);
    if (algumNi) botaoWhatsPergunta(resps[0].it.p, pergunta);
  }

  // ---------- card de produto ----------
  // opcoes.filtros = o que o cliente pediu (destaca atributos e define a cor); opcoes.varianteDefinida = cor j\u00e1 escolhida
  function podeCarrinho(v) {
    if (!REC.carrinho) return false;
    if (!dentroDoSite) return !!REC.simular_carrinho;
    return !!(loja.productId(v) || v.url);
  }
  function card(item, opcoes) {
    opcoes = opcoes || {};
    var p = item.p, v = item.av ? item.av.v : p.v[0];
    var pedidos = opcoes.filtros || {};
    // A cor s\u00f3 conta como escolhida se o cliente pediu e a variante mostrada \u00e9 dessa cor
    var escolheu = p.v.length === 1 || !!opcoes.varianteDefinida || !!(pedidos.cor && item.av && item.av.estados && item.av.estados.cor === 'ok');
    var el = h('div', { class: 'card' });
    var foto = h('button', { type: 'button', class: 'foto', 'aria-label': 'Ver detalhes e fotos: ' + p.nome, title: T.foto_ampliar });
    var img = v.foto ? h('img', { src: v.foto, alt: '', loading: 'lazy', decoding: 'async' }) : null;
    if (img) foto.appendChild(img);
    var selo = h('span', { class: 'selo' });
    foto.appendChild(selo);
    foto.appendChild(h('span', { class: 'lupa', 'aria-hidden': 'true', html: icone('lupa') }));
    function detalhes() { abrirDetalhes(p, v, { escolheu: escolheu, motivo: item.motivo, diferenca: item.diferenca, sync: function (vv) { selecionar(vv); } }); }
    foto.addEventListener('click', detalhes);
    el.appendChild(foto);
    if (REC.comparar && !opcoes.semComparar) {
      var cb = h('input', { type: 'checkbox', 'data-cmp': p.id });
      if (estado.comparar.some(function (x) { return x.id === p.id; })) cb.checked = true;
      cb.addEventListener('change', function () { marcarComparar(p, cb.checked); sincronizarChecks(p.id, cb.checked); });
      el.appendChild(h('label', { class: 'cmpchk', title: 'Comparar' }, [cb, 'Comparar']));
    }
    var corpo = h('div', { class: 'corpo' });
    if (item.motivo) corpo.appendChild(h('span', { class: 'motivo', text: item.motivo }));
    corpo.appendChild(h('button', { type: 'button', class: 'nome', title: p.nome, text: p.nome, onclick: detalhes }));
    var preco = h('div', { class: 'preco' });
    corpo.appendChild(preco);
    var atrs = h('div', { class: 'atrs' });
    // Verde s\u00f3 no que foi pedido E atende (numa alternativa, o atributo que n\u00e3o bate fica neutro)
    var visiveis = motor.atributosVisiveis(p), filtroDoAtr = {};
    Object.keys(pedidos).forEach(function (k) { var at = motor.atributoDoFiltro ? motor.atributoDoFiltro(k) : k; if (k.indexOf('nao_') !== 0) filtroDoAtr[at] = filtroDoAtr[at] || k; });
    visiveis = visiveis.filter(function (a) { return filtroDoAtr[a.chave]; }).concat(visiveis.filter(function (a) { return !filtroDoAtr[a.chave]; })).slice(0, 3);
    visiveis.forEach(function (a) {
      var kf = filtroDoAtr[a.chave];
      var est = kf && item.av && item.av.estados ? item.av.estados[kf] : undefined;
      var ok = !!kf && (est === undefined || est === 'ok');
      atrs.appendChild(h('span', { class: 'atr' + (ok ? ' ok' : ''), text: a.rotulo + ': ' + a.valor }));
    });
    if (p.a.voltagem === 'Bivolt' && pedidos.voltagem && pedidos.voltagem !== 'Bivolt') atrs.insertBefore(h('span', { class: 'atr ok', text: T.atende_bivolt }), atrs.firstChild);
    if (atrs.childNodes.length) corpo.appendChild(atrs);
    var vars = null, avisoCor = null;
    if (p.v.length > 1) {
      avisoCor = h('div', { class: 'escolha', hidden: 'hidden', text: T.escolha_cor });
      vars = h('div', { class: 'vars', role: 'group', 'aria-label': 'Cores' });
      var mostrar = p.v.length > 3 ? p.v.filter(function (vv) { return vv === v; }).concat(p.v.filter(function (vv) { return vv !== v; })).slice(0, 2) : p.v;
      mostrar.forEach(function (vv) {
        vars.appendChild(h('button', { type: 'button', class: 'var' + (vv === v ? ' sel' : ''), 'aria-pressed': String(vv === v), 'data-sku': vv.sku, text: rotuloVar(vv), onclick: function () { selecionar(vv); } }));
      });
      if (p.v.length > mostrar.length) vars.appendChild(h('button', { type: 'button', class: 'var mais', text: '+' + (p.v.length - mostrar.length) + ' cores', 'aria-label': 'Ver todas as ' + p.v.length + ' cores', onclick: detalhes }));
      corpo.appendChild(avisoCor);
      corpo.appendChild(vars);
    }
    if (item.diferenca) corpo.appendChild(h('div', { class: 'dif', text: T.diferenca_prefixo + ' ' + item.diferenca }));
    var acoes = h('div', { class: 'acoes' });
    var btnCar = REC.carrinho ? h('button', { type: 'button', class: 'btn p', text: T.adicionar_curto || T.adicionar_carrinho, title: T.adicionar_carrinho, 'aria-label': T.adicionar_carrinho + ': ' + p.nome }) : null;
    var ver = h('a', { class: 'btn', href: utm(v.url), text: T.ver_produto });
    ver.addEventListener('click', function (e) { ga('ver_produto', { sku: v.sku }); abrirLink(utm(v.url), e); });
    if (btnCar) btnCar.addEventListener('click', function () {
      if (!escolheu) {
        avisoCor.hidden = false; vars.classList.add('alerta');
        var b0 = vars.querySelector('.var'); if (b0) b0.focus();
        avisoCor.scrollIntoView({ block: 'nearest' });
        return;
      }
      adicionarCarrinho(p, v, btnCar);
    });
    function selecionar(vv) {
      v = vv; escolheu = true;
      if (avisoCor) avisoCor.hidden = true;
      if (vars) { vars.classList.remove('alerta'); vars.querySelectorAll('.var').forEach(function (x) { var s = x.getAttribute('data-sku') === vv.sku; x.classList.toggle('sel', s); x.setAttribute('aria-pressed', String(s)); }); }
      if (img && vv.foto) img.src = vv.foto;
      atualizar();
      conferir(vv);
    }
    // Pre\u00e7o, selo de desconto e links sempre da variante selecionada
    function atualizar() {
      var velho = catalogoVelho && !v._vivo;
      selo.hidden = !(v.desc >= 3 && !velho);
      selo.textContent = txt('desconto_selo', { pct: v.desc });
      preco.innerHTML = '';
      if (velho) preco.appendChild(h('div', { class: 'parc', text: T.catalogo_velho, style: 'white-space:normal' }));
      else {
        if (v.desc >= 3) preco.appendChild(h('div', { class: 'de', text: 'De ' + brl(v.de) }));
        preco.appendChild(h('div', { class: 'pix', html: brl(v.pix) + ' <small>' + T.pix + '</small>' }));
        var pc = fmtParcelas(v); if (pc) preco.appendChild(h('div', { class: 'parc', text: pc, title: pc }));
      }
      ver.href = utm(v.url);
      var pode = !!btnCar && podeCarrinho(v) && !v._indisp;
      if (btnCar) btnCar.hidden = !pode;
      ver.className = 'btn' + (pode ? '' : ' p');
      acoes.className = 'acoes' + (pode ? '' : ' um');
    }
    // Dentro do site: confere o pre\u00e7o na p\u00e1gina do produto; se mudou, mostra o novo e avisa se saiu do que o cliente pediu
    function conferir(vv) {
      conferirPreco(vv, function (r) {
        if (vv !== v) return;
        var mudou = aplicarPrecoVivo(vv, r);
        atualizar();
        var aviso = null;
        if (vv._indisp) aviso = { t: T.indisponivel_agora, alerta: true };
        else if (mudou) {
          if (pedidos.preco_max !== undefined && vv.pix > pedidos.preco_max + 0.009) aviso = { t: txt('preco_mudou_acima', { valor: brl(vv.pix), limite: brl(pedidos.preco_max) }), alerta: true };
          else if (pedidos.preco_min !== undefined && vv.pix < pedidos.preco_min - 0.009) aviso = { t: txt('preco_mudou_abaixo', { valor: brl(vv.pix), limite: brl(pedidos.preco_min) }), alerta: true };
          else aviso = { t: T.preco_atualizado, alerta: false };
        }
        if (aviso) preco.appendChild(h('div', { class: 'vivo' + (aviso.alerta ? ' alerta' : ''), text: aviso.t }));
      });
    }
    atualizar();
    conferir(v);
    if (btnCar) acoes.appendChild(btnCar);
    acoes.appendChild(ver);
    if (REC.frete) acoes.appendChild(h('button', { type: 'button', class: 'btn', style: 'grid-column:1/-1', text: T.calcular_frete, onclick: function () { pedirFrete(p, v); } }));
    corpo.appendChild(acoes);
    el.appendChild(corpo);
    return el;
  }
  // A fileira de cards \u00e9 o foco da resposta: a rolagem garante que ela apare\u00e7a inteira
  // Carrossel: mostra sempre cards inteiros (2 por vez; 1 em tela muito estreita), com setas e "1\u20132 de 4"
  function addCards(itens, opcoes) {
    if (!itens || !itens.length) return null;
    var row = h('div', { class: 'cards', role: 'list' });
    itens.forEach(function (it) { var c = card(it, opcoes); c.setAttribute('role', 'listitem'); row.appendChild(c); });
    var ant = h('button', { type: 'button', class: 'seta ant', 'aria-label': 'Produtos anteriores', html: icone('esq') });
    var prox = h('button', { type: 'button', class: 'seta prox', 'aria-label': 'Pr\u00f3ximos produtos', html: icone('dir') });
    var pag = h('div', { class: 'pag', 'aria-live': 'polite' });
    var carr = h('div', { class: 'carr' }, [row, ant, prox, pag]);
    function larguraCard() { var c = row.querySelector('.card'); return c ? c.getBoundingClientRect().width + 10 : row.clientWidth; }
    function porVez() { return Math.max(1, Math.round((row.clientWidth + 10) / larguraCard())); }
    function atualizar() {
      var total = row.children.length, n = porVez(), w = larguraCard();
      var ini = Math.min(total - 1, Math.round(row.scrollLeft / w));
      ant.hidden = maximizado || row.scrollLeft <= 2;
      prox.hidden = maximizado || row.scrollLeft >= row.scrollWidth - row.clientWidth - 2;
      pag.hidden = maximizado || total <= n;
      pag.textContent = (ini + 1) + (n > 1 ? '\u2013' + Math.min(total, ini + n) : '') + ' de ' + total;
    }
    // Setas avan\u00e7am uma "p\u00e1gina" inteira (1\u20132 -> 3\u20134); o arraste no celular continua parando card a card
    function irPara(i) {
      i = Math.max(0, Math.min(i, row.children.length - porVez()));
      row.scrollTo({ left: larguraCard() * i, behavior: 'smooth' }); setTimeout(atualizar, 400);
    }
    function primeiro() { return Math.round(row.scrollLeft / larguraCard()); }
    ant.addEventListener('click', function () { irPara(primeiro() - porVez()); });
    prox.addEventListener('click', function () { irPara(primeiro() + porVez()); });
    var t = null;
    row.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(atualizar, 60); }, { passive: true });
    row._atualizar = atualizar;
    row._irPara = irPara;
    log.appendChild(carr);
    estado.foco = carr;
    rolar();
    atualizar();
    return row;
  }
  function atualizarCarrosseis() { log.querySelectorAll('.cards').forEach(function (r) { if (r._atualizar) r._atualizar(); }); }

  // "Essa resposta ajudou?" \u2014 vira evento no GA4 para a revis\u00e3o semanal
  function addAvaliacao(q, nExatos) {
    if (!REC.avaliacao) return;
    var row = h('div', { class: 'fb' }, [h('span', { text: T.avaliacao_pergunta })]);
    function votar(util) {
      var pedido = anonimizar(motor.descreverPedido(q));
      ga('avaliacao', { util: util, pedido: pedido, exatos: nExatos });
      if (util) { row.innerHTML = ''; row.appendChild(h('span', { text: T.avaliacao_obrigado })); return; }
      row.remove();
      novaResposta(null);
      addMsg('b', T.avaliacao_motivo);
      addSugs((T.avaliacao_motivos || []).map(function (m) { return { rotulo: m, acao: function () { ga('avaliacao_motivo', { motivo: m, pedido: pedido }); addMsg('b', T.avaliacao_obrigado); botaoWhats(motor.descreverPedido(q)); } }; }));
    }
    row.appendChild(h('button', { type: 'button', class: 'ib', 'aria-label': 'Sim, ajudou', title: 'Sim, ajudou', html: icone('joia'), onclick: function () { votar(true); } }));
    row.appendChild(h('button', { type: 'button', class: 'ib', 'aria-label': 'N\u00e3o ajudou', title: 'N\u00e3o ajudou', html: icone('naojoia'), onclick: function () { votar(false); } }));
    log.appendChild(row); rolar();
  }

  // ---------- fluxo da conversa ----------
  // Na p\u00e1gina de produto, os atalhos d\u00e3o lugar \u00e0s sugest\u00f5es sobre o produto (mostrarContextoProduto)
  function naPaginaDeProduto() { return !!(estado.produtoFoco && estado.produtoFoco.daPagina); }
  // ---------- hora: per\u00edodo do dia no fuso da loja (config fuso_horario; padr\u00e3o Fortaleza), n\u00e3o no rel\u00f3gio de quem visita ----------
  function horaLoja() {
    try {
      var partes = new Intl.DateTimeFormat('pt-BR', { timeZone: cfg.fuso_horario || 'America/Fortaleza', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      for (var i = 0; i < partes.length; i++) if (partes[i].type === 'hour') return parseInt(partes[i].value, 10) % 24;
    } catch (e) { /* navegador sem suporte a fuso: Fortaleza \u00e9 UTC-3 o ano todo */ }
    return (new Date().getUTCHours() + 21) % 24;
  }
  function periodoAgora() { var hr = horaLoja(); return hr >= 5 && hr < 12 ? 'bom dia' : hr >= 12 && hr < 18 ? 'boa tarde' : 'boa noite'; }

  function saudar(semAtalhos) {
    estado.consulta = null;
    addMsg('b', txt('saudacao', { assistente: cfg.nome_assistente, loja: cfg.loja, cumprimento: (T.cumprimento_periodo || {})[periodoAgora()] || 'Ol\u00e1!' }));
    if (catalogoVelho) log.appendChild(h('div', { class: 'aviso', text: T.catalogo_velho }));
    if (!semAtalhos) addSugs((T.atalhos_iniciais || []).map(function (a) { return { rotulo: a, acao: function () { enviar(a); } }; }));
  }
  function recomecar() {
    limparSugs();
    log.innerHTML = '';
    estado.consulta = null; estado.historico = []; estado.mostrados = 0; estado.contextoMostrado = false; estado.esperandoFrete = null; estado.esperandoPedido = null;
    novaResposta(null);
    estado.comparar.forEach(function (p) { sincronizarChecks(p.id, false); }); estado.comparar = []; atualizarBarra();
    gravarEstado({ historico: [] });
    atualizarFab();
    ga('recomecar');
    saudar(naPaginaDeProduto()); mostrarContextoProduto();
  }
  function registrar(entrada) {
    if (restaurando) return;
    estado.historico.push(entrada);
    if (estado.historico.length > 20) estado.historico = estado.historico.slice(-20);
    gravarEstado({ historico: estado.historico });
    atualizarFab();
  }

  function enviar(texto) {
    texto = String(texto || '').trim();
    if (!texto) return;
    // Mensagem enviada antes do cat\u00e1logo chegar: espera carregar e responde; se falhar, devolve o texto ao campo (nada se perde)
    if (!motor) {
      if (estado.pendente) return;
      estado.pendente = texto; ta.value = ''; autosize(); fecharAc();
      carregar().then(function () {
        var t = estado.pendente; estado.pendente = null;
        if (!t) return;
        if (motor) enviar(t); else { ta.value = t; autosize(); }
      });
      return;
    }
    limparSugs();
    bolhaUsuario(texto);
    ta.value = ''; autosize();
    if (estado.esperandoPedido) { ga('mensagem', { texto: '[numero do pedido]' }); receberNumeroPedido(texto); return; }
    ga('mensagem', { texto: anonimizar(texto) });
    if (estado.esperandoFrete) { var ef = estado.esperandoFrete; estado.esperandoFrete = null; calcularFrete(ef.p, ef.v, texto); return; }
    var q = motor.entender(texto, estado);
    estado.ambiguo = q.candidatos && q.palavra_ambigua ? { palavra: q.palavra_ambigua, tipos: q.candidatos.map(function (c) { return c.tipo; }) } : null;
    // frete e compara\u00e7\u00e3o n\u00e3o s\u00e3o repetidos ao reabrir a conversa em outra p\u00e1gina
    if (q.intencao !== 'frete' && q.intencao !== 'comparar') registrar({ t: 'm', x: texto });
    tratar(q);
  }
  // A\u00e7\u00e3o de bot\u00e3o que j\u00e1 vem com a consulta pronta (refinar, tirar filtro, escolher tipo, sugest\u00e3o do campo...)
  function acaoConsulta(q, rotulo) {
    limparSugs();
    if (rotulo) bolhaUsuario(rotulo); else novaResposta(null);
    registrar({ t: 'q', q: q, r: rotulo || '' });
    responderBusca(q);
  }

  // ---------- conversa: cumprimento, "tudo bem?", obrigado, tchau, risada, "\u00e9 rob\u00f4?" ----------
  // O assistente cumprimenta pelo hor\u00e1rio da loja (Fortaleza), mesmo que o cliente erre ou esteja em outro fuso:
  // "boa tarde" \u00e0s 9h -> "Bom dia!"; "oi" -> "Oi, bom dia!". At\u00e9 11h59 bom dia, at\u00e9 17h59 boa tarde, depois boa noite.
  function cumprimentoTexto(chave) {
    var agora = periodoAgora();
    if (chave === 'ola') return txt('cumprimento_ola', { periodo: agora });
    if (chave && chave !== 'oi' && (T.cumprimento_periodo || {})[agora]) return T.cumprimento_periodo[agora];
    return txt('cumprimento_oi', { periodo: agora });
  }
  function responderConversa(q) {
    var comPeriodo = q.cumprimento && q.cumprimento !== 'oi' && q.cumprimento !== 'ola'; // "obrigada, boa noite"
    var vars = { assistente: cfg.nome_assistente, loja: cfg.loja, cumprimento: cumprimentoTexto(q.cumprimento), periodo: (T.periodo_tenha || {})[periodoAgora()] || '' };
    var noMeio = !!estado.consulta, inicio = !noMeio && !naPaginaDeProduto();
    ga('conversa', { tipo: q.intencao });
    switch (q.intencao) {
      case 'saudacao':
        addMsg('b', txt(noMeio ? 'saudacao_meio' : (q.tudo_bem ? 'saudacao_tudo_bem' : 'saudacao_resposta'), vars));
        if (catalogoVelho && inicio) log.appendChild(h('div', { class: 'aviso', text: T.catalogo_velho }));
        break;
      case 'agradecimento': addMsg('b', comPeriodo && vars.periodo ? txt('agradecimento_periodo', vars) : txt('agradecimento')); return;
      case 'despedida': addMsg('b', vars.periodo ? txt('despedida_periodo', vars) : txt('despedida')); return;
      case 'confirmacao': addMsg('b', txt('confirmacao')); return;
      case 'risada': addMsg('b', txt('risada')); break;
      case 'presenca': addMsg('b', txt('presenca', vars)); break;
      case 'sobre_bot': addMsg('b', txt('sobre_bot', vars)); botaoWhats(estado.consulta ? motor.descreverPedido(estado.consulta) : null); return;
    }
    if (inicio) addSugs((T.atalhos_iniciais || []).map(function (a) { return { rotulo: a, acao: function () { enviar(a); } }; }));
  }
  var CONVERSA = ['saudacao', 'agradecimento', 'despedida', 'confirmacao', 'risada', 'presenca', 'sobre_bot'];

  function tratar(q) {
    if (CONVERSA.indexOf(q.intencao) >= 0) { responderConversa(q); return; }
    prefixo = q.cumprimento ? cumprimentoTexto(q.cumprimento) : '';
    try { tratarPedido(q); } finally { prefixo = ''; }
  }
  function tratarPedido(q) {
    switch (q.intencao) {
      case 'vazio': return;
      case 'atendente': addMsg('b', 'Claro! Toque no bot\u00e3o abaixo para falar com um vendedor.'); botaoWhats(estado.consulta ? motor.descreverPedido(estado.consulta) : null); return;
      case 'faq': responderFaq(q); return;
      case 'glossario': responderGlossario(q); return;
      case 'suporte': iniciarSuporte(q); return;
      case 'sobre_resultados': sobreResultados(q); return;
      case 'pergunta_produto': responderPerguntaProduto(q); return;
      case 'frete': tratarFrete(q); return;
      case 'comparar':
        if (estado.comparar.length >= 2) { mostrarComparacao(); return; }
        addMsg('b', T.comparar); return;
      case 'carrinho':
        if (q.tipo || q.candidatos || (q.palavras_nome && q.palavras_nome.length)) break;
        addMsg('b', REC.carrinho ? 'Para adicionar, toque em "' + T.adicionar_carrinho + '" no card do produto que voc\u00ea quer.' : 'Toque em "' + T.ver_produto + '" no card e adicione ao carrinho pela p\u00e1gina do produto.');
        if (REC.carrinho) addSugs([{ rotulo: T.carrinho_ir, classe: 'p', acao: irCarrinho }]);
        return;
    }
    // "minha tv quebrou", "quero trocar meu sof\u00e1": pergunta se \u00e9 ajuda com a compra ou se quer ver produtos
    if (q.suporte_possivel && q.tipo) {
      var plural = motor.nomeTipo(q.tipo, true).toLowerCase();
      addMsg('b', txt('suporte_ou_compra', { plural: plural }));
      ga('suporte_ou_compra', { tipo: q.tipo });
      addSugs([
        { rotulo: T.suporte_ajuda_comprado, acao: function () { bolhaUsuario(T.suporte_ajuda_comprado); iniciarSuporte({ assunto: q.suporte_possivel, relato: q.texto, pedido: '' }); } },
        { rotulo: txt('suporte_ver_opcoes', { plural: plural }), acao: function () { var nq = copiar(q); nq.suporte_possivel = null; nq.faq = null; acaoConsulta(nq, txt('suporte_ver_opcoes', { plural: plural })); } }
      ]);
      return;
    }
    if (q.candidatos) {
      addMsg('b', T.ambiguo);
      ga('ambiguo', { palavra: q.palavra_ambigua });
      addSugs(q.candidatos.map(function (c) { return { rotulo: c.rotulo, acao: function () { var nq = copiar(q); nq.tipo = c.tipo; nq.candidatos = null; nq.intencao = 'buscar'; acaoConsulta(nq, c.rotulo); } }; }));
      return;
    }
    if (q.numero_ambiguo && q.tipo) {
      var nn = q.numero_ambiguo, comPreco = copiar(q), semNumero = copiar(q);
      comPreco.numero_ambiguo = null; comPreco.filtros.preco_max = nn; semNumero.numero_ambiguo = null;
      var qtd = motor.buscar(comPreco).total_exatos;
      addMsg('b', txt('numero_preco', { n: brl(nn).replace(',00', '') }));
      ga('numero_ambiguo', { tipo: q.tipo, n: nn });
      addSugs([
        { rotulo: txt('numero_sim_preco', { n: brl(nn).replace(',00', ''), qtd: qtd }), acao: function () { acaoConsulta(comPreco, 'at\u00e9 ' + brl(nn)); } },
        { rotulo: txt('numero_ignorar', { plural: motor.nomeTipo(q.tipo, true).toLowerCase() }), acao: function () { acaoConsulta(semNumero, txt('numero_ignorar', { plural: motor.nomeTipo(q.tipo, true).toLowerCase() })); } }
      ]);
      return;
    }
    if (q.numero_ambiguo && !q.tipo && !Object.keys(q.filtros).length) {
      var n = q.numero_ambiguo;
      addMsg('b', 'O n\u00famero ' + n + ' \u00e9 o qu\u00ea?');
      addSugs([
        { rotulo: n + ' polegadas (TV)', acao: function () { acaoConsulta(Object.assign(copiar(q), { tipo: 'smart_tv', filtros: { tela_pol: n }, intencao: 'buscar' }), n + ' polegadas'); } },
        { rotulo: 'at\u00e9 ' + brl(n), acao: function () { acaoConsulta(Object.assign(copiar(q), { filtros: { preco_max: n }, intencao: 'ofertas', ordenacao: 'maior_desconto' }), 'at\u00e9 ' + brl(n)); } }
      ]);
      return;
    }
    responderBusca(q);
  }

  // Corre\u00e7\u00e3o de digita\u00e7\u00e3o: corrige sozinho e avisa o que foi corrigido (Baymard), com a palavra como o cliente escreveu
  function palavraOriginal(texto, w) {
    var toks = String(texto || '').split(/[\s,.;:!?()"]+/);
    for (var i = 0; i < toks.length; i++) if (MotorAssistente.norm(toks[i]).replace(/[^a-z0-9]/g, '') === w) return toks[i];
    return w;
  }
  function msgCorrecao(q) {
    if (!q.correcoes || !q.correcoes.length) return;
    var originais = q.correcoes.map(function (c) { return palavraOriginal(q.texto, c[0]); });
    var partes = txt('correcao', { corrigido: '\u0001', original: originais.join('", "') }).split('\u0001');
    var d = h('div', { class: 'msg b nota' });
    d.appendChild(document.createTextNode(partes[0]));
    d.appendChild(h('b', { text: motor.descreverPedido(q) }));
    d.appendChild(document.createTextNode(partes[1] || ''));
    log.appendChild(d); rolar();
    ga('correcao', { de: originais.join(' '), para: q.correcoes.map(function (c) { return c[1]; }).join(' ') });
  }

  // Resposta de busca, enxuta e com o produto em primeiro lugar:
  // frase curta + filtros \u2192 (pergunta principal numa linha) \u2192 produtos \u2192 mais op\u00e7\u00f5es \u2192 avalia\u00e7\u00e3o
  function responderBusca(q) {
    var temAlgo = q.tipo || (q.palavras_nome && q.palavras_nome.length) || q.intencao === 'ofertas' || q.intencao === 'mais_vendidos' || q.ordenacao !== 'relevancia' || (q.filtros && q.filtros.marca);
    if (!temAlgo) { naoEntendi(q); return; }
    var r = motor.buscar(q);
    estado.consulta = q; estado.tBusca = Date.now();
    if (q.faq) {
      var f = motor.responderFaq(q.faq);
      if (f && f.resposta) { addMsg('b', f.resposta); if (f.loja && RX_FALAR_COM.test(f.resposta)) botaoWhats(null, txt('whatsapp_msg_duvida', { loja: cfg.loja, duvida: f.titulo })); }
    }
    if (q.guia && q.guia.resposta) { addMsgTermo(txt('guia_titulo', { nome: q.guia.titulo }), q.guia.resposta); ga('guia', { tipo: q.tipo }); }
    msgCorrecao(q);
    if (q.nao_reconhecidos && q.nao_reconhecidos.length && q.tipo) addMsg('b nota', txt('nao_entendi_parte', { palavras: '"' + q.nao_reconhecidos.join('", "') + '"' }));
    ga('busca', { tipo: q.tipo || '', exatos: r.total_exatos, filtros: Object.keys(q.filtros || {}).join(',') });
    var pedido = motor.descreverPedido(q);
    if (r.exatos.length) {
      var plural = q.tipo ? motor.nomeTipo(q.tipo, true).toLowerCase() : 'produtos', nome = q.tipo ? motor.nomeTipo(q.tipo, false).toLowerCase() : 'produto';
      var frase;
      if (q.intencao === 'mais_vendidos' && !r.ranking_vendas) frase = T.mais_vendidos_sem_dados;
      else if (q.intencao === 'ofertas' || q.intencao === 'mais_vendidos') frase = txt('ofertas');
      else if (q.ordenacao === 'menor_preco') frase = txt('menor_preco');
      else if (r.modo === 'nome' && !q.tipo) frase = txt('exatos_nome', { n: r.exatos.length, palavras: q.palavras_nome.join(' ') });
      else frase = r.exatos.length === 1 ? txt('exato_um', { nome: nome }) : txt('exatos', { n: r.exatos.length, plural: plural });
      addCabecalho(q, frase);
      var porPagina = RES.exatos_por_pagina || 4;
      if (maximizado && !mobile()) porPagina = Math.max(porPagina, 8);
      var grupos = motor.refinamentos(q, r);
      // Muitos resultados: a pergunta principal (ex.: "Quantas portas?") numa linha s\u00f3, acima dos produtos
      if (r.exatos.length > porPagina && grupos.length) addFaixa(q, grupos[0], r, grupos);
      var linha = addCards(r.exatos.slice(0, porPagina), { filtros: q.filtros });
      estado.mostrados = Math.min(r.exatos.length, porPagina);
      var sugs = [];
      if (r.exatos.length > porPagina) {
        var de = porPagina;
        sugs.push({ rotulo: txt('exatos_mais', { n: Math.min(porPagina, r.exatos.length - de) }), manter: true, acao: function (b) {
          var novos = r.exatos.slice(de, de + porPagina), primeiro = null, inicio = de;
          novos.forEach(function (it) { var c = card(it, { filtros: q.filtros }); c.setAttribute('role', 'listitem'); if (!primeiro) primeiro = c; linha.appendChild(c); });
          de += novos.length; estado.mostrados = de;
          ga('mostrar_mais', { n: novos.length });
          if (maximizado) { if (primeiro) primeiro.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
          else if (linha._irPara) linha._irPara(inicio);
          if (de < r.exatos.length) b.textContent = txt('exatos_mais', { n: Math.min(porPagina, r.exatos.length - de) }); else b.remove();
        } });
      }
      var temOrdem = r.exatos.length >= 3 && q.intencao !== 'ofertas' && q.intencao !== 'mais_vendidos' && !!(q.tipo || (q.palavras_nome && q.palavras_nome.length));
      if (grupos.length || temOrdem) sugs.push({ rotulo: T.filtrar || 'Filtrar e ordenar', icone: 'filtro', manter: true, acao: function () { abrirFiltros(q, r, grupos); } });
      var termoSite = motor.termoParaSite(q);
      if (termoSite) sugs.push({ rotulo: T.ver_todos_site, manter: true, acao: function () { ga('ver_todos_site'); abrirLink(urlBuscaSite(termoSite)); } });
      addSugs(sugs);
      addAvaliacao(q, r.exatos.length);
    } else {
      // Busca por nome sem resultado: n\u00e3o afirmar que \u00e9 um produto em falta ("N\u00e3o temos "ajuda" em estoque")
      var porNome = !q.tipo && r.modo === 'nome';
      addCabecalho(q, txt(porNome ? 'sem_nome' : 'sem_exatos', { pedido: pedido }));
      ga('sem_resultado', { pedido: anonimizar(pedido) });
      if (r.alternativas.length) {
        addMsg('b nota', T.sem_exatos_alternativas);
        addCards(r.alternativas, { filtros: q.filtros });
      }
      // Baymard: sem resultado, dizer qual filtro tirar e quantos produtos aparecem sem ele
      var sugs2 = sugestoesSemFiltro(q, 0);
      if (porNome) sugs2 = sugs2.concat(sugestoesCategorias(), [botaoSuporte()]);
      addSugs(sugs2);
      botaoWhats(pedido);
      addAvaliacao(q, 0);
    }
  }

  function sobreResultados(q) {
    var c = estado.consulta;
    if (!c) { naoEntendi(q); return; }
    var r = motor.buscar(c), porPagina = RES.exatos_por_pagina || 4;
    var n = r.total_exatos, mostrados = estado.mostrados || Math.min(n, porPagina);
    var plural = c.tipo ? motor.nomeTipo(c.tipo, true).toLowerCase() : 'produtos', nome = c.tipo ? motor.nomeTipo(c.tipo, false).toLowerCase() : 'produto';
    ga('sobre_resultados', { sobre: q.sobre, exatos: n });
    if (q.sobre === 'cores') { addMsg('b', T.sobre_cores); return; }
    if (n > mostrados) {
      addMsg('b', txt('sobre_tem_mais', { n: n, plural: plural, mostrados: mostrados }));
      addCards(r.exatos.slice(mostrados, mostrados + porPagina), { filtros: c.filtros });
      estado.mostrados = Math.min(n, mostrados + porPagina);
      if (estado.mostrados < n) addSugs([{ rotulo: txt('exatos_mais', { n: Math.min(porPagina, n - estado.mostrados) }), acao: function () { sobreResultados({ sobre: 'quantidade', quer_mais: true }); } }]);
      return;
    }
    addMsg('b', n === 1 ? txt('sobre_um', { nome: nome }) : txt('sobre_so_esses', { n: n, plural: plural }));
    var sugs = sugestoesSemFiltro(c, n);
    if (sugs.length) addMsg('b', T.sobre_sem_filtro);
    var termoSiteC = motor.termoParaSite(c);
    if (c.tipo && termoSiteC) sugs.push({ rotulo: T.ver_todos_site, acao: function () { ga('ver_todos_site'); abrirLink(urlBuscaSite(termoSiteC)); } });
    addSugs(sugs);
    botaoWhats(motor.descreverPedido(c));
  }

  function naoEntendi(q) {
    addMsg('b', txt('nao_entendi'));
    ga('nao_entendi', { texto: anonimizar(q.texto || '') });
    addSugs(sugestoesCategorias().concat([botaoSuporte()]));
    botaoWhats(null);
  }
  function sugestoesCategorias() {
    var tipos = Object.keys(catalogo.tipos).filter(function (id) { return id.indexOf('outro:') < 0; }).sort(function (a, b) { return catalogo.tipos[b].n - catalogo.tipos[a].n; }).slice(0, 8);
    return tipos.map(function (id) { return { rotulo: catalogo.tipos[id].plural, acao: function () { acaoConsulta({ intencao: 'buscar', tipo: id, filtros: {}, ordenacao: 'relevancia', nao_reconhecidos: [], correcoes: [], texto: catalogo.tipos[id].plural }, catalogo.tipos[id].plural); } }; });
  }

  // D\u00favidas de p\u00f3s-venda (troca, garantia, entrega...) tamb\u00e9m oferecem abrir um atendimento com protocolo
  var FAQ_ASSUNTO = { troca: 'troca', garantia: 'defeito', entrega: 'entrega', montagem: 'defeito', nota_fiscal: 'pagamento', pagamento: 'pagamento' };
  // Garantia do produto aberto (p\u00e1gina do produto ou o \u00faltimo produto em foco), copiada da ficha t\u00e9cnica dele
  function garantiaDoProduto() {
    var f = estado.produtoFoco;
    if (!f || !f.p || !f.p.ficha) return null;
    var linhas = f.p.ficha.filter(function (r) { return /garantia/i.test(r[0]) && r[1]; }).map(function (r) { return r[0] + ': ' + String(r[1]).replace(/\.\s*$/, ''); });
    return linhas.length ? { nome: f.p.nome, garantias: linhas.join('; ') } : null;
  }
  function responderFaq(q) {
    var f = motor.responderFaq(q.faq), assunto = FAQ_ASSUNTO[q.faq];
    var abrir = assunto ? [{ rotulo: T.suporte_botao, acao: function () { bolhaUsuario(T.suporte_botao); iniciarSuporte({ assunto: assunto, relato: '', pedido: '' }); } }] : [];
    // Bot\u00e3o para a p\u00e1gina completa da pol\u00edtica no site (campo "link" do faq.json)
    if (f && f.resposta && f.link) abrir.unshift({ rotulo: f.link_rotulo || T.faq_ver_pagina || 'Ver a p\u00e1gina completa', acao: function () { ga('faq_pagina', { id: q.faq }); abrirLink(utm(f.link)); } });
    ga('faq', { id: q.faq, respondida: !!(f && f.resposta) });
    if (q.faq === 'garantia') { var g = garantiaDoProduto(); if (g) addMsg('b', txt('garantia_produto', { produto: g.nome, garantias: g.garantias })); }
    if (f && f.resposta) { addMsg('b', f.resposta); addSugs(abrir); if (f.loja && RX_FALAR_COM.test(f.resposta)) botaoWhats(null, txt('whatsapp_msg_duvida', { loja: cfg.loja, duvida: f.titulo })); return; }
    addMsg('b', T.faq_sem_resposta);
    addSugs(abrir);
    botaoWhats(estado.consulta ? motor.descreverPedido(estado.consulta) : null);
  }

  // ---------- atendimento: problema com pedido vira protocolo + WhatsApp ----------
  function assuntosSuporte() { return (T.suporte_assuntos || []).map(function (a) { return { id: a[0], rotulo: a[1] }; }); }
  function nomeAssunto(id) { var a = assuntosSuporte().filter(function (x) { return x.id === id; })[0]; return a ? a.rotulo : (id || ''); }
  function botaoSuporte() { return { rotulo: T.suporte_botao, acao: function () { bolhaUsuario(T.suporte_botao); iniciarSuporte({ assunto: null, relato: '', pedido: '' }); } }; }
  function iniciarSuporte(q) {
    ga('suporte', { assunto: q.assunto || 'menu' });
    if (q.assunto) { seguirAssunto(q.assunto, q.relato, q.pedido); return; }
    addMsg('b', T.suporte_pergunta);
    addSugs(assuntosSuporte().map(function (a) {
      return { rotulo: a.rotulo, acao: function () { bolhaUsuario(a.rotulo); ga('suporte_assunto', { assunto: a.id }); seguirAssunto(a.id, q.relato, q.pedido); } };
    }).concat([{ rotulo: T.suporte_comprar, acao: function () { bolhaUsuario(T.suporte_comprar); addMsg('b', T.suporte_comprar_resposta); addSugs(sugestoesCategorias()); } }]));
  }
  // Entrega sem n\u00famero: primeiro os pedidos da conta do cliente (status e rastreio do site); o resto segue para o WhatsApp
  function seguirAssunto(assunto, relato, pedido) {
    if (assunto === 'entrega' && !pedido && REC.pedidos !== false && (dentroDoSite || REC.simular_pedidos)) { verPedidos(relato); return; }
    pedirNumeroPedido(assunto, relato, pedido);
  }
  // N\u00famero do pedido \u00e9 opcional: com ele a equipe acha a compra mais r\u00e1pido
  function pedirNumeroPedido(assunto, relato, pedido) {
    if (pedido || assunto === 'outro') { gerarProtocolo(assunto, pedido, relato); return; }
    estado.esperandoPedido = { assunto: assunto, relato: relato || '' };
    addMsg('b', T.suporte_pedido);
    addSugs([{ rotulo: T.suporte_sem_pedido, acao: function () {
      bolhaUsuario(T.suporte_sem_pedido);
      var ep = estado.esperandoPedido || { assunto: assunto, relato: relato };
      estado.esperandoPedido = null;
      gerarProtocolo(ep.assunto, '', ep.relato);
    } }]);
    if (!mobile() && !restaurando) ta.focus();
  }
  function receberNumeroPedido(texto) {
    var ep = estado.esperandoPedido; estado.esperandoPedido = null;
    limparSugs();
    var dig = (String(texto).match(/\d[\d.\-\/ ]{2,}\d|\d{4,}/) || [''])[0].replace(/\D/g, '');
    if (dig.length >= 4 && dig.length <= 14) { gerarProtocolo(ep.assunto, dig, ep.relato); return; }
    var q = motor.entender(texto, estado);
    if (/^(nao|n|nao tenho|nao sei|nao lembro|sem numero|pular|nenhum)\b/.test(MotorAssistente.norm(texto)) || CONVERSA.indexOf(q.intencao) >= 0) { gerarProtocolo(ep.assunto, '', ep.relato); return; }
    // Mudou de assunto (ofertas, frete, FAQ...): segue a conversa normal, sem protocolo
    if (['ofertas', 'mais_vendidos', 'frete', 'comparar', 'faq', 'sobre_resultados', 'atendente'].indexOf(q.intencao) >= 0) {
      if (q.intencao !== 'frete' && q.intencao !== 'comparar') registrar({ t: 'm', x: texto });
      tratar(q); return;
    }
    // Mudou de ideia e foi buscar produto ("procuro fritadeira at\u00e9 600"): sem palavra de problema ou de pedido, e com
    // caracter\u00edstica, pre\u00e7o ou verbo de compra. "a geladeira 220v veio sem porta" continua sendo relato.
    var tn = MotorAssistente.norm(texto);
    var problema = /\b(veio|vieram|cheg\w*|quebr\w*|defeit\w*|estrag\w*|amass\w*|risc\w*|rasg\w*|manch\w*|falt\w*|errad\w*|tort[oa]s?|troc\w*|devolv\w*|cancel\w*|problema\w*|nao (funciona|liga|esquenta|gela)\w*|parou|mont\w*|entreg\w*|receb\w*|comprei|compramos|pedido|nota|pagu\w*|cobr\w*|sem a |sem o )\b/.test(tn);
    var compra = /^(procuro|procurando|quero ver|queria ver|gostaria de ver|me mostra|mostra|tem|tem algum|tem alguma|vcs tem|voces tem|voce tem|vende|vendem|preciso de (um|uma)|quero (um|uma)|quero comprar|queria (um|uma)|quanto custa)\b/.test(tn);
    if (q.intencao === 'buscar' && q.tipo && !q.suporte_possivel && !problema && (compra || Object.keys(q.filtros || {}).length)) {
      registrar({ t: 'm', x: texto });
      tratar(q); return;
    }
    // Escreveu o problema em vez do n\u00famero: vai como resumo na mensagem
    gerarProtocolo(ep.assunto, '', [ep.relato, String(texto).trim()].filter(Boolean).join(' / ').slice(0, 280));
  }
  // C\u00f3digo de protocolo s\u00f3 se ligado no config (suporte.gerar_protocolo). Sem sistema de atendimento por tr\u00e1s, o c\u00f3digo n\u00e3o \u00e9
  // registrado em lugar nenhum; o que ajuda o vendedor \u00e9 a mensagem pronta (assunto, pedido e relato).
  // Formato: prefixo + data + 4 caracteres sem ambiguidade (sem 0/O, 1/I/L). Ex.: LRP-261117-K7Q2
  var PROTOCOLO = !!(cfg.suporte && cfg.suporte.gerar_protocolo);
  function novoProtocolo() {
    var d = new Date(), pre = (cfg.suporte && cfg.suporte.prefixo_protocolo) || 'LRP';
    var data = String(d.getFullYear()).slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    var ab = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint8Array(4), s = '';
    try { window.crypto.getRandomValues(r); } catch (e) { for (var i = 0; i < 4; i++) r[i] = Math.floor(Math.random() * 256); }
    for (var j = 0; j < 4; j++) s += ab.charAt(r[j] % ab.length);
    return pre + '-' + data + '-' + s;
  }
  function gerarProtocolo(assunto, pedido, relato) {
    if (restaurando) return; // ao reabrir a conversa, o atendimento salvo \u00e9 mostrado (n\u00e3o gera outro)
    var prot = { n: PROTOCOLO ? novoProtocolo() : '', assunto: assunto || 'outro', pedido: pedido || '', relato: relato || '' };
    if (prot.n) ga('protocolo', { protocolo: prot.n, assunto: prot.assunto, com_pedido: !!prot.pedido });
    else ga('suporte_encaminhado', { assunto: prot.assunto, com_pedido: !!prot.pedido });
    registrar({ t: 'p', p: prot });
    mostrarProtocolo(prot);
  }
  function listaPt(itens) { return itens.length > 1 ? itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1] : itens[0] || ''; }
  function msgWhatsProtocolo(prot) {
    return txt('suporte_whatsapp_msg', { loja: cfg.loja, protocolo: prot.n, assunto: nomeAssunto(prot.assunto), pedido: prot.pedido, relato: prot.relato })
      .split('\n').filter(function (l) { return !/:\s*$/.test(l); }).join('\n');
  }
  function mostrarProtocolo(prot) {
    novaResposta(null);
    if (prot.n) estado.ancora = addMsg('b', T.suporte_protocolo_intro);
    else estado.ancora = addMsg('b', txt('suporte_pronto', { itens: listaPt(['o assunto'].concat(prot.pedido ? ['o n\u00famero do pedido'] : [], prot.relato ? ['o que voc\u00ea contou'] : [])) }));
    var btnCopiar = h('button', { type: 'button', text: T.suporte_copiar });
    btnCopiar.addEventListener('click', function () {
      try { navigator.clipboard.writeText(prot.n).then(function () { btnCopiar.textContent = T.suporte_copiado; setTimeout(function () { btnCopiar.textContent = T.suporte_copiar; }, 2000); }, function () { /* sem permiss\u00e3o */ }); } catch (e) { /* sem clipboard */ }
    });
    var dl = h('dl');
    [['Assunto', nomeAssunto(prot.assunto)], ['Pedido', prot.pedido], ['Resumo', prot.relato]].forEach(function (par) {
      if (par[1]) { dl.appendChild(h('dt', { text: par[0] })); dl.appendChild(h('dd', { text: par[1] })); }
    });
    var titulo = prot.n ? T.suporte_protocolo_titulo : T.suporte_titulo;
    var box = h('div', { class: 'prot', role: 'group', 'aria-label': titulo }, [h('div', { class: 'pt', text: titulo })]);
    if (prot.n) box.appendChild(h('div', { class: 'pn' }, [h('b', { text: prot.n }), btnCopiar]));
    box.appendChild(dl);
    if (cfg.whatsapp && cfg.whatsapp.numero) {
      box.appendChild(h('a', { class: 'wa', href: 'https://wa.me/' + cfg.whatsapp.numero + '?text=' + encodeURIComponent(msgWhatsProtocolo(prot)), target: '_blank', rel: 'noopener', text: T.suporte_enviar_whatsapp,
        onclick: function () { ga('whatsapp', { origem: 'suporte', assunto: prot.assunto }); } }));
    }
    // Entrega: o pr\u00f3prio site mostra o rastreio em "Meus Pedidos" (com login), como diz a p\u00e1gina "Como acompanhar meu pedido?"
    if (prot.assunto === 'entrega') {
      var urlPedidos = (dentroDoSite ? '' : cfg.site) + '/account/orders';
      box.appendChild(h('a', { class: 'alt', href: urlPedidos, target: dentroDoSite ? '_self' : '_blank', rel: 'noopener', text: T.suporte_acompanhar,
        onclick: function (ev) { ga('meus_pedidos'); abrirLink(urlPedidos, ev); } }));
      box.appendChild(h('div', { class: 'altn', text: T.suporte_acompanhar_nota }));
    }
    log.appendChild(box);
    estado.foco = box;
    rolar();
  }

  // ---------- p\u00e1gina de produto: sugest\u00f5es sobre o item que o cliente est\u00e1 vendo ----------
  function detectarProdutoDaPagina() {
    if (!motor) return;
    var ref = params.get('referenceId'), achado = null;
    if (ref) motor.produtos.some(function (p) { return p.v.some(function (v) { if (v.ref === ref) { achado = { p: p, v: v }; return true; } return false; }); });
    if (!achado && dentroDoSite) {
      var caminho = location.pathname.replace(/\/+$/, '');
      if (caminho.length > 1) motor.produtos.some(function (p) {
        var v0 = p.v.filter(function (v) { try { return new URL(v.url).pathname.replace(/\/+$/, '') === caminho; } catch (e) { return false; } })[0];
        if (v0) { achado = { p: p, v: v0 }; return true; }
        return false;
      });
    }
    if (achado) { achado.daPagina = true; estado.produtoFoco = achado; }
  }
  function mostrarFicha(p, v) {
    bolhaUsuario(T.contexto_ficha);
    addCards([{ p: p, av: { v: v } }], { semComparar: true, varianteDefinida: true });
    abrirDetalhes(p, v, { escolheu: true, ficha: true });
    ga('contexto', { acao: 'ficha' });
  }
  function mostrarContextoProduto() {
    var f = estado.produtoFoco;
    if (!f || !f.daPagina || estado.contextoMostrado) return;
    estado.contextoMostrado = true;
    var p = f.p, v = f.v;
    novaResposta(null);
    addMsg('b', txt('contexto_produto', { produto: p.nome }));
    var sugs = [];
    if ((p.ficha || []).length) sugs.push({ rotulo: T.contexto_ficha, acao: function () { mostrarFicha(p, v); } });
    if (p.v.length > 1) sugs.push({ rotulo: T.contexto_cores, acao: function () {
      bolhaUsuario(T.contexto_cores);
      addMsg('b', txt('cores_disponiveis', { produto: p.nome }) + ' ' + p.v.map(function (x) { return x.cor; }).filter(Boolean).join(', ') + '.');
      addCards([{ p: p, av: { v: v } }], { semComparar: true });
      ga('contexto', { acao: 'cores' });
    } });
    if (REC.comparar) sugs.push({ rotulo: T.contexto_parecidos, acao: function () {
      bolhaUsuario(T.contexto_parecidos);
      ga('contexto', { acao: 'parecidos' });
      var sims = motor.similares(p, 2);
      if (!sims.length) { addMsg('b', T.contexto_sem_parecidos); return; }
      estado.comparar.forEach(function (x) { sincronizarChecks(x.id, false); });
      estado.comparar = [p].concat(sims);
      atualizarBarra(); mostrarComparacao();
    } });
    if (REC.frete) sugs.push({ rotulo: T.contexto_frete, acao: function () { bolhaUsuario(T.contexto_frete); ga('contexto', { acao: 'frete' }); pedirFrete(p, v); } });
    addSugs(sugs);
  }

  // ---------- compara\u00e7\u00e3o ----------
  function marcarComparar(p, marcado) {
    estado.comparar = estado.comparar.filter(function (x) { return x.id !== p.id; });
    if (marcado) estado.comparar.push(p);
    if (estado.comparar.length > 3) { var saiu = estado.comparar.shift(); sincronizarChecks(saiu.id, false); }
    atualizarBarra();
  }
  function sincronizarChecks(id, marcado) { raiz.querySelectorAll('input[data-cmp="' + id + '"]').forEach(function (c) { c.checked = marcado; }); }
  function atualizarBarra() {
    barra.innerHTML = '';
    var n = estado.comparar.length;
    gravarEstado({ comparar: estado.comparar.map(function (p) { return p.id; }) });
    if (!n) { barra.classList.remove('ab'); return; }
    barra.classList.add('ab');
    barra.appendChild(h('span', { text: n === 1 ? T.comparar_bandeja_1 : txt('comparar_bandeja_n', { n: n }) }));
    if (n === 2) barra.appendChild(h('span', { class: 'vg', text: '\u00b7 ' + txt('comparar_vagas', { n: 1 }) }));
    barra.appendChild(h('span', { class: 'sp' }));
    barra.appendChild(h('button', { type: 'button', class: 'lk', text: 'Limpar', onclick: function () { estado.comparar.forEach(function (p) { sincronizarChecks(p.id, false); }); estado.comparar = []; atualizarBarra(); } }));
    if (n >= 2) barra.appendChild(h('button', { type: 'button', class: 'btn p', text: 'Comparar (' + n + ')', onclick: mostrarComparacao }));
  }

  function mostrarComparacao() {
    var ps = estado.comparar.slice();
    if (ps.length < 2) { addMsg('b', T.comparar); return; }
    dlg.innerHTML = '';
    dlg.style.setProperty('--n', ps.length);
    var pedidos = (estado.consulta && estado.consulta.filtros) || {};
    // Variante de cada coluna: a da cor pedida (se o produto tem essa cor); sen\u00e3o a de menor pre\u00e7o, marcada "a partir de"
    var colunas = ps.map(function (p) {
      var foco = estado.produtoFoco;
      if (foco && foco.daPagina && foco.p === p) return { p: p, v: foco.v, definida: true, apartir: false }; // cor da p\u00e1gina aberta
      var corOk = false, v;
      if (pedidos.cor) { var av = motor.avaliarProduto(p, { cor: pedidos.cor }); if (av.estados.cor === 'ok') { v = av.v; corOk = true; } }
      if (!v) v = p.v.reduce(function (a, b) { return b.pix < a.pix ? b : a; });
      return { p: p, v: v, definida: p.v.length === 1 || corOk, apartir: !corOk && p.v.some(function (x) { return x.pix !== v.pix; }) };
    });
    dlg.appendChild(h('div', { class: 'jc' }, [
      h('div', { style: 'flex:1;min-width:0' }, [h('h3', { id: 'cmp-titulo', text: 'Compara\u00e7\u00e3o' }), h('p', { text: ps.length + ' produtos lado a lado. A barra verde marca o que muda entre eles.' })]),
      h('button', { type: 'button', class: 'dx', 'aria-label': 'Fechar compara\u00e7\u00e3o', title: 'Fechar', html: icone('fechar'), onclick: function () { dlg.close(); } })
    ]));
    var tog = h('input', { type: 'checkbox', id: 'cmp-so-dif' });
    tog.addEventListener('change', function () { dlg.classList.toggle('so-dif', tog.checked); });
    dlg.appendChild(h('div', { class: 'cmp-opts' }, [h('label', { class: 'cmp-tog', for: 'cmp-so-dif' }, [tog, 'Mostrar s\u00f3 o que \u00e9 diferente'])]));
    var resumo = h('div', { class: 'cmp-res' });
    dlg.appendChild(resumo);

    var chaves = [];
    ps.forEach(function (p) { motor.atributosVisiveis(p).forEach(function (a) { if (chaves.indexOf(a.chave) < 0) chaves.push(a.chave); }); });
    var MAIOR_MELHOR = { capacidade_litros: 1, capacidade_kg: 1, portas: 1, gavetas: 1, bocas: 1, lugares: 1, potencia_w: 1, marchas: 1, armazenamento_gb: 1, memoria_gb: 1, velocidades: 1 };
    var diferencas = [];

    var tabela = h('table');
    var cg = h('colgroup', {}, [h('col', { class: 'rot' })]);
    ps.forEach(function () { cg.appendChild(h('col')); });
    tabela.appendChild(cg);
    var thead = h('thead'), trh = h('tr', {}, [h('th', { scope: 'col' }, [h('span', { class: 'srl', text: 'Caracter\u00edstica' })])]);
    colunas.forEach(function (col) {
      var p = col.p, v = col.v;
      var foto = h('button', { type: 'button', class: 'f', 'aria-label': 'Ver detalhes: ' + p.nome, onclick: function () { abrirDetalhes(p, v, { escolheu: col.definida }); } });
      if (v.foto) foto.appendChild(h('img', { src: v.foto, alt: '', loading: 'lazy' }));
      var pode = podeCarrinho(v);
      var ver = h('a', { class: 'btn' + (pode ? '' : ' p'), href: utm(v.url), text: T.ver_produto });
      ver.addEventListener('click', function (e) { ga('ver_produto', { sku: v.sku, origem: 'comparar' }); abrirLink(utm(v.url), e); });
      var car = null;
      if (pode) car = h('button', { type: 'button', class: 'btn p', text: col.definida ? T.adicionar_carrinho : T.carrinho_escolher_cor, onclick: function () {
        dlg.close();
        if (col.definida) { adicionarCarrinho(p, v, null); return; }
        // Mais de uma cor e nenhuma escolhida: mostra o card para o cliente escolher (nunca adiciona uma cor por conta pr\u00f3pria)
        novaResposta(null);
        estado.ancora = addMsg('b', T.carrinho_escolher_variante);
        addCards([{ p: p, av: { v: v } }], { semComparar: true });
      } });
      trh.appendChild(h('th', { scope: 'col' }, [h('div', { class: 'cmp-prod' }, [
        foto,
        h('div', { class: 'n', title: p.nome, text: p.nome }),
        car, ver,
        h('button', { type: 'button', class: 'rm', text: 'Remover', onclick: function () { sincronizarChecks(p.id, false); marcarComparar(p, false); if (estado.comparar.length >= 2) mostrarComparacao(); else dlg.close(); } })
      ])]));
    });
    thead.appendChild(trh); tabela.appendChild(thead);
    var tbody = h('tbody');
    function linha(rotulo, valores, opts) {
      opts = opts || {};
      var tr = h('tr');
      tr.appendChild(h('th', { scope: 'row', text: rotulo }));
      var textos = valores.map(function (x) { return x.texto; });
      var iguais = textos.every(function (t) { return t === textos[0]; });
      tr.className = iguais ? 'igual' : 'difere';
      if (!iguais && opts.resumo) diferencas.push(opts.resumo(valores));
      var melhor = -1;
      if (!iguais && opts.comparavel) {
        var nums = valores.map(function (x) { return typeof x.num === 'number' ? x.num : null; });
        var validos = nums.filter(function (n) { return n !== null; });
        if (validos.length === nums.length) {
          var alvo = opts.comparavel === 'menor' ? Math.min.apply(null, validos) : Math.max.apply(null, validos);
          if (nums.filter(function (n) { return n === alvo; }).length === 1) melhor = nums.indexOf(alvo);
        }
      }
      valores.forEach(function (x, i) {
        var td = h('td', { class: (x.ni ? 'ni ' : '') + (i === melhor ? 'melhor' : '') });
        if (x.no) td.appendChild(x.no); else td.appendChild(document.createTextNode(x.texto));
        if (i === melhor) td.appendChild(h('div', { class: 'tag', text: opts.comparavel === 'menor' ? 'Menor pre\u00e7o' : 'Maior' }));
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
    function faixa(rot, valores) {
      if (valores.some(function (x) { return x.ni; })) return null;
      var nums = valores.map(function (x) { return x.num; });
      if (nums.every(function (n) { return typeof n === 'number'; })) {
        var mi = nums.indexOf(Math.min.apply(null, nums)), ma = nums.indexOf(Math.max.apply(null, nums));
        return rot + ' de ' + valores[mi].texto + ' a ' + valores[ma].texto;
      }
      var unicos = []; valores.forEach(function (x) { if (unicos.indexOf(x.texto) < 0) unicos.push(x.texto); });
      return rot + ': ' + unicos.join(', ');
    }
    if (!catalogoVelho) {
      linha('Pre\u00e7o no Pix', colunas.map(function (col) {
        var v = col.v, no = h('div', { class: 'preco' });
        if (col.apartir) no.appendChild(h('div', { class: 'parc', text: 'a partir de' }));
        if (v.desc >= 3) no.appendChild(h('div', { class: 'de', text: 'De ' + brl(v.de) }));
        no.appendChild(h('div', { class: 'pix', text: brl(v.pix) }));
        if (col.apartir) no.appendChild(h('div', { class: 'parc', text: 'O pre\u00e7o muda conforme a cor.', style: 'white-space:normal' }));
        else if (v.cor && col.p.v.length > 1) no.appendChild(h('div', { class: 'parc', text: 'Cor ' + v.cor }));
        return { texto: brl(v.pix), num: v.pix, no: no };
      }), { comparavel: 'menor', resumo: function (vs) { return faixa('pre\u00e7o no Pix', vs); } });
      linha('No cart\u00e3o', colunas.map(function (col) { var v = col.v; return { texto: v.parc[0] > 1 ? fmtParcelas(v).replace(/^ou /, '') : brl(v.parc[1]) + ' \u00e0 vista' }; }));
    } else {
      linha('Pre\u00e7o', ps.map(function () { return { texto: T.catalogo_velho, ni: true }; }));
    }
    linha('Marca', ps.map(function (p) { return { texto: p.marca || 'n\u00e3o informado', ni: !p.marca }; }), { resumo: function (vs) { return faixa('marca', vs); } });
    linha('Cores', ps.map(function (p) { var cs = p.v.map(function (v) { return v.cor; }).filter(Boolean); return { texto: cs.length ? cs.join(', ') : 'n\u00e3o informado', ni: !cs.length }; }));
    chaves.forEach(function (k) {
      var rot = motor.ROTULOS[k] || k;
      linha(rot + (pedidos[k] !== undefined ? ' \u2713' : ''), colunas.map(function (col) {
        var p = col.p, v = p.a[k];
        if (k === 'voltagem' && !v) {
          // produto com uma voltagem por op\u00e7\u00e3o: a da op\u00e7\u00e3o escolhida; sem escolha, todas
          var vs = []; p.v.forEach(function (x) { if (x.volt && vs.indexOf(x.volt) < 0) vs.push(x.volt); });
          if (col.definida && col.v.volt) v = col.v.volt;
          else if (vs.length) return { texto: vs.join(' ou ') + ' (conforme a op\u00e7\u00e3o)' };
        }
        if (v === undefined || v === null || v === '') return { texto: 'n\u00e3o informado', ni: true };
        return { texto: motor.valorFmt(k, v), num: typeof v === 'number' ? v : undefined };
      }), { comparavel: MAIOR_MELHOR[k] ? 'maior' : null, resumo: function (vs) { return faixa(rot.toLowerCase(), vs); } });
    });
    tabela.appendChild(tbody);
    var difs = diferencas.filter(Boolean).slice(0, 4);
    if (difs.length) { resumo.appendChild(h('b', { text: T.comparar_resumo + ' ' })); resumo.appendChild(document.createTextNode(difs.join('; ') + '.')); }
    else resumo.remove();
    dlg.appendChild(h('div', { class: 'cmp-corpo' }, [tabela]));
    dlg.appendChild(h('div', { class: 'cmp-rodape', text: 'Pre\u00e7os e fichas copiados do site. Confira a p\u00e1gina do produto antes de comprar.' }));
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('.dx').focus();
    ga('comparar', { n: ps.length });
  }

  // ---------- loja: carrinho e frete (endere\u00e7os internos do site) ----------
  var loja = {
    productId: function (v) {
      if (v.pid) return v.pid;
      // Na p\u00e1gina do produto, o c\u00f3digo interno est\u00e1 na pr\u00f3pria p\u00e1gina (vale para qualquer cor desse produto)
      var f = estado.produtoFoco;
      if (f && f.daPagina && f.p.v.indexOf(v) >= 0) {
        try { var inp = document.getElementById('productId'); if (inp && inp.value) return inp.value; } catch (e) { /* ignora */ }
      }
      return null;
    },
    // Produto novo (ainda sem c\u00f3digo no arquivo do chat): l\u00ea o c\u00f3digo interno na p\u00e1gina do produto, uma vez
    pidVivo: function (v) {
      var pid = this.productId(v);
      if (pid) return Promise.resolve(pid);
      if (!dentroDoSite || !v.url) return Promise.reject('sem_pid');
      var u = v.url;
      try { var x = new URL(v.url); u = x.pathname + x.search; } catch (e) { /* usa o endere\u00e7o inteiro */ }
      return fetch(u, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
        var m = /id="productId"\s+value="([^"]+)"/.exec(html);
        if (!m) throw 'sem_pid';
        v.pid = m[1];
        return v.pid;
      });
    },
    form: function (obj) { var b = new URLSearchParams(); Object.keys(obj).forEach(function (k) { b.append(k, obj[k]); }); return b; },
    adicionar: function (v) {
      if (!dentroDoSite) return REC.simular_carrinho ? Promise.resolve({ simulado: true }) : Promise.reject('fora_site');
      var self = this;
      return this.pidVivo(v).then(function (pid) {
        return fetch('/api/cart', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' }, body: self.form({ product_id: pid, sku: v.ref, quantity: 1 }) });
      }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json().catch(function () { return {}; }); });
    },
    // Pedidos de quem est\u00e1 logado no site: a mesma p\u00e1gina "Meus Pedidos" que o cliente abre (sem senha nem chave; s\u00f3 os pedidos dele).
    // Sem login, o site manda para /login: o chat percebe pelo endere\u00e7o final.
    pedidos: function () {
      if (!dentroDoSite) {
        if (!REC.simular_pedidos) return Promise.reject('fora_site');
        return Promise.resolve(estado.loginSimulado ? { logado: true, pedidos: pedidosExemplo(), simulado: true } : { logado: false, simulado: true });
      }
      return fetch('/account/orders', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) {
        if (/^\/login\b/.test(new URL(r.url, location.href).pathname)) return { logado: false };
        if (!r.ok) throw new Error('http ' + r.status);
        return r.text().then(function (html) { return { logado: true, pedidos: lerPedidos(html) }; });
      });
    },
    frete: function (v, cep) {
      if (!dentroDoSite) return Promise.reject('fora_site');
      var self = this;
      return this.pidVivo(v).then(function (pid) {
        return fetch('/api/shipping/calculate', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' }, body: self.form({ scope: 'product', destination: cep, 'items[0][product_id]': pid, 'items[0][sku]': v.ref, 'items[0][quantity]': 1 }) });
      }).then(function (r) {
          if (r.ok) return r.text().then(parsearFrete);
          return r.text().then(function (t) { throw (/sem retorno de cota/i.test(t) ? 'sem_opcao' : new Error('http ' + r.status)); });
        });
    }
  };
  // L\u00ea a lista de "Meus Pedidos". Devolve [{ numero, data, status, total, itens, link }] ou null quando n\u00e3o reconhece a p\u00e1gina.
  // A estrutura da p\u00e1gina s\u00f3 aparece com login; enquanto ela n\u00e3o for mapeada (com uma conta de teste), o chat leva o cliente
  // direto para "Meus Pedidos" em vez de arriscar mostrar um dado errado.
  function lerPedidos(html) { return null; }
  function pedidosExemplo() {
    function dia(n) { var d = new Date(Date.now() - n * 864e5); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
    var link = cfg.site + '/account/orders';
    return [{ numero: '100234', data: dia(3), status: 'Em transporte', total: 'R$ 1.299,00', itens: ['Exemplo: Cama Box Casal'], link: link },
      { numero: '100198', data: dia(20), status: 'Entregue', total: 'R$ 249,90', itens: ['Exemplo: Ventilador de Coluna'], link: link }];
  }

  // ---------- pedidos: "onde est\u00e1 meu pedido?" ----------
  // Logado: mostra os \u00faltimos pedidos com status e rastreio. Sem login: bot\u00e3o para entrar, e o chat volta com os pedidos.
  function urlPedidos() { return (dentroDoSite ? '' : cfg.site) + '/account/orders'; }
  function verPedidos(relato, retorno) {
    if (restaurando) { addMsg('b', T.pedidos_restaurado); return; } // ao reabrir a conversa, n\u00e3o consulta de novo
    var p = h('div', { class: 'pensando', text: T.pedidos_consultando });
    log.appendChild(p); rolar();
    loja.pedidos().then(function (res) {
      p.remove();
      if (!res.logado) {
        if (retorno) return; // voltou do login sem entrar: n\u00e3o insiste
        ga('pedidos_consulta', { resultado: 'login' });
        addMsg('b', T.pedidos_login);
        addSugs([{ rotulo: T.pedidos_entrar, classe: 'p', acao: function () { entrarNaConta(relato); } },
          { rotulo: T.pedidos_vendedor, acao: function () { bolhaUsuario(T.pedidos_vendedor); pedirNumeroPedido('entrega', relato); } }]);
        return;
      }
      if (retorno) { novaResposta(null); estado.ancora = addMsg('b', T.pedidos_voltou); }
      if (res.simulado) addMsg('b nota', T.pedidos_simulado);
      if (!res.pedidos) { // logado, mas a lista ainda n\u00e3o \u00e9 lida: leva direto a "Meus Pedidos"
        ga('pedidos_consulta', { resultado: 'sem_lista' });
        addMsg('b', T.pedidos_logado_sem_lista);
        addSugs([{ rotulo: T.pedidos_abrir, classe: 'p', acao: function () { ga('meus_pedidos'); abrirLink(urlPedidos()); } },
          { rotulo: T.pedidos_vendedor, acao: function () { bolhaUsuario(T.pedidos_vendedor); pedirNumeroPedido('entrega', relato); } }]);
        return;
      }
      ga('pedidos_consulta', { resultado: res.pedidos.length ? 'lista' : 'nenhum', n: res.pedidos.length });
      if (!res.pedidos.length) {
        addMsg('b', T.pedidos_nenhum);
        addSugs([{ rotulo: T.pedidos_vendedor, acao: function () { bolhaUsuario(T.pedidos_vendedor); pedirNumeroPedido('entrega', relato); } }]);
        return;
      }
      mostrarPedidos(res.pedidos, relato);
    }).catch(function (e) {
      p.remove();
      try { console.warn('[assistente] pedidos', e); } catch (x) { /* ignora */ }
      if (!retorno) pedirNumeroPedido('entrega', relato); // sem acesso aos pedidos: segue o atendimento de sempre
    });
  }
  function mostrarPedidos(lista, relato) {
    var msg = addMsg('b', T.pedidos_lista);
    if (!estado.ancora) estado.ancora = msg;
    var box = h('div', { class: 'peds', role: 'list' });
    lista.slice(0, 3).forEach(function (pd) {
      var falar = h('button', { type: 'button', class: 'btn', text: T.pedidos_falar, onclick: function () {
        ga('pedidos_whatsapp');
        bolhaUsuario(txt('pedidos_falar_bolha', { numero: pd.numero }));
        gerarProtocolo('entrega', pd.numero, [relato, pd.status ? 'Status no site: ' + pd.status : ''].filter(Boolean).join(' / '));
      } });
      var ver = h('a', { class: 'btn p', href: pd.link || urlPedidos(), text: T.pedidos_ver, onclick: function (ev) { ga('pedidos_ver'); abrirLink(pd.link || urlPedidos(), ev); } });
      var itens = pd.itens && pd.itens.length ? pd.itens.slice(0, 2).join(', ') + (pd.itens.length > 2 ? ' e mais ' + (pd.itens.length - 2) : '') : '';
      box.appendChild(h('div', { class: 'ped', role: 'listitem' }, [
        h('div', { class: 'ped-l1' }, [h('b', { text: txt('pedidos_numero', { numero: pd.numero }) }), pd.status ? h('span', { class: 'ped-st', text: pd.status }) : null]),
        [pd.data, pd.total].filter(Boolean).length ? h('div', { class: 'ped-l2', text: [pd.data, pd.total].filter(Boolean).join(' \u00b7 ') }) : null,
        itens ? h('div', { class: 'ped-l2', text: itens }) : null,
        h('div', { class: 'ped-ac' }, [ver, falar])
      ]));
    });
    log.appendChild(box);
    estado.foco = box;
    rolar();
    addSugs([{ rotulo: T.pedidos_abrir_todos, acao: function () { ga('meus_pedidos'); abrirLink(urlPedidos()); } }]);
  }
  // Login do site com volta para a p\u00e1gina atual; o chat reabre e mostra os pedidos (vale por 15 minutos)
  function entrarNaConta(relato) {
    ga('pedidos_login');
    if (!dentroDoSite) {
      estado.loginSimulado = true;
      bolhaUsuario(T.pedidos_entrar);
      addMsg('b nota', T.pedidos_login_simulado);
      verPedidos(relato, true);
      return;
    }
    gravarEstado({ aberto: true, pedidosAposLogin: Date.now(), pedidosRelato: relato || '' });
    location.href = '/login?return_url=' + encodeURIComponent(location.pathname + location.search);
  }
  function retomarPedidos() {
    var e = lerEstado();
    if (!e.pedidosAposLogin) return;
    gravarEstado({ pedidosAposLogin: 0 });
    if (Date.now() - e.pedidosAposLogin < 15 * 6e4) verPedidos(e.pedidosRelato || '', true);
  }
  // Resposta do site (/api/shipping/calculate): HTML com uma caixa por op\u00e7\u00e3o. Tr\u00eas formatos vistos em 07/12/2026:
  // retirada ("Loja de Cabedelo", "Retirar no Centro de Distribui\u00e7\u00e3o": prazo, endere\u00e7o, hor\u00e1rio, "Gr\u00e1tis"),
  // entrega pr\u00f3pria (prazo, "De R$ 75,00" riscado e "Por R$ 55,00") e transportadora ("Termaco": prazo e pre\u00e7o).
  function parsearFrete(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    function limpo(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
    var ops = [];
    doc.querySelectorAll('.shipping_option_box').forEach(function (box) {
      var d = box.querySelector('.shipping-option__description') || box;
      var nome = '';
      for (var n = d.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) nome += n.textContent;
      nome = nome.replace(/\s+/g, ' ').replace(/\s*-\s*Origem:.*$/i, '').replace(/[\s-]+$/, '').trim();
      var interno = d.querySelector('span');
      var prazo = limpo(d.querySelector('.pickup-delivery-time')) || (interno && !interno.querySelector('.shipping-time') ? limpo(interno) : '');
      var detalhes = [];
      d.querySelectorAll('.shipping-time').forEach(function (x) { var t = limpo(x); if (t) detalhes.push(t); });
      d.querySelectorAll('.pickup-schedule-text').forEach(function (x) { var t = limpo(x); if (t) detalhes.push(t); });
      var preco = limpo(box.querySelector('.shipping-option__price')).replace(/^Por\s+/i, '');
      var de = limpo(box.querySelector('.text-decoration-line-through')).replace(/^De\s+/i, '');
      var icone = limpo(box.querySelector('.shipping-option__icon'));
      ops.push({ descricao: nome || limpo(d).slice(0, 160), prazo: prazo, detalhes: detalhes, preco: preco, de: de, retirada: icone === 'store' || /^retir|^loja/i.test(nome) });
    });
    if (!ops.length) { var t = limpo(doc.body); if (t) ops.push({ descricao: t.slice(0, 200), prazo: '', detalhes: [], preco: '', de: '' }); }
    return ops;
  }

  // Adicionar ao carrinho. S\u00f3 depois disso aparece o "Combina com", e s\u00f3 com compatibilidade confirmada
  // (mesma medida da cama, rack que cabe a TV etc.).
  function adicionarCarrinho(p, v, botao) {
    if (botao) botao.disabled = true;
    focarProduto(p, v);
    var rotulo = p.nome + ((v.cor || v.volt) && p.v.length > 1 ? ' (' + rotuloVar(v) + ')' : '');
    loja.adicionar(v).then(function (res) {
      var simulado = !!(res && res.simulado);
      var antes = produtosNoCarrinho();
      estado.carrinho.push({ sku: v.sku, nome: rotulo, id: p.id, tipo: p.tipo });
      gravarEstado({ carrinho: estado.carrinho });
      atualizarBadge();
      ga('adicionar_carrinho', { sku: v.sku, simulado: simulado });
      log.querySelectorAll('.sugs').forEach(function (n) { n.remove(); });
      novaResposta(null);
      estado.ancora = addMsg('b', txt('carrinho_ok', { produto: rotulo }));
      if (simulado) addMsg('b nota', T.carrinho_simulado);
      // Confere medidas com o que j\u00e1 estava no carrinho (TV x rack, cama x colch\u00e3o...)
      antes.forEach(function (c) {
        var r = motor.compatibilidade(p, c);
        if (!r) return;
        addMsg('b ' + (r.ok ? 'compat' : 'alerta'), txt(r.ok ? 'carrinho_combina_ok' : 'carrinho_combina_alerta', { produto: c.nome, motivo: r.motivo }));
        ga(r.ok ? 'carrinho_compativel' : 'carrinho_incompativel', { sku: v.sku });
      });
      var comb = motor.combinaCom(p, RES.combina_com || 2, antes);
      if (comb.length) {
        addSec(T.combina_titulo);
        addCards(comb, { semComparar: true });
        ga('combina_mostrado', { sku: v.sku, n: comb.length });
      }
      addSugs([{ rotulo: T.carrinho_ir, classe: 'p', acao: irCarrinho }, { rotulo: T.continuar_comprando, acao: function () { if (!mobile()) ta.focus(); } }]);
    }).catch(function (e) {
      ga('carrinho_falhou', { motivo: String(e) });
      addMsg('b', e === 'fora_site' ? T.carrinho_fora_site : T.carrinho_falhou);
      addSugs([{ rotulo: T.ver_produto, acao: function () { abrirLink(utm(v.url)); } }]);
    }).then(function () { if (botao) botao.disabled = false; });
  }

  // Produtos que o cliente j\u00e1 p\u00f4s no carrinho pelo chat (para o "Combina com" n\u00e3o repetir o que ele j\u00e1 tem)
  function produtosNoCarrinho() {
    var out = [];
    estado.carrinho.forEach(function (i) {
      var p = (i.id && motor.produto(i.id)) || motor.produtos.filter(function (x) { return x.v.some(function (vv) { return vv.sku === i.sku; }); })[0];
      if (p && out.indexOf(p) < 0) out.push(p);
    });
    return out;
  }

  function pedirFrete(p, v) {
    // Fora do site (p\u00e1gina de teste) o c\u00e1lculo n\u00e3o funciona: avisa j\u00e1, sem pedir o CEP
    if (!dentroDoSite) { addMsg('b', T.frete_fora_site); addSugs([{ rotulo: T.ver_produto, acao: function () { abrirLink(utm(v.url)); } }]); return; }
    var f = estado.produtoFoco;
    estado.produtoFoco = { p: p, v: v, daPagina: !!(f && f.daPagina && f.p === p) };
    focarProduto(p, v);
    estado.esperandoFrete = { p: p, v: v };
    addMsg('b', T.frete_pedir);
    if (!mobile()) ta.focus();
  }
  function tratarFrete(q) {
    // Frete desligado (recursos.frete = false): n\u00e3o existe bot\u00e3o "Calcular frete"; orienta a p\u00e1gina do produto ou o vendedor
    if (!REC.frete) {
      addMsg('b', T.frete_desligado || T.frete_indisponivel);
      if (estado.consulta) { var r0 = motor.buscar(estado.consulta); addCards(r0.exatos.slice(0, 3), { filtros: estado.consulta.filtros }); }
      botaoWhats(estado.consulta ? motor.descreverPedido(estado.consulta) : null);
      return;
    }
    var foco = estado.produtoFoco;
    if (!foco) { addMsg('b', T.frete_qual_produto); if (estado.consulta) { var r = motor.buscar(estado.consulta); addCards(r.exatos.slice(0, 3), { filtros: estado.consulta.filtros }); } return; }
    if (q.cep || q.cidade) { calcularFrete(foco.p, foco.v, q.cep || q.cidade); return; }
    pedirFrete(foco.p, foco.v);
  }
  function resolverDestino(texto) {
    var dig = String(texto).replace(/\D/g, '');
    if (dig.length === 8) return Promise.resolve({ cep: dig, estimativa: false });
    var n = MotorAssistente.norm(texto).replace(/\b(frete|cep|para|pra|em|de|do|da|cidade)\b/g, ' ').replace(/\s+/g, ' ').trim();
    var uf = null, m = n.match(/^(.*?)[\s\-\/,]+([a-z]{2})$/);
    if (m) { n = m[1].trim(); uf = m[2].toUpperCase(); }
    var achadas = ((D.cidades_cep && D.cidades_cep.cidades) || []).filter(function (c) { return MotorAssistente.norm(c.cidade) === n && (!uf || c.uf === uf); });
    if (achadas.length === 1) return Promise.resolve({ cep: achadas[0].cep, estimativa: !achadas[0].cep_unico, cidade: achadas[0].cidade, uf: achadas[0].uf });
    if (achadas.length > 1) return Promise.resolve({ ambigua: achadas });
    if (!uf || n.length < 3) return Promise.resolve(null);
    return fetch('https://viacep.com.br/ws/' + uf + '/' + encodeURIComponent(n) + '/json/').then(function (r) { return r.json(); }).then(function (lista) {
      if (!Array.isArray(lista) || !lista.length) return null;
      var exata = lista.filter(function (x) { return MotorAssistente.norm(x.localidade) === n; });
      var e = exata[0] || lista[0];
      return { cep: e.cep.replace(/\D/g, ''), estimativa: true, cidade: e.localidade, uf: e.uf };
    }).catch(function () { return null; });
  }
  function calcularFrete(p, v, texto) {
    resolverDestino(texto).then(function (d) {
      if (!d) { addMsg('b', T.frete_cidade_nao_encontrada); estado.esperandoFrete = { p: p, v: v }; addSugs([{ rotulo: 'N\u00e3o sei meu CEP', acao: function () { window.open('https://buscacepinter.correios.com.br/app/endereco/index.php', '_blank', 'noopener'); estado.esperandoFrete = { p: p, v: v }; } }]); return; }
      if (d.ambigua) { addMsg('b', 'Qual estado?'); estado.esperandoFrete = null; addSugs(d.ambigua.map(function (c) { return { rotulo: c.cidade + ' - ' + c.uf, acao: function () { calcularFrete(p, v, c.cidade + ' ' + c.uf); } }; })); return; }
      var espera = addMsg('b', 'Calculando\u2026');
      loja.frete(v, d.cep).then(function (ops) {
        espera.remove();
        ga('frete', { sku: v.sku, estimativa: !!d.estimativa });
        addMsg('b', txt('frete_produto', { produto: p.nome }));
        var box = h('div', { class: 'frete' });
        ops.forEach(function (op) {
          var preco = h('div', { class: 'fp' }, [op.de ? h('s', { text: op.de }) : null, h('b', { text: op.preco })]);
          var info = h('div', { class: 'fi' }, [h('span', { class: 'fn', text: op.descricao }), op.prazo ? h('span', { class: 'fz', text: op.prazo }) : null]
            .concat((op.detalhes || []).map(function (t) { return h('span', { class: 'fd', text: t }); })));
          box.appendChild(h('div', { class: 'op' + (op.retirada ? ' ret' : '') }, [info, preco]));
        });
        if (d.estimativa) box.appendChild(h('div', { class: 'est', text: txt('frete_estimativa', { cidade: d.cidade || texto, uf: d.uf || '' }) }));
        log.appendChild(box); rolar();
      }).catch(function (e) {
        espera.remove();
        ga('frete_falhou', { motivo: String(e) });
        addMsg('b', e === 'fora_site' ? T.frete_fora_site : e === 'sem_opcao' ? txt('frete_sem_opcao', { cep: d.cep.replace(/^(\d{5})(\d{3})$/, '$1-$2') }) : T.frete_indisponivel);
        addSugs([{ rotulo: T.ver_produto, acao: function () { abrirLink(utm(v.url)); } }]);
        botaoWhats(p.nome);
      });
    });
  }

  // ---------- sugest\u00f5es enquanto digita (j\u00e1 com a corre\u00e7\u00e3o de digita\u00e7\u00e3o) ----------
  var acItens = [], acSel = -1, acTimer = null;
  function fecharAc() { ac.classList.remove('ab'); ac.innerHTML = ''; acItens = []; acSel = -1; ta.removeAttribute('aria-activedescendant'); }
  function marcarAc(i) {
    acSel = i;
    ac.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); });
    if (i >= 0) ta.setAttribute('aria-activedescendant', 'ac-' + i); else ta.removeAttribute('aria-activedescendant');
  }
  function escolherAc(s) {
    fecharAc();
    ta.value = ''; autosize();
    ga('autocompletar', { texto: anonimizar(s.texto), n: s.n });
    acaoConsulta(copiar(s.consulta), s.texto);
  }
  function atualizarAc() {
    if (!REC.autocompletar || !motor || estado.esperandoFrete || estado.esperandoPedido) { fecharAc(); return; }
    var t = ta.value.trim();
    if (t.length < 3) { fecharAc(); return; }
    var lista = [];
    try { lista = motor.sugerirDigitacao(t, estado); } catch (e) { lista = []; }
    if (!lista.length) { fecharAc(); return; }
    ac.innerHTML = ''; acItens = lista; acSel = -1;
    if (lista.some(function (s) { return s.corrigido; })) ac.appendChild(h('div', { class: 'ti', text: 'Voc\u00ea quis dizer:' }));
    lista.forEach(function (s, i) {
      ac.appendChild(h('button', { type: 'button', id: 'ac-' + i, role: 'option', 'aria-selected': 'false', onmousedown: function (e) { e.preventDefault(); }, onclick: function () { escolherAc(s); } },
        [h('span', { text: s.texto }), h('span', { class: 'n', text: s.n + (s.n === 1 ? ' produto' : ' produtos') })]));
    });
    ac.classList.add('ab');
  }

  // ---------- composer ----------
  function autosize() { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; }
  ta.addEventListener('input', function () { autosize(); clearTimeout(acTimer); acTimer = setTimeout(atualizarAc, 150); });
  ta.addEventListener('blur', function () { setTimeout(fecharAc, 150); });
  ta.addEventListener('keydown', function (e) {
    if (ac.classList.contains('ab') && acItens.length) {
      if (e.key === 'ArrowDown') { e.preventDefault(); marcarAc((acSel + 1) % acItens.length); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); marcarAc(acSel <= 0 ? acItens.length - 1 : acSel - 1); return; }
      if (e.key === 'Enter' && !e.shiftKey && acSel >= 0) { e.preventDefault(); escolherAc(acItens[acSel]); return; }
    }
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); clearTimeout(acTimer); fecharAc(); enviar(ta.value); }
  });
  btnEnviar.addEventListener('click', function () { clearTimeout(acTimer); fecharAc(); enviar(ta.value); });

  // ---------- conversa preservada ao trocar de p\u00e1gina (mesma aba, mesma visita) ----------
  function restaurar() {
    if (!REC.lembrar_conversa) return false;
    var e = lerEstado();
    estado.carrinho = e.carrinho || [];
    atualizarBadge();
    var hist = e.historico || [];
    if (!hist.length) return false;
    restaurando = true;
    var ok = true;
    try {
      saudar();
      hist.forEach(function (it) {
        limparSugs();
        if (it.t === 'm') {
          var q = motor.entender(it.x, estado);
          if (q.intencao === 'frete' || q.intencao === 'comparar') return;
          bolhaUsuario(it.x); tratar(q);
        } else if (it.t === 'q' && it.q) { if (it.r) bolhaUsuario(it.r); else novaResposta(null); responderBusca(it.q); }
        else if (it.t === 'p' && it.p) mostrarProtocolo(it.p);
      });
    } catch (err) { ok = false; }
    restaurando = false;
    estado.esperandoPedido = null; estado.esperandoFrete = null;
    if (!ok) { log.innerHTML = ''; estado.historico = []; estado.consulta = null; gravarEstado({ historico: [] }); atualizarFab(); return false; }
    estado.historico = hist.slice();
    (e.comparar || []).forEach(function (id) { var p = motor.produto(id); if (p && estado.comparar.indexOf(p) < 0) estado.comparar.push(p); });
    estado.comparar.forEach(function (p) { sincronizarChecks(p.id, true); });
    atualizarBarra();
    rolar();
    return true;
  }

  // Reabre o chat se ele estava aberto na p\u00e1gina anterior
  atualizarBadge();
  atualizarFab();
  registrarVisto();
  if (REC.lembrar_conversa && salvo.aberto) alternar(true, true);
  agendarConvite();
  preCarregarCatalogo();
})();
