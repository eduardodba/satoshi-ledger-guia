/**
 * ============================================================================
 *  RELATÓRIO MENSAL POR EMAIL
 *
 *  Regra de segurança (inegociável): o destino é SEMPRE o dono da conta que
 *  executa o script. Nenhuma função deste arquivo aceita um endereço de
 *  destinatário — não existe parâmetro "to". O email é montado a partir da
 *  planilha e enviado via MailApp para Session.getActiveUser().getEmail().
 *
 *  Uso:
 *    enviarEmailRelatorioMensal()            → último mês fechado
 *    enviarEmailRelatorioMensal('2026-09')   → mês específico
 *    enviarEmailRelatorioMensalTeste()       → envia o último mês fechado e loga
 *
 *  Automatização: crie um gatilho diário para enviarEmailRelatorioMensalSePreciso
 *  (envia uma única vez, no primeiro dia após o fechamento do mês).
 * ============================================================================
 */

var EMAIL_MENSAL = Object.freeze({
  MESES: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
          'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  MESES_CURTO: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun',
                'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  COR_BRL: '#0f9d6e',
  COR_USD: '#f7931a',
  COR_POS: '#0f9d6e',
  COR_NEG: '#d92d20',
  PROP_ULTIMO_ENVIO: 'LAST_EMAIL_REPORT',
  PROP_DESTINO: 'EMAIL_DESTINO'
});

// ---------------------------------------------------------------------------
// Entradas públicas
// ---------------------------------------------------------------------------

/** Envia o relatório de um mês (padrão: último mês fechado). */
/** Texto do relatório mensal para o Telegram (HTML do bot). */
function textoTelegramMensal_(d) {
  var varPct = Number(d.retornoBrl) || 0;
  var t = [];
  t.push('<b>📊 RELATÓRIO MENSAL · ' + nomeDoMes_(d.mes).toUpperCase() + '</b>');
  t.push('');
  t.push('💰 <b>' + formatMoney_(d.valorBrl + d.caixaBrl, 'BRL') + '</b> · <b>' + (varPct >= 0 ? '+' : '') + formatNumber_(varPct, 1) + '%</b> no mês');
  t.push('<code>' + Number(d.qtd).toFixed(8) + ' BTC</code> · PM <code>' + formatMoney_(d.pmBrl, 'BRL') + '</code>');
  t.push('');
  t.push('📥 Aportes: <b>' + formatMoney_(d.aportesBrl, 'BRL') + '</b>' + (d.aportesN ? ' (' + d.aportesN + (d.aportesN === 1 ? ' compra' : ' compras') + ')' : ''));
  t.push('📤 Vendas: <b>' + (d.resgatesN ? formatMoney_(d.resgatesBrl, 'BRL') : 'nenhuma') + '</b>');
  t.push('₿ Bitcoin: <b>' + (d.btcBrlVar >= 0 ? '+' : '') + formatNumber_(d.btcBrlVar, 1) + '%</b>');
  var diff = varPct - d.btcBrlVar;
  t.push('📉 Contra o BTC: <b>' + (diff >= 0 ? '+' : '') + formatNumber_(diff, 1) + ' p.p.</b>');
  if (d.aave) {
    t.push('');
    t.push('🔐 <b>EMPRÉSTIMO AAVE</b>');
    t.push('• Garantia: <code>' + Number(d.aave.col).toFixed(8) + ' BTC</code> · ' + formatMoney_(d.aave.colBrl, 'BRL'));
    t.push('• Dívida: <code>' + formatMoney_(d.aave.debt, 'USD') + '</code> · ' + formatMoney_(d.aave.debtBrl, 'BRL'));
    t.push('• Juros do mês: <code>' + formatMoney_(d.aave.jurosMes, 'USD') + '</code>');
    t.push('• Health <b>' + formatNumber_(d.aave.hf, 2) + '</b> · LTV <b>' + formatNumber_(d.aave.ltv, 1) + '%</b>');
  }
  t.push('');
  var pctMeta = d.meta > 0 ? Math.min(100, (d.qtd / d.meta) * 100) : 0;
  t.push('🎯 Meta: <code>' + Number(d.qtd).toFixed(8) + '</code> de <b>' + Number(d.meta).toFixed(2) + ' BTC</b> · ' + formatNumber_(pctMeta, 1) + '%');
  t.push('');
  t.push('<i>' + (varPct >= 0 ? 'Mês de alta' : 'Mês de queda') + ': o BTC ' + (d.btcBrlVar >= 0 ? 'subiu' : 'caiu') + ' ' +
    formatNumber_(Math.abs(d.btcBrlVar), 1) + '% e a carteira fechou em ' + (varPct >= 0 ? '+' : '') + formatNumber_(varPct, 1) + '%.' +
    (d.aportesN ? ' Você aportou ' + formatMoney_(d.aportesBrl, 'BRL') + ' no caminho.' : '') + '</i>');
  t.push('');
  t.push('<a href="' + urlDashboard_() + '">abrir o dashboard →</a>');
  return t.join('\n');
}

