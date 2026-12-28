# Finanças da Família

App de controle financeiro da família, em HTML único. Login com Google e dados no Realtime Database do projeto Firebase do Quest Family (`quest-family-ba2e2`).

## O que já faz
- Entrar com Google. Quem não foi cadastrado vê o próprio código de usuário, para mandar ao Alex.
- Lançar gasto ou entrada: data, valor, categoria, descrição e área (só nas áreas em que a pessoa pode editar).
- Início (a tela que abre): pizza de onde está o dinheiro, barras de entradas e saídas por mês e a lista de investimentos e saldos, para informar e atualizar.
- Painel do mês: total, total por categoria e lista de lançamentos, por área.
- Pessoas (só o mestre): cadastrar pelo código e marcar, área por área, sem acesso, ver ou editar.

Áreas desta versão, agrupadas por pessoa (listas `AREAS` e `GRUPOS_AREAS` no começo do script). A pessoa diz de quem é a conta; a categoria diz para que foi o gasto.
- Alex: conta Santander, cartão e investimentos pessoais (chaves antigas `conta-santander`, `cartao`, `investimentos-pessoais`; só o nome e o grupo mudaram).
- Indiara: conta, cartão e investimentos dela (`indiara-conta`, `indiara-cartao`, `indiara-investimentos`).
- Pedro: conta Nubank e mesada (chave antiga `mesada-pedro`) e caixinha e investimentos (`pedro-investimentos`).
- Sophia: igual ao Pedro (`mesada-sophia` e `sophia-investimentos`).
- Família: Dinheiro e outros gastos da família (chave `casa`: gastos da família que não passam pela conta ou cartão de ninguém), Investimentos da família (chave `investimentos`) e os projetos e reservas.
- Empresa: MEI (conta da empresa).

Nenhuma chave mudou com a reorganização, então os lançamentos e as permissões continuam iguais. As áreas novas começam sem acesso; o mestre vê e edita todas, e só ele muda as permissões.

Categorias: "Bichos de estimação" é um gasto. "Mesada recebida" é a entrada da mesada na área do filho. "Pagamento de fatura", "Transferência entre contas", "Aporte em investimento" e "Resgate de investimento" (lista `CATEGORIAS_TRANSFERENCIA`) são dinheiro que só muda de lugar: aparecem na lista, mas não somam nas contas. Numa área de investimento, aporte e resgate são o próprio movimento.

Visões gerais do painel (calculadas na hora, sem área própria no banco e sem copiar lançamentos):
- "Geral da casa": todas as pessoas e a Família, com o resultado do mês, a divisão por pessoa e o total por categoria (por exemplo, Bichos de estimação somando o cartão do Alex e a conta do Pedro). A mesada não entra, porque só passa de uma conta da família para outra. A MEI aparece à parte.
- "Geral · Alex", "Geral · Indiara", "Geral · Pedro", "Geral · Sophia": as áreas daquela pessoa juntas. Aqui a mesada conta: gasto de quem paga, entrada do filho que recebe.
- Em todas: os investimentos aparecem num bloco à parte (aplicado, resgatado, rendeu) e não entram no resultado; os gastos do cartão contam pela fatura; transferências, aportes e resgates lançados nas contas não somam; as contribuições aos projetos não entram.
- Cada pessoa só vê o que o mestre liberou. Quando a visão tem áreas que a pessoa não vê, aparece o aviso de que os totais podem estar incompletos, sem dizer quais.

Uma área sem permissão não aparece para a pessoa em lugar nenhum.

Investimentos: a área antiga `investimentos` virou "Investimentos da família" (mesma chave, então o que já estava gravado e as permissões já marcadas continuam valendo para ela). "Investimentos pessoais" (`investimentos-pessoais`) é nova e começa sem acesso para todos.

MEI: área `mei`, com as categorias Receita da MEI (entrada) e Despesas da MEI (gasto). No Geral da casa ela não entra no resultado: aparece numa linha à parte (lista `AREAS_A_PARTE`).

Pendentes: a aba lista tudo o que está na categoria Outros (ou sem categoria conhecida), de todos os meses, nas áreas em que a pessoa pode editar. Escolhe a categoria, completa a descrição se quiser, e salva; o lançamento sai da lista. O número na aba mostra quantos faltam. Só a categoria e a descrição são gravadas.

Projetos e reservas: aba própria. Cada projeto tem nome, tipo (reserva de emergência, compra, construção ou reforma, viagem, outra reserva, outro), meta e prazo opcionais. As contribuições dizem quem guardou ou tirou quanto e quando; o app soma o total, o quanto falta, quanto precisa por mês até o prazo e a parte de cada pessoa. Quem lança pode escolher qualquer membro ou digitar outro nome (por exemplo, os filhos antes de terem conta). As contribuições não entram no resultado do painel.

Permissão por projeto: cada projeto é uma área própria no banco (`areas/projeto-{id}/info` e `areas/projeto-{id}/contribuicoes/{id}`), então as regras atuais já fazem valer quem vê e quem edita cada um, sem mudar as regras. Na aba Pessoas cada projeto tem a sua linha (Sem acesso, Ver, Editar); quem não tem acesso a um projeto não o vê. Editar deixa lançar contribuições. Criar projetos, mudar nome, meta e prazo e arquivar é só do mestre (pelas regras, só o mestre escreve numa área em que ninguém tem permissão ainda). A lista de projetos fica em `areas/projetos/itens`, que só o mestre lê.

