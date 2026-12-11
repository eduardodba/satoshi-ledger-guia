# Atualizar o Satoshi Ledger — de qualquer versão para a mais recente

Este guia serve para **qualquer pessoa que já tenha o projeto rodando**, esteja
ela na versão de ontem ou na de seis meses atrás.

> **Regra de ouro:** atualizar é **trocar o código**. Seus dados — a planilha
> (Aportes, Histórico, IRPF, Caixa, Moedas) e as Propriedades do script — **não
> são tocados** em nenhum dos caminhos abaixo. Não existe "recomeçar do zero".

---

## Receita rápida (funciona de qualquer versão)

1. **Backup:** na planilha, `Arquivo → Fazer uma cópia`. Leva 10 segundos.
2. **Baixe o pacote mais recente** em
   [Releases](https://github.com/eduardodba/satoshi-ledger-guia/releases) —
   ou direto: `https://github.com/eduardodba/satoshi-ledger-guia/releases/latest`
3. No editor do Apps Script, **substitua o conteúdo dos arquivos** de código
   (lista no [passo 2](#2-o-que-substituir)).
4. No menu **₿ Satoshi Ledger → Configurar / atualizar projeto**.
5. **Implante uma nova versão** do web app (o passo a passo está em
   [docs/04-publicar.md](docs/04-publicar.md)) e recarregue com cache limpo.

Pronto. O selo no topo do dashboard passa a mostrar a versão nova.

---

## 1. Descubra a sua versão

Abra o dashboard: no topo, ao lado da marca, há um **selo com a versão**
(ex.: `v3.4.5`).

| O que você vê | O que significa |
|---|---|
| `v3.4.5` (ou a mais recente) | já está atualizado |
| `v2.39` até `v2.74` | está nas últimas: pode usar a **atualização cirúrgica** (passo 4) |
| Versão anterior à `2.39` | **substitua todos os arquivos** (passo 2) |
| **Nenhum selo** | versão bem antiga: **substitua todos os arquivos** (passo 2) |

---

## 2. O que substituir

Substituir **todos** é o caminho mais seguro para quem vem de qualquer versão.

| Arquivo | Obrigatório | Para que serve |
|---|---|---|
| `src/Code.gs` | ✅ sim | servidor: cálculos, planilha, gatilhos |
| `src/Dashboard.html` | ✅ sim | interface (é o que você vê) |
| `src/Email.gs` | ✅ sim | relatório mensal por e-mail |
| `src/GravaHistoricoMensal.gs` | opcional | gravar o histórico do mês à mão |
| `src/Cotacao.gs` | opcional | testar a cotação |
| `src/appsscript.json` | **obrigatório quando a versão muda escopos** | manifesto (runtime, fuso, permissões — ex.: 2.69.2 e 2.69.3) |

**Se você não usa um dos opcionais, não precisa criá-lo agora** — só mantenha os
que já tem. **Só apague** quando a tabela da §4 mandar (a 2.72.1, por exemplo, removeu `ResumoMensal` e `GravaHistoricoDario`). Apagar `Email.gs` por conta própria quebra o envio do relatório.

### Como colar no editor

1. No GitHub, abra o arquivo (ex.: `src/Code.gs`), clique em **Raw** e copie tudo.
2. No editor do Apps Script, abra o **arquivo de mesmo nome** do seu projeto.
3. `Ctrl/Cmd + A` → `Ctrl/Cmd + V` → `Ctrl/Cmd + S`.
4. Repita para os outros arquivos.

> **arquivo novo?** Se a versão trouxe um arquivo que você não tem (ou você
> apagou algum no passado), crie com **+ → Script** (para `.gs`) ou **+ → HTML**
> (para `Dashboard.html`) e cole o conteúdo.

---

## 3. Depois de colar: os três comandos de menu

Recarregue a planilha (para o menu **₿ Satoshi Ledger** aparecer) e rode, nesta
ordem:

| Comando | Quando rodar | O que faz |
|---|---|---|
| **Configurar / atualizar projeto** | **sempre**, depois de atualizar | garante abas, cabeçalhos (inclusive `Dólar R$`), formatos e gatilhos |
| **Padronizar abas (formato)** | se a versão mexeu em formato | reaplica fonte, cores, bordas e formatos de número |
| **Reconstruir históricos** | só se os gráficos parecerem errados | recalcula Histórico Diário e Mensal a partir dos Aportes |

Depois disso, **publique a versão nova do web app**: `Implantar → Gerenciar
implantações → editar (lápis) → Versão: Nova versão → Implantar`. A URL continua
a mesma. Sem esse passo, a URL `/exec` pode continuar servindo o código antigo —
é o erro mais comum de "atualizei mas não mudou nada".

---

## 4. Atualização cirúrgica (só o que mudou)

Use se você já está nas últimas versões e quer trocar o mínimo. Para cada
versão, substitua **somente** os arquivos listados:

| Versão | Arquivos | O que entrou |
|---|---|---|
| **3.4.5** | `Code.gs` · `Dashboard.html` · `Email.gs` | supply/DCA/caixa/histórico/meta |
| **3.4.4** | `Code.gs` · `Dashboard.html` | histórico/colateral/DCA/caixa |
| **3.4.3** | `Code.gs` · `Dashboard.html` | histórico/colateral/PM/rateio |
| **3.4.2** | `Code.gs` · `Dashboard.html` · `Email.gs` | correções da bateria 3.4.1 |
| **3.4.1** | `Dashboard.html` | novo visual da liquidação Aave |
| **3.4.0** | `Code.gs` · `Dashboard.html` | liquidação parcial da dívida Aave |
| **3.3.3** | `Dashboard.html` | composição da meta limpa e preço removido |
| **3.3.2** | `Dashboard.html` | ciclos usados, abertura imediata e barra removida |
| **3.3.1** | `Code.gs` · `Dashboard.html` | histórico sempre acessível + retry grava ciclo |
| **3.3.0** | `Dashboard.html` | equity Aave dinâmico na meta e composição |
| **3.2.1** | `Code.gs` · `Dashboard.html` · `Email.gs` | liquidação/IRPF, histórico idempotente, modal/ciclo e email |
| **3.2.0** | `Code.gs` · `Dashboard.html` · `Email.gs` | correções da bateria + histórico de ciclos Aave |
| **3.1.21** | `Dashboard.html` | espaçamento dos rodapés do Aave |
| **3.1.20** | `Dashboard.html` | gauge com valor dentro e LTV em velocímetro |
| **3.1.19** | `Dashboard.html` | health gauge, dados alinhados, Saldo existente e fontes |
| **3.1.18** | `Dashboard.html` | filtro de operações por tags reais e Aave |
| **3.1.17** | `Code.gs` · `Dashboard.html` | ordem por cadastro, alinhamento e cores do Aave |
| **3.1.16** | `Dashboard.html` | card/modal/grid Aave: saldo alocado, 5 cards, lápis, mobile |
| **3.1.15** | `Dashboard.html` | conta custo total × valor de mercado no card |
| **3.1.14** | `Code.gs` · `Dashboard.html` | preço do oráculo da Aave no card e net worth |
| **3.1.13** | `Dashboard.html` | custo pelo PM x valor de mercado do colateral |
| **3.1.12** | `Code.gs` · `Dashboard.html` | grid do par Aave preenchido, valor de mercado e sem busca de carteira |
| **3.1.11** | `Dashboard.html` | P&L separado do valor líquido (colateral − dívida) |
| **3.1.10** | `Code.gs` · `Dashboard.html` | dívida Aave com vírgula e busca on-chain da carteira |
| **3.1.9** | `Dashboard.html` | rótulos de custo x mercado e principal/dívida da Aave |
| **3.1.8** | `Code.gs` · `Dashboard.html` | entrada Aave como Empréstimo Aave e aviso da dívida manual |
| **3.1.7** | `Code.gs` · `Dashboard.html` | editar lote de supply existente e preservar a cotação gravada |
| **3.1.6** | `Dashboard.html` | correções: cálculo incremental, refresh do grid e aviso de saldo antes do servidor |
| **3.1.5** | `Code.gs` · `Dashboard.html` | cálculo automático BTC/US$/cotação e cotação travada no PM para supply |
| **3.1.4** | `Code.gs` | correção do save do colateral Aave: planilha definida e saldo insuficiente |
| **3.1.3** | `Code.gs` · `Dashboard.html` | editar origem de lote salvo: saldo novo ↔ tirar das movimentações |
| **3.1.2** | `Code.gs` · `Dashboard.html` | restauração de par de supply órfão no card do Aave |
| **3.1.1** | `Code.gs` · `Dashboard.html` | correções: origem/investidor do lote novo e liquidação sem registrar devolve o par |
| **3.1.0** | `Code.gs` · `Dashboard.html` | colateral Aave: saldo novo × tirar das movimentações, par de supply e restauração |
| **3.0.6** | `Code.gs` | teste de automação não fabrica job vermelho nem envia alarme falso |
| **3.0.5** | `Code.gs` · `Email.js` | mensal parcial com retry só no canal que falhou, sem duplicar o saudável |
| **3.0.4** | `Code.gs` · `Email.js` · `Dashboard.html` | monitor: heartbeat, erros intermitentes, mensal só-Telegram, canais e parcial |
| **3.0.3** | `Code.gs` · `Dashboard.html` | monitor: primeira execução, erros persistentes, pendência mensal, canais e resumo |
| **3.0.2** | `Code.gs` · `Dashboard.html` | monitor: warn, recuperação de erro, halving degradado, mensal pendente e dedupe de 24h |
| **3.0.1** | `Code.gs` · `Email.js` · `Dashboard.html` | correções de envio: e-mails curtos, botão Testar real, DCA/semanas e canais independentes |
| **3.0.0** | `Code.gs` · `Email.js` · `Dashboard.html` | notificações aprovadas: mensal, DCA, semanal, confirmação, Aave e automação |
| **2.88.1** | `Code.gs` · `Dashboard.html` | restaurar ocultas por investidor, investidor do extra fiscal, retry Especial e backup do Cotacao |
| **2.88.0** | `Code.gs` · `Dashboard.html` | fechamento do reteste 2.87.0: limite/fiscal/PM/ocultas por investidor, retry, backup, Aave, DCA e mobile 360 |
| **2.87.0** | `Code.gs` · `Dashboard.html` | fiscal/meta por investidor, sanidade antes de salvar, retry/backup/Aave/DCA e e-mails |
| **2.86.3** | `Code.gs` · `Dashboard.html` | performance fiscal sem rede, backup sem XLSX obrigatório, ajuste em Todos e rótulos de escopo |
| **2.86.2** | `Code.gs` · `Dashboard.html` | fechamento do reteste 2.86.1: liquidação/retry Aave, restore/backup, retry de movimentação, DCA encerrado e bolhas mobile |
| **2.86.1** | `Code.gs` · `Dashboard.html` | fechamento do reteste: ajuste BTC em Todos bloqueado, trava fiscal, fallback XLSX e ações fixas em modais longos |
| **2.86.0** | `Code.gs` · `Dashboard.html` | correções do reteste 2.85.0: travas Aave, retry/restore/backup, monitor, DCA e ajustes mobile |
| **2.85.0** | `Code.gs` · `Dashboard.html` | correções da bateria 2.84.0: ajuste BTC/Aave/liquidação, restore/backup, retry, monitor, DCA histórico e mobile |
| **2.84.0** | `Code.gs` · `Dashboard.html` | ajustes mobile, Aave em 1 coluna e remoção dos chips do mensal |
| **2.83.1** | `Code.gs` · `Dashboard.html` | Aave e DCA filtrados pelo investidor selecionado |
| **2.83.0** | `Code.gs` · `Dashboard.html` | aviso de falha em automação (só com scheduler), ajustes do Aave e tooltip da dívida |
| **2.82.2** | `Code.gs` · `Dashboard.html` | Aave sem invasão de texto/botão recalibrar e gráfico completo dos ciclos passados |
| **2.82.1** | `Code.gs` · `Dashboard.html` | ajustes de DCA (compra+venda juntas), automações sem tags, Sobre com 10 releases e operação Compra/Venda |
| **2.82.0** | `Code.gs` · `Dashboard.html` | DCA por ciclo do halving, com seletor, compra/venda condicionais e ciclos passados somente leitura |
| **2.81.3** | `Code.gs` · `Dashboard.html` | Configurações: automações em lista, token/chat lado a lado e scrollbar com folga |
| **2.81.2** | `Code.gs` · `Dashboard.html` | vendas do mês ao lado do Caixa; alerta/imposto no topo quando passa de R$ 35.000 |
| **2.81.1** | `Code.gs` · `Dashboard.html` | aviso de limite também na liquidação Aave |
| **2.81.0** | `Code.gs` · `Dashboard.html` | dívida Aave por conferência + coleta horária com auditoria; card de vendas do mês e isenção de R$ 35.000 |
| **2.80.0** | `Code.gs` · `Dashboard.html` | restore/backup com validação de conteúdo e falha explícita; tabela com teto; refresh em segundo plano |
| **2.79.0** | `Code.gs` · `Dashboard.html` | retry com requestId preservado; guarda no snapshot/rebuild; trigger do halving auto-instalado; data futura/sanidade |
| **2.78.0** | `Code.gs` · `Dashboard.html` · `Email.gs` | críticos: gatilho do halving no painel, mestre das notificações, cache local, setup, backup, retry/restore e e-mails |
| **2.77.0** | `Code.gs` · `Dashboard.html` | janela do DCA ao vivo (trigger de 15 min) + selo de estimativa; cache de Automações corrigido |
| **2.76.9** | `Code.gs` · `Dashboard.html` | Configurações instantâneas com cache local; Automações com cache no servidor; e-mail somente para o dono |
| **2.76.8** | `Code.gs` · `Dashboard.html` | primeira remoção Aave sem refresh do cadastro; halving em cache na carga; cotações sem fetchAll |
| **2.76.7** | `Code.gs` · `Dashboard.html` | rebuild incremental, remoção Aave otimista, série de caixa linear e timeout das consultas |
| **2.76.6** | `Code.gs` · `Dashboard.html` | performance: cache/prefetch das Configurações, IRPF sob demanda e cotações com fetchAll |
| **2.76.5** | `Code.gs` · `Dashboard.html` | performance: DCA sem piscar, halving/on-chain só na carga, payload menor, ajuste de caixa sem rebuild, defer e privacidade sem render |
| **2.76.4** | `Code.gs` · `Dashboard.html` | compras do supply Aave marcadas e protegidas; exclusão bloqueada mesmo com outros BTC; selo Aave |
| **2.76.3** | `Code.gs` · `Dashboard.html` | bloqueio de exclusão de compra que sustenta venda + confirmação das automações com botão Confirmar separado |
| **2.76.2** | `Code.gs` · `Dashboard.html` | edição da venda Aave sem caixa fantasma, execução com resultado/erro, planilha estável nos gatilhos, engrenagem no celular e refresh pós-ação |
| **2.76.1** | `Code.gs` · `Dashboard.html` | teste por tipo, automações por categoria com agenda, layout mais rápido e “Aguardando 1ª execução” |
| **2.76.0** | `Code.gs` · `Dashboard.html` | sino → Configurações, aba Notificações + Automações, aba Execuções, histórico e Executar agora |
| **2.75.4** | `Dashboard.html` | campo Total emprestado (US$) sem o tracejado |
| **2.75.3** | `Code.gs` · `Dashboard.html` | liquidação Aave atômica/sem caixa fantasma, restore seguro, exclusão com conferência, venda sem caixa negativo, alerta Aave, cotação live, e-mail USD e câmbio retroativo/fiscal |
| **2.75.2** | `Code.gs` · `Dashboard.html` | privacidade do investidor/variação/rodapé, reserva especial ao excluir/editar e DCA com halving live na primeira carga |
| **2.75.1** | `Code.gs` · `Dashboard.html` | caixa normal × especial, selo Especial, meta 0,5, DCA estável, privacidade, gráfico com caixa, rótulos mensais e segurança |
| **2.75.0** | `Code.gs` · `Dashboard.html` | Aave tudo Supply, Total emprestado digitável, extrato Empréstimo Aave |
| **2.74.1** | `Code.gs` · `Dashboard.html` | lista compacta no cadastro, Supply/Borrow, investidores do dashboard, taxa automática em APY (Aave v3), dívida e BTC comprado só nos cards |
| **2.74.0** | `Code.gs` · `Dashboard.html` | empréstimo Aave por aporte: cotação automática, origem supply/empréstimo, investidor por aporte, totais e dívida calculados, taxa buscada na Aave v3 |
| **2.73.2** | `Code.gs` · `Email.gs` · `Dashboard.html` | restore sem depender do código |
| **2.73.1** | `Code.gs` · `Dashboard.html` | endereço Lightning do projeto |
| **2.73.0** | `Code.gs` · `Dashboard.html` | tela Sobre com formas de contribuir |
| **2.72.3** | `Code.gs` · `Dashboard.html` | tabela da versão nas Novidades |
| **2.72.2** | `Code.gs` · `Dashboard.html` | novidades com uma barra de rolagem |
| **2.72.1** | `Code.gs` (remover `GravaHistoricoDario` e `ResumoMensal`) | arquivos legados excluídos |
| **2.72.0** | `Code.gs` | trava de dono, restore seguro e backfill |
| **2.71.11** | `Code.gs` · `Dashboard.html` | brilho dos ícones da barra |
| **2.71.10** | `Code.gs` · `Dashboard.html` | bandido volta ao ícone original |
| **2.71.9** | `Code.gs` · `Dashboard.html` | bandido redesenhado em vetor |
| **2.71.8** | `Code.gs` · `Dashboard.html` | ícone do bandido (balaclava) |
| **2.71.7** | `Code.gs` · `Dashboard.html` | ícone do modo bandido |
| **2.71.6** | `Code.gs` · `Dashboard.html` | movimentações sem ícone + logo redondo |
| **2.71.5** | `Code.gs` · `Dashboard.html` | marca redonda e ícones fora do selo |
| **2.71.4** | `Code.gs` · `Dashboard.html` | ícones de BTC e Aave |
| **2.71.3** | `Code.gs` · `Dashboard.html` | aura do carregamento mais calma |
| **2.71.2** | `Code.gs` · `Dashboard.html` | barra de progresso no carregamento |
| **2.71.1** | `Code.gs` · `Dashboard.html` | barra superior com efeito de vidro |
| **2.71.0** | `Code.gs` | validar backup antes de restaurar |
| **2.70.0** | `Code.gs` · `Dashboard.html` | backup em zip único, restauração e menu por categorias |
| **2.69.5** | `Code.gs` | mensagem do verificador de backup |
| **2.69.4** | `Code.gs` | backup do código: plano B e motivo do erro |
| **2.69.3** | `Code.gs` · `appsscript.json` | escopo da janela do menu |
| **2.69.2** | `Code.gs` · `appsscript.json` | backup do código em zip + escopo novo |
| **2.69.1** | `Code.gs` | verificar backup + gatilho automático |
| **2.69.0** | `Code.gs` | backup automático diário (7 dias) |
| **2.68.1** | `Code.gs` | removeu a semente real do repo público |
| **2.68.0** | `Code.gs` | guarda de acesso nas funções de escrita |
| **2.67.3** | `Code.gs` · `Dashboard.html` | análise detalhada: resultado em faixa |
| **2.67.2** | `Code.gs` · `Dashboard.html` | removido o recurso de instalar app |
| **2.67.1** | `Code.gs` · `Dashboard.html` | correção do "×" do aviso de instalação |
| **2.67.0** | `Code.gs` · `Dashboard.html` | instalar como app no celular |
| **2.66.4** | `Code.gs` · `Dashboard.html` | primeiro número na tabela de versão |
| **2.66.3** | `Code.gs` · `Dashboard.html` | regra da versão em tabela |
| **2.66.2** | `Code.gs` · `Dashboard.html` | bloco visual da regra de versão |
| **2.66.1** | `Code.gs` · `Dashboard.html` | novidades no celular + regra da versão |
| **2.66** | `Code.gs` · `Dashboard.html` | token sem o texto "(já salvo)" |
| **2.65** | `Code.gs` · `Dashboard.html` | privacidade na régua e nas barras do Aave |
| **2.64** | `Code.gs` · `Dashboard.html` | canais de aviso como interruptores |
| **2.63** | `Code.gs` · `Dashboard.html` | privacidade no DCA e nas movimentações |
| **2.62** | `Code.gs` · `Dashboard.html` | espaço vazio no fim da página |
| **2.61** | `Code.gs` · `Dashboard.html` | novidades: ícone e conteúdo curado |
| **2.60** | `Code.gs` · `Dashboard.html` | notificações no celular + guia de atualização |
| **2.59** | `Code.gs` · `Dashboard.html` · `Email.gs` | notificações por canal + novidades no topo |
| **2.58** | `Code.gs` · `Dashboard.html` | "?" do empréstimo redondo |
| **2.57** | `Code.gs` · `Dashboard.html` | "?" do empréstimo no formato do DCA |
| **2.56** | `Code.gs` · `Dashboard.html` | "?" do empréstimo no estilo dos demais |
| **2.55** | `Code.gs` · `Dashboard.html` | explicação do empréstimo no "?" |
| **2.54** | `Code.gs` · `Dashboard.html` | ciclo de compra acompanha aportes pós-janela |
| **2.53** | `Code.gs` · `Dashboard.html` | meta de BTC editável (lápis) |
| **2.52** | `Code.gs` · `Dashboard.html` | ajuste de BTC não mexe mais no preço médio |
| **2.51** | `Code.gs` · `Dashboard.html` | seção do empréstimo discreta sem empréstimo |
| **2.50** | `Code.gs` · `Dashboard.html` | efeito da tela de carregamento (brilho no lucro, vermelho no prejuízo) |
| **2.49** | `Code.gs` · `Dashboard.html` | tela de carregamento com o sinal da carteira |
| **2.48** | `Code.gs` · `Dashboard.html` | filtros recolhidos no celular |
| **2.47** | `Code.gs` | planilha padronizada (IRPF com 9 colunas) + menu "Padronizar abas" |
| **2.46** | `Code.gs` · `Dashboard.html` | investidor no empréstimo e colateral editável no extrato |
| **2.45** | `Code.gs` · `Dashboard.html` | tooltip nas bolinhas do gráfico |
| **2.44** | `Code.gs` · `Dashboard.html` | ajustes deixam de virar bolinha perdida |
| **2.43** | `Code.gs` · `Dashboard.html` | linha do preço médio recalculada do ledger |
| **2.42** | `Code.gs` · `Dashboard.html` | uma bolinha por dia no gráfico |
| **2.41** | `Code.gs` · `Dashboard.html` | colateral no gráfico de preço |
| **2.40** | `Code.gs` · `Dashboard.html` | colateral no extrato e liquidação como compra + venda |
| **2.39** | `Code.gs` · `Dashboard.html` | empréstimo Aave: movimentações e aviso de risco |

**Pulando várias versões?** Some os arquivos de todas as versões do intervalo —
ou, mais simples, substitua todos (passo 2). O resultado é o mesmo.

Detalhes de cada item: **[CHANGELOG.md](CHANGELOG.md)**.

---

## 5. Quem usa `clasp` ou Git

### Com `clasp`

```bash
git pull                 # ou baixe o ZIP e substitua os arquivos
npx clasp push
```

### Com repositório próprio (Git)

```bash
git remote add upstream https://github.com/eduardodba/satoshi-ledger-guia.git   # 1ª vez
git fetch upstream --tags
git diff --stat v3.4.0 v3.4.1                       # veja o que mudou
git checkout v3.1.16 -- src/Dashboard.html # aplique só o que mudou
git add -A && git commit -m "chore: atualiza para v3.4.1"
git push
```

---

## 6. O que nunca se perde

| Item | Onde vive | Atualização mexe? |
|---|---|---|
| Movimentações, histórico, IRPF, caixa | sua planilha | **não** |
| Empréstimo Aave, notificações, IRPF marcado | Propriedades do script | **não** |
| Token e chat do Telegram | Propriedades do script | **não** |
| Gatilhos (snapshots, e-mails) | projeto Apps Script | recriados pelo "Configurar / atualizar projeto" |
| Código | arquivos `.gs` / `.html` | **sim** — é o que você troca |

---

## 7. Se algo der errado

| Sintoma | Causa provável | Solução |
|---|---|---|
| O menu **₿** não aparece | a planilha não recarregou | feche e abra a planilha |
| `... is not a function` | faltou substituir um arquivo | confira a lista do passo 2 |
| A aba "IRPF" tem menos colunas | versão antiga do `Code.gs` | atualize o `Code.gs` e rode **Padronizar abas** |
| Dashboard continua igual | implantação antiga | `Gerenciar implantações → Nova versão` + cache limpo |
| "Aba X não encontrada" | a versão criou aba nova | rode **Configurar / atualizar projeto** |
| Pediu autorização de novo | a versão nova pediu um **escopo novo** (ex.: Drive, para o backup, na 2.69) | aceite; a tela "O Google não verificou este app" volta a aparecer — é o seu projeto |
| "Acesso restrito." ao abrir o dashboard | você está com **outra conta Google** — a trava de dono (2.68.0) só libera a conta dona | entre com a conta dona da planilha |
| Quero voltar atrás | — | baixe o arquivo da tag anterior em [Releases](https://github.com/eduardodba/satoshi-ledger-guia/releases) e cole de volta |

---

## 8. Checklist

- [ ] Fiz backup da planilha
- [ ] Conferi minha versão no selo do topo
- [ ] Substituí os arquivos (todos no passo 2, ou os da tabela do passo 4)
- [ ] Salvei cada arquivo no editor
- [ ] Rodei **Configurar / atualizar projeto**
- [ ] Rodei **Padronizar abas (formato)** se a versão mexia em formato
- [ ] Publiquei **Nova versão** do web app
- [ ] Recarreguei o dashboard com cache limpo
- [ ] O selo mostra a versão nova e os gráficos abrem normalmente