function enviarEmailRelatorioMensal(mes) {
  var alvo = mes || mesFechadoAnterior_();
  var dados = dadosDoMes_(alvo);
  if (!dados.ok) throw new Error(dados.erro);
  var canais = avisoCanais_('monthly');
  if (!canais.algum) return { ok: true, pulado: true, motivo: 'relatório mensal desligado nas notificações', mes: alvo };

  var feito = { email: false, telegram: false };
  var assunto = '';
  if (canais.email) {
    var carta = montarEmailMensal_(dados);
    assunto = carta.assunto;
    var destino = donoDaConta_();
    assertDestinoPermitido_(destino);
    MailApp.sendEmail({
      to: destino,
      subject: carta.assunto,
      htmlBody: carta.html,
      inlineImages: carta.imagens,
      name: 'Satoshi Ledger'
    });
    feito.email = true;
  }
  if (canais.tg) {
    telegramSendMessage_(textoTelegramMensal_(dados));
    feito.telegram = true;
  }

  PropertiesService.getScriptProperties().setProperty(EMAIL_MENSAL.PROP_ULTIMO_ENVIO, alvo);
  return { ok: true, mes: alvo, assunto: assunto, canais: feito };
}

/** Atalho para rodar no editor e conferir o log. */
function enviarEmailRelatorioMensalTeste() {
  var r = enviarEmailRelatorioMensal();
  Logger.log(JSON.stringify(r));
  return r;
}

/**
 * Roda diariamente (gatilho) e envia uma única vez por mês, no primeiro dia
 * após o fechamento. Idempotente via Script Property.
 */
function enviarEmailRelatorioMensalSePreciso() {
  var alvo = mesFechadoAnterior_();
  var ultimo = PropertiesService.getScriptProperties().getProperty(EMAIL_MENSAL.PROP_ULTIMO_ENVIO);
  if (ultimo === alvo) return { ok: true, pulado: true, motivo: 'já enviado', mes: alvo };
  return enviarEmailRelatorioMensal(alvo);
}

// ---------------------------------------------------------------------------
// Segurança do destinatário
// ---------------------------------------------------------------------------

/**
 * Destino do relatório. Só pode ser o dono da conta.
 *
 * O Apps Script só devolve o email em Session.getEffectiveUser().getEmail()
 * quando o projeto tem o escopo userinfo.email; sem ele, a chamada volta
 * vazia (foi exatamente o erro de 21/10). Para não depender desse escopo,
 * o endereço é fixado na Script Property EMAIL_DESTINO — que só o dono do
 * script consegue alterar. Se o Session devolver um email diferente do
 * configurado, o envio é bloqueado.
 */
function donoDaConta_() {
  var sessao = '';
  try { sessao = String(Session.getEffectiveUser().getEmail() || '').trim(); } catch (e) {}
  try { if (!sessao) sessao = String(Session.getActiveUser().getEmail() || '').trim(); } catch (e2) {}

  var props = PropertiesService.getScriptProperties();
  var configurado = String(props.getProperty(EMAIL_MENSAL.PROP_DESTINO) || '').trim();

  if (sessao && configurado && sessao.toLowerCase() !== configurado.toLowerCase()) {
    throw new Error('Envio bloqueado: EMAIL_DESTINO (' + configurado + ') difere do dono da conta (' + sessao + ').');
  }

  var destino = configurado || sessao;
  if (!destino) {
    throw new Error('Destino não configurado. Defina a propriedade de script EMAIL_DESTINO com o seu email.');
  }
  return destino;
}

/** Bloqueia qualquer destino que não seja o próprio dono. */
function assertDestinoPermitido_(destino) {
  var dono = donoDaConta_();
  if (String(destino || '').trim().toLowerCase() !== dono.toLowerCase()) {
    throw new Error('Envio bloqueado: este relatório só pode ir para ' + dono + '.');
  }
  return dono;
}

// ---------------------------------------------------------------------------
// Dados do mês
// ---------------------------------------------------------------------------

/** Primeiro dia do mês seguinte ao último mês fechado → mês anterior. */
function mesFechadoAnterior_() {
  var agora = new Date();
  var d = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
}

