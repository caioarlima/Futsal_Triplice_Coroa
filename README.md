# Futsal Tríplice Coroa

![FTC • Temporada 2027 • Uniformes azul e amarelo da Tríplice Coroa](docs/imagens/capa.jpg)

**Quem entra no próximo jogo?** A FTC organiza a pelada de futsal pelo celular, da lista de presença à súmula do dia. A ideia é que qualquer pessoa na lateral da quadra consiga registrar os lances enquanto o presidente e o vice também jogam.

**Protótipo** · Lançamento previsto para 2027 · Android e iPhone

[Prévia no celular](#prévia-no-celular) · [Regras da pelada](docs/guia-da-pelada.md) · [Tecnologias](#tecnologias-previstas)

## Prévia no celular

![Telas do protótipo com a visão geral da pelada, o placar ao vivo e a lista de quem entra e sai](docs/imagens/modo-quadra.jpg)

**O Azul ganhou por 2 a 1. Por que saiu?** Era a segunda partida seguida do time e havia gente esperando. O limite de duas partidas tem prioridade sobre a vitória. A tela de troca mostra o motivo e os nomes de quem entra e de quem sai.

*As telas usam dados fictícios. Este repositório reúne a apresentação e a documentação do projeto. Ainda não há uma versão instalável.*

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