Troca do formato antigo: na primeira vez que o mestre abre esta versão, o app copia os projetos e contribuições do formato antigo (todos juntos em `areas/projetos`) para uma área por projeto, e troca a permissão antiga "Projetos e reservas" de cada pessoa pela mesma permissão em cada projeto, para ninguém ganhar nem perder acesso. Os dados antigos ficam guardados, marcados com `migrado`.

Entradas: o banco só guarda valores positivos, então o que separa entrada de gasto é a categoria. As categorias Salário, Rendimentos, Outras entradas e Entradas extras (lista `CATEGORIAS_ENTRADA`) contam como entrada. Numa área com entradas, o painel mostra o saldo do mês (entradas menos saídas). Entradas extras (13º, férias, estornos, valores avulsos) aparecem à parte nas visões gerais, com o resultado do mês sem elas.

Nas visões gerais, os gastos do cartão contam pelo mês da fatura. O débito da fatura na conta não é lançado, para o cartão não contar duas vezes. Se o mês não tem fatura lançada, o painel avisa. A lista de lançamentos pode ser filtrada por categoria.

Apagar: só os lançamentos feitos à mão no app mostram o botão, e ele pede confirmação com a descrição e o valor. Os importados de fatura ou extrato não podem ser apagados pelo app.

Saldo real da conta: gravado à mão em `areas/{area}/saldo` = `{valorCentavos, data}`, a partir do extrato. Ele não é calculado pelos lançamentos.

## Tela Início
- **Pizza:** soma os saldos por tipo (lista `TIPOS_SALDO`, com cor fixa). A MEI é sempre uma fatia própria, e o total sem ela aparece embaixo. Projetos e reservas não somam aqui, para o mesmo dinheiro não contar duas vezes.
- **Barras:** entradas e saídas dos últimos 6 meses, com as mesmas contas do Geral da casa (sem MEI, sem mesada, sem investimentos). Para quem só vê as próprias contas, vale a conta do Geral da pessoa. Avisa os meses sem fatura do cartão e quando os lançamentos começam no meio do mês.
- **Investimentos e saldos:** cada item fica em `areas/{area}/posicoes/{id}` = `{nome, tipo, instituicao, valorCentavos, data, nota, autor, atualizadoEm}`, nas áreas de investimento e na MEI. Sem `valorCentavos`, aparece como "Falta informar" e não entra no total. O saldo das contas continua em `areas/{area}/saldo` e também pode ser atualizado aqui.
- Saldo não é entrada nem gasto: não entra no resultado de mês nenhum. Atualizar troca o valor anterior; o app não guarda o histórico dos saldos.
- Valor em outra moeda: gravar em reais e anotar o valor original e a cotação na observação.
- As regras do banco não mudaram: cada pessoa vê e atualiza só os saldos das áreas liberadas para ela.
- As cores dos gráficos foram conferidas para daltonismo no fundo escuro do app (o app só tem tema escuro). Se trocar uma cor ou a ordem, confira de novo.

## Instalar no celular
No Chrome do Android: abrir o app, menu ⋮ > Instalar app (ou Adicionar à tela inicial). No iPhone, pelo Safari: Compartilhar > Adicionar à Tela de Início. Arquivos: `manifest.webmanifest`, `sw.js` (só guarda a página para abrir sem internet; dados ficam no Firebase) e a pasta `icons/`.

## Arquivos
- `index.html`: o app inteiro.
- `regras-database.json`: as regras que devem estar publicadas, com duas adições sugeridas (índice por data e checagem do formato de cada lançamento). As adições não mudam quem vê o quê.
- `LEIA-ME.md`: este arquivo.

## O que falta, na ordem
1. **Conferir a configuração do Firebase.** O bloco `FIREBASE_CONFIG` foi copiado do Quest Family v36. Confira em Firebase > Configurações do projeto > Seus apps.
2. **Comparar as regras.** Abra Realtime Database > Regras e compare com `regras-database.json`. Se quiser as duas adições, cole o arquivo e publique.
3. **Criar o repositório e publicar no GitHub Pages.** Só com o seu sim.
4. **Liberar o endereço no login.** Authentication > Configurações > Domínios autorizados > Adicionar `SEU-USUARIO.github.io`. Sem isso o botão do Google dá erro.
5. **Primeiro login do Alex.** Abra o app publicado, entre com Google e copie o código que aparece.
6. **Marcar o Alex como mestre**, à mão, no Realtime Database > Dados:
   - `familias/lusa/mestre` = o seu código
   - `familias/lusa/membros/SEU-CODIGO/nome` = `Alex`

   O mestre também precisa estar em `membros`, porque as regras só deixam membros lerem quem é o mestre. Se mudar `lusa`, mude `FAMILIA_ID` no `index.html` também.
7. **Recarregar o app.** Aparece a aba Pessoas. A Indiara e os filhos entram uma vez, mandam o código, e você cadastra e libera as áreas.

## Para testar antes de publicar
O login do Google não funciona abrindo o arquivo direto no navegador. Para testar no PC, sirva a pasta em `localhost` (por exemplo, a extensão Live Server do VS Code). `localhost` já vem liberado no Firebase.

## Cuidados
- Nada de número de conta, cartão, CPF ou senha no banco nem no código.
- O repositório do GitHub Pages gratuito é público: o código fica visível, os dados não.
- O HTML antigo do Quest Family não funciona mais com estas regras; os dados antigos continuam no banco.
- Tetos por categoria e lançar falando (microfone) ficam para a próxima etapa.
