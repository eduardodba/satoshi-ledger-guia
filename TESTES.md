# Bateria de testes — Satoshi Ledger

**Versão alvo:** 3.4.1  
**Última atualização:** 09/12/2026  
**Tipo:** roteiro manual e semi-automatizado, para projeto de teste com dados fictícios.  
**Estado:** documento de planejamento. Nenhum teste abaixo foi executado na criação deste arquivo.

---

## Avaliação dos relatórios recebidos

Os arquivos `04-performance.md` (v2.76.4) e `05-problemas-abertos.md` (v2.76.9) foram recebidos como resultado de uma rodada **anterior**. Eles não descrevem a **2.78.0** e não devem ser tratados como lista de falhas atuais sem reteste. Use-os como baseline histórico e como fonte dos cenários abaixo.

Regra de ouro: **primeiro confirme a versão em T-1.03**. Se o projeto de teste ainda estiver em 2.76.4/2.76.9, o resultado esperado é o antigo; atualize a implantação e rode novamente antes de abrir um defeito.

### Rastreabilidade

| Relatório/origem | Item | Teste nesta bateria | Status na 2.78.0 | Observação |
|---|---|---|---|---|
| 04 · 3.1 | Rebuild completo | T-5.07, T-13.02, T-13.03 | **Parcial** | Diário ficou incremental; mensal/formatação/releituras ainda pesam. |
| 04 · 3.2 | Refresh total + halving forçado | T-3.03, T-3.12, T-7.01 | **Parcial** | DCA/cascata resolvidos; refresh completo pós-escrita ainda existe. |
| 04 · 3.3 | Render total/quadrático | T-3.07, T-13.07 | **Parcial** | Série de caixa ficou linear; render/tabela/gráficos ainda recriam. |
| 04 · 3.4 | Rede sequencial | T-14.01, T-14.05, T-14.14 | **Parcial** | Mercado voltou a sequencial com timeout; on-chain segue sequencial. |
| 04 · 3.5 | Releituras/rede na trava | T-13.15 | **Aberto** | Ainda há leituras repetidas e notificação dentro da trava. |
| 04 · 3.6 | Payload ilimitado | T-3.02, T-13.14 | **Parcial** | `monthlyHistory`/`position` removidos; diário completo continua no payload. |
| 04 · 3.7 | Configurações sem cache | T-3.05, T-10.02, T-11.10 | **Corrigido** | Cache local + servidor e prefetch. |
| 04 · 3.8 | Chart.js/blur/HTML | T-3.01 | **Parcial** | `defer` aplicado; minificação/blur não. |
| 04 · 3.9 | Miudezas de Properties | T-13.06 | **Parcial** | Property da planilha otimizada; demais leituras/formatação não. |
| 05 · 1 | DCA na estimativa fixa | T-7.01, T-7.02, T-7.03 | **Corrigido em 2.77.0 + 2.79.0** | Trigger de 15 min + selo; agora auto-instalado em instalações existentes. |
| 05 · 2a | Setup zera históricos | T-12.11, T-17.01, T-17.02, T-5.21 | **Corrigido em 2.78.0 + 2.79.0** | Guarda compartilhada no setup, snapshot e rebuild. |
| 05 · 2b | Restore sem rollback | T-12.06 a T-12.10, T-12.21, T-12.22 | **Corrigido em 2.80.0 (robusto)** | Validação profunda, rollback reportado e falha pós-formato/rebuild não retorna ok; rollback ainda é best-effort. |
| 05 · 2c | Backup apaga antes | T-12.01 a T-12.03, T-12.23 | **Corrigido em 2.78.0 + 2.80.0** | Valida o conteúdo real (XLSX/código) antes de trocar; backup antigo sem meta é aceito se válido. |
| 05 · 2d | Retry duplica compra | T-4.14, T-4.15, T-9.12 | **Corrigido em 2.79.0** | `requestId` preservado no normalize; cache de 6h. |
| 05 · 3a | Mestre apaga tipos | T-10.03 a T-10.06 | **Corrigido em 2.78.0** | Canais crus + `updatedAt`. |
| 05 · 3b | Cache local com valores | T-10.10 a T-10.12 | **Parcial** | Histórico financeiro removido, expiração/sanitização; “Testar” ainda usa a configuração salva. |
| 05 · 3c | Histórico de automações velho | T-11.10, T-11.13 | **Corrigido em 2.78.0** | `AUTO_STATUS` declarado, leitura protegida e força sem prefetch em voo. |
| 05 · 3d | Meta só atualiza ao recarregar | T-10.15 | **Não reproduzido na 2.78.0** | Medidor atualizou sem reload; manter regressão. |
| 05 · 4a | Dólar como real / vendas R$ 0 | T-16.01 a T-16.04 | **Corrigido em 2.78.0** | `resgatesBrl` + rótulos US$. |
| 05 · 4b | Dívida Aave retroativa | T-8.19, T-8.20, T-8.21, T-8.22 | **Implementado em 2.81.0** | Dívida calibrada + coleta horária + auditoria; ainda é estimativa, não leitura on-chain. |
| 05 · 4c | Fallback gravado no snapshot | T-14.13 | **Aberto (raro)** | Ainda pode gravar preço de reserva sem selo/idade. |

### O que a rodada anterior já validou como OK

Operações e valores (compras com dinheiro novo/caixa/especial, venda com lucro, edição, exclusão, retroativa, ajustes, meta persistindo), ciclo Aave (cadastrar, remover, liquidar sem caixa fantasma, editar venda de liquidação, bloquear exclusão do supply), privacidade, caixa especial, gráfico de patrimônio incluindo caixa, automações executando com registro, trava de dono, token mascarado, e-mail só para o dono e link fechado. Performance observada na época: recarga 3–5 s, salvar/excluir 3–6 s, Configurações instantânea. Reconfirmar na 2.78.0.

---

## Achados da bateria 2.78.0 (reteste)

Além dos relatórios 04/05, foi executada uma bateria na **2.78.0** instalada via clasp no projeto de teste. Ela encontrou divergências que a leitura de código não pegou. Status após a **2.79.0**:

| # | Achado | Teste nesta bateria | Status na 2.79.0 |
|---|---|---|---|
| 1 | `requestId` perdido em `normalizeLegacyPayload_`; retry duplicava compra/venda/edição | T-4.14, T-4.15, T-9.12 | **Corrigido**: `requestId` preservado; cache de idempotência antes da gravação. |
| 2 | Guarda do setup não valia para snapshot diário/rebuild do menu | T-5.21, T-12.11, T-17.01 | **Corrigido**: guarda compartilhada em setup, snapshot, rebuild e backup+rebuild. |
| 3 | Trigger do halving não existia em instalação já existente | T-1.07, T-11.16, T-11.17 | **Corrigido**: auto-instalação ao abrir dashboard/Automações e no snapshot; aquece o cache. |
| 4 | Restore com validação rasa, rollback parcial e sucesso com estado misto | T-12.05 a T-12.10, T-12.21, T-12.22 | **Corrigido em 2.80.0 (robusto)**: validação de conteúdo, rollback reportado e falha pós-format/rebuild não retorna ok; rollback é best-effort. |
| 5 | Backup valida presença, não conteúdo; zip irrestaurável pode substituir o bom; interface sem lista/restore conferível | T-12.01 a T-12.04, T-12.23 | **Corrigido em 2.80.0 (conteúdo)**: meta + XLSX + código; zip antigo válido aceito. Interface de lista/validar/restaurar já existe. |
| 6 | Meta (3d) atualizou sem recarregar | T-10.15 | **Não reproduzido** na 2.78.0; manter teste de regressão. |
| 7 | Cotação absurda (US$ 1/BTC) e data futura aceitas sem aviso | T-4.13, T-4.26 | **Corrigido**: data futura bloqueada; cotação/volume incomum gera aviso de sanidade. |

> A ordem de correção foi 1 → 2 → 3, como solicitado. Os itens 4 e 5 continuam abertos; o 6 não reproduziu; o 7 foi incluído junto por ser validação de entrada.

---

## 0. Como usar este roteiro

### 0.1 Regras de segurança

1. **Nunca execute os testes destrutivos na planilha de produção.** Crie uma cópia da planilha e use o projeto de teste vinculado a ela.
2. Antes de qualquer rodada destrutiva, faça:
   - backup pelo menu **₿ Satoshi Ledger → Backup e restauração → Fazer backup agora**;
   - cópia da planilha no Drive;
   - anote a versão (`2.78.0`), o commit e o horário.
3. Use somente dados fictícios. Não use e-mail pessoal, chat ID real, token real, valores reais ou nomes de terceiros.
4. Os testes marcados como **DESTRUTIVO** só podem ser feitos na cópia descartável.
5. Ao final, restaure a cópia limpa ou apague a cópia de teste.
6. Evidência obrigatória: print/vídeo, versão, horário, estado do cache (frio/quente), planilha usada e resultado.

### 0.2 Ambiente mínimo

- Conta Google de teste (dono do projeto).
- Planilha de teste com o script vinculado.
- Web app implantado com acesso **Somente eu**.
- Git/CI funcionando, se for testar implantação.
- Navegador desktop (Chrome atual) e um celular ou emulação móvel.
- Acesso à pasta **Backup** no Drive.
- Um segundo navegador/perfil anônimo para os testes de acesso.

### 0.3 Dados fictícios sugeridos

Use um dos fixtures abaixo por rodada. Não misture fixtures sem registrar.

**Fixture A — vazio**
- Sem movimentações, sem caixa, sem Aave, sem IRPF.

**Fixture B — básico**
- Compra 1: 0,02000000 BTC, US$ 1.000,00, preço US$ 50.000,00, origem Novo, investidor Teste.
- Compra 2: 0,01000000 BTC, US$ 600,00, preço US$ 60.000,00, origem Novo, investidor Teste.
- Venda 1: 0,00500000 BTC, US$ 400,00, preço US$ 80.000,00.
- Caixa inicial: US$ 0,00.
- Dólar do dia: R$ 5,00.

**Fixture C — caixa e especial**
- Caixa normal: US$ 1.000,00.
- Compra com caixa: 0,01000000 BTC, US$ 500,00.
- Caixa especial: US$ 200,00.
- Compra com especial: 0,00200000 BTC, US$ 100,00.

**Fixture D — Aave**
- Lote 1: 0,01000000 BTC, US$ 500,00, preço US$ 50.000,00, data 01/11/2026.
- Dívida: US$ 100,00, taxa 4% ao ano.
- Liquidar em 09/12/2026 com registro no ledger e IRPF desmarcado.

**Fixture E — IRPF**
- Compra marcada “Reportar para a Receita”: 0,01000000 BTC, US$ 500,00.
- Compra não marcada: 0,00500000 BTC, US$ 300,00.
- Compra fiscal extra: 0,00200000 BTC, US$ 120,00.

**Fixture F — histórico longo**
- 1.000 dias de Histórico Diário e 300 movimentações.
- Serve para performance, rebuild, payload e gráficos.

**Fixture G — muitos lançamentos**
- 500 movimentações em 24 meses, incluindo compras, vendas, ajustes, caixa e Aave.
- Serve para limite de tabela, paginação, payload, monthly e busca.

### 0.4 Legenda

| Código | Significado |
|---|---|
| **P0** | Bloqueia release ou pode causar perda/decisão errada |
| **P1** | Importante; corrigir antes do próximo ciclo |
| **P2** | Cosmético, raro ou melhoria |
| **F** | Funcional |
| **D** | Integridade de dados/contábil |
| **S** | Segurança/privacidade |
| **P** | Performance |
| **U** | UX/mobile/responsivo |
| **I** | Integração externa |
| **R** | Recuperação/backup/restore |
| **DESTRUTIVO** | Só na cópia descartável |

### 0.5 Template de registro

```
ID:
Versão/commit:
Ambiente:
Fixture:
Cache: frio / quente
Início/fim:
Resultado: PASSOU / FALHOU / BLOQUEADO / NÃO EXECUTADO
Esperado:
Obtido:
Evidência:
Observações:
```

---

## 1. Preparação e baseline

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-1.01 | P0 | R | Cópia de teste | Copiar a planilha de produção para “Satoshi Ledger — TESTE”. Confirmar que o script está vinculado à cópia. | Produção intacta; cópia abre com os dados. |
| T-1.02 | P0 | R | Backup inicial | Menu → Fazer backup agora. Abrir a pasta Backup. | Zip do dia criado; contém `dados.json`, `propriedades.json`, `planilha.xlsx` e código. |
| T-1.03 | P0 | S | Versão e ambiente | Conferir `APP.VERSION`, web app e commit. | Versão `3.4.1`; link de teste; acesso “Somente eu”. |
| T-1.04 | P0 | F | Abas obrigatórias | Conferir Aportes, Histórico Diário, Histórico Mensal, Moedas, IRPF, Aave Histórico, Execuções. | Todas existem; cabeçalhos legíveis; sem linhas quebradas. |
| T-1.05 | P0 | F | Gatilhos | Abrir Configurações → Automações. Conferir a lista. | 7 jobs: Snapshot, Backup, DCA, Resumo semanal, Relatório mensal, Aave e Cotação do halving. |
| T-1.06 | P0 | F | Gatilho do halving | Conferir o card “Cotação do halving”. | Agenda “A cada 15 min”; último status; sem botão “Executar agora”. |
| T-1.07 | P0 | F | Primeira execução do halving | Clicar em Reinstalar gatilhos. Confirmar. | Trigger criado; cache aquecido; card sai de “Aguardando 1ª execução” para “Ativo” ou mostra erro com detalhe. |
| T-1.08 | P1 | F | Cache limpo | Limpar cache do navegador e recarregar. | Dashboard carrega; DCA mostra “estimada” se o cache do halving estiver frio; depois o trigger atualiza. |
| T-1.09 | P1 | D | Valores de baseline | Anotar posição, custo, PM, caixa, patrimônio, diário, mensal, IRPF e Aave. | Baseline registrado para comparar depois. |
| T-1.10 | P1 | F | Reset | Restaurar a cópia limpa antes de cada fixture destrutiva. | Estado voltou ao baseline; sem sobra de execuções. |

