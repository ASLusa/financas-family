# Finanças da Família

App de controle financeiro da família, em HTML único. Login com Google e dados no Realtime Database do projeto Firebase do Quest Family (`quest-family-ba2e2`). Endereço: https://aslusa.github.io/financas-family/

## Como está organizado
No alto, de quem é o dinheiro (**espaços**). Embaixo, as mesmas telas em todos.

- **Casa:** contas e cartões de todas as pessoas, dinheiro vivo e investimentos da família. Investimentos pessoais e a empresa nunca entram, nem para o mestre.
- **Alex, Indiara, Pedro, Sophia:** as contas, o cartão e os investimentos de cada um.
- **Empresa:** a MEI, à parte de tudo.

Os espaços nunca somam entre si. Quem só tem acesso a um não vê a escolha. Só o mestre decide quem vê ou edita (Mais > Quem vê o quê), e a tela não avisa quando falta acesso (decisão do mestre).

Telas: **Início**, **Movimentos** (busca, filtro, corrigir), **+** (lançar), **Metas** e **Mais** (contas fixas, saldos, permissões, sair).

## As contas do dinheiro
O banco só guarda valores positivos. A categoria diz o sentido.

- **Transferência** liga duas contas: são dois lançamentos com o mesmo id, um em cada área. Não é gasto nem entrada. Apagar um apaga o outro.
- **Retirada da empresa:** sai da Empresa ("Retirada da empresa") e cai na conta da pessoa ("Retirada recebida"), só quando é lançada. Não conta como salário.
- **Mesada:** gasto de quem paga e entrada do filho. Na Casa, a parte que chegou na conta do filho não conta como mesada, porque lá ela vira o gasto dele. O que não tem registro na conta do filho conta como gasto da casa.
- **Dinheiro devolvido:** categoria "Estorno: X" diminui o gasto de X. No cartão, qualquer entrada (estorno, desconto) também diminui o gasto.
- **Lançamento da empresa numa conta pessoal** (categorias da MEI) não soma na família e aparece para classificar.
- **Cartão:** conta no mês do vencimento da fatura. Compra lançada à mão no cartão vai para a fatura certa (fecha 6 dias antes do vencimento da última fatura lançada). O pagamento da fatura não soma.
- **Investimentos:** aportes e resgates não são gasto nem entrada.

**Quanto ainda dá para gastar** (Casa) = entradas do mês + entradas fixas que faltam − o que já saiu − o que ainda vai vencer − as reservas. Aparece quando há pelo menos uma entrada fixa cadastrada. A retirada da empresa não entra na previsão.

**O que vai vencer:** contas fixas sem lançamento parecido no mês (mesma palavra do nome, ou mesma categoria com valor até 10% diferente), lançamentos com data futura e, se a fatura do mês ainda não foi lançada, as parcelas "parc 3/10" que continuam da última.

**Saldo da conta:** o último saldo conferido mais os lançamentos com data depois dele.

## Onde fica no banco
`familias/lusa/areas/{area}/`
- `lancamentos/{id}` = `{data, valorCentavos, categoria, descricao, autor, criadoEm}`. Importados têm chave própria (`santander-...`, `extrato-...`) e só mudam categoria e descrição. Os feitos no app começam com `-`.
- `saldo` = `{valorCentavos, data, historico}`; `posicoes/{id}` = investimentos e caixinhas, com `historico/{data}`.
- `fixas/{id}` = `{nome, valorCentavos, dia, entrada, categoria, autor, pular}`.
- `plano` (reservas, só o mestre).

Metas: `areas/projeto-{id}/info` e `/contribuicoes`; a lista fica em `areas/projetos/itens`, que só o mestre lê. Não somam em nenhum total.

As chaves das áreas são as mesmas desde o começo, então lançamentos e permissões antigos continuam valendo. As regras do banco não mudaram com os espaços (`regras-database.json` traz as regras com duas adições opcionais: índice por data e checagem do formato).

## Voltar à versão anterior
A versão de antes dos espaços está no histórico do Git, no commit `923c4d6`. Nenhum dado antigo foi convertido. Lançamentos novos com "Estorno: X" ou "Transferência enviada" apareceriam nela como gasto comum.

## Instalar no celular
Android, no Chrome: menu ⋮ > Instalar app. iPhone, no Safari: Compartilhar > Adicionar à Tela de Início. O `sw.js` só guarda a página para abrir sem internet; os dados ficam no Firebase.

## Cuidados
- Nada de número de conta, cartão, CPF ou senha no banco nem no código. O repositório é público: o código fica visível, os dados não.
- Ao importar extrato ou fatura, conferir antes o que já foi lançado à mão, para não entrar duas vezes.
- Limite por categoria fica para quando houver uns três meses de dados completos.

