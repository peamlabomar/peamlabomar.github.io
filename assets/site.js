/* PEAM · NuMar · LAMARIS — partes comuns do site (cabeçalho, rodapé, acessibilidade e dados ao vivo).
   Para mudar o menu, o rodapé ou o endereço do sistema, edite só este arquivo. */
(function () {
  'use strict';

  // ---------- Configuração ----------
  var SISTEMA = 'https://script.google.com/macros/s/AKfycbzALu9rD7YwGHVgaIZSY_UgFbv7F-Ij3jkjyX6cpwqrUYijL5YgLs887Ys3b-AvLyvqEQ/exec';
  var CONFIG = {
    sistema: SISTEMA,
    agendar: 'agendar.html',
    api: SISTEMA + '?api=site',
    transparenciaCompleta: SISTEMA + '?pagina=transparente',
    email: 'peamlabomar@ufc.br',
    instagram: 'https://www.instagram.com/peam_ufc/',
    instagramNome: '@peam_ufc'
  };
  window.PEAM = { config: CONFIG };

  var MENU = [
    ['inicio', 'index.html', 'Início'],
    ['peam', 'peam.html', 'O PEAM'],
    ['equipe', 'equipe.html', 'Equipe'],
    ['nucleo', 'nucleo.html', 'Núcleo'],
    ['pesquisa', 'pesquisa.html', 'Pesquisa'],
    ['galeria', 'galeria.html', 'Galeria'],
    ['transparencia', 'transparencia.html', 'Transparência']
  ];

  // Dados de reserva: usados enquanto o sistema não responde (ou na prévia). Números do PEAM Transparente em 03/12/2026.
  var RESERVA = {
    reserva: true,
    atualizadoEm: '03/12/2026',
    historico: [
      { ano: 2022, sede: 239, itinerante: 826, equipe: 11, seguidores: 782, fonte: 'Relatório final PREX/UFC 2022' },
      { ano: 2023, sede: 1558, itinerante: 1710, equipe: 15, seguidores: 1498, fonte: 'Relatório final PREX/UFC 2023' },
      { ano: 2024, sede: 1817, itinerante: 3719, equipe: 23, seguidores: 2087, fonte: 'Relatório final PREX/UFC 2024' },
      { ano: 2025, sede: 1425, itinerante: 5131, equipe: 20, seguidores: 2535, fonte: 'Relatório final PREX/UFC 2025' },
      { ano: 2026, sede: 1037, itinerante: 5456, parcial: true, fonte: 'Ações registradas no sistema do PEAM (em andamento)' }
    ],
    locais: 48, municipios: 6,
    galeria: [], equipe: [],
    lamaris: [
      { tipo: 'Material didático', titulo: 'Guia educacional da Trilha Ecológica do Estuário do Rio Pacoti', autoria: 'Erick Souza da Rocha', ano: '2026', link: 'https://peamlabomar.github.io/trilha', situacao: 'Publicado' },
      { tipo: 'Material didático', titulo: 'Manual da Exposição Marinha Itinerante', autoria: 'Maiara Maia Borges', ano: '2026', link: 'https://peamlabomar.github.io/manual', situacao: 'Versão preliminar' },
      { tipo: 'Catálogo', titulo: 'Catálogo do Acervo da Vida Marinha', autoria: 'Equipe do PEAM', ano: '2026', link: '', situacao: 'Em breve' }
    ]
  };

  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { return Math.round(n || 0).toLocaleString('pt-BR'); };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var guardar = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* navegador sem armazenamento */ } };
  var ler = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  window.PEAM.esc = esc; window.PEAM.fmt = fmt;

  // ---------- Preferências de acessibilidade (aplicadas antes de desenhar a página) ----------
  var raiz = document.documentElement;
  var fonte = Number(ler('peam-fonte') || 0);
  if (fonte) raiz.setAttribute('data-fonte', String(fonte));
  if (ler('peam-contraste') === '1') raiz.classList.add('alto-contraste');
  if (ler('peam-links') === '1') raiz.classList.add('links-sublinhados');

  function montarCabecalho() {
    var pagina = document.body.getAttribute('data-pagina') || '';
    var alvo = document.getElementById('cabecalho');
    if (!alvo) return;
    alvo.outerHTML =
      '<a class="pular" href="#conteudo">Pular para o conteúdo</a>' +
      '<div class="barra-acess" role="region" aria-label="Recursos de acessibilidade"><div class="dentro">' +
        '<span class="rot">Acessibilidade:</span>' +
        '<button type="button" id="ac-menos" aria-label="Diminuir o tamanho do texto">A−</button>' +
        '<button type="button" id="ac-mais" aria-label="Aumentar o tamanho do texto">A+</button>' +
        '<button type="button" id="ac-contraste" aria-pressed="' + raiz.classList.contains('alto-contraste') + '">Alto contraste</button>' +
        '<button type="button" id="ac-links" aria-pressed="' + raiz.classList.contains('links-sublinhados') + '">Sublinhar links</button>' +
        '<span class="dir"><a href="acessibilidade.html"' + (pagina === 'acessibilidade' ? ' aria-current="page"' : '') + '>Sobre a acessibilidade</a></span>' +
      '</div></div>' +
      '<header class="topo"><div class="dentro">' +
        '<a class="marca" href="index.html" aria-label="PEAM, Programa de Educação Ambiental Marinha. Ir para o início">' +
          '<img src="assets/img/peam.png" alt="" width="199" height="46">' +
          '<span class="endosso">um programa do<br>NuMar · LABOMAR · UFC</span>' +
        '</a>' +
        '<button type="button" class="abrir-menu" aria-expanded="false" aria-controls="menu-principal">' +
          '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Menu</button>' +
        '<nav class="menu" id="menu-principal" aria-label="Menu principal">' +
          MENU.map(function (m) { return '<a href="' + m[1] + '"' + (m[0] === pagina ? ' aria-current="page"' : '') + '>' + m[2] + '</a>'; }).join('') +
          '<a class="agendar" href="' + CONFIG.agendar + '"' + (pagina === 'agendar' ? ' aria-current="page"' : '') + '>Agendar</a>' +
        '</nav>' +
      '</div></header>';

    var botaoMenu = $('.abrir-menu'), menu = $('#menu-principal');
    botaoMenu.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      botaoMenu.setAttribute('aria-expanded', String(aberto));
      if (aberto) menu.querySelector('a').focus();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && menu.classList.contains('aberto')) { menu.classList.remove('aberto'); botaoMenu.setAttribute('aria-expanded', 'false'); botaoMenu.focus(); }
    });

    var mudarFonte = function (d) {
      fonte = Math.max(0, Math.min(2, fonte + d));
      if (fonte) raiz.setAttribute('data-fonte', String(fonte)); else raiz.removeAttribute('data-fonte');
      guardar('peam-fonte', String(fonte));
      anunciar(fonte === 0 ? 'Texto no tamanho normal.' : 'Texto ampliado, nível ' + fonte + ' de 2.');
    };
    $('#ac-mais').addEventListener('click', function () { mudarFonte(1); });
    $('#ac-menos').addEventListener('click', function () { mudarFonte(-1); });
    $('#ac-contraste').addEventListener('click', function () {
      var on = raiz.classList.toggle('alto-contraste'); this.setAttribute('aria-pressed', String(on)); guardar('peam-contraste', on ? '1' : '0');
      anunciar(on ? 'Alto contraste ativado.' : 'Alto contraste desativado.');
    });
    $('#ac-links').addEventListener('click', function () {
      var on = raiz.classList.toggle('links-sublinhados'); this.setAttribute('aria-pressed', String(on)); guardar('peam-links', on ? '1' : '0');
      anunciar(on ? 'Links sublinhados.' : 'Links sem sublinhado.');
    });
  }

  // Mensagens para leitores de tela
  var aviso;
  function anunciar(t) {
    if (!aviso) { aviso = document.createElement('div'); aviso.className = 'so-leitor'; aviso.setAttribute('aria-live', 'polite'); document.body.appendChild(aviso); }
    aviso.textContent = ''; setTimeout(function () { aviso.textContent = t; }, 60);
  }
  window.PEAM.anunciar = anunciar;

  function montarRodape() {
    var alvo = document.getElementById('rodape');
    if (!alvo) return;
    alvo.outerHTML =
      '<section class="instituicoes" aria-label="Instituições"><div class="dentro">' +
        '<img class="lab" src="assets/img/labomar.png" alt="LABOMAR – Instituto de Ciências do Mar" width="197" height="42">' +
        '<img class="ufc" src="assets/img/ufc.png" alt="Universidade Federal do Ceará" width="48" height="62">' +
        '<img class="gov" src="assets/img/governo.png" alt="Ministério da Ciência, Tecnologia e Inovação, Ministério da Educação e Governo do Brasil" width="391" height="56">' +
      '</div></section>' +
      '<footer class="rodape"><div class="dentro">' +
        '<div><div class="assinatura">PEAM</div>' +
          '<div class="faixa" aria-hidden="true"><i style="background:#fbce5d"></i><i style="background:#216ed6"></i><i style="background:#f26f71"></i><i style="background:#53db76"></i></div>' +
          '<p>Programa de Educação Ambiental Marinha · NuMar · LABOMAR · UFC</p>' +
          '<p>Centro de Estudos Ambientais Costeiros (CEAC) · Eusébio (CE)</p></div>' +
        '<div><h3>Navegue</h3><ul>' + MENU.map(function (m) { return '<li><a href="' + m[1] + '">' + m[2] + '</a></li>'; }).join('') +
          '<li><a href="acessibilidade.html">Acessibilidade</a></li></ul></div>' +
        '<div><h3>Fale com a gente</h3>' +
          '<p><a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a></p>' +
          '<p>Respondemos em até 48 horas.</p>' +
          '<p><a href="' + CONFIG.instagram + '" rel="noopener">Instagram ' + CONFIG.instagramNome + '</a></p>' +
          '<p><a href="' + CONFIG.agendar + '">Agendar uma atividade</a></p></div>' +
      '</div><div class="dentro base">© PEAM · LABOMAR · Universidade Federal do Ceará</div></footer>';
  }

  // VLibras (tradução para Libras, Governo Federal). Carrega depois da página, sem travar nada.
  function carregarVLibras() {
    if (document.querySelector('[vw]')) return;
    var w = document.createElement('div');
    w.setAttribute('vw', ''); w.className = 'enabled';
    w.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    document.body.appendChild(w);
    var s = document.createElement('script');
    s.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    s.onload = function () { try { new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) { /* indisponível */ } };
    document.body.appendChild(s);
  }

  // ---------- Dados ao vivo (galeria, equipe, LAMARIS, números) ----------
  var dadosPromessa = null;
  window.PEAM.dados = function () {
    if (dadosPromessa) return dadosPromessa;
    dadosPromessa = new Promise(function (resolve) {
      try {
        var salvo = sessionStorage.getItem('peam-dados');
        if (salvo) { resolve(JSON.parse(salvo)); return; }
      } catch (e) { /* sem armazenamento */ }
      var pronto = false;
      // Sem resposta do sistema: usa a reserva, com a cópia dos dados por ação guardada no próprio site
      var usarReserva = function () {
        fetch('assets/dados-reserva.json').then(function (r) { return r.json(); })
          .then(function (t) { RESERVA.transparencia = t; resolve(RESERVA); })
          .catch(function () { resolve(RESERVA); });
      };
      var t = setTimeout(function () { if (!pronto) { pronto = true; usarReserva(); } }, 9000);
      fetch(CONFIG.api, { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (d) {
        if (pronto) return; pronto = true; clearTimeout(t);
        if (!d || !d.historico) { usarReserva(); return; }
        try { sessionStorage.setItem('peam-dados', JSON.stringify(d)); } catch (e) { /* ok */ }
        resolve(d);
      }).catch(function () { if (!pronto) { pronto = true; clearTimeout(t); usarReserva(); } });
    });
    return dadosPromessa;
  };

  // Números gerais (soma da série histórica)
  window.PEAM.totais = function (d) {
    var h = d.historico || [];
    var total = h.reduce(function (s, x) { return s + (x.sede || 0) + (x.itinerante || 0); }, 0);
    var anos = h.map(function (x) { return x.ano; });
    return { total: total, desde: Math.min.apply(null, anos), ate: Math.max.apply(null, anos), locais: d.locais || 0, municipios: d.municipios || 0 };
  };

  // Visor de fotos (acessível: foco no visor, Esc fecha, setas navegam, devolve o foco ao fechar)
  window.PEAM.visor = function (lista, inicio, origem) {
    var v = document.getElementById('visor');
    if (!v) {
      v = document.createElement('div');
      v.id = 'visor'; v.className = 'visor'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Foto ampliada');
      v.innerHTML = '<div class="palco"><img alt=""></div><p class="legenda" aria-live="polite"></p>' +
        '<div class="barra"><button type="button" data-a="ant" aria-label="Foto anterior">‹</button><button type="button" data-a="fechar">Fechar</button><button type="button" data-a="prox" aria-label="Próxima foto">›</button></div>';
      document.body.appendChild(v);
    }
    var i = inicio;
    var img = v.querySelector('img'), leg = v.querySelector('.legenda');
    var mostrar = function (n) { i = (n + lista.length) % lista.length; img.src = String(lista[i].foto).replace('sz=w1000', 'sz=w2000'); img.alt = lista[i].legenda || 'Foto de ação do PEAM'; leg.textContent = lista[i].legenda || ''; };
    var fechar = function () { v.classList.remove('aberto'); document.body.style.overflow = ''; document.removeEventListener('keydown', teclas); if (origem) origem.focus(); };
    var teclas = function (ev) {
      if (ev.key === 'Escape') fechar();
      else if (ev.key === 'ArrowRight') mostrar(i + 1);
      else if (ev.key === 'ArrowLeft') mostrar(i - 1);
      else if (ev.key === 'Tab') {
        var bs = v.querySelectorAll('button'), primeiro = bs[0], ultimo = bs[bs.length - 1];
        if (ev.shiftKey && document.activeElement === primeiro) { ev.preventDefault(); ultimo.focus(); }
        else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primeiro.focus(); }
      }
    };
    v.onclick = function (ev) { var b = ev.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'); if (a === 'fechar') fechar(); else mostrar(i + (a === 'prox' ? 1 : -1)); };
    mostrar(i);
    v.classList.add('aberto'); document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', teclas);
    v.querySelector('[data-a="fechar"]').focus();
  };

  // Grade de fotos (usada no Início e na Galeria)
  window.PEAM.fotos = function (alvo, lista, classe) {
    if (!lista.length) {
      alvo.innerHTML = '<div class="vazio">As fotos das ações aparecem aqui assim que forem aprovadas pela equipe. Enquanto isso, acompanhe o <a href="' + CONFIG.instagram + '" rel="noopener">' + CONFIG.instagramNome + '</a>.</div>';
      return;
    }
    alvo.className = classe;
    alvo.innerHTML = lista.map(function (f, n) {
      return '<button type="button" class="foto" data-n="' + n + '" aria-label="Ampliar foto: ' + esc(f.legenda || 'ação do PEAM') + '">' +
        '<img src="' + esc(f.foto) + '" alt="' + esc(f.legenda || 'Ação do PEAM') + '" loading="lazy" referrerpolicy="no-referrer">' +
        (classe === 'fotos' && f.legenda ? '<span>' + esc(f.legenda) + '</span>' : '') + '</button>';
    }).join('');
    alvo.onclick = function (ev) { var b = ev.target.closest('.foto'); if (b) window.PEAM.visor(lista, Number(b.getAttribute('data-n')), b); };
  };

  function iniciar() {
    montarCabecalho();
    montarRodape();
    if (document.readyState === 'complete') carregarVLibras(); else window.addEventListener('load', carregarVLibras);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