---

## 2. Acesso, segurança e privacidade

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-2.01 | P0 | S | Link fechado | Abrir o link em janela anônima. | Google exige login; sem dashboard. |
| T-2.02 | P0 | S | Conta não dona | Entrar com outra conta Google e abrir o link. | “Acesso restrito”; funções não executam. |
| T-2.03 | P0 | S | Chamada direta | Fora da sessão do dono, tentar `getDashboardData`, `addContribution`, `restaurarBackup` via console. | Erro de acesso; nada é lido/gravado. |
| T-2.04 | P0 | S | Token do Telegram | Abrir Configurações → Notificações; inspecionar HTML, rede e localStorage. | Token nunca aparece; só “existe/temToken”; chat mascarado. |
| T-2.05 | P0 | S | E-mail do dono | Conferir o painel e o payload de `getNotificationSettings`. | Sem campo “Enviar para”; sem endereço no retorno; envio só ao dono. |
| T-2.06 | P0 | S | E-mail para terceiro | Alterar `EMAIL_DESTINO` no projeto de teste para outro e-mail. Tentar enviar. | Envio bloqueado; erro “destino difere do dono”. |
| T-2.07 | P1 | S | XSS no cache | No console, adulterar o localStorage `satoshi-settings-v2` com HTML/script em `last.whenLabel`, `id`, `light` e `note`. Reabrir Automações. | Nada executa; campos tratados como texto; classes e IDs inválidos neutralizados. |
| T-2.08 | P1 | S | XSS em campos livres | Criar movimentação com investidor/nota contendo `<img src=x onerror=...>`; abrir tabela, modal e relatório. | Texto exibido literal; nenhum script executa. |
| T-2.09 | P1 | S | Injeção de fórmula | Criar nota começando com `=`, `+`, `-` ou `@`. Reabrir planilha e backup. | Texto neutralizado como texto; não vira fórmula. |
| T-2.10 | P1 | S | Restore com arquivo alheio | Chamar `restaurarBackup` com o ID de um arquivo fora da pasta Backup. | Recusa: “não é um backup do sistema na pasta Backup”; nada alterado. |
| T-2.11 | P1 | S | Backup sem credenciais | Inspecionar `propriedades.json` do zip. | Sem token, sem chat ID, sem e-mail de destino, sem segredos. |
| T-2.12 | P1 | S | PII no público | Rodar a checagem de PII no repositório público. | Nenhum nome, e-mail, valor real ou ID pessoal. |
| T-2.13 | P2 | S | Sessão expirada | Deixar a aba aberta até a sessão expirar e executar uma ação. | Erro claro; não grava parcial; pede recarregar/login. |
| T-2.14 | P2 | S | Duplo clique em excluir | Clicar duas vezes rápido em Excluir/Confirmar. | Uma única exclusão; sem apagar a linha seguinte. |
| T-2.15 | P2 | S | Duplo clique em salvar | Clicar duas vezes em Salvar. | Um único registro; toast único. |

---

## 3. Carga, navegação e cache

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-3.01 | P0 | P | Carga fria | Limpar cache do navegador; abrir o link; medir até conteúdo útil. | Meta provisória: ≤ 5 s no desktop; registrar D/N e cache. |
| T-3.02 | P0 | P | Carga quente | Recarregar 3 vezes; medir. | ≤ 3 s; sem “piscar” de valores; spinner some. |
| T-3.03 | P0 | U | DCA sem piscar | Recarregar duas vezes e comparar a janela do DCA. | Janela estável na mesma carga; se cache frio, selo “estimada”; sem troca visível no meio. |
| T-3.04 | P0 | F | DCA com cache quente | Reinstalar gatilhos; aguardar o aquecimento; recarregar. | Janela ao vivo; sem selo “estimada”; fonte do halving coerente. |
| T-3.05 | P0 | U | Configurações instantâneas | Abrir Configurações; fechar; abrir de novo; recarregar a página e abrir. | Primeira abertura pode carregar; a segunda e as seguintes instantâneas; após reload usa cache local. |
| T-3.06 | P1 | U | Prefetch | Passar o mouse na engrenagem e abrir antes de 1 s. | Notificações e Automações começam a carregar; modal abre; conteúdo chega rápido. |
| T-3.07 | P1 | F | Troca de abas | Abrir Notificações, alterar um campo sem salvar, ir para Automações e voltar. | O campo digitado permanece; não há re-render que apague. |
| T-3.08 | P1 | F | Privacidade | Ligar/desligar privacidade. | Classe aplicada na hora; sem reload; gráficos continuam. |
| T-3.09 | P1 | F | Tema | Alternar claro/escuro. | Cores de gráficos e texto corretas; sem tela quebrada. |
| T-3.10 | P1 | F | Abrir modal fiscal | Abrir Análise/IRPF com dados. | Abre com dados existentes; sem “Carregando” eterno. |
| T-3.11 | P1 | F | Modal Aave | Abrir Editar empréstimo e Liquidar dívida. | Abre em < 1 s; dados do empréstimo corretos. |
| T-3.12 | P1 | F | Pós-operação | Salvar uma compra; observar tela. | Tela reflete sem “SINCRONIZANDO” eterno; valores e gráficos coerentes. |
| T-3.13 | P1 | P | On-chain e halving | Abrir com caches frios. | Página não trava > 45 s; fallback com aviso; timeouts de 8 s respeitados. |
| T-3.14 | P2 | U | Scroll | Rolar o dashboard no desktop e no celular. | Sem engasgo grave; topbar/modais sem blur excessivo no mobile. |
| T-3.15 | P2 | U | Zoom | Zoom 100%, 125% e 150%. | Layout sem sobreposição; tabela e cards legíveis. |
| T-3.16 | P1 | P | Baseline 04 × 2.78.0 | Repetir os cenários do relatório 04 (carga, salvar, excluir, Configurações, privacidade) e comparar. | Sem regressão; itens corrigidos não voltam; residuais documentados. |
| T-3.17 | P1 | P | Carga com D/N grande | Fixture F/G; medir payload, parse e render. | Sem timeout; registrar D/N; meta provisória ≤ 5 s frio / ≤ 3 s quente. |

---

## 4. Movimentações: compras, vendas, edição e exclusão

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-4.01 | P0 | D | Compra com dinheiro novo | Fixture A; compra 0,02 BTC por US$ 1.000. | Posição +0,02; custo +1.000; PM 50.000; caixa inalterado; diário/mensal atualizados. |
| T-4.02 | P0 | D | Compra com caixa normal | Caixa 1.000; compra 0,01 BTC por US$ 500, origem Caixa. | Posição +0,01; caixa −500; custo +500; sem dinheiro novo. |
| T-4.03 | P0 | D | Compra com caixa especial | Especial 200; compra 0,002 BTC por US$ 100, origem Especial. | Posição +0,002; especial −100; normal intacto; custo +100. |
| T-4.04 | P0 | D | Venda com lucro | Compra 0,02 a 50.000; venda 0,005 a 80.000. | Realizado = 400 − (0,005 × 50.000) = 150; caixa +400; posição −0,005. |
| T-4.05 | P0 | D | Venda com prejuízo | Venda abaixo do PM. | Realizado negativo correto; caixa +proceeds; sem quebrar PM. |
| T-4.06 | P0 | D | Edição de compra | Editar valor/preço/data. | Recalcula posição, custo, PM, diário, mensal, IRPF e DCA; sem linha duplicada. |
| T-4.07 | P0 | D | Edição de venda | Alterar preço/valor. | Realizado e caixa recalculados; se caixa ficaria negativo, bloqueia com aviso. |
| T-4.08 | P0 | D | Exclusão | Excluir uma compra que não sustenta venda. | Linha removida; totais voltam ao estado anterior; confirmação. |
| T-4.09 | P0 | D | Compra que sustenta venda | Compra 0,01; venda 0,005; tentar excluir a compra. | Bloqueia com “sustenta uma venda posterior”. |
| T-4.10 | P0 | D | Compra Aave | Par Aave; tentar excluir a compra do supply. | Bloqueia mesmo com outros BTC cobrindo; mensagem específica. |
| T-4.11 | P0 | D | Retroativa | Compra com data de 1 ano atrás. | Histórico do dia em diante recalculado; dias anteriores intactos; sem divergência. |
| T-4.12 | P0 | D | Compra em BRL | Compra R$ 5.000, BTC R$ 250.000, dólar 5,00. | US$ 1.000; 0,02 BTC; PM US$ 50.000; câmbio do dia preservado. |
| T-4.13 | P0 | F | Validação | Datas inválidas, preço 0, valor 0, tipo inválido, moeda inválida. | Erro claro; nada gravado. |
| T-4.14 | P0 | F | Duplicidade por timeout | Simular timeout e repetir o mesmo Salvar. | Um único registro; mesmo resultado; sem duplicar. |
| T-4.15 | P1 | F | Duplicidade manual | Lançar a mesma compra em dois cliques. | Aviso/bloqueio ou um único registro; nunca duas linhas silenciosas. |
| T-4.16 | P1 | D | Ajuste de moedas | Ajustar quantidade para +0,0001 BTC. | Quantidade muda; custo/PM preservados; caixa inalterado; diário/mensal atualizados. |
| T-4.17 | P1 | D | Ajuste de caixa | Ajustar caixa para +US$ 500. | Caixa muda; posição/PM/histórico não mudam; sem rebuild desnecessário. |
| T-4.18 | P1 | F | Selo Aave | Criar liquidação Aave; ver Movimentações. | Linhas com selo “Aave”; origem `Liquidacao Aave`. |
| T-4.19 | P1 | F | Origem Caixa/Especial | Criar compras com cada origem. | Selos e filtros corretos; a origem não é confundida. |
| T-4.20 | P1 | D | Limites de data | 29/02 em ano bissexto; 31/01; 01/01; 31/12; 23:59. | Datas gravadas sem deslocar; diário/mensal no mês certo. |
| T-4.21 | P1 | D | Arredondamento | Valores com 8 casas BTC e 2 casas USD. | Quantidade 8 casas; dinheiro 2 casas; sem drift visível. |
| T-4.22 | P1 | D | Investidores | Duas compras para investidores diferentes. | Filtro “Todos” soma; filtro individual mostra só o investidor; DCA/IRPF coerentes. |
| T-4.23 | P1 | D | IRPF na movimentação | Marcar/desmarcar “Reportar para a Receita”. | Aba IRPF reflete; sem rebuild quando não há dado fiscal. |
| T-4.24 | P2 | F | Texto longo | Investidor/nota no limite. | Trunca no limite; não quebra layout; escapado. |
| T-4.25 | P2 | F | Muitas linhas | Fixture G; abrir tabela. | Sem travamento; ordem por data; rolagem; sem duplicar. |
| T-4.26 | P0 | F | Sanidade de entrada | Preço US$ 1/BTC com US$ 10; data futura; quantidade absurda. | Data futura bloqueada; cotação/volume incomum gera aviso de sanidade; nada silencioso. |

---

## 5. Cálculos, consistência e visão

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-5.01 | P0 | D | Posição e PM | Fixture B; conferir posição, custo, PM. | Quantidade 0,025; custo 1.400; PM 56.000; valor a mercado correto. |
| T-5.02 | P0 | D | Resultado realizado | Fixture B; conferir realizado. | Proceeds − custo removido; sem contar caixa duas vezes. |
| T-5.03 | P0 | D | Patrimônio inclui caixa | Caixa 1.000, posição 2.000. | Patrimônio 3.000 (USD) e equivalente em BRL; gráfico reflete. |
| T-5.04 | P0 | D | Diário × mensal | Após compra/venda, comparar último dia do diário e linha do mensal. | Coincidem; sem buraco de dias; sem linha duplicada. |
| T-5.05 | P0 | D | Heatmap | Conferir heatmap mensal após operações. | Meses e percentuais coerentes com o mensal. |
| T-5.06 | P0 | D | Rebuild completo | Menu → Reconstruir históricos. | Valores idênticos ao estado anterior; sem perda. |
| T-5.07 | P0 | D | Rebuild incremental | Salvar compra de hoje; conferir diário antes/depois. | Só o dia afetado em diante muda; anteriores intactos. |
| T-5.08 | P0 | D | Rebuild retroativo | Compra de 30 dias atrás. | Do dia da compra em diante recalculado; anteriores intactos. |
| T-5.09 | P0 | D | Aave sem caixa fantasma | Liquidar Aave; conferir caixa. | Caixa não recebe a venda da dívida; posição líquida correta. |
| T-5.10 | P0 | D | Aave par protegido | Excluir supply Aave com outros BTC cobrindo. | Bloqueia; venda de liquidação continua com lastro. |
| T-5.11 | P0 | D | Saldo do ledger | Criar venda maior que a posição. | Bloqueia; não deixa quantidade negativa. |
| T-5.12 | P1 | D | Caixa negativo | Venda/ajuste que deixaria caixa negativo. | Bloqueia com valor disponível; sem gravar. |
| T-5.13 | P1 | D | Câmbio histórico | Compra retroativa em BRL. | Usa dólar do dia, não o de hoje; custo USD correto. |
| T-5.14 | P1 | D | Período | Trocar 30/90/365/tudo/custom. | Totais, gráficos e DCA respeitam o período sem alterar o ledger. |
| T-5.15 | P1 | D | Moeda | Alternar USD/BRL/BTC. | Conversões coerentes; PM e patrimônio na moeda certa. |
| T-5.16 | P1 | D | Investidor | Alternar Todos/Investidor. | Posição, IRPF e DCA coerentes; “Todos” = soma. |
| T-5.17 | P2 | D | Zero movimentações | Fixture A. | Dashboard sem NaN/erro; gráficos vazios tratados; DCA coerente. |
| T-5.18 | P2 | D | Uma movimentação | Fixture de 1 compra. | Sem divisão por zero; PM correto; mensal com 1 mês. |
| T-5.19 | P2 | D | Saldo especial | Reservar 10%/50%/100%/fixo. | Normal + especial = caixa total; sem negativo. |
| T-5.20 | P2 | D | Valores grandes | Compra de 21.000.000 BTC testada no limite. | Rejeita acima do limite; não corrompe. |
| T-5.21 | P0 | D | Guarda de histórico | Renomear/remover Aportes; rodar setup, snapshot e rebuild do menu. | Todos abortam; Diário/Mensal não são zerados. |