function dadosDoMes_(mes) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var contribuicoes = readContributions_(ss);
  var diario = readDailyHistory_(ss);
  var linhas = diario.filter(function (d) { return d.date.slice(0, 7) === mes; });
  if (!linhas.length) return { ok: false, erro: 'Sem histórico diário para ' + mes + '.' };

  var primeiro = linhas[0], ultimo = linhas[linhas.length - 1];
  var anterior = null;
  for (var i = diario.length - 1; i >= 0; i--) {
    if (diario[i].date < mes + '-01') { anterior = diario[i]; break; }
  }
  if (!anterior) return { ok: false, erro: 'Sem fechamento do mês anterior a ' + mes + '.' };

  var fxFim = ultimo.balanceUsd > 0 ? ultimo.balanceBrl / ultimo.balanceUsd : 0;
  var fxIni = anterior.balanceUsd > 0 ? anterior.balanceBrl / anterior.balanceUsd : fxFim;

  var doMes = contribuicoes.filter(function (c) {
    return c.date.slice(0, 7) === mes && !c.isAdjustment;
  });
  var compras = doMes.filter(function (c) { return c.amountUsd > 0; });
  var vendas = doMes.filter(function (c) { return c.amountUsd < 0; });
  var externos = compras.filter(function (c) { return c.origin === CONTRIBUTION_ORIGIN.NEW; });

  var caixaFim = caixaAte_(contribuicoes, ultimo.date);
  var caixaIni = caixaAte_(contribuicoes, anterior.date);

  var retorno = retornoDoMes_(anterior, ultimo, externos);

  return {
    ok: true,
    mes: mes,
    ref: ultimo.date,
    inicio: anterior.date,
    precoUsdIni: anterior.btcPrice,
    precoUsdFim: ultimo.btcPrice,
    fxIni: fxIni,
    fxFim: fxFim,
    qtd: ultimo.quantityBtc,
    pmUsd: ultimo.averagePrice,
    pmBrl: ultimo.averagePrice * fxFim,
    valorUsd: ultimo.balanceUsd,
    valorBrl: ultimo.balanceBrl,
    caixaUsd: caixaFim,
    caixaBrl: caixaFim * fxFim,
    caixaIniUsd: caixaIni,
    aportesN: compras.length,
    aportesUsd: compras.reduce(function (a, c) { return a + c.amountUsd; }, 0),
    aportesBrl: compras.reduce(function (a, c) { return a + c.amountUsd * cambialDaLinha_(c, fxFim); }, 0),
    resgatesN: vendas.length,
    resgatesUsd: Math.abs(vendas.reduce(function (a, c) { return a + c.amountUsd; }, 0)),
    retornoBrl: retorno.brl,
    retornoUsd: retorno.usd,
    resultadoBrl: retorno.resultadoBrl,
    resultadoUsd: retorno.resultadoUsd,
    btcBrlIni: anterior.btcPrice * fxIni,
    btcBrlFim: ultimo.btcPrice * fxFim,
    btcBrlVar: anterior.btcPrice > 0 ? ((ultimo.btcPrice * fxFim) / (anterior.btcPrice * fxIni) - 1) * 100 : 0,
    btcUsdVar: anterior.btcPrice > 0 ? (ultimo.btcPrice / anterior.btcPrice - 1) * 100 : 0,
    valorBrlIni: anterior.balanceBrl,
    caixaBrlIni: caixaIni * fxIni,
    compras: compras.map(function (c) {
      return { date: c.date, amount: c.amountUsd, price: c.priceUsd, quantity: c.quantity };
    }),
    vendas: vendas.map(function (c) {
      return { date: c.date, amount: c.amountUsd, price: c.priceUsd, quantity: c.quantity };
    }),
    aave: (function () {
      var loan = null;
      try { loan = getAaveLoan_(); } catch (e) { loan = null; }
      if (!loan || !(Number(loan.debtUsd) > 0) || !(Number(loan.collateralBtc) > 0)) return null;
      var preco = Number(ultimo.btcPrice) || 0;
      var fx = fxFim || 1;
      var col = Number(loan.collateralBtc) || 0;
      var debt = Number(loan.debtUsd) || 0;
      var thr = Number(loan.liqThreshold) || 85;
      var ltvMax = Number(loan.ltvMax) || 81;
      var rate = Number(loan.rate) || 0;
      var colUsd = col * preco;
      var hf = debt > 0 ? (colUsd * thr / 100) / debt : 0;
      var liq = col > 0 ? (debt / (thr / 100)) / col : 0;
      var queda = preco > 0 ? Math.max(0, (1 - liq / preco) * 100) : 0;
      return {
        col: col, colBrl: colUsd * fx, debt: debt, debtBrl: debt * fx,
        jurosMes: debt * (rate / 100) / 12,
        hf: hf, ltv: colUsd > 0 ? (debt / colUsd) * 100 : 0, ltvMax: ltvMax,
        liq: liq, queda: queda
      };
    })(),
    meta: getGoalBtc_() > 0 ? getGoalBtc_() : 1,
    serie: linhas.map(function (d) {
      return { dia: Number(d.date.slice(8, 10)), usd: d.balanceUsd, brl: d.balanceBrl };
    })
  };
}

function cambialDaLinha_(c, fallback) {
  var fx = (c.priceBrl && c.priceUsd) ? c.priceBrl / c.priceUsd : 0;
  return fx > 0 ? fx : fallback;
}

/** Saldo de caixa considerando todos os lançamentos até a data. */
function caixaAte_(contribuicoes, iso) {
  var saldo = 0;
  contribuicoes.forEach(function (c) {
    if (c.date > iso) return;
    if (c.isAdjustment) saldo += c.amountUsd;
    else if (c.amountUsd < 0) saldo += Math.abs(c.amountUsd);
    else if (c.origin === CONTRIBUTION_ORIGIN.CASH || c.origin === CONTRIBUTION_ORIGIN.CASH_SPECIAL) saldo -= c.amountUsd;
  });
  return saldo;
}