## Reservas (só o mestre vê)
- Ficam em `areas/plano`, uma área em que ninguém recebe permissão. `reservaPct` e `desde` são a reserva obrigatória; `anuais/{id}` são os gastos que vêm uma vez por ano.
- Saem do cálculo antes do valor para gastar. No mês do gasto do ano, o que já foi separado volta para a conta.
- O valor para gastar só aparece para o mestre. Os outros veem quanto já saiu.
- A retirada da empresa que cai na conta pessoal muda o saldo, mas não conta como salário nem como dinheiro para gastar.

## A Casa é o informe comum
- Todos veem os mesmos totais na Casa: "Entradas da casa no mês", com quanto cada pessoa pôs, e "Gastos da casa no mês".
- `areas/visao-casa` é esse informe. O app do mestre o escreve com os gastos e as entradas do mês por pessoa, e cada um lê dali só as contas que não abre. Saldos, transferências e o detalhe das entradas ficam de fora; gastos dos outros vão sem a descrição. Atualiza quando o mestre abre o app.
- O que o mestre põe na casa são as entradas dele sem a Reserva obrigatória, mais a parte do empréstimo devolvido usada na casa. Nos meses em que a reserva não vale, as entradas dele não vão para o informe.
- Cada gasto da conta ou do cartão do mestre tem uma escolha, "Na Casa": normal, só o valor ("Gasto pessoal do Alex") ou fora. O que fica fora sai da reserva, e o app avisa o mestre quando passa dela. A parcela seguinte herda a escolha.
- O limite da família (semana e mês) fica em `visao-casa/limites`. Conta a compra no dia em que foi feita; contas fixas e parcelas antigas ficam de fora.
- `avisos`: gasto que alguém avisou. O mestre escolhe a conta e confirma, ou tira se já estiver lançado. Até lá, o valor já desconta do limite.
- Mais > Quem vê o quê: "Ver como" mostra a tela da pessoa com o acesso combinado, antes de ligar, sem deixar mudar nada. "Ligar" dá o acesso: Indiara abre a Casa, o espaço dela e o das crianças; cada criança, a Casa, o próprio espaço e o do irmão.
- "Devolução de empréstimo" não é entrada. Só a parte marcada como usada na casa conta como dinheiro para gastar.
- `reservaExtras: false` tira 13º e férias da conta da reserva.

## O que cada filho não vê na Casa
- Mais > Quem vê o quê, no cartão do Pedro ou da Sophia: aba Casa inteira, entradas, contas a vencer e gastos por categoria. Um gasto só: abrir em Movimentos e marcar "Esconder". Fica em `plano/criancas/{Pedro|Sophia}`.
- Sem nenhuma escolha, o filho lê o mesmo informe de todos (`visao-casa`). Com alguma, passa a ler só `visao-pedro` ou `visao-sophia`, escrito pelo app do mestre já sem o que está escondido, e avisa gastos em `avisos-pedro` ou `avisos-sophia`. O login dele perde a leitura de `visao-casa`, `avisos` e `casa`. As regras do banco não mudaram.
- Esconder uma parcela esconde a compra toda; esconder o pagamento de uma conta fixa esconde a conta e a previsão dela.
- Com gasto escondido, a tela do filho diz "Gastos mostrados", porque a soma não é a da casa, e o limite não aparece.
- Se o acesso já está ligado, a permissão muda na mesma gravação da escolha. Trazer a aba Casa de volta pede "Ligar".

## Voltar
- Cada tela, janela e "Ver como" é um passo no histórico (`nav`, `entra`, `voltar`, `popstate`). O voltar do Android, a seta no alto, o Fechar e o toque fora da janela desfazem um passo. No último, o app avisa antes de sair.
- Janela com algo digitado pergunta "Sair sem salvar?". O que foi digitado em Reservas e em uma meta fica ao trocar de tela.
- "Ver como" guarda o que é do mestre em `guardado` e volta sem recarregar o app. A faixa com "Voltar" fica presa no alto.
- Tela nova: use `abrir()` ou `navegar()`. Janela nova: `abrirFolha()`; se ela sai de outra janela, passe como terceiro argumento a função que reabre a anterior.

## Abertura do app
- "Carregando…" aparece desde o início. Depois de 10 segundos sem resposta, ou em caso de erro, aparece um aviso com "Tentar de novo". Isso fica num script próprio, antes do Firebase, e funciona mesmo se o resto não carregar.
- Banco sem resposta não é tratado como falta de acesso. Erro numa tela mostra o aviso só nela.
- `sw.js` busca sempre a página nova; usa a cópia guardada sem internet ou se a rede não responder em 5 segundos. Ao mudar o `sw.js`, aumente o número em `CACHE`.

## Categorias
- A lista de gastos é `GASTOS`, no começo do `index.html`; o que está nela aparece nas telas sozinho. Para trocar um nome ainda não usado, mude só ali. Se já houver lançamentos com o nome antigo, troque também a categoria deles, senão vão para "a classificar".