---

## 6. Caixa e caixa especial

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-6.01 | P0 | D | Ajuste para cima | Caixa 0 → 1.000. | Saldo 1.000; histórico não muda. |
| T-6.02 | P0 | D | Ajuste para baixo | Caixa 1.000 → 200. | Saldo 200; sem posição alterada. |
| T-6.03 | P0 | D | Compra com caixa | Usar 500 do caixa. | Caixa −500; posição +; sem dinheiro novo. |
| T-6.04 | P0 | D | Compra acima do caixa | Tentar usar 2.000 com 1.000. | Bloqueia; informa disponível. |
| T-6.05 | P1 | D | Reservar especial % | Reservar 20%. | Especial = 20% do caixa; normal = 80%. |
| T-6.06 | P1 | D | Reservar especial fixo | Reservar US$ 200. | Especial 200; normal = total − 200. |
| T-6.07 | P1 | D | Usar especial | Compra origem Especial. | Debita especial; normal intacto; total coerente. |
| T-6.08 | P1 | D | Liberar especial | Reservar 0%. | Especial volta ao normal; sem perda. |
| T-6.09 | P1 | D | DCA sem caixa | Caixa normal 0; especial > 0; abrir DCA. | Aviso “sem caixa normal”; especial não é usado automaticamente. |
| T-6.10 | P1 | D | Venda e caixa | Venda entra no caixa. | Caixa +proceeds; especial não muda. |
| T-6.11 | P2 | D | Ajuste negativo | Ajustar caixa para negativo. | Bloqueia ou avisa; não grava estado impossível. |
| T-6.12 | P2 | D | Consistência visual | Comparar card Caixa, modal e DCA. | Mesmo valor em todos; sem arredondamento divergente. |

---

## 7. DCA e plano de venda

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-7.01 | P0 | D | Janela ao vivo | Cache do halving quente; abrir DCA. | Janela baseada na estimativa ao vivo; sem selo “estimada”. |
| T-7.02 | P0 | U | Fallback | Cache frio ou fontes fora; abrir DCA. | Selo “estimada” no card e “· estimativa” no halving; não esconde. |
| T-7.03 | P0 | F | Trigger do halving | Reinstalar gatilhos; conferir card. | Card “Cotação do halving” criado; cache aquecido; status registrado. |
| T-7.04 | P0 | D | Semana atual | Compra dentro da semana atual. | “Aporte da semana” reflete; “concluída” quando atinge o alvo. |
| T-7.05 | P0 | D | Contagem de semanas | Conferir semanas totais/feitas/faltantes. | Coerente com a janela e a data; sem off-by-one. |
| T-7.06 | P0 | D | Depois da janela | Data após o fim. | “Depois da janela: N aportes · US$ X”; sem sugerir novo aporte. |
| T-7.07 | P0 | D | Plano de venda | Janela de venda; conferir 20% da posição. | Alvo = 20% da posição no início; semanas e vendas contadas. |
| T-7.08 | P0 | D | Venda no início da janela | Vender na primeira semana. | Venda conta; não sugere vender de novo o já vendido. |
| T-7.09 | P0 | D | Congelamento do alvo | Alterar posição durante a janela. | Alvo não muda retroativamente; regra de congelamento respeitada. |
| T-7.10 | P1 | D | Caixa especial | Aporte com especial. | DCA não usa especial sem ação explícita; card mostra reserva. |
| T-7.11 | P1 | D | Sem caixa | Normal 0. | Aviso; não calcula aporte impossível. |
| T-7.12 | P1 | I | Alerta de DCA | Executar `sendWeeklyDcaAlert` em data de janela. | Envia só na janela; mensagem com USD e referência BRL; sem duplicar. |
| T-7.13 | P1 | I | Alerta fora da janela | Executar fora. | Não envia; registra motivo. |
| T-7.14 | P2 | U | Mobile | Abrir DCA no celular. | Card legível; gráfico e fita do ciclo; selo visível. |
| T-7.15 | P2 | D | Virada de semana | Testar domingo/segunda e 13h. | Semana e alerta coerentes com o fuso America/Sao_Paulo. |
| T-7.16 | P1 | D | DCA × alerta | Comparar janela do card com a usada pelo alerta de quarta. | Mesma janela; se fallback, ambos tratam como estimativa. |
| T-7.17 | P1 | D | Vendas na janela | Vender no início real da janela; conferir plano de venda. | Venda conta; não sugere vender de novo o já vendido. |
| T-7.18 | P0 | D | Limite de vendas do mês | Vender valores em meses diferentes; conferir o resumo ao lado do Caixa. | Total em BRL pelo câmbio da data; IRPF e Aave incluídos; barra muda em 80%/100%. |
| T-7.20 | P0 | U | Mês sem venda | Mês sem venda; conferir hero. | Métrica “Vendas no mês” e alerta ficam ocultos. |
| T-7.21 | P0 | U | Venda acima do limite | Vender acima de R$ 35.000 no mês. | Alerta e imposto estimado aparecem no topo do resumo. |
| T-7.19 | P0 | D | Aviso antes de vender | Venda que ultrapassa R$ 35.000 no mês. | Aviso antes de salvar; se continuar, total/limite e estimativa de imposto aparecem. |
| T-7.22 | P0 | U | Seletor de ciclo do DCA | Abrir Meu DCA e trocar entre ciclos. | Padrão ciclo atual; card muda total/PM/semanas/progresso; ciclo passado não grava. |
| T-7.23 | P0 | U | Compra/venda condicional | Ciclo com venda, sem venda e sem compra. | Mostra só as fases existentes; com as duas, aparecem compra e venda empilhadas; sem seção vazia. |
| T-7.25 | P1 | U | Venda na janela | Entrar na janela de venda do ciclo atual. | Venda aparece automaticamente abaixo da compra; a compra continua visível. |
| T-7.26 | P0 | U | Gráfico do ciclo passado | Abrir ciclo 2024 com aportes antigos. | Gráfico Aportado × valor aparece com a série completa, igual ao ciclo atual. |
| T-7.27 | P0 | U | DCA por investidor | Selecionar o Investidor B. | Ciclos, aportes, “depois da janela”, alvo de venda e gráfico usam só os dados dele. |
| T-7.24 | P1 | U | Virada de ciclo | Simular início do próximo ciclo. | Card assume o novo ciclo; o anterior continua acessível no seletor. |

---

## 8. Aave

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-8.01 | P0 | F | Cadastrar | Criar empréstimo com 1 lote e dívida. | Card aparece; valores; sem refresh completo após salvar. |
| T-8.02 | P0 | D | Adicionar lote | Adicionar 2º lote. | Total de colateral e dívida coerentes; lote virtual na lista. |
| T-8.03 | P0 | D | Editar taxa/dívida | Alterar taxa e total emprestado. | Health factor e preço de liquidação recalculados; sem gravar lixo. |
| T-8.04 | P0 | U | Remover 1º lote após cadastrar | Cadastrar e remover o único lote imediatamente. | Tela responde na hora; gravação persiste; sem travar > 60 s. |
| T-8.05 | P0 | U | Remover último lote | Remover o último aporte. | Empréstimo removido; card/linhas virtuais somem; refresh posterior não traz de volta. |
| T-8.06 | P0 | D | Liquidar | Liquidar dívida com registro. | Compra do supply + venda da dívida; caixa inalterado; posição líquida correta. |
| T-8.07 | P0 | D | Idempotência da liquidação | Repetir a liquidação. | Não cria par duplicado; retorna “já registrado”. |
| T-8.08 | P0 | D | Editar venda de liquidação | Alterar valor da venda Aave. | Origem Aave preservada; sem caixa fantasma; par consistente. |
| T-8.09 | P0 | D | Excluir supply | Tentar excluir compra do supply. | Bloqueia com mensagem específica mesmo com outros BTC. |
| T-8.10 | P0 | D | Excluir venda | Excluir a venda de liquidação. | Permitido com aviso; depois permite excluir os supplies. |
| T-8.11 | P0 | D | Ordem de desfazer | Excluir venda e depois supply. | Funciona; sem linhas órfãs; histórico recalculado. |
| T-8.12 | P0 | F | Primeira remoção | Cadastrar e remover em seguida, em rede lenta. | Remoção otimista; sem fila de refresh; persiste após recarregar. |
| T-8.13 | P1 | D | Health factor | Comparar com cálculo manual. | Coerente com colateral/dívida; aviso quando perto da liquidação. |
| T-8.14 | P1 | I | Alerta Aave | Forçar health abaixo do limite; executar alerta. | Envia uma vez por ciclo; não repete; registra entrega. |
| T-8.15 | P1 | F | Aave sem dívida | Empréstimo com dívida 0. | Card sem divisão por zero; sem alerta falso. |
| T-8.16 | P1 | F | Aave sem lotes | Remover todos. | Card/empréstimo limpo; sem erro. |
| T-8.17 | P2 | D | Modelo de dívida | Taxa sobe e período longo. | Documentar limitação: taxa atual retroativa; comparar com dívida real. |
| T-8.18 | P2 | R | Aave no restore | Backup com empréstimo; restaurar. | Empréstimo do backup; não mistura com o atual. |
| T-8.19 | P1 | D | Dívida real | Comparar dívida exibida com a dívida real da Aave; tentar informar dívida/data de abertura. | Documentar a diferença; hoje o modelo é estimativo e a tela não tem campo de dívida real. |
| T-8.20 | P1 | D | Taxa retroativa | Abrir edição com taxa atual; salvar; comparar o passado. | Documentar se a taxa de hoje é aplicada retroativamente; não tratar como precisão real. |
| T-8.21 | P0 | D | Dívida real calibrada | Informar dívida real; salvar. | Card mostra dívida estimada e taxa; coleta/conferência ficam no tooltip “?”; health/liq usam o valor. |
| T-8.22 | P0 | D | Coleta horária | Rodar `accrualAaveDebt` após 2h com taxa conhecida. | Dívida = anterior × (1 + taxa × dias/365); aba Aave Dívida recebe a linha. |
| T-8.23 | P1 | D | Atraso/falha da coleta | Pular horas ou falhar a taxa; rodar de novo. | Próxima coleta compensa o tempo; tela avisa estimativa desatualizada > 6h. |

---

## 9. IRPF e fiscal

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-9.01 | P0 | D | Marcar compra | Marcar “Reportar para a Receita”. | Aba IRPF inclui; dashboard normal não muda. |
| T-9.02 | P0 | D | Desmarcar | Desmarcar. | Aba IRPF remove; sem rebuild desnecessário. |
| T-9.03 | P0 | D | Venda marcada | Marcar venda. | IRPF mostra venda; sem quebrar posição. |
| T-9.04 | P0 | D | Override | Editar valor/PM de uma linha no fiscal. | Só visão fiscal muda; ledger intacto. |
| T-9.05 | P0 | D | Ocultar/restaurar | Ocultar linha; restaurar. | Some/volta; persistência correta. |
| T-9.06 | P0 | D | Compra fiscal extra | Adicionar compra só no caderno fiscal. | Não entra em posição/PM/patrimônio; aparece no fiscal. |
| T-9.07 | P0 | D | PM fiscal | Salvar PM manual. | Relatório usa o PM; ledger não muda. |
| T-9.08 | P0 | D | Editar linha marcada | Alterar valor/data de compra marcada. | IRPF recalcula; linha certa; sem duplicar. |
| T-9.09 | P0 | D | Excluir linha antes | Excluir movimentação acima de uma marcada. | Número da linha da marcada ajusta; IRPF continua correta. |
| T-9.10 | P0 | F | Sem dados fiscais | Salvar compra comum sem marcar. | Não reconstrói IRPF à toa; aba vazia/consistente. |
| T-9.11 | P1 | F | Relatório | Abrir/gerar relatório fiscal. | Totais, PM, compras/vendas coerentes; sem NaN. |
| T-9.12 | P1 | F | Idempotência fiscal | Salvar compra fiscal nova e repetir. | Um único item; mesmo ID/resultado. |
| T-9.13 | P1 | D | IRPF e restore | Restaurar backup com IRPF. | Flags, overrides, ocultos e extras do backup; sem sobra do atual. |
| T-9.14 | P2 | F | Exportação/impressão | Imprimir/salvar PDF. | Layout legível; sem dados cortados. |
| T-9.15 | P2 | D | Valores fiscais | Compra fiscal com preço/qtd inválidos. | Bloqueia; nada gravado. |

---

