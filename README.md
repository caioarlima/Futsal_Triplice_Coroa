![Futsal Tríplice Coroa · Temporada 2027 · Uniformes do Azul e do Amarelo](.github/ftc/capa.jpg)

## A ideia nasceu na nossa pelada de domingo

Eu sou o Caio, estudante de Sistemas de Informação e goleiro do **Futsal Tríplice Coroa**. Foi jogando com a turma aos domingos que eu vi a necessidade de organizar melhor a nossa pelada.

Quando termina um jogo, vem aquela sequência de perguntas. Quem chegou primeiro? Quem já jogou duas seguidas? De quem é a vez no gol? E ainda tem a súmula de papel pra preencher, os gols pra conferir e as mensalidades pra acompanhar ao longo do ano.

**Só que quem organiza a pelada também quer jogar.**

Foi por isso que comecei a desenvolver o FTC. Quero que qualquer um da turma consiga pegar o celular na lateral da quadra, entender o que está acontecendo e dar sequência à pelada enquanto eu estiver no gol.

## Como a gente reveza no gol

Comecei pelo rodízio. Na nossa pelada, a fila dos goleiros é independente da fila dos jogadores de linha. Posso defender o Azul em uma partida e voltar pelo Amarelo depois de descansar. Com três goleiros, cada um joga duas e descansa uma. Com quatro, joga duas e descansa duas.

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset=".github/ftc/presenca-escuro.png"><img src=".github/ftc/presenca-claro.png" alt="Presença de 13 atletas, com três goleiros e dez jogadores de linha" width="31%"></picture>
  &nbsp;
  <picture><source media="(prefers-color-scheme: dark)" srcset=".github/ftc/sorteio-escuro.png"><img src=".github/ftc/sorteio-claro.png" alt="Escalações do Azul e do Amarelo com os uniformes do FTC e três reservas" width="31%"></picture>
  &nbsp;
  <picture><source media="(prefers-color-scheme: dark)" srcset=".github/ftc/troca-escuro.png"><img src=".github/ftc/troca-claro.png" alt="Placar de 2 a 1 para o Azul e nomes de quem entra e de quem sai" width="31%"></picture>
</p>

<p align="center"><sub>Presença &nbsp; · &nbsp; Sorteio &nbsp; · &nbsp; Troca de times<br>Capturas da primeira versão com dados fictícios</sub></p>

### O Azul ganhou e mesmo assim saiu?

Imagina que apareceram 13 pessoas no domingo. São dez jogadores de linha e três goleiros. O sorteio monta dois times de cinco, e ficam dois jogadores de linha e um goleiro esperando.

- **Primeiro jogo, Azul 2 × 1 Amarelo.** O Amarelo perdeu e cede duas vagas na linha. O goleiro que estava de fora assume o gol do Amarelo.
- **Segundo jogo, Azul 2 × 1 Amarelo.** O Azul ganhou de novo, mas já jogou duas seguidas. Agora é a vez dele de abrir espaço pra quem está esperando.

É esse tipo de detalhe que eu quis colocar na tela de troca. Quem está com o celular consegue conferir os nomes e explicar a decisão ali mesmo, antes de a bola voltar a rolar.

## Onde o projeto está hoje

A **Etapa 1 está aprovada**. Já dá pra marcar presença, sortear os times, registrar quem chegou atrasado e simular várias partidas seguidas. Nesta prévia, o placar é informado manualmente e os dados são reiniciados ao recarregar a página.

Meu próximo passo é salvar os cadastros e a pelada em andamento. A ideia é chegar ao fim do domingo com a súmula pronta pra compartilhar com a turma e, no fim do ano, ter a artilharia e as contas da temporada organizadas.

<details>
<summary><strong>Ver as seis etapas do projeto</strong></summary>

- [x] **01 · Quadra** — presença, sorteio e rodízio com atletas fictícios.
- [ ] **02 · Acesso e cadastros** — conta do grupo, atletas, convidados e retomada da pelada.
- [ ] **03 · Partida ao vivo** — cronômetro, gols, substituições e encerramento.
- [ ] **04 · Resultados** — histórico, artilharia e súmula em PDF.
- [ ] **05 · Financeiro** — mensalidades, gastos e fechamento anual.
- [ ] **06 · Lançamento** — instalação no celular, cópias de segurança e testes na quadra.

</details>

<details>
<summary><strong>Rodar a prévia e testar o rodízio</strong></summary>

Usei **React, JavaScript, CSS e Vite**. Separei as [regras da quadra](src/quadra.js) das telas para testar as trocas com diferentes quantidades de jogadores e goleiros.

Você vai precisar do Node.js 22.12 ou superior e do npm.

```sh
git clone https://github.com/caioarlima/Futsal_Triplice_Coroa.git
cd Futsal_Triplice_Coroa
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Em **Cenários de teste**, escolha **13 atletas**, toque em **Sortear times** e depois em **Simular partida**. Repita o placar de 2 × 1 para o Azul nas duas primeiras partidas e confira quem sai.

- `npm test` executa os [testes das combinações de atletas](src/quadra.combinacoes.test.js) e das regras de rodízio com Vitest.
- `npm run test:e2e` testa os [fluxos da interface](e2e/quadra.spec.js) com Playwright e requer Google Chrome instalado.
- `npm run lint` analisa o código com Oxlint.
- `npm run build` gera a versão de distribuição.

</details>

---

<p align="center"><strong>Caio Aguilar</strong> &nbsp; · &nbsp; Goleiro do FTC e desenvolvedor do projeto</p>

### Conexão com o Supabase (2.1)

Use Node.js 22.12 ou superior. Na pasta do projeto, rode `npm ci`.
Se faltar o arquivo `.env.local`, copie `.env.example` para `.env.local`.
Em **Conectar** no painel do Supabase, copie a URL do projeto para
`VITE_SUPABASE_URL` e a chave publicável para `VITE_SUPABASE_PUBLISHABLE_KEY`.
Tudo que começa com `VITE_` pode chegar ao navegador. Use somente a chave
`sb_publishable_`. Mantenha a senha do banco e as chaves de servidor fora do app.

1. Execute `npm run test:supabase` para verificar a configuração e consultar o serviço de autenticação sem login ou gravação.
2. Execute `npm run dev` e abra o endereço indicado pelo Vite. Reinicie o Vite se alterar o arquivo de configuração.

A quadra ainda usa dados fictícios. Recarregar a página reinicia a prévia.
A verificação de conexão não testa acesso às tabelas nem salvamento de dados.
