# Atualizar o Satoshi Ledger

Guia para quem **já tem o projeto rodando** e quer subir a versão mais recente
sem refazer a instalação do zero.

> **Regra de ouro:** atualizar não mexe nos seus dados. A planilha (Aportes,
> Histórico, IRPF, Caixa) e as Propriedades do script continuam intactas. O que
> muda são só os três arquivos de código.

---

## 1. Descubra a sua versão

Abra o dashboard: no topo, ao lado da marca, aparece um selo com a versão —
**`v2.50.0`**, por exemplo.

Se estiver com a versão que quer, não precisa fazer nada. Se estiver atrás,
siga para o passo 2.

---

## 2. Escolha o caminho conforme a sua instalação

### Caminho A — você instalou com `clasp` (linha de comando)

```bash
# na pasta do seu projeto
git pull          # ou baixe o ZIP da versão nova e substitua os arquivos
npx clasp push
```

Pronto: o `clasp` envia todos os arquivos de uma vez. Depois recarregue o
dashboard com **cache limpo** (`Cmd/Ctrl + Shift + R`).

### Caminho B — pacote pronto da versão (o mais simples)

Cada versão tem um pacote completo para download, já com tudo dentro:

```
https://github.com/eduardodba/satoshi-ledger-guia/archive/refs/tags/v2.50.0.zip
```

(ou: **Code → Download ZIP** na página da release/tag que você quer)

Baixe, descompacte e use os arquivos de dentro de `src/`. É a forma mais direta
de "aplicar tudo de uma vez" sem montar arquivo por arquivo.

### Caminho C — você colou os arquivos à mão no editor do Apps Script

Não precisa recriar o projeto nem reautorizar nada. **Substitua apenas os
arquivos que mudaram** na versão que você quer (tabela do passo 3):

1. No GitHub, abra o arquivo (ex.: `src/Code.gs`) na versão desejada.
2. Clique em **Raw** → selecione tudo → copie.
3. No editor do Apps Script, abra o **mesmo** arquivo no projeto e cole por
   cima (Ctrl/Cmd + A, depois Ctrl/Cmd + V).
4. Salve (Ctrl/Cmd + S).
5. Repita para os outros arquivos da versão.
6. Recarregue o dashboard com cache limpo.

> **Dica:** se você vem de uma versão bem antiga (antes da 2.39), o mais seguro é
> baixar o ZIP da versão nova (**Code → Download ZIP**) e substituir os três
> arquivos base: `Code.gs`, `Dashboard.html` e `Email.gs`.

---

## 3. Arquivos que mudaram em cada versão

Substitua somente o que está listado. Arquivo que não aparece na linha **não
mudou** — deixe como está.

| Versão | Arquivos a substituir | O que entrou |
|---|---|---|
| **2.50** | `Code.gs` · `Dashboard.html` | efeito da tela de carregamento (brilho no lucro, vermelho no prejuízo) |
| **2.49** | `Code.gs` · `Dashboard.html` | tela de carregamento com o sinal da carteira |
| **2.48** | `Code.gs` · `Dashboard.html` | filtros recolhidos no celular |
| **2.47** | `Code.gs` | planilha padronizada (IRPF com 9 colunas, Histórico Mensal) + menu "Padronizar abas" |
| **2.46** | `Code.gs` · `Dashboard.html` | investidor no empréstimo e colateral editável no extrato |
| **2.45** | `Code.gs` · `Dashboard.html` | tooltip nas bolinhas do gráfico (quantidade e PM pago) |
| **2.44** | `Code.gs` · `Dashboard.html` | bolinhas perdidas no gráfico (ajustes fora) |
| **2.43** | `Code.gs` · `Dashboard.html` | linha do preço médio recalculada do ledger |
| **2.42** | `Code.gs` · `Dashboard.html` | uma bolinha por dia no gráfico |
| **2.41** | `Code.gs` · `Dashboard.html` | colateral no gráfico de preço |
| **2.40** | `Code.gs` · `Dashboard.html` | colateral no extrato e liquidação como compra + venda |
| **2.39** | `Code.gs` · `Dashboard.html` | empréstimo Aave: movimentações e aviso de risco |

Histórico completo, com detalhes de cada item: **[CHANGELOG.md](CHANGELOG.md)**.

---

## 4. Depois de atualizar

Nem toda versão pede isso, mas vale conferir:

| Situação | O que fazer |
|---|---|
| A versão criou **abas ou colunas** novas | Menu **₿ Satoshi Ledger → Configurar / atualizar projeto** |
| A versão mudou **formato de células** | Menu **₿ Satoshi Ledger → Padronizar abas (formato)** |
| A versão mudou **automação** (snapshots, e-mails) | Menu → **Configurar / atualizar projeto** (recria os gatilhos) |
| O dashboard parece "velho" depois de atualizar | Recarregue com **cache limpo** |

**Nunca** rode "Configurar / atualizar projeto" pensando que ele apaga dados: ele
só garante abas, cabeçalhos, formatos e gatilhos. Mas faça **backup** antes de
qualquer atualização grande — é barato e evita susto.

---

## 5. Se algo der errado

Voltar para a versão anterior é só baixar o arquivo da tag antiga:

1. No GitHub, abra **Releases** (ou a aba **Tags**) e escolha a versão anterior.
2. Baixe o `Code.gs` / `Dashboard.html` daquela versão e cole de volta no editor.
3. Recarregue o dashboard.

Seus dados nunca são tocados por esse processo — o código é que volta.

---

## 6. Mantendo o seu próprio repositório (Git)

Se você clonou o projeto e mantém a sua versão num repositório seu:

```bash
# 1. aponte o repositório oficial como "upstream" (só na primeira vez)
git remote add upstream https://github.com/eduardodba/satoshi-ledger-guia.git

# 2. traga as tags e o código novo
git fetch upstream --tags

# 3. veja o que mudou na versão nova
git diff --stat v2.49.0 v2.50.0

# 4. aplique só o que mudou (o resto da sua árvore fica como está)
git checkout v2.50.0 -- src/Code.gs src/Dashboard.html

# 5. revise, teste e commite no SEU repositório
git add src/Code.gs src/Dashboard.html
git commit -m "chore: atualiza para v2.50.0"
git push
```

Com isso o histórico do seu repositório mostra exatamente o que entrou em cada
atualização — e você continua livre para ter personalizações suas.

---

## 7. Checklist rápido

- [ ] Vi minha versão no selo do topo do dashboard
- [ ] Substituí exatamente os arquivos da tabela do passo 3
- [ ] Salvei cada arquivo no editor do Apps Script
- [ ] Rodei "Configurar / atualizar projeto" se a versão pedia
- [ ] Rodei "Padronizar abas (formato)" se a versão mexia em formato
- [ ] Recarreguei o dashboard com cache limpo
- [ ] O selo do topo mostra a versão nova