/** Modified Dietz em USD e em BRL (fluxos externos = aportes de dinheiro novo). */
function retornoDoMes_(anterior, ultimo, externos) {
  var d0 = new Date(anterior.date + 'T12:00:00');
  var d1 = new Date(ultimo.date + 'T12:00:00');
  var dias = (d1 - d0) / 86400000 + 1;
  var fxFim = ultimo.balanceUsd > 0 ? ultimo.balanceBrl / ultimo.balanceUsd : 0;

  var fluxoUsd = 0, fluxoBrl = 0, pondUsd = 0, pondBrl = 0;
  externos.forEach(function (c) {
    var fx = cambialDaLinha_(c, fxFim);
    var decorridos = Math.max(0, Math.min(dias, (new Date(c.date + 'T12:00:00') - d0) / 86400000));
    var peso = (dias - decorridos) / dias;
    fluxoUsd += c.amountUsd;
    fluxoBrl += c.amountUsd * fx;
    pondUsd += c.amountUsd * peso;
    pondBrl += c.amountUsd * fx * peso;
  });

  var resUsd = ultimo.balanceUsd - anterior.balanceUsd - fluxoUsd;
  var resBrl = ultimo.balanceBrl - anterior.balanceBrl - fluxoBrl;
  var denUsd = anterior.balanceUsd + pondUsd;
  var denBrl = anterior.balanceBrl + pondBrl;

  return {
    usd: denUsd > 0 ? (resUsd / denUsd) * 100 : 0,
    brl: denBrl > 0 ? (resBrl / denBrl) * 100 : 0,
    resultadoUsd: resUsd,
    resultadoBrl: resBrl
  };
}

// ---------------------------------------------------------------------------
// Montagem do email
// ---------------------------------------------------------------------------

function formatNumber_(v, dec) {
  var d = dec === undefined ? 2 : dec;
  return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
}

function dataLonga_(iso) {
  var m = String(iso || '').slice(0, 10).split('-');
  if (m.length < 3) return String(iso || '');
  return m[2] + '/' + m[1] + '/' + m[0];
}

// ---------------------------------------------------------------------------
// MODELO NOVO (v2.59) — e-mail sem gráficos, com análise do mês
// ---------------------------------------------------------------------------

var COR_EMAIL = {
  ink: '#0f1720', mut: '#6b7280', soft: '#8b98ab', line: '#e8ecf2', line2: '#f1f4f8',
  card: '#f7f9fc', verde: '#0f9d6e', vermelho: '#d92d20', ambar: '#e47700'
};

function emailNum_(v, dec) {
  return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: dec === undefined ? 2 : dec, maximumFractionDigits: dec === undefined ? 2 : dec });
}
function emailBrl_(v, dec) { return 'R$ ' + emailNum_(v, dec); }
function emailUsd_(v, dec) { return 'US$ ' + emailNum_(v, dec); }
function emailBtc_(v, dec) { return emailNum_(v, dec === undefined ? 8 : dec); }
function emailPct_(v, dec) {
  var n = Number(v || 0);
  return (n > 0 ? '+' : n < 0 ? '−' : '') + emailNum_(Math.abs(n), dec === undefined ? 1 : dec) + '%';
}
function emailCor_(v) { return Number(v) >= 0 ? COR_EMAIL.verde : COR_EMAIL.vermelho; }

/** Casca comum: cabeçalho escuro, corpo claro, botão e rodapé. */
function emailShell_(o) {
  var h = [];
  h.push('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">');
  h.push('<title>' + esc_(o.assunto) + '</title></head><body style="margin:0;padding:0;background:#eef1f6;">');
  h.push('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef1f6;padding:26px 12px;"><tr><td align="center">');
  h.push('<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;">');
  h.push('<tr><td style="background:' + (o.fundo || '#0f1620') + ';padding:24px 30px 22px;">');
  h.push('<div style="font-size:9.5px;letter-spacing:1.7px;text-transform:uppercase;color:' + (o.corKicker || '#f7a63a') + ';font-weight:800;">' + esc_(o.kicker) + '</div>');
  h.push('<div style="font-size:21px;font-weight:800;color:#fff;letter-spacing:-.4px;margin-top:7px;">' + esc_(o.titulo) + '</div>');
  h.push('<table role="presentation" width="100%" style="margin-top:16px;"><tr><td style="vertical-align:bottom;">');
  h.push('<div style="font-size:31px;font-weight:800;color:#fff;letter-spacing:-1.1px;line-height:1;">' + o.valor + '</div>');
  h.push('<div style="font-size:10.5px;color:#98a5b6;margin-top:8px;">' + o.sub + '</div>');
  h.push('</td><td align="right" style="vertical-align:bottom;">');
  if (o.pill) {
    h.push('<span style="display:inline-block;padding:5px 11px;border-radius:99px;font-size:11.5px;font-weight:800;background:' + (o.pillBg || 'rgba(15,157,110,.18)') + ';color:' + (o.pillCor || '#43dda7') + ';">' + o.pill + '</span>');
  }
  h.push('</td></tr></table></td></tr>');
  h.push('<tr><td style="padding:24px 30px 4px;">' + o.corpo + '</td></tr>');
  h.push('<tr><td style="padding:0 30px 22px;" align="center"><a href="' + urlDashboard_() + '" style="display:inline-block;background:#f7a63a;color:#231503;text-decoration:none;font-weight:800;font-size:11px;padding:11px 18px;border-radius:9px;">' + esc_(o.cta || 'Abrir o dashboard') + '</a></td></tr>');
  h.push('<tr><td style="padding:16px 30px 20px;border-top:1px solid #f1f4f8;text-align:center;font-size:9px;color:#98a5b6;line-height:1.6;">' + o.rodape + '</td></tr>');
  h.push('</table></td></tr></table></body></html>');
  return h.join('');
}

function emailTitulo_(txt) {
  return '<div style="font-size:9.5px;letter-spacing:1.2px;text-transform:uppercase;color:' + COR_EMAIL.soft + ';font-weight:800;margin:26px 0 11px;">' + esc_(txt) + '</div>';
}