## 10. Configurações e notificações

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-10.01 | P0 | F | Abrir configurações | Abrir Notificações. | Modal abre; conteúdo do cache ou carrega uma vez. |
| T-10.02 | P0 | F | Cache após reload | Abrir, fechar, recarregar a página e abrir de novo. | Sem nova chamada ao servidor para Notificações/Automações; abre instantâneo. |
| T-10.03 | P0 | F | Chave-mestra | Desligar Telegram; salvar; reabrir. | Tipos continuam guardados; somente envio pausado. |
| T-10.04 | P0 | F | Religar mestre | Religar Telegram; salvar. | Tipos que estavam ligados voltam a enviar; não foram apagados. |
| T-10.05 | P0 | F | Canais por tipo | DCA/Aave só Telegram; semanal Telegram+email. | Persiste; testes usam o canal correto. |
| T-10.06 | P0 | F | Aba velha | Abrir duas abas; salvar em uma; salvar na outra com cache velho. | Segunda recusa com “configurações mudaram”; não sobrescreve. |
| T-10.07 | P0 | F | Testar tipo | Clicar “Testar” em cada tipo. | Envia para o dono; não para terceiro; feedback. |
| T-10.08 | P0 | F | Token/chat | Salvar token inválido/chat inválido. | Rejeita; não grava; token nunca é exibido. |
| T-10.09 | P0 | F | E-mail do dono | Conferir painel. | Sem campo de endereço; texto “somente o dono”; envio ao dono. |
| T-10.10 | P1 | S | Cache local | Inspecionar localStorage. | Sem histórico financeiro; sem token; expira em 1h; sem e-mail. |
| T-10.11 | P1 | S | Cache adulterado | Alterar campos e reabrir. | Nada executa; campos escapados/sanitizados. |
| T-10.12 | P1 | F | Refresh em edição | Começar a digitar e esperar refresh em segundo plano. | O que foi digitado não é apagado. |
| T-10.13 | P1 | F | Salvar sem alterar | Abrir e salvar sem mudar. | Não apaga tipos; mensagem ok. |
| T-10.14 | P2 | F | Fechar/reabrir rápido | Abrir/fechar 5 vezes. | Sem chamadas duplicadas; sem modal preso. |
| T-10.15 | P1 | F | Meta manual/auto | Salvar 0,25 BTC; voltar para automática; olhar medidor. | Medidor muda na hora; se só mudar após recarregar, registrar 3d (cosmético). |
| T-10.16 | P1 | F | Testar com config da tela | Alterar um canal sem salvar; clicar Testar. | Teste usa a configuração da tela, não a salva; se usar a salva, registrar 3b residual. |
| T-10.18 | P1 | U | Automações em lista | Abrir Automações. | Sem cards; linhas compactas; último status por gatilho/alerta com dia/hora e descrição. |
| T-10.19 | P1 | U | Token/Chat lado a lado | Abrir Notificações. | Campos lado a lado; sem linha “Configurado”. |
| T-10.20 | P2 | U | Scrollbar | Rolar Configurações até o fim. | Barra com folga; não cobre o texto da direita. |
| T-10.21 | P1 | U | Status sem tags | Abrir Automações e o último status. | Status em texto/ponto, sem pílulas coloridas; colunas alinhadas; Reinstalar sempre visível. |
| T-10.22 | P2 | U | Sobre com 10 releases | Abrir Sobre. | Mostra 10 releases e link para o histórico completo no GitHub. |
| T-10.23 | P1 | U | Operação Compra/Venda | Abrir Nova movimentação. | Select mostra apenas Compra e Venda. |
| T-10.24 | P0 | U | Falha em automação | Configurações → Notificações. | Novo tipo com Telegram/e-mail/teste; job sem scheduler não alerta; job com scheduler falhando alerta uma vez ao dia. |
| T-10.25 | P1 | U | Mobile sem rolagem horizontal | Abrir dashboard a 390px. | Sem rolagem lateral; topbar e toolbar cabem; gráficos sem rótulos sobrepostos. |
| T-10.26 | P1 | U | Aave mobile em 1 coluna | Abrir Aave no celular. | Indicadores em uma coluna, valores completos; sem corte. |
| T-10.27 | P2 | U | Chips do mensal removidos | Abrir Mensal. | Sem “melhor”, “pior” e “12 meses”; heatmap continua. |
| T-8.24 | P1 | U | Cartão Aave sem invasão | Olhar dívida estimada e liquidação lado a lado. | Textos de coleta/conferência em linhas separadas; sem sobrepor liquidação; sem botão recalibrar. |
| T-8.25 | P1 | U | Modal Aave sem conferida | Abrir edição do empréstimo. | Não existe campo “Conferida em”; dívida real sem tracejado. |
| T-8.26 | P1 | U | Tooltip da dívida | Passar/clicar no “?” da dívida estimada. | Tooltip mostra coleta e conferência; card externo não mostra essas linhas. |
| T-8.27 | P0 | U | Aave por investidor | Selecionar o Investidor B sem lotes Aave. | Card Aave não aparece; pontos de colateral no gráfico BTC × PM também não. |
| T-10.17 | P1 | S | Cache com valores | Inspecionar `localStorage` após abrir Automações. | Sem histórico financeiro/valores; expiração de 1h. |

---

## 11. Automações e gatilhos

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-11.01 | P0 | F | Lista de jobs | Abrir Automações. | 7 jobs; “Cotação do halving” presente; categorias corretas. |
| T-11.02 | P0 | F | Status do halving | Conferir card. | Último status e agenda de 15 min; sem “Executar agora”. |
| T-11.03 | P0 | F | Reinstalar | Reinstalar gatilhos. | Cria faltantes; não duplica; aquece halving; retorno lista o criado. |
| T-11.04 | P0 | F | Executar agora | Snapshot → Executar → Confirmar. | Executa; notice “registrado”; histórico atualiza sem clicar em Atualizar. |
| T-11.05 | P0 | F | Backup manual | Backup → Executar. | Sucesso ou erro real; nunca “Executado” em falha. |
| T-11.06 | P0 | F | Resumo semanal | Executar. | Envia ou registra motivo; sem duplicar. |
| T-11.07 | P0 | F | Relatório mensal | Executar em dia que não é o último. | Não envia; registra “não é o último dia”. |
| T-11.08 | P1 | F | Alerta DCA | Executar em data de janela. | Envia; fora da janela, não. |
| T-11.09 | P1 | F | Alerta Aave | Forçar risco. | Envia; sem repetir no mesmo ciclo. |
| T-11.10 | P1 | F | Histórico | Executar job; olhar histórico. | Nova linha aparece na hora; sem cache velho. |
| T-11.11 | P1 | F | First run | Projeto novo; abrir Automações. | “Aguardando 1ª execução” em vez de “Nunca” antes do prazo. |
| T-11.12 | P1 | F | Sem gatilho | Apagar um trigger no projeto de teste. | Card vermelho “Sem gatilho”; Reinstalar recria. |
| T-11.13 | P1 | F | Falha de cache | Simular CacheService indisponível. | Status ainda carrega; sem erro na tela; sem status velho eterno. |
| T-11.14 | P2 | F | Fuso | Executar perto da meia-noite. | Datas/horários no fuso America/Sao_Paulo. |
| T-11.15 | P2 | F | Log cheio | Muitas execuções. | Histórico limita; não estoura payload; jobs recentes aparecem. |
| T-11.16 | P0 | F | Card do halving no painel | Abrir Automações após Reinstalar. | “Cotação do halving” aparece em Dados, a cada 15 min, com último status; não exige “Executar agora”. |
| T-11.17 | P0 | F | Auto-instalação do trigger | Instalação existente sem `aquecerHalving`; abrir dashboard/Automações. | Trigger é criado sozinho; cache aquecido; card fica “Ativo”. |

---

## 12. Backup e restauração

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-12.01 | P0 | R | Backup diário | Executar backup. | Zip do dia; dados, propriedades, XLSX e código. |
| T-12.02 | P0 | R | Não apagar antes | Executar backup duas vezes. | Segundo só substitui depois de validar; sem janela sem backup. |
| T-12.03 | P0 | R | Zip incompleto | Simular falha de código/XLSX. | Backup falha com erro; não conta como sucesso. |
| T-12.04 | P0 | R | Lista de backups | Abrir “Ver backups”. | Dias, tamanho, “hoje”; mesmo dia distinguível (inclui “antes de restaurar”). |
| T-12.05 | P0 | R | Validar | Validar um zip bom. | Abas, linhas, propriedades e código conferidos. |
| T-12.06 | P0 | R | Validar zip ruim | Corromper zip; validar. | Reprova; nada alterado. |
| T-12.07 | P0 | R | Restore válido | Restaurar backup de ontem. | Estado final igual ao backup; dashboard coerente; segurança criada. |
| T-12.08 | P0 | R | Restore com arquivo alheio | Passar ID de arquivo fora da pasta. | Recusa; nada alterado. |
| T-12.09 | P0 | R | Falha no meio | Simular erro em uma aba. | Rollback das abas/propriedades; mensagem; backup de segurança. |
| T-12.10 | P0 | R | Propriedades | Backup antes do Aave; restaurar. | Empréstimo do backup (ou ausente), não o atual; sem mistura. |
| T-12.11 | P0 | R | Aportes ausente | Renomear “Aportes” e rodar setup. | Setup aborta; histórico intacto. |
| T-12.12 | P0 | R | Restore com Aportes vazio | Backup com Aportes vazio. | Recusa; nada alterado. |
| T-12.13 | P1 | R | Mesmo dia | Dois backups no mesmo dia. | Lista distingue; restore escolhe o correto. |
| T-12.14 | P1 | R | Fórmulas | Célula com fórmula no backup. | Restore preserva valor/fórmula conforme o formato suportado; documentar. |
| T-12.15 | P1 | R | Restore e triggers | Restaurar; conferir Automações. | Triggers atuais preservados; execuções do backup conforme política. |
| T-12.16 | P1 | R | Restore e IRPF | Backup com marcas/overrides. | IRPF igual ao backup; sem sobra. |
| T-12.17 | P1 | R | Restore e cofre | Backup com empréstimo; depois restore. | Aave coerente; sem fantasma. |
| T-12.18 | P2 | R | Backup antigo | Backup > 7 dias. | Limpeza respeita a política; não apaga o do dia. |
| T-12.19 | P2 | R | Pasta errada | Mover zip para outra pasta. | Validação/restore recusam; mensagem. |
| T-12.20 | P2 | R | Credenciais | Restore não altera token/chat/e-mail. | Credenciais atuais preservadas. |
| T-12.21 | P1 | R | Fórmulas e mesmo dia | Backup com fórmula e dois zips do mesmo dia; restaurar. | Documentar o comportamento de fórmula; escolher o zip correto; não confundir os dois. |
| T-12.22 | P1 | R | Deadlock do rebuild | Restaurar e conferir se os históricos foram reconstruídos. | Sem espera de 30 s; retorno não diz “ok” com rebuild falho. |
| T-12.23 | P1 | R | Conteúdo do backup/interface | Validar zip com XLSX/código falsos; conferir lista e restore. | Conteúdo real validado; zip ruim não substitui o bom; lista/restore conferíveis. |
| T-12.24 | P1 | R | Restore legado | Validar backup antigo sem `backup-meta.json`. | Aceito se dados/código/XLSX válidos; recusado se conteúdo ruim. |

---

## 13. Performance e escala

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-13.01 | P0 | P | Carga com 1.000 dias | Fixture F; medir carga fria/quente. | Baseline; sem timeout; meta ≤ 5 s frio / ≤ 3 s quente. |
| T-13.02 | P0 | P | Salvar compra de hoje | Fixture F; medir. | Rebuild só do dia; meta ≤ 6 s; sem travar. |
| T-13.03 | P0 | P | Compra retroativa | 1 ano atrás; medir. | Rebuild do dia em diante; meta ≤ 7 s; sem timeout. |
| T-13.04 | P0 | P | Excluir | Excluir compra de teste. | Meta ≤ 6 s; tela reflete. |
| T-13.05 | P0 | P | Primeira remoção Aave | Cadastrar + remover em rede lenta. | Não trava > 60 s; persiste; sem fila de refresh. |
| T-13.06 | P1 | P | Configurações | Abrir 5 vezes; segunda em diante. | ≤ 1 s com cache; sem spinner. |
| T-13.07 | P1 | P | Gráficos | Alternar período/moeda 10 vezes. | Sem travar; sem recriar tudo desnecessariamente. |
| T-13.08 | P1 | P | Mobile | Emular 4G/CPU 4x. | Sem timeout; layout; modais. |
| T-13.09 | P1 | P | Muitos lançamentos | Fixture G. | Tabela/heatmap/gráficos sem estouro; paginação/limite. |
| T-13.10 | P2 | P | Cache frio de APIs | Bloquear Coinbase/halving. | Timeout respeitado; fallback; sem prender 60 s. |
| T-13.11 | P2 | P | Duas abas | Duas abas abertas; salvar em uma. | A outra não corrompe; refresh coerente. |
| T-13.12 | P2 | P | Trigger concorrente | Rodar snapshot durante save. | Lock/retry; sem linha duplicada; sem timeout silencioso. |
| T-13.13 | P1 | P | Refresh pós-escrita | Salvar/excluir hoje e retroativa; medir. | Baseline atual; se continuar 3–6 s, registrar residual de refresh/render. |
| T-13.14 | P1 | P | Payload/render | Fixture F; medir diário/payload/render. | Sem timeout; documentar D/N e pontos de render. |
| T-13.15 | P1 | P | Leituras na trava | Salvar com trigger concorrente. | Sem espera de 30 s; sem leitura/rede desnecessária dentro da trava. |
| T-13.16 | P1 | U | Tabela com teto | Fixture G; abrir Movimentações. | 120 linhas + “Mostrar mais”; sem montar 500 no DOM. |
| T-13.17 | P1 | P | Refresh em segundo plano | Salvar/excluir/caixa/meta. | Modal fecha e toast sai sem esperar o refresh completo; tela atualiza em seguida. |

---

## 14. Integrações externas e falhas

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-14.01 | P0 | I | Cotação ao vivo | Abrir com API disponível. | BTC/USD e USD/BRL coerentes; fonte exibida. |
| T-14.02 | P0 | I | API fora | Simular falha da Coinbase. | Usa planilha/último câmbio; marca fallback; não grava como definitivo sem aviso. |
| T-14.03 | P0 | I | Halving ao vivo | Trigger aquecido. | Fonte ao vivo; janela correta; sem “estimada”. |
| T-14.04 | P0 | I | Halving fora | Bloquear fontes. | Fallback determinístico; selo “estimativa”; não esconde. |
| T-14.05 | P0 | I | Timeout | Forçar resposta lenta. | `gas`/fetch respeitam timeout; erro/toast; sem tela travada. |
| T-14.06 | P1 | I | On-chain | Abrir com on-chain disponível/indisponível. | Card carrega ou fica indisponível sem derrubar o dashboard. |
| T-14.07 | P1 | I | Câmbio histórico | Data sem cotação. | Fallback documentado; sem NaN. |
| T-14.08 | P1 | I | Telegram | Token/chat válidos. | Envio; erro tratado; sem expor token. |
| T-14.09 | P1 | I | E-mail | Enviar para o dono. | Recebe; sem terceiro; sem campo de destino no painel. |
| T-14.10 | P2 | I | CacheService | Falha/serviço indisponível. | Status ainda carrega; sem erro fatal. |
| T-14.11 | P2 | I | Sheets API | Falha temporária. | Erro claro; sem gravação parcial. |
| T-14.12 | P2 | I | GitHub Actions | Push/deploy. | Workflow verde; versão publicada; sem segredo no log. |
| T-14.13 | P1 | I | Fallback no snapshot | Forçar falha de preço no snapshot. | Preço de reserva não vira fechamento definitivo sem marca/idade; registrar 4c se ocorrer. |
| T-14.14 | P1 | I | Mercado sequencial/timeout | Simular Coinbase lenta. | Timeout respeitado; fallback; carga não prende > 45 s. |

