# FTC — avaliação da interface

Demonstração com dados fictícios, revisada em 18/12/2026. A interface aguarda avaliação. Não utilizar com dados reais.

## Alterações

- Layout mobile revisado em todos os destinos. Financeiro com quatro abas em grade de duas colunas nos celulares. Campos, diálogos, listas e lances aceitam conteúdo extenso. A navegação reserva espaço inferior e considera as áreas seguras.
- Substituição com camisas, equipe selecionada, função, nomes, números e reservas ordenados. Apenas reservas prontos da função podem entrar. Conferência de SAI/ENTRA e confirmação ou cancelamento, sem senha.
- Formação, fila, próximo jogo e autores disponíveis para gols acompanham as alterações da sessão. Placar, relógio, lances anteriores e sequência dos times são preservados durante uma substituição. As filas da linha e do gol são separadas.
- Gastos com data, descrição, categoria, valor e forma de pagamento. Cadastro, edição e cancelamento têm conferência. Gastos cancelados permanecem no histórico e saem do saldo.
- Caixa e prévia do Relatório Financeiro usam as mesmas movimentações e filtro de datas, com valores inteiros em centavos. R$ 120,00 de entradas menos R$ 35,00 de gastos resultam em R$ 85,00. Pendências e isenções não são receita.

## Verificação automatizada

Em Windows, Node.js 24.14.1 e Chrome via Playwright:

| Verificação | Resultado |
|---|---|
| `npm.cmd run typecheck` | Passou |
| `npm.cmd run build` | Passou |
| `npm.cmd test` | 51 testes passaram, incluindo os 33 anteriores |
| Lint | Não existe configuração ou script de lint no projeto; `npm.cmd run lint --if-present` não executa um linter |
| Responsividade | 320, 360, 390, 430, 768 e 1440 px; todos os destinos, abas e estados testados |
| Casos de troca | Cancelar, confirmar, repetição, mudar time/função, titular recuperado, fila e próxima formação, ausência de reservas |
| Casos financeiros | Cadastro, edição, cancelar edição, cancelamento confirmado, valores inválidos, centavos, datas, lista extensa e saldo negativo |
| Conteúdo extenso | Nome longo, 16 reservas de linha e oito gastos; sem rolagem horizontal da página |
| Acessibilidade | Axe WCAG A/AA nas áreas principais e diálogos; teclado, Escape e contenção de foco |

As primeiras regressões falharam antes das correções. A revisão independente também reproduziu inconsistências de formação entre partidas e recuperação de prontidão; os testes que as reproduzem passaram após a correção.

## Capturas locais

Com a prévia em http://127.0.0.1:4173/, executar `node scripts/capturar-revisao.mjs`. O script gera capturas nas quatro larguras mobile e no desktop, além da galeria em `docs/capturas/revisao-18/indice.html`. Capturas e registros internos ficam fora do repositório público.

## Limites

Chrome com viewport emulado não substitui Safari, iPhone ou Android físicos. O viewport reduzido a 420 px verifica a rolagem dos diálogos, mas não homologa o teclado virtual real. Áreas seguras e eventos de `visualViewport` estão contemplados no layout; a validação física continua pendente.

Todos os acessos, relógios, trocas e lançamentos são simulações descartáveis em memória. Não há autenticação real, banco, persistência, sincronização ou arquivos financeiros definitivos. As exportações anteriores permanecem como prévias visuais. A interface precisa de aprovação expressa antes do avanço de desenvolvimento. Sem deploy.