/** Quatro cartões de KPI. */
function emailKpis_(itens) {
  var h = ['<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 -6px;"><tr>'];
  itens.forEach(function (it) {
    h.push('<td width="25%" style="padding:0 6px;"><div style="background:' + COR_EMAIL.card + ';border:1px solid ' + COR_EMAIL.line + ';border-radius:12px;padding:12px 13px;">');
    h.push('<div style="font-size:8px;letter-spacing:1px;text-transform:uppercase;color:' + COR_EMAIL.soft + ';font-weight:800;white-space:nowrap;">' + esc_(it.l) + '</div>');
    h.push('<div style="font-size:16.5px;font-weight:800;color:' + (it.cor || COR_EMAIL.ink) + ';margin-top:7px;letter-spacing:-.3px;line-height:1.15;">' + it.v + '</div>');
    h.push('<div style="font-size:9.5px;color:' + COR_EMAIL.mut + ';margin-top:4px;line-height:1.35;">' + it.d + '</div>');
    h.push('</div></td>');
  });
  h.push('</tr></table>');
  return h.join('');
}

function emailBullets_(itens) {
  var h = ['<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'];
  itens.forEach(function (t) {
    h.push('<tr><td width="14" style="vertical-align:top;padding:0 0 10px;"><div style="width:5px;height:5px;border-radius:50%;background:#f7a63a;margin-top:7px;"></div></td>');
    h.push('<td style="padding:0 0 10px;font-size:12.5px;line-height:1.6;color:#374151;">' + t + '</td></tr>');
  });
  h.push('</table>');
  return h.join('');
}

function emailLinhas_(linhas, opts) {
  opts = opts || {};
  var h = ['<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:11.5px;">'];
  linhas.forEach(function (l, i) {
    var borda = i === linhas.length - 1 ? '0' : '1px solid ' + COR_EMAIL.line2;
    h.push('<tr><td style="padding:7px 0;border-bottom:' + borda + ';color:' + COR_EMAIL.mut + ';">' + esc_(l[0]) + '</td>');
    h.push('<td align="right" style="padding:7px 0;border-bottom:' + borda + ';color:' + (l[3] || COR_EMAIL.ink) + ';font-weight:700;">' + l[1] + '</td></tr>');
  });
  h.push('</table>');
  return h.join('');
}

function emailBox_(html, opts) {
  opts = opts || {};
  return '<div style="border:1px solid ' + COR_EMAIL.line + ';' + (opts.bordaEsq ? 'border-left:3px solid ' + opts.bordaEsq + ';' : '') + 'border-radius:12px;padding:14px 16px;background:#fbfcfe;">' + html + '</div>';
}

function emailTabelaMov_(compras, vendas) {
  var todas = (compras || []).map(function (c) { return { tipo: 'Compra', date: c.date, usd: Math.abs(c.amount), price: c.price, qty: Math.abs(c.quantity) }; })
    .concat((vendas || []).map(function (c) { return { tipo: 'Venda', date: c.date, usd: Math.abs(c.amount), price: c.price, qty: Math.abs(c.quantity) }; }))
    .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  if (!todas.length) return '<div style="font-size:11.5px;color:' + COR_EMAIL.mut + '">Nenhuma movimentação no mês.</div>';
  var top = todas.slice(0, 5);
  var h = ['<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:11.5px;table-layout:fixed;">'];
  h.push('<tr>' +
    '<td style="width:58px;font-size:8px;letter-spacing:.9px;text-transform:uppercase;color:' + COR_EMAIL.soft + ';font-weight:800;padding-bottom:8px;">Data</td>' +
    '<td style="width:76px;font-size:8px;letter-spacing:.9px;text-transform:uppercase;color:' + COR_EMAIL.soft + ';font-weight:800;padding-bottom:8px;">Tipo</td>' +
    '<td align="right" style="font-size:8px;letter-spacing:.9px;text-transform:uppercase;color:' + COR_EMAIL.soft + ';font-weight:800;padding-bottom:8px;">Valor</td>' +
    '<td align="right" style="width:124px;font-size:8px;letter-spacing:.9px;text-transform:uppercase;color:' + COR_EMAIL.soft + ';font-weight:800;padding-bottom:8px;">Preço</td>' +
    '<td align="right" style="width:104px;font-size:8px;letter-spacing:.9px;text-transform:uppercase;color:' + COR_EMAIL.soft + ';font-weight:800;padding-bottom:8px;">BTC</td></tr>');
  top.forEach(function (t, i) {
    var cor = t.tipo === 'Venda' ? COR_EMAIL.vermelho : COR_EMAIL.verde;
    var bg = t.tipo === 'Venda' ? '#fdecea' : '#e6f7f0';
    var borda = i === top.length - 1 ? '0' : '1px solid ' + COR_EMAIL.line2;
    h.push('<tr>' +
      '<td style="padding:8px 0;border-bottom:' + borda + ';color:#374151;">' + dataCurta_(t.date) + '</td>' +
      '<td style="padding:8px 0;border-bottom:' + borda + ';"><span style="display:inline-block;font-size:9px;font-weight:800;padding:2px 7px;border-radius:5px;background:' + bg + ';color:' + cor + ';">' + t.tipo + '</span></td>' +
      '<td align="right" style="padding:8px 0;border-bottom:' + borda + ';color:#374151;">' + emailBrl_(t.usd) + '</td>' +
      '<td align="right" style="padding:8px 0;border-bottom:' + borda + ';color:#374151;">' + emailBrl_(t.price) + '</td>' +
      '<td align="right" style="padding:8px 0;border-bottom:' + borda + ';color:' + COR_EMAIL.ink + ';font-weight:700;">' + emailBtc_(t.qty) + '</td></tr>');
  });
  if (todas.length > top.length) {
    var resto = todas.length - top.length;
    h.push('<tr><td colspan="5" style="padding-top:9px;font-size:10px;color:' + COR_EMAIL.soft + ';">+ ' + resto + ' movimento' + (resto === 1 ? '' : 's') + ' no mês (' + todas.length + ' no total)</td></tr>');
  }
  h.push('</table>');
  return h.join('');
}