---

## 15. Mobile e responsividade

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-15.01 | P0 | U | Engrenagem | Abrir no celular. | Engrenagem visível e clicável. |
| T-15.02 | P0 | U | Configurações | Abrir abas no celular. | Modal cabe; abas; salvar/cancelar; sem corte. |
| T-15.03 | P0 | U | Movimentações | Abrir tabela/modal no celular. | Cards/lista legíveis; editar/excluir acessíveis. |
| T-15.04 | P1 | U | DCA | Abrir DCA no celular. | Fita, gráfico, selo e botões legíveis. |
| T-15.05 | P1 | U | Aave | Abrir card/modais. | Lotes, dívida, liquidar e remover acessíveis. |
| T-15.06 | P1 | U | Gráficos | Tocar nos gráficos. | Tooltip/zoom sem travar; sem scroll preso. |
| T-15.07 | P1 | U | Privacidade | Alternar no celular. | Valores ocultos; sem reload. |
| T-15.08 | P2 | U | Tema | Claro/escuro no celular. | Contraste; sem elementos invisíveis. |
| T-15.09 | P2 | U | Rotação | Retrato/paisagem. | Layout se ajusta; sem overflow. |

---

## 16. E-mails e relatórios

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-16.01 | P0 | F | E-mail de aporte | Registrar compra; conferir e-mail. | Valor em US$; preço/PM em US$; sem R$ errado. |
| T-16.02 | P0 | F | DCA sem caixa | Forçar ausência de caixa. | Valores em US$; não “R$ 0,00” como se fosse real. |
| T-16.03 | P0 | F | Mensal — vendas | Mês com venda. | “Vendas” com valor em BRL preenchido; não R$ 0,00. |
| T-16.04 | P0 | F | Mensal — totais | Mês com compras/vendas. | Aportes, vendas, patrimônio e PM coerentes; sem trocar moeda. |
| T-16.05 | P1 | F | Semanal | Executar resumo. | Patrimônio/aportes/DCA em US$; referência BRL quando exibir. |
| T-16.06 | P1 | F | DCA normal | Executar alerta. | Valor principal US$; referência BRL; texto claro. |
| T-16.07 | P1 | F | Destinatário | Conferir para quem foi. | Só o dono; sem cópia/terceiro. |
| T-16.08 | P1 | F | Falha de envio | Simular falha. | Registra falha; não marca “entregue”; não repete sem necessidade. |
| T-16.09 | P2 | U | Layout | Abrir no celular. | HTML legível; sem tabela estourada. |
| T-16.10 | P2 | F | Assunto | Conferir assuntos. | Sem “R$” para valor USD; sem texto quebrado. |
| T-16.11 | P1 | F | Resumo semanal | Executar e conferir valores. | USD com referência BRL quando houver; sem rótulo trocado. |
| T-16.12 | P1 | F | Vendas no mensal | Mês com venda de US$ 500. | “Vendas” com valor em BRL preenchido; não R$ 0,00. |

---

## 17. Recuperação de desastres e cenários extremos

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-17.01 | P0 | R | Perda da aba Aportes | Renomear; abrir dashboard. | Dashboard avisa/erro claro; não zera histórico. |
| T-17.02 | P0 | R | Setup após renomear | Rodar setup. | Aborta; nada alterado. |
| T-17.03 | P0 | R | Restore após erro | Corromper uma aba; restaurar. | Volta ao backup; sem mistura. |
| T-17.04 | P0 | R | Timeout no save | Simular > 45 s; repetir. | Idempotência evita duplicata; aviso claro. |
| T-17.05 | P0 | R | Falha no backup | Cota/rede. | Backup falha; anterior preservado; aviso. |
| T-17.06 | P1 | R | Planilha somente leitura | Abrir sem permissão de escrita. | Erro claro; sem gravação parcial. |
| T-17.07 | P1 | R | Script sem autorização | Revogar permissão. | Erro de autorização; não expõe dados. |
| T-17.08 | P1 | R | Trigger durante restore | Rodar snapshot enquanto restaura. | Lock/ordem; sem corromper; restore íntegro. |
| T-17.09 | P1 | R | Duas restaurações | Restaurar duas vezes seguidas. | Segunda não mistura; backup de segurança; estado final do último. |
| T-17.10 | P2 | R | Zip grande | Backup com muitos dados. | Gera/valida sem estourar tempo; documentar limite. |
| T-17.11 | P2 | R | Data futura | Compra futura. | Bloqueia ou trata claramente; não quebra diário. |
| T-17.12 | P2 | R | DST/fuso | Virada de horário. | Datas no fuso correto; sem dia duplicado. |

---

## 18. Matriz de regressão por release

Marcar `OK`, `FALHOU` ou `N/A` para cada release.

| Área | Smoke mínimo | Regressão completa |
|---|---|---|
| Acesso e segurança | T-2.01, T-2.02, T-2.04, T-2.05 | T-2.01 a T-2.15 |
| Carga e cache | T-3.01, T-3.03, T-3.05, T-3.12 | T-3.01 a T-3.15 |
| Movimentações | T-4.01, T-4.04, T-4.06, T-4.08, T-4.14 | T-4.01 a T-4.25 |
| Cálculos | T-5.01, T-5.03, T-5.04, T-5.09 | T-5.01 a T-5.20 |
| Caixa | T-6.01, T-6.03, T-6.05, T-6.09 | T-6.01 a T-6.12 |
| DCA | T-7.01, T-7.02, T-7.03, T-7.06, T-7.07 | T-7.01 a T-7.15 |
| Aave | T-8.01, T-8.04, T-8.06, T-8.09 | T-8.01 a T-8.18 |
| IRPF | T-9.01, T-9.06, T-9.08, T-9.09 | T-9.01 a T-9.15 |
| Configurações | T-10.01, T-10.02, T-10.03, T-10.05, T-10.09 | T-10.01 a T-10.14 |
| Automações | T-11.01, T-11.03, T-11.04, T-11.10 | T-11.01 a T-11.15 |
| Backup/restore | T-12.01, T-12.05, T-12.07, T-12.11 | T-12.01 a T-12.20 |
| Performance | T-13.01, T-13.02, T-13.05, T-13.06 | T-13.01 a T-13.12 |
| Integrações | T-14.01, T-14.02, T-14.04, T-14.05 | T-14.01 a T-14.12 |
| Mobile | T-15.01, T-15.02, T-15.03 | T-15.01 a T-15.09 |
| E-mails | T-16.01, T-16.02, T-16.03, T-16.07 | T-16.01 a T-16.10 |

**Gate mínimo para release:**
- Todos os P0 da matriz de smoke passando.
- Nenhuma perda de dado, duplicidade silenciosa ou alerta silencioso.
- Backup e restore validados em cópia descartável.
- Nenhum PII no repositório público.
- Performance registrada; sem regressão grosseira em relação à release anterior.

---

## 19. Anexos

### 19.1 Fixture B — valores esperados

| Item | Valor |
|---|---|
| Compra 1 | 0,02000000 BTC · US$ 1.000,00 · preço US$ 50.000,00 |
| Compra 2 | 0,01000000 BTC · US$ 600,00 · preço US$ 60.000,00 |
| Posição após compras | 0,03000000 BTC |
| Custo após compras | US$ 1.600,00 |
| PM após compras | US$ 53.333,33 |
| Venda | 0,00500000 BTC · US$ 400,00 · preço US$ 80.000,00 |
| Custo removido | US$ 266,67 |
| Resultado realizado | US$ 133,33 |
| Posição final | 0,02500000 BTC |
| Custo final | US$ 1.333,33 |
| Caixa após venda | US$ 400,00 |

> Use os valores como referência; pequenas diferenças de arredondamento de 2 casas são aceitáveis, desde que consistentes entre diário, mensal, dashboard e IRPF.

### 19.2 Fixture D — Aave

| Item | Valor |
|---|---|
| Colateral | 0,01000000 BTC · US$ 500,00 |
| Dívida | US$ 100,00 |
| Preço BTC | US$ 50.000,00 |
| Venda da dívida | 0,00200000 BTC · US$ 100,00 |
| Supply no ledger | 0,01000000 BTC · US$ 500,00 |
| Posição líquida | 0,00800000 BTC |
| Caixa | inalterado |

### 19.3 Checklist de evidência

- [ ] Versão/commit.
- [ ] Link do web app.
- [ ] Planilha/cópia usada.
- [ ] Fixture e estado inicial.
- [ ] Cache frio/quente.
- [ ] Prints antes/depois.
- [ ] Log de execução/erro.
- [ ] Valores de posição, caixa, PM, diário, mensal, IRPF, Aave e DCA.
- [ ] Resultado e observações.

### 19.4 Template de defeito

```
Título:
ID do teste:
Severidade: P0 / P1 / P2
Versão:
Ambiente:
Fixture:
Passos para reproduzir:
Esperado:
Obtido:
Evidência:
Impacto:
Suspeita (arquivo/função):
```

### 19.5 Limitações conhecidas (não tratar como falha nova sem reteste)

- **Dívida Aave**: agora é calibrada manualmente + acumulada pela coleta horária; não é leitura on-chain da sua posição. Teste T-8.21–T-8.23.
- **Preço de reserva**: em falha das fontes, o preço de fallback pode ser gravado no snapshot. O comportamento esperado de melhoria é selo/idade e não gravar como fechamento definitivo.
- **Meta**: salvar a meta pode refletir no medidor somente após o refresh; se o refresh falhar, o medidor fica velho. É cosmético.
- **Performance residual**: o rebuild diário é incremental, mas o refresh completo pós-escrita, o render total, o payload diário e a tabela sem teto ainda existem. Meça com T-13.13 a T-13.15; não confunda com regressão nova.
- **Restore 2b**: rollback, propriedades e deadlock foram corrigidos, mas fórmulas e backups do mesmo dia ainda pedem atenção; valide em cópia descartável (T-12.21/T-12.22).
- **“Testar” nas Configurações**: o teste ainda usa a configuração salva, não a da tela; se isso mudar, atualize T-10.16.
- **Relatórios 04/05**: são de 2.76.4 e 2.76.9. Rode a bateria na 2.79.0 antes de reabrir qualquer item marcado como corrigido.
- **Bateria 2.78.0**: os achados 1, 2, 3 e 7 foram corrigidos na 2.79.0; 4 e 5 seguem abertos; 6 não reproduziu.
- **Restore/backup**: a validação de conteúdo e a interface foram reforçadas na 2.80.0, mas o rollback ainda é best-effort; não trate um “ok” de restore/backup sem conferir o estado final.

---

## 20. Ordem sugerida de execução

1. **Preparação** (seção 1) e backup.
2. **Segurança** (seção 2) sem alterar dados.
3. **Carga/cache** (seção 3) com fixture A.
4. **Configurações/notificações** (seção 10) com dados fictícios.
5. **Automações** (seção 11), incluindo o card do halving.
6. **Movimentações** (seção 4) com fixture B.
7. **Cálculos/caixa/IRPF/DCA** (seções 5–9).
8. **Aave** (seção 8) com fixture D.
9. **E-mails/relatórios** (seção 16).
10. **Mobile** (seção 15).
11. **Performance** (seção 13).
12. **Backup/restore e desastres** (seções 12 e 17) — **DESTRUTIVO**, só na cópia.
13. **Regressão final** e limpeza. Reavalie os relatórios 04/05 somente depois de confirmar a versão 2.78.0 e repetir os testes de rastreabilidade.


---

## 22. Correções da bateria 2.84.0 — **NOVO na 2.85.0**

> Cenários de regressão para os problemas encontrados na bateria 2.84.0. Rode na cópia de teste.

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-22.01 | P0 | D | Ajuste de BTC filtrado | Filtrar um investidor, ajustar o BTC dele; voltar a Todos. | Só a posição do investidor muda; os demais ficam intactos. |
| T-22.02 | P0 | D | Aave editar preserva juros | Com juros acumulados, editar taxa/lote e salvar sem mexer na dívida. | Dívida e data da última coleta continuam; só recalibra se a dívida mudar. |
| T-22.03 | P0 | D | Aave liquidação rateada | Liquidar empréstimo com lotes de dois investidores. | Venda da dívida e IRPF rateados entre os lotes; não bloqueia por saldo de um só. |
| T-22.04 | P0 | S | Status sem bypass | Chamar `getAutomationStatus` com argumento extra fora da sessão do dono. | Erro de acesso; sem histórico/dívida. |
| T-22.05 | P0 | R | Restore com props malformadas | Zip válido com `propriedades.json` `{ "foo": "bar" }` ou aba vazia. | Reprova antes de aplicar; nada muda. |
| T-22.06 | P0 | R | Backup falho não poda | Simular falha de backup por vários dias. | Zips bons anteriores permanecem; poda só após sucesso. |
| T-22.07 | P0 | D | Retry seguro | Timeout após gravar, repetir a mesma movimentação; repetir com valor corrigido. | Mesma operação não duplica; valor diferente pede recarregar em vez de ignorar. |
| T-22.08 | P0 | F | Monitor sem Aave/sem gatilho | Sem empréstimo Aave; depois com backup sem gatilho; canal só e-mail. | Sem falso positivo do juros Aave; backup sem gatilho alerta; e-mail-only entrega. |
| T-22.09 | P0 | D | DCA ciclo anterior | Abrir ciclo 2024 com venda encerrada. | Série histórica correta até o fim do ciclo, alvo com BTC anterior, venda “encerrada”. |
| T-22.10 | P1 | U | Mobile fiscal/análise | Abrir no celular o menu “Mais”. | Relatório para a Receita e Análise detalhada acessíveis. |
| T-22.11 | P1 | U | Mobile filtros/modal | Abrir Movimentações e Nova movimentação. | 5 filtros de período na linha; Cancelar/Salvar visíveis sem rolar. |
| T-22.12 | P2 | U | Mobile bolhas/FAB | Abrir Performance e rolar. | Primeira bolha inteira; FAB não cobre o valor em leitura. |



