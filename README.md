# Futsal Tríplice Coroa

![FTC • Temporada 2027 • Uniformes azul e amarelo da Tríplice Coroa](docs/imagens/capa.jpg)

**Quem entra no próximo jogo?** A FTC organiza a pelada de futsal pelo celular, da lista de presença à súmula do dia. A ideia é que qualquer pessoa na lateral da quadra consiga registrar os lances enquanto o presidente e o vice também jogam.

**Protótipo** · Lançamento previsto para 2027 · Android e iPhone

[Prévia no celular](#prévia-no-celular) · [Regras da pelada](docs/guia-da-pelada.md) · [Tecnologias](#tecnologias-previstas)

## Prévia no celular

![Telas do protótipo com a visão geral da pelada, o placar ao vivo e a lista de quem entra e sai](docs/imagens/modo-quadra.jpg)

**O Azul ganhou por 2 a 1. Por que saiu?** Era a segunda partida seguida do time e havia gente esperando. O limite de duas partidas tem prioridade sobre a vitória. A tela de troca mostra o motivo e os nomes de quem entra e de quem sai.

*As telas usam dados fictícios. Este repositório reúne a apresentação, a documentação pública e o código da prévia local do projeto. Ainda não há uma versão instalável.*

## Como funciona uma pelada

| Momento | O que acontece |
| --- | --- |
| Antes de começar | O responsável marca os goleiros e os jogadores de linha. O sorteio monta dois times com quatro na linha e um no gol. |
| Bola rolando | No **Modo Quadra**, quem está com o celular toca no time e depois no autor do gol. Também pode corrigir um lance, fazer uma substituição ou registrar quem chegou atrasado. |
| Entre partidas | A tela mostra quem sai, quem entra e a ordem das duas filas. O operador confere a escalação e inicia a partida. |
| Fim da pelada | O presidente ou o vice confere os resultados e encerra o dia com senha. A súmula pode ser compartilhada em PDF ou como imagem. |

### E se faltar gente para completar o time?

Se o primeiro da fila estiver sozinho, ele entra com três sorteados do próximo time da fila. O quarto jogador desse time tem a primeira vaga na próxima troca. Os goleiros seguem a própria ordem.

[Ver cinco partidas com 17 jogadores de linha](docs/guia-da-pelada.md#exemplo-com-17-jogadores-de-linha) · [Conferir o rodízio dos quatro goleiros](docs/guia-da-pelada.md#como-os-goleiros-revezam)

## Ao longo da temporada

- **Estatísticas** — gols, jogos disputados, aproveitamento e desempenho dos goleiros, com histórico por temporada.
- **Premiação** — Melhor Goleiro, Melhor Jogador e Artilheiro, com resultados restritos à administração até a divulgação.
- **Mensalidades** — acompanhamento dos meses em aberto, do último mês pago e dos recebimentos.

## Privacidade e desenvolvimento

A próxima etapa é testar a navegação com dados fictícios e aprovar as telas antes de implementar as regras e o armazenamento definitivo. O projeto prevê controles de privacidade alinhados à LGPD, com acesso restrito às áreas administrativas e revisão da súmula antes do compartilhamento. Esses controles ainda precisam ser implementados e testados.

## Tecnologias previstas

A FTC foi pensada como um aplicativo web instalável (PWA). O principal desafio é manter a súmula íntegra quando a internet da quadra cai.

| Parte do sistema | Tecnologia | Responsabilidade |
| --- | --- | --- |
| Interface | React, TypeScript e Vite | Placar, cronômetro e controles para uso no celular |
| Operação sem internet | IndexedDB e service worker | Guardar os lances no aparelho e manter a interface disponível |
| API | Cloudflare Workers | Validar permissões e receber alterações sem duplicar registros |
| Dados e acesso | PostgreSQL e Supabase Auth | Manter o histórico, consolidar estatísticas e autenticar os administradores |

A operação offline ainda precisa ser validada em celulares reais. Um dos testes previstos é registrar um gol sem sinal, fechar o aplicativo e recuperar o lance ao reabrir. Mesmo que o celular envie o registro duas vezes, o placar deve mudar uma só vez.

## Executar a interface local

A prévia navegável usa React, TypeScript e Vite, com a identidade Ginásio de bairro. Os nomes, resultados e valores são fictícios; recarregar a página descarta as alterações.

Com Node.js 24 e npm, na pasta do projeto:

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run dev
```

Abra http://127.0.0.1:5173/. Para avaliar a versão compilada:

```powershell
npm.cmd run build
npm.cmd run preview
```

Abra http://127.0.0.1:4173/. Encerre o servidor com Ctrl+C. Em outros sistemas, use `npm` no lugar de `npm.cmd`.

### O que experimentar

- Substituições: escolha Azul ou Amarelo, a função, quem sai e um reserva pronto. Confira SAI/ENTRA e confirme ou cancele. A formação, a fila e os autores de gols acompanham a troca.
- Financeiro: quatro abas, incluindo Gastos. Cadastre, consulte, filtre por datas, edite e cancele mediante confirmação. Caixa e Relatório Financeiro compartilham os valores da sessão e calculam em centavos.
- A simulação de acesso libera a área administrativa somente para revisão visual. Mensalidades pendentes e isentas ficam fora da receita; dados financeiros não aparecem na quadra nem na súmula.

### Verificações

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd test
```

O Playwright usa o Chrome instalado. As verificações e limitações estão em [Interface](docs/INTERFACE.md). Para gerar as capturas locais: `node scripts/capturar-revisao.mjs` com a prévia aberta.

A interface continua em avaliação. Ainda não há autenticação real, banco, persistência, sincronização ou cronômetro definitivo. Nenhum deploy é feito por estes comandos. O desenvolvimento dos próximos blocos aguarda aprovação expressa.