/** E-mail curto: mesmo desenho do mensal, para os avisos do dia a dia. */
function montarEmailCurto_(o) {
  var corpo = emailLinhas_(o.linhas || []);
  if (o.nota) corpo += '<div style="margin-top:11px;font-size:11px;color:' + COR_EMAIL.mut + ';line-height:1.55;">' + o.nota + '</div>';
  return emailShell_({
    assunto: o.assunto, kicker: o.kicker, titulo: o.titulo, valor: o.valor, sub: o.sub,
    pill: o.pill, pillBg: o.pillBg, pillCor: o.pillCor, corpo: corpo,
    cta: o.cta || 'Abrir o dashboard',
    rodape: 'Gerado automaticamente pelo <b style="color:#374151;">Satoshi Ledger</b> · versão ' + APP.VERSION
  });
}

/** Envia um aviso por e-mail. */
function enviarEmailAviso_(assunto, html) {
  var destino = donoDaConta_();
  assertDestinoPermitido_(destino);
  MailApp.sendEmail({ to: destino, subject: assunto, htmlBody: html, name: 'Satoshi Ledger' });
  return { ok: true, para: destino };
}

function montarEmailMensal_(d) {
  var nomeMes = nomeDoMes_(d.mes);
  var varPct = Number(d.retornoBrl) || 0;
  var assunto = 'Satoshi Ledger · ' + nomeMes + ': ' + emailPct_(varPct) + ' no mês';
  var positivo = varPct >= 0;
  var variacaoBrl = (d.valorBrl + d.caixaBrl) - (d.valorBrlIni + d.caixaBrlIni);

  var corpo = [];
  corpo.push(emailKpis_([
    { l: 'Aportes', v: emailBrl_(d.aportesBrl, 0), d: (d.aportesN || 0) + (d.aportesN === 1 ? ' compra' : ' compras') + ' no mês' },
    { l: 'Vendas', v: d.resgatesN ? emailBrl_(d.resgatesBrl, 0) : '—', d: d.resgatesN ? (d.resgatesN + ' no mês') : 'nenhuma no período' },
    { l: 'Bitcoin', v: emailPct_(d.btcBrlVar, 1), d: emailBrl_(d.btcBrlIni, 0) + ' → ' + emailBrl_(d.btcBrlFim, 0), cor: emailCor_(d.btcBrlVar) },
    { l: 'Preço médio', v: emailBrl_(d.pmBrl, 0), d: 'BTC ' + emailPct_(((d.btcBrlFim / (d.pmBrl || 1)) - 1) * 100, 1) + ' vs PM' }
  ]));

  corpo.push(emailTitulo_('Como foi o mês'));
  var bullets = [];
  if (d.aportesN) {
    var maior = (d.compras || []).slice().sort(function (a, b) { return Math.abs(b.amount) - Math.abs(a.amount); })[0];
    var menor = (d.compras || []).slice().sort(function (a, b) { return Math.abs(a.amount) - Math.abs(b.amount); })[0];
    bullets.push('Você fez <b>' + d.aportesN + ' aportes</b> somando <b>' + emailBrl_(d.aportesBrl) + '</b>' +
      (maior ? ' — o maior no dia ' + dataCurta_(maior.date) + ' (' + emailBrl_(Math.abs(maior.amount)) + ')' : '') +
      (menor && menor !== maior ? ' e o menor no dia ' + dataCurta_(menor.date) + ' (' + emailBrl_(Math.abs(menor.amount)) + ')' : '') + '.');
  } else {
    bullets.push('Nenhum aporte no mês.');
  }
  bullets.push('O <b>BTC ' + (d.btcBrlVar >= 0 ? 'subiu' : 'caiu') + ' ' + emailNum_(Math.abs(d.btcBrlVar), 1) + '%</b> no mês (' +
    emailBrl_(d.btcBrlIni, 0) + ' → ' + emailBrl_(d.btcBrlFim, 0) + ').');
  if (d.resgatesN) {
    bullets.push('Você <b>vendeu ' + d.resgatesN + ' vez' + (d.resgatesN === 1 ? '' : 'es') + '</b>, resgatando <b>' + emailBrl_(d.resgatesBrl) + '</b>.');
  } else {
    bullets.push('Sem vendas nem resgates no período.');
  }
  bullets.push('Resultado do mês: <b style="color:' + emailCor_(varPct) + '">' + emailBrl_(variacaoBrl) + '</b> (' + emailPct_(varPct) + ')' +
    (positivo ? ' — a carteira cresceu.' : ' — a queda do BTC pesou mais que os aportes.'));
  corpo.push(emailBullets_(bullets));

  corpo.push(emailTitulo_('Movimentações do mês'));
  corpo.push(emailTabelaMov_(d.compras, d.vendas));

  corpo.push(emailTitulo_('Contra o Bitcoin'));
  var diff = varPct - d.btcBrlVar;
  corpo.push(emailBox_(emailLinhas_([
    ['Sua carteira no mês', emailPct_(varPct), 0, emailCor_(varPct)],
    ['Bitcoin no mês', emailPct_(d.btcBrlVar), 0, emailCor_(d.btcBrlVar)],
    ['Diferença', emailPct_(diff), 0, emailCor_(diff)]
  ]) + '<div style="margin-top:9px;font-size:10.5px;color:' + COR_EMAIL.mut + ';line-height:1.55;">' +
    (d.aportesN ? 'A diferença vem dos aportes feitos ao longo do mês: o dinheiro novo entrou em preços diferentes do fechamento.' : 'Sem aportes no mês, a diferença reflete só o preço.') + '</div>'));

  if (d.aave) {
    corpo.push(emailTitulo_('Empréstimo Aave'));
    corpo.push(emailBox_(emailLinhas_([
      ['Garantia (WBTC)', emailBtc_(d.aave.col) + ' BTC · ' + emailBrl_(d.aave.colBrl, 0)],
      ['Dívida (USDT)', emailUsd_(d.aave.debt) + ' · ' + emailBrl_(d.aave.debtBrl, 0)],
      ['Juros do mês (est.)', emailUsd_(d.aave.jurosMes), 0, COR_EMAIL.vermelho],
      ['Health factor', emailNum_(d.aave.hf, 2), 0, d.aave.hf >= 2 ? COR_EMAIL.verde : COR_EMAIL.vermelho],
      ['LTV / limite', emailNum_(d.aave.ltv, 1) + '% · ' + emailNum_(d.aave.ltvMax, 0) + '%'],
      ['Liquidação', emailUsd_(d.aave.liq, 0) + ' · BTC pode cair ' + emailNum_(d.aave.queda, 1) + '%']
    ]), { bordaEsq: '#a78bfa' }));
  }

  corpo.push(emailTitulo_('Meta'));
  var pctMeta = d.meta > 0 ? Math.min(100, (d.qtd / d.meta) * 100) : 0;
  corpo.push(emailBox_(
    '<table role="presentation" width="100%"><tr><td style="font-size:11.5px;color:' + COR_EMAIL.mut + ';">Próxima meta</td>' +
    '<td align="right" style="font-size:11.5px;font-weight:700;color:' + COR_EMAIL.ink + ';">' + emailBtc_(d.meta, 2) + ' BTC</td></tr></table>' +
    '<div style="height:7px;background:' + COR_EMAIL.line + ';border-radius:99px;margin:9px 0 7px;overflow:hidden;"><div style="height:7px;width:' + pctMeta.toFixed(1) + '%;background:#f7a63a;border-radius:99px;"></div></div>' +
    '<div style="font-size:10.5px;color:' + COR_EMAIL.mut + ';">' + emailBtc_(d.qtd) + ' de ' + emailBtc_(d.meta, 2) + ' BTC · <b style="color:' + COR_EMAIL.ink + '">' + emailNum_(pctMeta, 1) + '%</b> · faltam ' + emailBtc_(Math.max(0, d.meta - d.qtd)) + ' BTC</div>'));

  var html = emailShell_({
    assunto: assunto,
    kicker: 'Satoshi Ledger · relatório mensal',
    titulo: nomeMes,
    valor: emailBrl_(d.valorBrl + d.caixaBrl),
    sub: emailBtc_(d.qtd) + ' BTC · PM ' + emailBrl_(d.pmBrl, 0) + ' · caixa ' + emailBrl_(d.caixaBrl, 0),
    pill: emailPct_(varPct) + ' no mês',
    pillBg: positivo ? 'rgba(15,157,110,.18)' : 'rgba(217,45,32,.18)',
    pillCor: positivo ? '#43dda7' : '#ff9186',
    corpo: corpo.join(''),
    rodape: 'Gerado automaticamente pelo <b style="color:#374151;">Satoshi Ledger</b> · versão ' + APP.VERSION + '<br>' +
      'Comparações em R$ pelo câmbio de fechamento (' + emailBrl_(d.fxFim, 4) + ') · valores de ' + dataLonga_(d.ref)
  });

  return { assunto: assunto, html: html, imagens: {} };
}