---

## 23. Reteste 2.85.0 — correções 2.86.0 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-23.01 | P0 | D | Ajuste BTC em Todos | Dois investidores; ajustar BTC na visão Todos. | Bloqueia e pede para escolher o investidor; nenhum salto em “Principal”. |
| T-23.02 | P0 | D | Aave concorrente | Editar/remover empréstimo durante coleta/liquidação. | Trava impede sobrescrita/recriação; operações concluem ou dão erro claro. |
| T-23.03 | P0 | D | Retry liquidação Aave | Falhar após gravar e antes de IRPF/rebuild; repetir. | Retry conclui IRPF/rebuild/remoção sem duplicar; venda parecida de outra operação não é confundida. |
| T-23.04 | P0 | R | Rollback com aba criada | Restore de backup com IRPF/Aave Dívida ausente antes. | Falha depois de aplicar remove as abas criadas no rollback. |
| T-23.05 | P0 | R | Tipos/opcionais no restore | `Aportes` como string, props `null`/booleana, aba opcional malformada. | Reprova com mensagem; nada é aplicado. |
| T-23.06 | P0 | R | Código/XLSX ocos | Zip com código-lixo do tamanho mínimo e XLSX sem abas reais. | Reprova; não substitui backup bom. |
| T-23.07 | P0 | R | Rename do backup | Simular falha ao renomear o zip novo. | Backup anterior continua nomeado/restaurável; nada fica só em `.tmp`. |
| T-23.08 | P0 | D | Retry com marca pendente | Timeout após gravar, retry com valor corrigido. | Pede recarregar; não casa com linha antiga/qualquer linha idêntica. |
| T-23.09 | P1 | F | Aave sem dívida | Remover empréstimo e abrir Automações. | Juros Aave fica “Sem dívida”; monitor não alarma. |
| T-23.10 | P0 | D | DCA anterior bordas | Ciclo 2024 encerrado, com ajuste BTC e aportes fora de ordem. | Série termina no preço do encerramento, ordenada; alvo inclui ajuste; compra “encerrada”. |
| T-23.11 | P1 | U | Bolhas/Sobre/FAB | Mobile, performance e Sobre. | Bolhas com folga; Sobre sem overflow; botão da Movimentações substitui o FAB. |
| T-23.12 | P1 | R | XLSX/fallback e modais longos | Backup com export por URL inválido; abrir Aave/fiscal no celular. | Fallback pelo Drive; ações fixas no rodapé dos modais. |



---

## 24. Reteste 2.86.1 — correções 2.86.2 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-24.01 | P0 | D | Aave falha pós-gravação | Falhar rebuild/IRPF após liquidar; retry. | Empréstimo/marcador continuam até concluir; retry termina; sem sucesso falso. |
| T-24.02 | P0 | D | Aave retry divergente | Mudar data/dívida/IRPF no retry. | Bloqueia com mensagem; não duplica nem apaga. |
| T-24.03 | P0 | R | Restore no meio da aplicação | Falha durante abas/props com aba criada. | Rollback remove a aba criada e restaura props. |
| T-24.04 | P0 | R | Props/abas malformadas | Aba `[123]`, props desconhecida, `AAVE_SETTLEMENT_PENDING` no zip. | Reprova antes de aplicar. |
| T-24.05 | P0 | R | Backup temporário/duplicado | Interromper troca e simular duplicados. | Dia continua visível/restaurável; sem órfão invisível. |
| T-24.06 | P0 | R | XLSX PK corrompido | Export 200 com PK inválido. | Tenta fallback do Drive; não aceita oco. |
| T-24.07 | P0 | D | Retry com valor corrigido | Timeout + pendente + valor novo. | Bloqueia pedindo recarregar; retry igual completa pós-processamento. |
| T-24.08 | P0 | D | DCA encerrado | Ciclo com venda final, ajuste BTC e sem preço no dia. | Card e gráfico usam o mesmo preço de encerramento, com data; alvo inclui ajuste. |
| T-24.09 | P1 | U | Bolhas mobile | Performance em 360/390/412. | Nenhuma bolha cortada nas bordas (clip:false). |
| T-24.10 | P1 | U | Botão/subtítulo fiscal | Ledger e fiscal em 360. | Botão ≥40px; subtítulo sem overflow. |
| T-24.11 | P1 | D | Fiscal sem rede | Desligar a fonte de câmbio e ocultar/desmarcar compra. | Rebuild usa último FX salvo; resposta rápida; sem travar. |
| T-24.12 | P1 | R | Backup sem XLSX | Simular falha de conversão do Drive. | Backup conclui/restaura por dados.json; XLSX é aviso, não erro. |



---

## 25. Consolidado 2.87.0 — fiscal/meta por investidor e regressões — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-25.01 | P0 | D | Fiscal por investidor | Marcar compras de dois investidores; alternar filtro. | Fiscal, limite de R$ 35.000 e total do mês usam só o investidor; “Todos” soma. |
| T-25.02 | P0 | D | Meta por investidor | Definir metas diferentes para A e B. | Medidor e percentual usam a meta do filtro; “Todos” usa a global. |
| T-25.03 | P0 | D | Sanidade antes de salvar | Data futura, cotação absurda e volume alto. | Aviso antes da gravação; data futura bloqueia; cotação/volume pedem confirmação. |
| T-25.04 | P1 | D | Editar venda no limite | Editar venda que já estava no mês. | Não duplica a venda antiga no cálculo do limite. |
| T-25.05 | P0 | D | Retry de criação | Timeout, retry com mesmo requestId. | Atualiza a linha pendente; não cria segunda. |
| T-25.06 | P0 | R | Backup sem XLSX | Falhar o export/conversão. | Backup conclui; restaura por dados.json; sem TypeError. |
| T-25.07 | P0 | R | Restore de IRPF/canais | Backup com `IRPF_ITEMS` e `NOTIFY_CHANNELS`. | Ajustes fiscais e canais voltam. |
| T-25.08 | P0 | D | Aave retry de bloco | Retry com compras/vendas e marcador malformado. | Confere compras e vendas; malformado bloqueia com mensagem; não reexecuta. |
| T-25.09 | P1 | D | Aave por investidor | Visão individual no ledger. | Colateral sem editar/excluir; `btcBought` proporcional. |
| T-25.10 | P0 | D | DCA encerrado BRL | Ciclo passado com FX histórico. | Card usa FX do encerramento; avisa se preço histórico faltar; janela aberta mostra “valor de hoje”. |
| T-25.11 | P1 | U | E-mail US$ | Relatório mensal com movimentações. | Valores e preços em US$, não R$. |
| T-25.12 | P1 | U | Mobile 360px | Topbar, botão e fiscal. | Alvos ≥42/44px e subtítulo sem overflow. |



---

## 26. Reteste 2.87.0 — fechamento 2.88.0 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-26.01 | P0 | D | Limite pelo investidor da venda | Em “Todos”/filtro, criar e editar venda de outro investidor. | Base do investidor da venda; edição não desconta venda de outro mês/investidor. |
| T-26.02 | P0 | D | Liquidação Aave rateada | Dois investidores abaixo do limite; liquidar dívida consolidada. | Aviso só para quem passa, com o valor da parte. |
| T-26.03 | P0 | D | Fiscal extra por investidor | Criar em “Todos”, editar em filtro. | Investidor gravado/editável; não some na visão individual; coluna correta no IRPF. |
| T-26.04 | P0 | D | PM/ocultas/meta por investidor | Editar PM, ocultar/restaurar e meta no filtro. | Só afeta o investidor; “Todos” separado. |
| T-26.05 | P0 | D | Sanidade/date | Cotação extrema + volume alto; 31/02. | Avisos acumulados; data inexistente rejeitada. |
| T-26.06 | P0 | D | Retry caixa/especial | Falhar após linha; retry. | Linha pendente atualizada; caixa/especial/IRPF completos; notifica. |
| T-26.07 | P0 | R | Backup sem XLSX | Falhar export; executar/validar/restaurar. | Conclui; relatório sem ❌; temporários restauráveis. |
| T-26.08 | P0 | R | Segurança pré-restore | Zip de segurança inválido. | Restore aborta sem alterar. |
| T-26.09 | P0 | D | Aave btcBought/marker | Visão individual e retry com linhas trocadas. | BTC comprado proporcional; linhas exatas; bloqueio. |
| T-26.10 | P1 | D | DCA venda/BRL | Ciclo só venda e com compra. | FX/preço/data do encerramento nos dois cards. |
| T-26.11 | P1 | U | E-mails/status | Resumo semanal e job ignorado. | US$ nos e-mails; selo “ignorado”. |
| T-26.12 | P1 | U | Mobile 360 | Topbar/fiscal. | “⋯” dentro da tela; subtítulo sem overflow. |



---

## 27. Reteste 2.88.0 — fechamento 2.88.1 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-27.01 | P0 | D | Restaurar ocultas filtrado | Ocultar compras de A e B; filtrar A e restaurar. | Contador e restauração só de A; B continua oculta. |
| T-27.02 | P0 | D | Editar extra fiscal em Todos | Extra de B; abrir em Todos e salvar. | Investidor B preservado; campo preenchido. |
| T-27.03 | P0 | D | Retry Especial | Falhar antes/depois do débito da reserva. | Reserva debitada uma única vez. |
| T-27.04 | P0 | R | Backup com Cotacao curto | Executar backup e validar. | Código íntegro; sem “código incompleto”. |



---

## 28. Notificações aprovadas — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-28.01 | P0 | N | Mensal e-mail | Fechar mês com aporte, venda, DCA, Aave e meta. | KPIs, decomposição fechando, movs, DCA, isenção, caixa, BTC, Aave e meta; tema escuro 640px. |
| T-28.02 | P0 | N | Mensal Telegram | Mesmo mês. | Ordem do roteiro; botão inline; barras ▰▱; sem histórico/previsão. |
| T-28.03 | P0 | N | DCA Telegram/e-mail | Semana pendente com caixa. | R$ principal, US$ ao lado, semana, caixa em semanas, BTC vs PM. |
| T-28.04 | P0 | N | Semanal Telegram/e-mail | 7 dias com aporte e venda. | Patrimônio posição+caixa, Dietz, valorização, BTC × você, vendas, frase. |
| T-28.05 | P0 | N | Confirmação compra | Registrar compra. | PM antes→depois, posição, patrimônio, caixa, meta/barra, botão. |
| T-28.06 | P0 | N | Confirmação venda | Registrar venda. | Espelho + vendas no mês/isenção. |
| T-28.07 | P0 | N | Aave | Margem abaixo do limite. | Piora em p.p., quitar/reforçar HF 1,50, botão. |
| T-28.08 | P0 | N | Automação | Job atrasado. | Impacto, última execução, demais ok, botão `?view=automacoes`. |
| T-28.09 | P1 | U | E-mail mobile | Abrir e-mails em 360px. | Cards empilham; sem corte; sem imagem externa. |
| T-28.10 | P1 | U | Telegram botão | Abrir qualquer aviso. | Botão inline abre o dashboard/automações; sem link solto. |



---

## 29. Correções de envio 3.0.1 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-29.01 | P0 | N | E-mail curto | Testar DCA, semanal, aporte e Aave por e-mail. | Todos chegam; status só “entregue” após envio. |
| T-29.02 | P0 | N | Botão Testar | Testar cada tipo. | Chega o conteúdo real do aviso, não mensagem genérica. |
| T-29.03 | P1 | N | Semanal/confirmação | Ver linhas. | DCA presente; caixa em semanas, inclusive ~0. |
| T-29.04 | P0 | N | Mensal com e-mail quebrado | Revogar permissão de e-mail e disparar mensal. | Telegram chega mesmo assim; erro de e-mail fica registrado. |



---

## 30. Monitor de automações 3.0.2 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-30.01 | P0 | D | Snapshot saudável | Executar às 21:27 e abrir monitor às 00:14. | Verde; sem “atrasado há 3h”. |
| T-30.02 | P0 | D | `warn` | Job com idade entre `expected` e `warn`. | Verde; amarelo só depois de `warn`. |
| T-30.03 | P0 | D | Erro recente | Job horário falha e executa de novo em 1h. | Amarelo recente; não alarma; erro persistente vira vermelho. |
| T-30.04 | P0 | D | Halving degradado | Fonte externa indisponível, gatilho ativo. | Amarelo “fonte indisponível”; sem alarme. |
| T-30.05 | P0 | D | Mensal falha | Falhar no último dia e abrir no dia seguinte. | Pendência mantém job vermelho; retenta; não some com “ignorado”. |
| T-30.06 | P0 | D | Monitor na lista | Remover/observar gatilho do monitor. | Aparece como job; executa/registra; falha visível. |
| T-30.07 | P0 | N | Dedupe | Mesmo job às 18:14 e 00:14. | Só um aviso em 24h. |
| T-30.08 | P1 | N | Texto de atraso | Job vermelho com idade 40h e red 36h. | “atrasado há 4h” (excesso), não 40h. |



---

## 31. Monitor consolidado 3.0.3 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-31.01 | P0 | D | Primeira execução | Instalar/atualizar e abrir Automações. | Monitor “aguardando”; nenhum alarme sobre ele na primeira rodada. |
| T-31.02 | P0 | D | Erro repetido | Job horário falha duas vezes. | Vermelho e alarme; não fica amarelo eterno. |
| T-31.03 | P0 | D | Halving degradado | Fonte indisponível por mais de 6h. | Escala para vermelho; antes, amarelo. |
| T-31.04 | P0 | N | Texto de atraso | Job 40h com red 36h. | “atrasado há 4h”. |
| T-31.05 | P0 | D | Mensal desligado | Falhar, desligar relatório/canais. | Pendência descartada; sem alarme eterno. |
| T-31.06 | P0 | N | Canais | Telegram entrega e e-mail falha. | E-mail tenta de novo; Telegram não repete. |
| T-31.07 | P0 | N | Teste | Testar falha de automação. | Aviso marcado [TESTE]. |
| T-31.08 | P1 | U | Resumo | Dois jobs vermelhos de nove. | “demais” exclui os dois; “em atenção” para amarelos. |
| T-31.09 | P1 | D | Trigger ausente | Remover gatilho de um job. | Job não entra no alarme (desativado), mas aparece no painel. |
| T-31.10 | P1 | D | Histórico | Muitas execuções de alerta. | Job semanal continua encontrado (5.000 registros). |



