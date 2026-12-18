# FTC — avaliação da interface

Demonstração com dados fictícios, revisada em 18/12/2026. A interface aguarda avaliação. Não utilizar com dados reais.

## Alterações

- Layout mobile revisado em todos os destinos. Financeiro com quatro abas em grade de duas colunas nos celulares. Campos, diálogos, listas e lances aceitam conteúdo extenso. A navegação reserva espaço inferior e considera as áreas seguras.
- Substituição com camisas, equipe selecionada, função, nomes, números e reservas ordenados. Apenas reservas prontos da função podem entrar. Conferência de SAI/ENTRA e confirmação ou cancelamento, sem senha.
- Formação, fila, próximo jogo e autores disponíveis para gols acompanham as alterações da sessão. Placar, relógio, lances anteriores e sequência dos times são preservados durante uma substituição. As filas da linha e do gol são separadas.
- Gastos com data, descrição, categoria, valor e forma de pagamento. Cadastro, edição e cancelamento têm conferência. Gastos cancelados permanecem no histórico e saem do saldo.
- Caixa e prévia do Relatório Financeiro usam as mesmas movimentações e filtro de datas, com valores inteiros em centavos. R$ 120,00 de entradas menos R$ 35,00 de gastos resultam em R$ 85,00. Pendências e isenções não são receita.

## Correções pontuais antes da aprovação

- O placar reserva largura para os nomes inteiros e redistribui as colunas. Camisas, números e relógio se ajustam nos celulares, mantendo os nomes em 28–30 px e sem colisão entre colunas. A mesma verificação cobre Início, Pelada e Modo Quadra em 320, 360, 390, 430 e 1440 px.
- A seleção na substituição usa a identidade do próprio time: Azul com fundo azul e texto claro; Amarelo com fundo amarelo e texto escuro. Borda e selo “Selecionado” complementam a cor. A seleção dos atletas segue o time e mantém contraste, inclusive nos textos menores.
- A sobreposição nas imagens antigas de Financeiro/Gastos foi reproduzida como artefato da captura de página inteira: a barra fixa aparecia na altura do viewport original, sobre o meio da imagem longa. O espaçamento inferior existente foi preservado. Os testes verificam as quatro abas financeiras, conteúdo e rodapé no fim da rolagem, e acesso ao botão “Cadastrar gasto” sem interceptação da barra, nas cinco larguras e em alturas de 900 e 420 px.

### Botões e substituição de goleiro

- “Corrigir último gol” fica em um grupo de ações com 20 px de separação da linha acima, espaço lateral e inferior para a sombra. Os demais grupos reservam os 4 px da sombra dura e usam intervalos de 12 px; abas e seletores têm intervalos de 8 px. A identidade visual foi preservada.
- Botões têm alvo mínimo de 48 × 48 px, texto com quebra permitida e foco visível. A auditoria nas cinco larguras avaliou 1.646 instâncias nos 19 destinos, sem alvos menores, texto excedente ou colisões detectadas depois das correções. Diálogos, nomes longos e seleção dos autores também estão nos testes.
- “Linha” e “Goleiro” ficam visíveis lado a lado no início da substituição. Na função Goleiro, quem sai é o titular em quadra do time escolhido; quem entra vem da fila independente de goleiros prontos, na ordem de espera. Essa fila é compartilhada: o reserva assume o gol do time escolhido, sem fixar seu uniforme a um lado. Jogadores de linha não entram nessa lista. Sem reserva, aparece um aviso e a confirmação fica desabilitada.
- O resumo identifica a função, o time e SAI/ENTRA antes da confirmação. Cancelar preserva a formação. Confirmar atualiza escalação e fila, sem senha, mantendo placar, relógio, sequência dos times e lances anteriores. Os próximos gols sofridos passam a identificar o novo goleiro; os anteriores conservam o goleiro que estava em quadra no momento do lance.

## Verificação automatizada

Em Windows, Node.js 24.14.1 e Chrome via Playwright:

| Verificação | Resultado |
|---|---|
| `npm.cmd run typecheck` | Passou |
| `npm.cmd run build` | Passou |
| `npm.cmd test` | 78 testes passaram: os 66 anteriores e 12 novos casos de botões e goleiros |
| Lint | Não existe configuração ou script de lint no projeto; `npm.cmd run lint --if-present` não executa um linter |
| Responsividade | 320, 360, 390, 430, 768 e 1440 px; todos os destinos, abas e estados testados |
| Casos de troca | Linha e goleiro, ambos os times, cancelar/confirmar, repetição, mudar time/função, titular recuperado, fila e próxima formação, ausência de reservas, novos gols sofridos sem mudar lances anteriores |
| Botões | Toque mínimo, texto e sombra sem colisão nos 19 destinos, quatro abas financeiras e diálogos; respiro de “Corrigir último gol”, foco visível e goleiro com nome longo; seletor de função visível em 320 × 420 px |
| Casos financeiros | Cadastro, edição, cancelar edição, cancelamento confirmado, valores inválidos, centavos, datas, lista extensa e saldo negativo |
| Conteúdo extenso | Nome longo, 16 reservas de linha e oito gastos; sem rolagem horizontal da página |
| Acessibilidade | Axe WCAG A/AA nas áreas principais e diálogos; teclado, Escape e contenção de foco |

As primeiras regressões falharam antes das correções. A revisão independente também reproduziu inconsistências de formação entre partidas e recuperação de prontidão; os testes que as reproduzem passaram após a correção.

## Capturas locais

Com a prévia em http://127.0.0.1:4173/, executar `node scripts/capturar-revisao.mjs`. O script gera 195 capturas nas quatro larguras mobile e no desktop, além da galeria em `docs/capturas/revisao-18/indice.html`. Inclui as telas de botões, placar/lances, substituição com cada time selecionado, troca de goleiro dos dois times, resumo SAI/ENTRA, escalação e fila após a troca, ausência de goleiro reserva e gastos. Capturas e registros internos ficam fora do repositório público.

Nas capturas de página inteira, um estilo temporário posiciona a navegação no fim da composição para evitar o artefato da barra fixa. As imagens `financeiro-fim-viewport-*.png` e `gastos-fim-viewport-*.png` mostram o viewport real após rolar até o fim, sem esse estilo. As quatro larguras mobile foram conferidas visualmente; os nomes estão inteiros, a seleção diferencia os times e as ações de gastos ficam livres acima da barra.

Na revisão de botões, as capturas de lances mostram o botão de correção separado da divisória, com a sombra livre. Também foram conferidos os grupos de ações, seletores, abas, formulários e os estados da substituição de goleiro em 320, 360, 390 e 430 px, além do desktop, sem encostar em linhas ou elementos vizinhos nos estados revisados.

## Limites

Chrome com viewport emulado não substitui Safari, iPhone ou Android físicos. O viewport reduzido a 420 px verifica a rolagem dos diálogos, mas não homologa o teclado virtual real. Áreas seguras e eventos de `visualViewport` estão contemplados no layout; a validação física continua pendente.

Todos os acessos, relógios, trocas e lançamentos são simulações descartáveis em memória. Não há autenticação real, banco, persistência, sincronização ou arquivos financeiros definitivos. As exportações anteriores permanecem como prévias visuais. A interface precisa de aprovação expressa antes do avanço de desenvolvimento. Sem deploy.