// ---------------------------------------------------------------------------
// Peças de HTML
// ---------------------------------------------------------------------------

function header_(nomeMes, ref) {
  return '<tr><td style="background:#0d1117;border-radius:16px 16px 0 0;padding:22px 26px;">' +
    '<table role="presentation" width="100%"><tr><td style="vertical-align:middle;">' +
    '<table role="presentation"><tr>' +
    '<td style="width:38px;height:38px;background:#f7931a;border-radius:11px;text-align:center;vertical-align:middle;font-size:21px;font-weight:800;color:#1a1206;">₿</td>' +
    '<td style="padding-left:11px;vertical-align:middle;">' +
    '<div style="color:#fff;font-size:15px;font-weight:700;">Satoshi Ledger</div>' +
    '<div style="color:#7d8998;font-size:10px;letter-spacing:1.1px;text-transform:uppercase;margin-top:2px;">Relatório mensal</div>' +
    '</td></tr></table></td>' +
    '<td align="right" style="vertical-align:middle;">' +
    '<div style="color:#f7931a;font-size:13px;font-weight:700;">' + esc_(nomeMes) + '</div>' +
    '<div style="color:#5d6a7a;font-size:10px;margin-top:2px;">fechamento ' + dataCurta_(ref) + '</div>' +
    '</td></tr></table></td></tr>';
}