---

## 32. Monitor 3.0.4 — primeira execução e canais — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-32.01 | P0 | D | Primeira execução | Abrir dashboard e esperar gatilho horário. | Monitor não alarma sobre si; “Ativo” com heartbeat. |
| T-32.02 | P0 | D | Migração 6h | Atualizar com gatilho antigo e aviso desligado. | Gatilho vira horário; sem auto-alarme. |
| T-32.03 | P0 | D | Erro intermitente | Job alterna erro/ok em 50%. | Escala para vermelho. |
| T-32.04 | P0 | D | Halving erro | Falhas reais repetidas. | Sequência conta e escala. |
| T-32.05 | P0 | D | Mensal só Telegram | E-mail mestre desligado, Telegram ligado. | Pendência não é apagada; relatório sai. |
| T-32.06 | P0 | N | Canais | Telegram entrega, e-mail falha. | E-mail retenta; Telegram não recebe de novo. |
| T-32.07 | P0 | N | Parcial | Um canal entrega. | Badge “parcial”, pendência e retry. |
| T-32.08 | P1 | U | Monitor desligado | Parar execuções por >red. | Vira vermelho; não fica amarelo eterno. |



---

## 33. Mensal parcial 3.0.5 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-33.01 | P0 | N | Telegram entrega, e-mail falha | Disparar mensal e retry no dia seguinte. | Telegram não repete; só e-mail é tentado. |
| T-33.02 | P0 | N | E-mail entrega, Telegram falha | Inverso. | E-mail não repete; só Telegram é tentado. |
| T-33.03 | P0 | N | Ambos falham | Retry. | Nenhum canal marcado; tenta os dois. |
| T-33.04 | P0 | D | Completa no retry | Canal pendente volta. | Relatório completo, pendência limpa, mês marcado. |
| T-33.05 | P1 | U | Badge | Ver painel/Execuções. | “parcial”, não “ignorado”. |



---

## 34. Teste de automação 3.0.6 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-34.01 | P0 | N | Testar sem job vermelho | Botão Testar em Automações. | Não envia alerta; informa que não há falha real. |
| T-34.02 | P0 | N | Testar com job vermelho | Forçar um job vermelho. | Envia conteúdo real marcado [TESTE]. |
| T-34.03 | P0 | D | Monitor real saudável | Snapshot executado há 15h. | Nenhum alarme; test não é monitor. |



---

## 35. Colateral Aave com origem nas movimentações — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-35.01 | P0 | D | Tirar das movimentações | Adicionar 0,02 BTC com origem “Tirar das movimentações”. | Saldo cai 0,02; par Saída/Colateral; PM, vendas, fiscal e isenção iguais; sem duplicar. |
| T-35.02 | P0 | D | Saldo novo | Adicionar com “Saldo novo”. | Comportamento antigo; ledger intacto. |
| T-35.03 | P0 | D | Insuficiente | Pedir mais BTC que o saldo do investidor. | Bloqueia com disponível; nada gravado. |
| T-35.04 | P0 | D | Retry | Repetir o salvamento do mesmo lote. | Não duplica par nem lote. |
| T-35.05 | P0 | D | Remover lote | Remover lote de supply sem liquidar. | Par desfeito; BTC restaurado; sem compra nova. |
| T-35.06 | P0 | D | Remover empréstimo | Remover empréstimo com supply. | Todos os pares desfeitos; saldo restaurado. |
| T-35.07 | P0 | D | Liquidar | Liquidar empréstimo com supply. | Compra pelo fluxo atual; sem duplicar; IRPF opcional. |
| T-35.08 | P0 | D | Editar ponta | Tentar editar/excluir Saída/Colateral no ledger. | Bloqueado; gerenciar pelo Aave. |
| T-35.09 | P1 | U | Card | Ver card do Aave. | Mostra saldo novo × saída para supply. |
| T-35.10 | P1 | U | Histórico | Ver par. | Badges próprios, sem ações de editar/excluir. |



---

## 36. Correções do colateral Aave 3.1.1 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-36.01 | P0 | D | Origem em lote novo | Adicionar lote no modal. | Origem editável; “Tirar das movimentações” selecionável. |
| T-36.02 | P0 | D | Investidor em lote novo | Adicionar lote. | Investidor editável. |
| T-36.03 | P0 | D | Lote salvo | Reabrir empréstimo. | Origem travada; supply com campos somente leitura; normal sem virar supply. |
| T-36.04 | P0 | D | Liquidar sem registrar | Desmarcar registrar e liquidar supply. | Par desfeito; BTC volta; históricos reconstruídos. |
| T-36.05 | P0 | D | Liquidar registrando | Marcar registrar. | Compra normal; par permanece como histórico. |



---

## 37. Restaurar supply órfão 3.1.2 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-37.01 | P0 | D | Par sem empréstimo | Liquidar sem registrar na versão anterior e abrir o Aave vazio. | Botão “Restaurar colateral de supply”. |
| T-37.02 | P0 | D | Restaurar | Confirmar. | Par removido; saldo volta; históricos reconstruídos. |
| T-37.03 | P0 | D | Liquidação registrada | Par com compra AAVE_SETTLEMENT. | Botão preserva; mensagem “liquidação registrada”. |



---

## 38. Editar origem do colateral 3.1.3 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-38.01 | P0 | D | Saldo novo → movimentações | Lote salvo normal, trocar origem e salvar. | Cria par; saldo cai; PM/fiscal iguais; valida disponível. |
| T-38.02 | P0 | D | Movimentações → saldo novo | Lote salvo supply, trocar origem e salvar. | Desfaz par; saldo volta; campos liberados. |
| T-38.03 | P0 | D | Insuficiente | Normal → movimentações acima do saldo. | Bloqueia; origem não persiste; nada gravado. |
| T-38.04 | P0 | D | Quantidade de supply | Tentar editar BTC de lote supply. | Bloqueado; orientação de passar por saldo novo. |
| T-38.05 | P1 | U | Reabrir modal | Lote salvo. | Origem editável; campos travados só enquanto supply. |



---

## 39. Save do colateral Aave 3.1.4 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-39.01 | P0 | D | Salvar supply com saldo | 0,02 BTC “Tirar das movimentações”. | Par criado; saldo cai; empréstimo salvo. |
| T-39.02 | P0 | D | Salvar acima do saldo | 0,05 BTC para saldo de 0,02. | Bloqueia com disponível/pedido; nada gravado. |
| T-39.03 | P0 | D | Retry | Repetir salvamento do mesmo lote. | Não duplica lote nem par. |
| T-39.04 | P0 | D | Saldo novo → supply | Lote salvo normal. | Par criado. |
| T-39.05 | P0 | D | Supply → saldo novo | Lote salvo supply. | Par desfeito; saldo volta. |



---

## 40. Cálculo automático e PM do colateral 3.1.5 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-40.01 | P0 | D | BTC + cotação | Preencher os dois. | US$ = BTC × cotação. |
| T-40.02 | P0 | D | BTC + US$ | Preencher os dois. | Cotação = US$ ÷ BTC. |
| T-40.03 | P0 | D | Cotação + US$ | Preencher os dois. | BTC = US$ ÷ cotação. |
| T-40.04 | P0 | D | Supply | Escolher Tirar das movimentações. | Cotação = PM, travada; US$ = BTC × PM. |
| T-40.05 | P0 | D | Trocar investidor supply | Trocar A por B. | Cotação/US$ recalculados pelo PM de B. |
| T-40.06 | P0 | D | Saldo novo | Escolher Saldo novo. | Cotação livre e editável. |
| T-40.07 | P0 | D | Servidor | Enviar cotação diferente no supply. | Servidor grava o PM. |



---

## 41. Correções do formulário/grid Aave 3.1.6 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-41.01 | P0 | D | Cotação + US$ | Digitar 50.000 e 500 devagar. | 0,01 BTC; cotação continua 50.000. |
| T-41.02 | P0 | D | Par no grid | Salvar supply com empréstimo ativo. | Grid recarrega e mostra Saída/Colateral. |
| T-41.03 | P0 | D | Filtro supply | Filtrar “Saída para supply”. | Mostra a saída. |
| T-41.04 | P0 | D | Acima do saldo | 0,05 com 0,0365. | Aviso imediato com disponível/pedido; modal aberto. |
| T-41.05 | P0 | D | Origem convertida | Supply → saldo novo. | Envia novo e remove o par. |



---

## 42. Editar empréstimo existente 3.1.7 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-42.01 | P0 | D | Salvar sem mudar | Abrir empréstimo com supply e salvar. | Sem erro de preço; par preservado. |
| T-42.02 | P0 | D | Editar data/BTC | Alterar lote de supply e salvar. | Par antigo removido; novo criado; saldo validado. |
| T-42.03 | P0 | D | Editar investidor | Trocar o investidor de um supply. | PM/cotação do novo investidor; par recriado. |
| T-42.04 | P0 | D | Supply → saldo novo | Trocar a origem. | Par desfeito; campos liberados; sem “salvar primeiro”. |
| T-42.05 | P0 | D | Cotação | Editar BTC no supply. | Cotação continua travada no PM. |



---

## 43. Empréstimo Aave na movimentação 3.1.8 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-43.01 | P0 | D | Tag do par | Ver par de supply no histórico. | Entrada “Empréstimo Aave”, não “Colateral Aave”. |
| T-43.02 | P0 | D | Saldo novo no histórico | Adicionar lote saldo novo. | Linha “Empréstimo Aave”; não entra no saldo. |
| T-43.03 | P0 | D | Dívida manual | Novo empréstimo de US$ 1.000. | Aviso para atualizar Total emprestado/Dívida real. |
| T-43.04 | P1 | U | Card | Ver dívida conferida. | Nota de conferência visível. |



---

## 44. Custo x mercado 3.1.9 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-44.01 | P1 | U | Modal | Abrir edição. | “Custo total dos lotes”, não “Valor total”. |
| T-44.02 | P1 | U | Card | Ver supply. | “custo do supply”; Aave mostra mercado. |
| T-44.03 | P0 | D | Dívida | Aave com 2.309,94. | Digitar principal e dívida atuais; health/LTV recalculam. |



---

## 45. Dívida Aave 3.1.10 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-45.01 | P0 | D | Vírgula | Digitar 2.308,65 no Principal. | Salva 2.308,65, não 2,31. |
| T-45.02 | P0 | D | Buscar Aave | Carteira 0x… → Buscar dívida. | Preenche dívida e principal; health/LTV. |
| T-45.03 | P0 | D | Carteira inválida | Texto sem 0x. | Bloqueia com aviso. |
| T-45.04 | P1 | U | Health | Após buscar. | Health ~2,55; dívida ~2.308,65. |



---

## 46. P&L x valor líquido 3.1.11 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-46.01 | P1 | U | P&L | Ver card. | “Resultado se quitar hoje (P&L)”. |
| T-46.02 | P1 | U | Valor líquido | Ver card. | Linha colateral − dívida. |
| T-46.03 | P0 | D | Comparar Aave | Dívida 2.308,65 e colateral 6.938,99. | Líquido ~4.630; P&L separado. |



---

## 47. Grid do supply/valor de mercado 3.1.12 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-47.01 | P0 | U | Linhas do par | Ver Saída para supply e Empréstimo Aave. | Valor, preço, dólar, quantidade e variação preenchidos. |
| T-47.02 | P0 | U | Ações | Ver última coluna. | Botões de editar/excluir; sem “par Aave”. |
| T-47.03 | P0 | U | Modal | Abrir edição. | “Valor de mercado dos lotes”, não custo 7.864,60. |
| T-47.04 | P0 | U | Carteira | Abrir edição. | Sem campo/botão de carteira on-chain. |
| T-47.05 | P2 | U | Layout | Ver card Dívida/Liquidação. | Nota da dívida contida no card. |



---

## 48. Custo x mercado 3.1.13 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-48.01 | P0 | D | Supply de carteira | 0,0553376 a PM 62.919,86. | Custo US$ 3.481,83; valor de mercado hoje aparece na variação. |
| T-48.02 | P0 | D | Colateral Aave | Ver card. | Valor de mercado do colateral separado do custo do supply. |
| T-48.03 | P0 | D | Empréstimo | Aave com LTV/health. | Usa cotação atual, não o PM. |



---

## 49. Preço Aave 3.1.14 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-49.01 | P0 | D | Colateral | Aave com WBTC 0,1461088 e $6.938,99. | Card mostra ~$6.938,99, não $6.920,87. |
| T-49.02 | P0 | D | Net worth | Colateral − dívida. | Bate com a Aave. |
| T-49.03 | P0 | U | LTV | Ver LTV e uso do poder. | LTV ~33,3%; uso ~41,1% (Borrow power used). |
| T-49.04 | P1 | U | Rótulos | Ver card. | “colateral próprio” e “parte financiada”. |



---

## 50. Custo total x mercado 3.1.15 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-50.01 | P0 | U | Card | Ver conta. | Custo total − mercado = variação. |
| T-50.02 | P0 | U | Custo próprio | Ver 5.555,95. | É custo, não valor atual. |
| T-50.03 | P0 | U | Parte financiada | Ver 2.308,65. | É dívida/principal. |
| T-50.04 | P0 | U | Net worth | Ver valor líquido. | Colateral − dívida; bate com a Aave. |



---

