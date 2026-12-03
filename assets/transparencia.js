/* PEAM Transparente — abas por ano, mapas, ações por mês, faixa etária e origem dos números.
   Mapas com Leaflet (OpenStreetMap). Cada mapa tem ao lado a lista dos mesmos locais, em texto. */
(function () {
  'use strict';
  var esc = PEAM.esc, fmt = PEAM.fmt;
  var TIPOS = ['Trilha Ecológica', 'PEAM Itinerante', 'Vem Trilhar'];
  var COR = { 'Trilha Ecológica': '#216ed6', 'PEAM Itinerante': '#e0555a', 'Vem Trilhar': '#2fa85a' };
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var plural = function (n, s, p) { return fmt(n) + ' ' + (n === 1 ? s : p); };
  var soma = function (l, f) { return l.reduce(function (a, x) { return a + (f ? f(x) : (x.n || 0)); }, 0); };

  // ---------- Leaflet sob demanda ----------
  var leaflet = (function () {
    var estado = 'parado', fila = [];
    return function (cb) {
      if (estado === 'ok') return cb(true);
      if (estado === 'falhou') return cb(false);
      fila.push(cb);
      if (estado !== 'parado') return;
      estado = 'carregando';
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
      var js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      var fim = function (ok) { estado = ok ? 'ok' : 'falhou'; fila.forEach(function (f) { try { f(ok); } catch (e) { /* segue */ } }); fila = []; };
      js.onload = function () { fim(!!(window.L && L.map)); };
      js.onerror = function () { fim(false); };
      document.head.appendChild(js);
    };
  })();

  // ---------- Blocos ----------
  function cartoes(lista) {
    return '<div class="numeros numeros-claros">' + lista.map(function (c) { return '<div class="numero"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join('') + '</div>';
  }

  function serie(h) {
    var max = Math.max.apply(null, h.map(function (x) { return (x.sede || 0) + (x.itinerante || 0); }).concat([1]));
    return '<section class="bloco-t" aria-labelledby="t-serie"><h3 id="t-serie">Pessoas atendidas por ano</h3>' +
      '<div class="serie" style="--n:' + h.length + '" aria-hidden="true">' + h.map(function (x) {
        var tot = (x.sede || 0) + (x.itinerante || 0);
        return '<div class="barra-ano' + (x.parcial ? ' parcial' : '') + '"><span class="total">' + fmt(tot) + '</span>' +
          '<div class="seg itin" style="height:' + (x.itinerante / max * 82) + '%"></div><div class="seg sede" style="height:' + (x.sede / max * 82) + '%"></div></div>';
      }).join('') + '</div>' +
      '<div class="anos" style="--n:' + h.length + '" aria-hidden="true">' + h.map(function (x) { return '<span>' + x.ano + (x.parcial ? '*' : '') + '</span>'; }).join('') + '</div>' +
      '<div class="legenda-graf" aria-hidden="true"><span><i style="background:var(--azul)"></i>Na sede (CEAC)</span><span><i style="background:var(--coral)"></i>PEAM Itinerante</span><span>* ano em andamento</span></div>' +
      '<div class="rolagem"><table class="tabela"><caption class="so-leitor">Pessoas atendidas por ano</caption><thead><tr><th scope="col">Ano</th><th scope="col">Na sede</th><th scope="col">Itinerante</th><th scope="col">Total</th><th scope="col">Fonte</th></tr></thead><tbody>' +
      h.map(function (x) { return '<tr><th scope="row">' + x.ano + (x.parcial ? ' (em andamento)' : '') + '</th><td>' + fmt(x.sede) + '</td><td>' + fmt(x.itinerante) + '</td><td><b>' + fmt((x.sede || 0) + (x.itinerante || 0)) + '</b></td><td>' + esc(x.fonte || '') + '</td></tr>'; }).join('') +
      '</tbody></table></div></section>';
  }

  function porMes(itens, id, sub) {
    var meses = [];
    itens.forEach(function (e) { if (e.mes && meses.indexOf(e.mes) === -1) meses.push(e.mes); });
    meses.sort(function (a, b) { return a - b; });
    if (!meses.length) return '';
    var linhas = meses.map(function (m) {
      var r = { mes: m, total: 0 };
      TIPOS.forEach(function (t) { r[t] = itens.filter(function (e) { return e.mes === m && e.tipo === t; }).length; r.total += r[t]; });
      return r;
    });
    var max = Math.max.apply(null, linhas.map(function (r) { return r.total; }).concat([1]));
    var usados = TIPOS.filter(function (t) { return itens.some(function (e) { return e.tipo === t; }); });
    return '<section class="bloco-t" aria-labelledby="t-mes-' + id + '"><h3 id="t-mes-' + id + '">Ações por mês</h3><p class="sub-t">' + sub + '</p>' +
      '<div class="meses" aria-hidden="true">' + linhas.map(function (r) {
        return '<div class="mes-linha"><span class="mes-rot">' + MESES[r.mes - 1] + '</span><span class="mes-barra">' +
          usados.map(function (t) { return r[t] ? '<i style="width:' + (r[t] / max * 100) + '%;background:' + COR[t] + '"></i>' : ''; }).join('') +
          '</span><b>' + r.total + '</b></div>';
      }).join('') + '</div>' +
      '<div class="legenda-graf" aria-hidden="true">' + usados.map(function (t) { return '<span><i style="background:' + COR[t] + '"></i>' + t + '</span>'; }).join('') + '</div>' +
      '<table class="so-leitor"><caption>Ações por mês e por tipo</caption><thead><tr><th scope="col">Mês</th>' + usados.map(function (t) { return '<th scope="col">' + t + '</th>'; }).join('') + '<th scope="col">Total</th></tr></thead><tbody>' +
      linhas.map(function (r) { return '<tr><th scope="row">' + MESES_LONGOS[r.mes - 1] + '</th>' + usados.map(function (t) { return '<td>' + r[t] + '</td>'; }).join('') + '<td>' + r.total + '</td></tr>'; }).join('') +
      '</tbody></table></section>';
  }

  function agrupar(acoes, tipo) {
    var g = {};
    acoes.forEach(function (a) {
      if (a.tipo !== tipo) return;
      var k = a.aprox ? String(a.local).toUpperCase() + '|' + String(a.municipio).toUpperCase() : a.lat.toFixed(3) + ',' + a.lon.toFixed(3);
      if (!g[k]) g[k] = { local: a.local, municipio: a.municipio, lat: a.lat, lon: a.lon, aprox: a.aprox, n: 0, acoes: 0 };
      g[k].n += a.n || 0; g[k].acoes += 1;
    });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (x, y) { return y.n - x.n; });
  }

  var contadorMapa = 0;
  function mapas(acoes, titulo, sub) {
    var id = 'm' + (++contadorMapa);
    var um = function (tipo, rotulo, desc) {
      var lista = agrupar(acoes, tipo);
      var tabela = lista.length ? '<div class="rolagem lista-locais"><table class="tabela"><caption class="so-leitor">' + rotulo + ': locais, ações e pessoas</caption><thead><tr><th scope="col">Local</th><th scope="col">Município</th><th scope="col">Ações</th><th scope="col">Pessoas</th></tr></thead><tbody>' +
        lista.map(function (g) { return '<tr><th scope="row">' + esc(g.local) + (g.aprox ? ' <span class="aprox" title="posição aproximada">~</span>' : '') + '</th><td>' + esc(g.municipio) + '</td><td>' + g.acoes + '</td><td>' + fmt(g.n) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : '<p class="sub-t">Nenhuma ação com local registrado neste período.</p>';
      return '<div class="mapa-cartao"><span class="etq-tipo" style="--c:' + COR[tipo] + '">' + rotulo + '</span><h4>' + desc + '</h4>' +
        '<p class="sub-t">' + fmt(soma(lista)) + ' pessoas em ' + plural(soma(lista, function (g) { return g.acoes; }), 'ação', 'ações') + ', ' + plural(lista.length, 'local', 'locais') + '.</p>' +
        '<div class="mapa" id="' + id + '-' + (tipo === 'Trilha Ecológica' ? 't' : 'i') + '" role="img" aria-label="Mapa: ' + esc(desc) + '. A tabela logo abaixo traz os mesmos locais."></div>' + tabela + '</div>';
    };
    var html = '<section class="bloco-t" aria-labelledby="t-' + id + '"><h3 id="t-' + id + '">' + titulo + '</h3><p class="sub-t">' + sub + '</p><div class="mapas">' +
      um('Trilha Ecológica', 'Trilha Ecológica', 'De onde vêm os grupos que visitam o CEAC') +
      um('PEAM Itinerante', 'PEAM Itinerante', 'Aonde a equipe do PEAM foi') + '</div>' +
      '<p class="sub-t">Pontos com borda tracejada (e ~ na tabela) estão no centro do município, porque o endereço exato ainda não foi encontrado. O Vem Trilhar não entra nos mapas porque acontece na própria sede.</p></section>';
    var desenhar = function (ceac) {
      [['Trilha Ecológica', 't'], ['PEAM Itinerante', 'i']].forEach(function (par) {
        var el = document.getElementById(id + '-' + par[1]), lista = agrupar(acoes, par[0]);
        if (!el) return;
        leaflet(function (ok) {
          if (!ok) { el.innerHTML = '<p class="sub-t" style="padding:16px">O mapa não carregou agora. A tabela abaixo traz os mesmos locais.</p>'; return; }
          try {
            var max = Math.max.apply(null, lista.map(function (g) { return g.n; }).concat([1]));
            var map = L.map(el, { scrollWheelZoom: false }).setView([ceac.lat, ceac.lon], 10);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 18 }).addTo(map);
            lista.forEach(function (g) {
              L.circleMarker([g.lat, g.lon], { radius: 5 + Math.sqrt(g.n / max) * 18, color: COR[par[0]], fillColor: COR[par[0]], fillOpacity: g.aprox ? 0.3 : 0.6, weight: 1.5, dashArray: g.aprox ? '3 3' : null })
                .bindTooltip('<b>' + esc(g.local) + '</b> (' + esc(g.municipio) + ')<br>' + fmt(g.n) + ' pessoas, ' + plural(g.acoes, 'ação', 'ações')).addTo(map);
            });
            L.marker([ceac.lat, ceac.lon], { title: 'Sede do PEAM, CEAC, Eusébio', icon: L.divIcon({ className: 'pt-ceac', html: '★', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(map);
            if (lista.length) map.fitBounds(L.latLngBounds(lista.map(function (g) { return [g.lat, g.lon]; }).concat([[ceac.lat, ceac.lon]])).pad(0.15));
          } catch (e) { el.innerHTML = '<p class="sub-t" style="padding:16px">O mapa não carregou agora. A tabela abaixo traz os mesmos locais.</p>'; }
        });
      });
    };
    return { html: html, desenhar: desenhar };
  }

  function faixaEtaria(f) {
    if (!f || !f.total) return '';
    var max = Math.max.apply(null, f.faixas.map(function (x) { return x.acoes; }).concat([1]));
    return '<section class="bloco-t" aria-labelledby="t-faixa"><h3 id="t-faixa">Faixa etária atendida</h3><p class="sub-t">Em quantas ações cada faixa esteve presente, segundo os relatórios da equipe (' + plural(f.total, 'ação com relatório', 'ações com relatório') + '). Uma ação pode atender mais de uma faixa.</p>' +
      '<ul class="faixas">' + f.faixas.map(function (x) {
        return '<li><span class="f-rot">' + esc(x.faixa) + '</span><span class="f-barra" aria-hidden="true"><i style="width:' + (x.acoes / max * 100) + '%"></i></span><b>' + plural(x.acoes, 'ação', 'ações') + '</b></li>';
      }).join('') + '</ul></section>';
  }

  function origem(ev) {
    var bases = ['Informado no relatório', 'Informado no agendamento', 'Previsto no agendamento', 'Informado pela coordenação', 'Estimado pela descrição', 'Estimado pelo modelo', 'Estimado pelo público do evento'];
    var usadas = bases.filter(function (b) { return ev.some(function (e) { return e.base === b; }); });
    if (!usadas.length) return '';
    return '<section class="bloco-t" aria-labelledby="t-origem"><h3 id="t-origem">De onde vêm os números</h3><p class="sub-t">Cada pessoa contada tem uma origem rastreável: o número real do relatório da equipe, o informado no agendamento ou uma estimativa explicada.</p>' +
      '<div class="rolagem"><table class="tabela"><caption class="so-leitor">Pessoas atendidas por tipo de atividade e origem do número</caption><thead><tr><th scope="col">Atividade</th>' + usadas.map(function (b) { return '<th scope="col">' + b + '</th>'; }).join('') + '<th scope="col">Total</th></tr></thead><tbody>' +
      TIPOS.map(function (t) {
        var d = ev.filter(function (e) { return e.tipo === t; }); if (!d.length) return '';
        return '<tr><th scope="row">' + t + '</th>' + usadas.map(function (b) { var v = soma(d.filter(function (e) { return e.base === b; })); return '<td>' + (v ? fmt(v) : '–') + '</td>'; }).join('') + '<td><b>' + fmt(soma(d)) + '</b></td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  // ---------- Abas ----------
  PEAM.dados().then(function (d) {
    var h = d.historico || [], T = d.transparencia || { eventos: [], mapa: [] };
    var ev = (T.eventos || []).filter(function (e) { return TIPOS.indexOf(e.tipo) !== -1; }), mp = T.mapa || [];
    var ceac = T.ceac || { lat: -3.943, lon: -38.433 };
    var anos = [];
    ev.concat(mp).forEach(function (x) { var a = String(x.ano); if (/^\d{4}$/.test(a) && anos.indexOf(a) === -1) anos.push(a); });
    anos.sort().reverse();
    var tot = PEAM.totais(d);
    var inicioMapa = mp.map(function (a) { return Number(a.ano) * 100 + (a.mes || 1); }).sort()[0] || 0;
    var desde = inicioMapa ? MESES[(inicioMapa % 100) - 1] + '/' + Math.floor(inicioMapa / 100) : '';

    function geral() {
      var m = mapas(mp, 'Onde o PEAM atua', 'Trilhas Ecológicas e ações do PEAM Itinerante desde ' + desde + ', somadas. Quanto maior o ponto, mais pessoas.');
      return {
        html: cartoes([[fmt(tot.total), 'pessoas atendidas de ' + tot.desde + ' a ' + tot.ate],
          [fmt(soma(h, function (x) { return x.sede || 0; })), 'na sede, no CEAC'],
          [fmt(soma(h, function (x) { return x.itinerante || 0; })), 'com o PEAM Itinerante'],
          [fmt(tot.locais), 'locais em ' + tot.municipios + ' municípios desde ' + desde]]) +
          serie(h) + m.html,
        desenhar: function () { m.desenhar(ceac); }
      };
    }
    function ano(a) {
      var e = ev.filter(function (x) { return String(x.ano) === a; }), mpa = mp.filter(function (x) { return String(x.ano) === a; });
      var hh = h.filter(function (x) { return String(x.ano) === a; })[0];
      var partes = [], desenhos = [];
      if (e.length) {
        var n = function (t) { return soma(e.filter(function (x) { return x.tipo === t; })); }, c = function (t) { return e.filter(function (x) { return x.tipo === t; }).length; };
        partes.push(cartoes([[fmt(soma(e)), 'pessoas atendidas em ' + a], [fmt(e.length), 'ações realizadas'],
          [fmt(c('Trilha Ecológica')), 'Trilhas Ecológicas · ' + fmt(n('Trilha Ecológica')) + ' pessoas'],
          [fmt(c('PEAM Itinerante')), 'ações do Itinerante · ' + fmt(n('PEAM Itinerante')) + ' pessoas'],
          [fmt(c('Vem Trilhar')), 'edições do Vem Trilhar · ' + fmt(n('Vem Trilhar')) + ' pessoas']]));
        partes.push(porMes(e, a, 'Trilha Ecológica, PEAM Itinerante e Vem Trilhar.'));
      } else if (hh) {
        partes.push(cartoes([[fmt(hh.sede + hh.itinerante), 'pessoas atendidas em ' + a], [fmt(hh.sede), 'na sede, no CEAC'], [fmt(hh.itinerante), 'com o PEAM Itinerante'], [fmt(mpa.length), 'ações com local registrado']]));
        partes.push('<p class="sub-t nota-ano">Os totais de ' + a + ' vêm do relatório final à PREX/UFC. Os mapas e o gráfico por mês mostram só as ações registradas com local, por isso somam menos que o total do ano.</p>');
        partes.push(porMes(mpa, a, 'Ações com local registrado.'));
      }
      var m = mapas(mpa, 'Onde o PEAM atuou em ' + a, 'Quanto maior o ponto, mais pessoas.');
      partes.push(m.html); desenhos.push(function () { m.desenhar(ceac); });
      if (e.length && a === anos.filter(function (x) { return ev.some(function (y) { return String(y.ano) === x; }); })[0]) partes.push(faixaEtaria(T.faixaEtaria));
      if (e.length) partes.push(origem(e));
      return { html: partes.join(''), desenhar: function () { desenhos.forEach(function (f) { f(); }); } };
    }

    var abas = [{ id: 'geral', rot: 'Geral (' + tot.desde + '–' + tot.ate + ')' }].concat(anos.map(function (a) { return { id: a, rot: a }; }));
    var lista = document.getElementById('abas-t'), alvo = document.getElementById('paineis-t'), feitos = {};
    lista.innerHTML = abas.map(function (a, i) {
      return '<button type="button" role="tab" id="aba-' + a.id + '" aria-controls="painel-' + a.id + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(a.rot) + '</button>';
    }).join('');
    alvo.innerHTML = abas.map(function (a, i) { return '<div role="tabpanel" id="painel-' + a.id + '" aria-labelledby="aba-' + a.id + '" tabindex="0"' + (i ? ' hidden' : '') + '></div>'; }).join('');
    function abrir(id, focar) {
      abas.forEach(function (a) {
        var b = document.getElementById('aba-' + a.id), p = document.getElementById('painel-' + a.id), sel = a.id === id;
        b.setAttribute('aria-selected', String(sel)); b.tabIndex = sel ? 0 : -1; p.hidden = !sel;
        if (sel && focar) b.focus();
      });
      if (!feitos[id]) { var m = id === 'geral' ? geral() : ano(id); document.getElementById('painel-' + id).innerHTML = m.html; feitos[id] = true; m.desenhar(); }
    }
    lista.addEventListener('click', function (ev2) { var b = ev2.target.closest('[role=tab]'); if (b) abrir(b.id.replace('aba-', '')); });
    lista.addEventListener('keydown', function (ev2) {
      var i = abas.findIndex(function (a) { return document.getElementById('aba-' + a.id).getAttribute('aria-selected') === 'true'; });
      if (ev2.key === 'ArrowRight') { ev2.preventDefault(); abrir(abas[(i + 1) % abas.length].id, true); }
      if (ev2.key === 'ArrowLeft') { ev2.preventDefault(); abrir(abas[(i - 1 + abas.length) % abas.length].id, true); }
      if (ev2.key === 'Home') { ev2.preventDefault(); abrir(abas[0].id, true); }
      if (ev2.key === 'End') { ev2.preventDefault(); abrir(abas[abas.length - 1].id, true); }
    });
    var inicial = (location.hash || '').replace('#', '');
    abrir(abas.some(function (a) { return a.id === inicial; }) ? inicial : 'geral');
    if (d.reserva) document.getElementById('aviso-reserva').hidden = false;
  });
})();