function card_(titulo, valor, sub, rodape, cor) {
  return '<td width="50%" style="padding:14px 16px;background:#f6f8fb;border-radius:12px;">' +
    '<div style="font-size:9px;letter-spacing:.7px;text-transform:uppercase;color:#8a97a8;font-weight:700;">' + esc_(titulo) + '</div>' +
    '<div style="font-size:22px;font-weight:800;color:' + cor + ';letter-spacing:-.6px;margin-top:6px;">' + valor + '</div>' +
    '<div style="font-size:12px;color:#64748b;margin-top:2px;">' + sub + '</div>' +
    '<div style="font-size:10.5px;color:#94a3b8;margin-top:5px;">' + rodape + '</div></td>';
}

function linha_(rotulo, detalhe, valor, cor) {
  return '<tr><td style="padding:9px 0;border-top:1px solid #eef2f7;">' +
    '<span style="color:#0f172a;font-weight:600;">' + esc_(rotulo) + '</span>' +
    (detalhe ? ' <span style="color:#94a3b8;">· ' + esc_(detalhe) + '</span>' : '') +
    '</td><td align="right" style="padding:9px 0;border-top:1px solid #eef2f7;font-weight:700;color:' + cor + ';">' + valor + '</td></tr>';
}

function barra_(pct) {
  var w = Math.max(0, Math.min(100, pct));
  return '<div style="height:6px;background:#eef2f7;border-radius:99px;margin-top:9px;overflow:hidden;">' +
    '<div style="height:6px;width:' + w.toFixed(1) + '%;background:#f7931a;border-radius:99px;"></div></div>';
}

// ---------------------------------------------------------------------------
// Gráficos (QuickChart — mesma engine já usada no relatório do Telegram)
// ---------------------------------------------------------------------------

function graficoBlob_(labels, valores, cor) {
  var cfg = {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        data: valores,
        borderColor: cor,
        backgroundColor: rgba_(cor, 0.15),
        fill: true,
        borderWidth: 2.5,
        pointRadius: 0,
        tension: 0.25
      }]
    },
    options: {
      legend: { display: false },
      layout: { padding: { left: 2, right: 8, top: 6, bottom: 0 } },
      scales: {
        xAxes: [{ gridLines: { display: false, drawBorder: false },
                  ticks: { fontSize: 9, fontColor: '#94a3b8', maxTicksLimit: 4, autoSkip: true } }],
        yAxes: [{ gridLines: { color: '#eef2f7', drawBorder: false, zeroLineColor: '#eef2f7' },
                  ticks: { fontSize: 9, fontColor: '#94a3b8', maxTicksLimit: 4 } }]
      }
    }
  };
  var url = 'https://quickchart.io/chart?w=520&h=200&bkg=white&f=png&c=' + encodeURIComponent(JSON.stringify(cfg));
  var resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) throw new Error('QuickChart respondeu ' + resp.getResponseCode());
  return resp.getBlob().setName('grafico.png');
}

function rgba_(hex, alpha) {
  var h = hex.replace('#', '');
  return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + alpha + ')';
}


// ---------------------------------------------------------------------------
// Formatação
// ---------------------------------------------------------------------------

function numero_(v, d) {
  var n = Number(v) || 0;
  var negativo = n < 0;
  var partes = Math.abs(n).toFixed(d).split('.');
  partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (negativo ? '-' : '') + partes.join(',');
}
function brl_(v, d) { return 'R$ ' + numero_(v, d === undefined ? 2 : d); }
function usd_(v, d) { return 'US$ ' + numero_(v, d === undefined ? 2 : d); }
function btc_(v, d) { return numero_(v, d === undefined ? 6 : d); }
function pctEmail_(v) {
  var n = Number(v) || 0;
  return (n >= 0 ? '+' : '') + n.toFixed(2).replace('.', ',') + '%';
}
/** Verde para número positivo, vermelho para negativo (resultado do mês). */
function corSinal_(v) {
  return (Number(v) || 0) < 0 ? EMAIL_MENSAL.COR_NEG : EMAIL_MENSAL.COR_POS;
}
function dataCurta_(iso) {
  var p = String(iso).split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}
function nomeDoMes_(mes) {
  var p = String(mes).split('-');
  var m = Number(p[1]) - 1;
  return EMAIL_MENSAL.MESES[m].charAt(0).toUpperCase() + EMAIL_MENSAL.MESES[m].slice(1) + ' de ' + p[0];
}
function esc_(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function urlDashboard_() {
  // URL da implantação ATUAL (nunca fixa no código: muda a cada publicação).
  try {
    var url = ScriptApp.getService().getUrl();
    if (url) return url;
  } catch (e) {}
  return '';
}