## 51. Ajustes do Aave 3.1.16 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-51.01 | P0 | U | Card | Ver card. | Saldo alocado, empréstimo, vale hoje; P&L grande. |
| T-51.02 | P0 | U | Modal | Abrir edição. | 5 cards na mesma linha; taxa junto; adicionar no topo. |
| T-51.03 | P0 | U | Lotes | Abrir empréstimo salvo. | Campos travados; lápis libera. |
| T-51.04 | P0 | U | Ordem | Abrir modal. | Lotes mais recentes primeiro. |
| T-51.05 | P0 | U | Grid | Ver par. | % apenas; sem “hoje”; sem cor. |
| T-51.06 | P1 | U | Mobile | Abrir no celular. | Cards 2 colunas; lotes legíveis. |



---

## 52. Ordem/alinhamento Aave 3.1.17 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-52.01 | P0 | U | Novo aporte | + Adicionar aporte. | Nova linha no topo. |
| T-52.02 | P0 | U | Ordem | Lotes 400, 1000, supply. | Mais recente primeiro no modal e no grid. |
| T-52.03 | P0 | U | Cards | Ver topo. | 5 cards alinhados; taxa sem pontilhado. |
| T-52.04 | P0 | U | Cores | Ver grid/card. | Valores brancos; números alinhados. |
| T-52.05 | P1 | U | Mobile | Abrir no celular. | 2 colunas; sem estouro. |



---

## 53. Filtro de operações 3.1.18 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-53.01 | P0 | U | Ajuste | Filtrar Ajuste de caixa/BTC. | Só ajustes; sem supply. |
| T-53.02 | P0 | U | Supply | Filtrar Saída para supply. | Só a saída. |
| T-53.03 | P0 | U | Empréstimo | Filtrar Empréstimo Aave. | Entrada + lotes Aave. |
| T-53.04 | P0 | U | Liquidação | Filtrar Liquidação Aave. | Compras/vendas da liquidação. |
| T-53.05 | P1 | U | Mobile | Repetir no celular. | Mesmo resultado. |



---

## 54. Health gauge e alinhamento 3.1.19 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-54.01 | P0 | U | Health | Ver card Health. | Velocímetro; 1 vermelho, 3 verde. |
| T-54.02 | P0 | U | Dados | Ver rodapé dos cards. | Linhas e valores alinhados. |
| T-54.03 | P0 | U | Origem | Abrir modal. | “Saldo existente”, não “Tirar das movimentações”. |
| T-54.04 | P1 | U | Fontes | Ver cards superiores. | Valores maiores. |



---

## 55. Gauge dentro do arco 3.1.20 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-55.01 | P0 | U | Health | Ver card. | 2,28 dentro do arco. |
| T-55.02 | P0 | U | LTV | Ver card. | Gauge com 37,20% dentro. |
| T-55.03 | P1 | U | Cores | Health baixo/alto. | Vermelho perto de 1; verde perto de 3. |



---

## 56. Espaçamento do Aave 3.1.21 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-56.01 | P1 | U | LTV | Ver limite/uso. | Linhas próximas. |
| T-56.02 | P1 | U | Dívida | Ver USDT/juros. | Linhas próximas. |
| T-56.03 | P1 | U | Liquidação | Ver BTC pode cair. | Mesmo espaçamento. |



---

## 57. Bateria 3.2.0 + histórico Aave — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-57.01 | P0 | S | C1 | Supply total + venda. | Venda recusada; saldo. |
| T-57.02 | P0 | S | C2 | Editar venda para compra. | Caixa negativo recusado. |
| T-57.03 | P0 | S | C7 | Principal 12.345 / dívida 1.234.567. | 12.345 e 1.234.567; dívida 0 recusada. |
| T-57.04 | P0 | S | C8 | Data futura/31-02 no Aave/liquidação. | Recusado. |
| T-57.05 | P1 | S | C9 | Lote sem BTC/US$ ou duplicado. | Erro nomeando o lote. |
| T-57.06 | P0 | U | Histórico | Liquidar empréstimo e abrir Histórico. | Ciclo com origem, juros, equity, lucro e ROI. |
| T-57.07 | P1 | U | Card | Ver BTC. | Saldo próprio (origem) x saldo novo (origem). |



---

## 58. Liquidação/histórico 3.2.1 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-58.01 | P0 | S | Liquidar | Liquidar com registro. | Empréstimo sai; histórico grava; sem erro 11x9. |
| T-58.02 | P0 | S | Excluir | Excluir compras/venda Aave. | Sem exceção; mensagem clara se venda sustenta. |
| T-58.03 | P0 | U | Histórico | Abrir no PC. | Modal 1100; lucro/ROI visíveis. |
| T-58.04 | P0 | U | Mobile | Abrir histórico. | Cartões com todos os campos. |
| T-58.05 | P1 | U | Ciclo | Selecionar ciclo Bitcoin. | Lista filtrada. |
| T-58.06 | P1 | S | Email | Fechamento com liquidação. | Sem aportes/resgates Aave inflados. |



---

## 59. Equity Aave na meta 3.3.0 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-59.01 | P0 | U | Meta | Empréstimo ativo. | Meta = movimentações + equity Aave. |
| T-59.02 | P0 | U | BTC | Simular BTC subir/descer. | Equity sobe/desce automaticamente. |
| T-59.03 | P1 | U | Juros | Dívida maior. | Equity diminui. |
| T-59.04 | P0 | U | Negativo | Dívida > colateral. | Equity vermelho; meta usa 0; alerta. |
| T-59.05 | P0 | S | Liquidar. | Liquidar e recarregar. | Equity sai; saldo real entra; sem duplicar. |



---

## 60. Histórico/retry 3.3.1 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-60.01 | P0 | U | Botão | Liquidar e olhar o card Aave. | Histórico visível no card e no cabeçalho. |
| T-60.02 | P0 | U | Sem empréstimo | Abrir Histórico. | Botão visível; modal vazio ou com ciclos. |
| T-60.03 | P0 | U | Mobile | Repetir no celular. | Botão visível. |
| T-60.04 | P0 | S | Retry | Simular falha e tentar de novo. | Ciclo gravado antes de apagar. |



---

## 61. Ciclos/histórico 3.3.2 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-61.01 | P0 | U | Ciclos | Abrir Histórico. | Só ciclos com empréstimo Aave. |
| T-61.02 | P1 | U | Sem histórico | Abrir. | Sem seletor de ciclo. |
| T-61.03 | P0 | U | Abertura | Clicar uma vez. | Modal abre imediatamente. |
| T-61.04 | P1 | U | Card | Ver card Aave. | Sem barra azul de equity. |



---

## 62. Meta limpa 3.3.3 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-62.01 | P1 | U | Composição | Ver meta. | Só Movimentações e Equity Aave. |
| T-62.02 | P1 | U | Total | Ver arco. | Total no centro; sem linha extra. |
| T-62.03 | P1 | U | Preço | Ver rodapé. | Sem “Bitcoin agora”. |
| T-62.04 | P1 | U | Halving | Ver rodapé. | “Halving em ~dias” mantido. |



---

## 63. Liquidação parcial 3.4.0 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-63.01 | P0 | S | 50% | Parcial 50% com registro. | Venda proporcional; dívida restante; ciclo aberto. |
| T-63.02 | P0 | S | Sem registro | Parcial sem registrar. | Dívida reduz; nenhum lançamento. |
| T-63.03 | P0 | S | Duas parciais | Duas seguidas. | Parciais somam; sem duplicar. |
| T-63.04 | P0 | S | Parcial + total | Parcial e depois 100%. | Total agrega no histórico. |
| T-63.05 | P0 | U | Meta | Antes/depois. | Equity recalculado; sem duplicar. |
| T-63.06 | P1 | U | Modal | 25/50/75/100. | Valores e preview corretos. |



---

## 64. Visual da liquidação 3.4.1 — **NOVO**

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-64.01 | P1 | U | PC | Abrir modal. | Dois painéis alinhados; sem excesso de cartões. |
| T-64.02 | P0 | U | 100% | Abrir padrão. | Sem dívida restante/health/LTV; resumo total. |
| T-64.03 | P0 | U | Parcial | 50%. | Indicadores e venda alinhados. |
| T-64.04 | P0 | U | Registro | Ver modal. | Sem opção de não registrar; IRPF em switch. |
| T-64.05 | P1 | U | Mobile | Abrir no celular. | Coluna única; botões no rodapé. |


---

*Fim do roteiro. Este arquivo descreve a bateria; a execução e o preenchimento dos resultados são responsabilidade de quem roda os testes.*

---

## 21. Testes acrescentados na bateria 2.84.0 — **NOVO**

> Cenários executados na bateria da 2.84.0 que ainda não estavam documentados neste roteiro. Itens já cobertos em seções anteriores (filtro básico por investidor, card de vendas do mês, seletor de ciclo, dívida real calibrada, coleta horária, cotação absurda, data futura, primeira remoção Aave, ocultar fiscal, layout mobile básico) não foram duplicados; aqui entram só os recortes novos.

| ID | Pri. | Tipo | Cenário | Passos | Esperado |
|---|---|---|---|---|---|
| T-21.01 **NOVO** | P0 | D | PM e lucro separados por investidor | Dois investidores com compras a preços diferentes; vender parcialmente de um deles; alternar filtro Todos/A/B. | PM, lucro realizado, ROI e aportado de cada um só com os dados dele; consolidado = soma; venda de um não altera PM/lucro do outro. |
| T-21.02 **NOVO** | P0 | D | Caixa na visão filtrada | Caixa global conhecido; filtrar por um investidor sem caixa próprio. | Patrimônio e meta da visão filtrada não incluem o caixa global como se fosse do investidor, ou exibem a regra de forma explícita e coerente. |
| T-21.03 **NOVO** | P0 | D | Ajuste de BTC na visão filtrada | Filtrar por um investidor e ajustar a quantidade de BTC dele. | Ajuste incide só sobre a posição daquele investidor; posição dos demais intacta após recarregar. |
| T-21.04 **NOVO** | P0 | D | Liquidação Aave multi-investidor | Lotes de supply de dois investidores; liquidar a dívida. | Compra do supply e venda da dívida atribuídas ao(s) investidor(es) correto(s); lucro e IRPF de cada um coerentes; sem bloquear indevidamente. |
| T-21.05 **NOVO** | P0 | D | Editar empréstimo preserva juros | Dívida com juros já acumulados pela coleta horária; editar outro campo do empréstimo e salvar. | Juros acumulados não são apagados nem recalculados do zero; dívida estimada continua de onde estava. |
| T-21.06 **NOVO** | P0 | D | Remover lote sem juros em dobro | Empréstimo com 2 lotes e juros acumulados; remover um lote. | Dívida resultante sem contar juros duas vezes; conferível contra o cálculo manual. |
| T-21.07 **NOVO** | P1 | D | Arredondamento do acúmulo horário | Simular coletas horárias com dívida pequena (ex.: US$ 1.000 a 4% a.a.) e dívida maior (ex.: US$ 10.000). | Dívida pequena cresce ao longo dos dias; dívida maior cresce na taxa esperada, sem distorção por arredondamento a centavos a cada hora. |
| T-21.08 **NOVO** | P1 | D | Data de conferência da dívida real | Informar dívida real conferida em data passada; salvar e reabrir. | Data informada é respeitada (não substituída por "agora"); acúmulo parte dela. |
| T-21.09 **NOVO** | P0 | S | Bypass `internal` nas automações | Chamar `getAutomationStatus` a partir do cliente passando o parâmetro interno como verdadeiro, sem sessão do dono. | Chamada recusada pela trava de dono; nenhum histórico, detalhe ou valor de dívida vaza. |
| T-21.10 **NOVO** | P0 | R | Backup sem permissão de pasta | Executar backup com a pasta de destino inacessível/sem permissão (`DriveApp.getFolderById`). | Erro claro registrado no histórico e na tela; nunca sucesso mascarado; backup anterior preservado. |
| T-21.11 **NOVO** | P0 | F | Trigger de juros Aave instalada e executando | Instalação existente; abrir Automações e aguardar o ciclo horário. | Job "Juros Aave (taxa)" existe, sai do estado "nunca executou/atrasada" e registra a primeira coleta. |
| T-21.12 **NOVO** | P1 | F | Monitor sem empréstimo e sem gatilho | Sem empréstimo Aave cadastrado; apagar um gatilho no projeto de teste. | Monitor não fica vermelho permanente nem avisa todo dia por job sem empréstimo; job sem gatilho é detectado e sinalizado. |
| T-21.13 **NOVO** | P0 | I | Aviso de falha real no Telegram | Provocar falha real e segura de automação (ex.: backup sem permissão) com o tipo "Falha em automação" ligado ao Telegram de teste. | Aviso chega uma vez no Telegram; histórico registra a falha; sem repetir a cada verificação. |
| T-21.14 **NOVO** | P0 | U | Mobile em simulador com servidor simulado | Abrir o dashboard em simulador de celular (390px e 360px) com respostas simuladas do servidor e dados fictícios preenchidos; percorrer resumo, performance, DCA, mensal e movimentações. | Sem rolagem horizontal, sem valor invadindo outro campo, sem sobreposição nem corte. |
| T-21.15 **NOVO** | P1 | U | Modais no simulador mobile | No mesmo simulador, abrir nova movimentação, meta, caixa especial, fiscal, Aave e configurações. | Modais cabem na largura, botões acessíveis, nenhum campo cortado ou sobreposto. |
| T-21.16 **NOVO** | P0 | D | Ciclo DCA anterior sem misturar dados atuais | Abrir o ciclo anterior no seletor com aportes/vendas só do ciclo atual. | Ciclo anterior mostra só dados do período dele; "depois da janela" e venda realizada não reaproveitam movimentações atuais. |
| T-21.17 **NOVO** | P1 | D | Vendas do mês × filtro de investidor | Conferir o card de vendas do mês em Todos e filtrado por um investidor; conferir meses anteriores. | Total muda só conforme regra explícita exibida na tela; histórico de meses anteriores disponível para conferência. |
| T-21.18 **NOVO** | P1 | P | Ocultar fiscal sem travar | Ocultar e restaurar uma movimentação no modo fiscal, medindo o tempo. | Conclui em poucos segundos, sem botão desabilitado por mais de 30 s; estado persiste após recarregar. |
