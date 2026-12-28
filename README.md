# Finanças da Família

App de controle financeiro da família, em HTML único. Login com Google e dados no Realtime Database do projeto Firebase do Quest Family (`quest-family-ba2e2`).

## O que já faz
- Entrar com Google. Quem não foi cadastrado vê o próprio código de usuário, para mandar ao Alex.
- Lançar gasto ou entrada: data, valor, categoria, descrição e área (só nas áreas em que a pessoa pode editar).
- Painel do mês: total, total por categoria e lista de lançamentos, por área.
- Pessoas (só o mestre): cadastrar pelo código e marcar, área por área, sem acesso, ver ou editar.

Áreas desta versão, agrupadas por pessoa (listas `AREAS` e `GRUPOS_AREAS` no começo do script). A pessoa diz de quem é a conta; a categoria diz para que foi o gasto.
- Alex: conta Santander, cartão e investimentos pessoais (chaves antigas `conta-santander`, `cartao`, `investimentos-pessoais`; só o nome e o grupo mudaram).
- Indiara: conta, cartão e investimentos dela (`indiara-conta`, `indiara-cartao`, `indiara-investimentos`).
- Pedro: conta Nubank e mesada (chave antiga `mesada-pedro`) e caixinha e investimentos (`pedro-investimentos`).
- Sophia: igual ao Pedro (`mesada-sophia` e `sophia-investimentos`).
- Família: Casa, Investimentos da família (chave `investimentos`) e os projetos e reservas.
- Empresa: MEI (conta da empresa).

Nenhuma chave mudou com a reorganização, então os lançamentos e as permissões continuam iguais. As áreas novas começam sem acesso; o mestre vê e edita todas, e só ele muda as permissões.

Categorias: "Bichos de estimação" é um gasto. "Mesada recebida" é a entrada da mesada na área do filho. "Pagamento de fatura" e "Transferência entre contas" (lista `CATEGORIAS_TRANSFERENCIA`) são dinheiro que só muda de lugar: aparecem na lista, mas não somam em lugar nenhum.

Painel:
- "Visão geral da casa": as áreas de Alex, Indiara e Família. A MEI e as áreas dos filhos aparecem em linhas à parte, para a mesada não contar duas vezes; para quem só vê as próprias áreas, elas entram normalmente.
- "Todas as pessoas, por categoria": soma todas as áreas que a pessoa vê, menos a MEI, sem a mesada (que só passa de uma conta para outra). Serve para ver, por exemplo, o total de Bichos de estimação somando o cartão do Alex e a conta do Pedro.
- Os gastos do cartão contam pela fatura; o débito da fatura na conta não é lançado ou fica em "Pagamento de fatura". As contribuições aos projetos não entram em nenhum total do painel.

Uma área sem permissão não aparece para a pessoa em lugar nenhum.

Investimentos: a área antiga `investimentos` virou "Investimentos da família" (mesma chave, então o que já estava gravado e as permissões já marcadas continuam valendo para ela). "Investimentos pessoais" (`investimentos-pessoais`) é nova e começa sem acesso para todos.

MEI: área `mei`, com as categorias Receita da MEI (entrada) e Despesas da MEI (gasto). Na Visão geral ela não entra no resultado da casa: aparece numa linha à parte (lista `AREAS_FORA_DA_GERAL`).

Pendentes: a aba lista tudo o que está na categoria Outros (ou sem categoria conhecida), de todos os meses, nas áreas em que a pessoa pode editar. Escolhe a categoria, completa a descrição se quiser, e salva; o lançamento sai da lista. O número na aba mostra quantos faltam. Só a categoria e a descrição são gravadas.

Projetos e reservas: aba própria. Cada projeto tem nome, tipo (reserva de emergência, compra, construção ou reforma, viagem, outra reserva, outro), meta e prazo opcionais. As contribuições dizem quem guardou ou tirou quanto e quando; o app soma o total, o quanto falta, quanto precisa por mês até o prazo e a parte de cada pessoa. Quem lança pode escolher qualquer membro ou digitar outro nome (por exemplo, os filhos antes de terem conta). As contribuições não entram no resultado do painel.

Permissão por projeto: cada projeto é uma área própria no banco (`areas/projeto-{id}/info` e `areas/projeto-{id}/contribuicoes/{id}`), então as regras atuais já fazem valer quem vê e quem edita cada um, sem mudar as regras. Na aba Pessoas cada projeto tem a sua linha (Sem acesso, Ver, Editar); quem não tem acesso a um projeto não o vê. Editar deixa lançar contribuições. Criar projetos, mudar nome, meta e prazo e arquivar é só do mestre (pelas regras, só o mestre escreve numa área em que ninguém tem permissão ainda). A lista de projetos fica em `areas/projetos/itens`, que só o mestre lê.

Troca do formato antigo: na primeira vez que o mestre abre esta versão, o app copia os projetos e contribuições do formato antigo (todos juntos em `areas/projetos`) para uma área por projeto, e troca a permissão antiga "Projetos e reservas" de cada pessoa pela mesma permissão em cada projeto, para ninguém ganhar nem perder acesso. Os dados antigos ficam guardados, marcados com `migrado`.

Entradas: o banco só guarda valores positivos, então o que separa entrada de gasto é a categoria. As categorias Salário, Rendimentos, Outras entradas e Entradas extras (lista `CATEGORIAS_ENTRADA`) contam como entrada. Numa área com entradas, o painel mostra o saldo do mês (entradas menos saídas). Entradas extras (13º, férias, estornos, valores avulsos) aparecem à parte na Visão geral, com o resultado do mês sem elas.

Visão geral: no painel, a opção "Visão geral (todas as áreas)" soma todas as áreas que a pessoa vê. Mostra entradas, saídas de cada área, gastos do cartão pelo mês da fatura e o resultado do mês. O débito da fatura na conta não é lançado, para o cartão não contar duas vezes. Se o mês não tem fatura lançada, o painel avisa. A lista de lançamentos pode ser filtrada por categoria.

Apagar: só os lançamentos feitos à mão no app mostram o botão, e ele pede confirmação com a descrição e o valor. Os importados de fatura ou extrato não podem ser apagados pelo app.

Saldo real da conta: gravado à mão em `areas/{area}/saldo` = `{valorCentavos, data}`, a partir do extrato. Ele não é calculado pelos lançamentos.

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
