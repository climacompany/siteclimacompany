// Mensagem pronta do WhatsApp com a origem do contato.
//
// - Quem chegou ao site clicando num anúncio do Google (o link do anúncio traz
//   gclid, gbraid, wbraid ou gad_source) manda:
//   "Olá, vi o anúncio de vocês no Google e gostaria de um orçamento."
// - Qualquer outro visitante manda:
//   "Olá, vim pelo site e gostaria de um orçamento."
// - Nos produtos, a mensagem termina com "do produto: <nome>."
//
// O botão de WhatsApp dentro do próprio anúncio (configurado no Google Ads)
// manda "Olá, vim pelo Google e gostaria de um orçamento.", então a primeira
// mensagem mostra por qual dos três caminhos o cliente chegou.
(function () {
  var CHAVE = 'cc_origem';

  function veioDoAnuncio() {
    var p = new URLSearchParams(window.location.search);
    if (p.has('gclid') || p.has('gbraid') || p.has('wbraid') || p.has('gad_source')) return true;
    var fonte = (p.get('utm_source') || '').toLowerCase();
    var meio = (p.get('utm_medium') || '').toLowerCase();
    return fonte === 'google' && (meio === 'cpc' || meio === 'ppc' || meio === 'paid');
  }

  // A origem fica guardada enquanto a aba estiver aberta, para valer também
  // quando o visitante passa da página inicial para os produtos.
  var origem = veioDoAnuncio() ? 'google' : 'site';
  try {
    if (origem === 'google') sessionStorage.setItem(CHAVE, 'google');
    else if (sessionStorage.getItem(CHAVE) === 'google') origem = 'google';
  } catch (e) {
    // Sem sessionStorage (aba anônima com bloqueio): vale só a página atual.
  }

  function mensagem(produto) {
    var inicio = origem === 'google'
      ? 'Olá, vi o anúncio de vocês no Google e gostaria de um orçamento'
      : 'Olá, vim pelo site e gostaria de um orçamento';
    return inicio + (produto ? ' do produto: ' + produto : '') + '.';
  }

  function ajustar(link) {
    var href = link.getAttribute('href') || '';
    var numero = href.match(/^https?:\/\/wa\.me\/(\d+)/i) ||
      href.match(/^https?:\/\/api\.whatsapp\.com\/send\/?\?(?:.*&)?phone=(\d+)/i);
    if (!numero) return;
    var textoAtual = '';
    try { textoAtual = new URL(href).searchParams.get('text') || ''; } catch (e) {}
    var produto = ((textoAtual.match(/produto:\s*(.+?)\.?\s*$/i) || [])[1] || '').trim();
    var novo = 'https://wa.me/' + numero[1] + '?text=' + encodeURIComponent(mensagem(produto));
    if (novo !== href) link.setAttribute('href', novo);
  }

  function ajustarTudo(raiz) {
    if (!raiz || !raiz.querySelectorAll) return;
    if (raiz.matches && raiz.matches('a[href]')) ajustar(raiz);
    raiz.querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com"]').forEach(ajustar);
  }

  function iniciar() {
    ajustarTudo(document);
    // Os cards de produto são montados depois, pelo produtos.js.
    new MutationObserver(function (mudancas) {
      mudancas.forEach(function (m) { m.addedNodes.forEach(ajustarTudo); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  // Garantia: ajusta o link no momento do clique, antes de abrir o WhatsApp.
  document.addEventListener('click', function (ev) {
    var link = ev.target && ev.target.closest && ev.target.closest('a[href]');
    if (link) ajustar(link);
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
