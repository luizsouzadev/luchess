# Luchess

Revisão de partidas gratuita em português. Aplicação estática com Stockfish 17.1 WASM single-thread executado em Web Worker e chess.js 1.4.0. Não exige servidor de análise ou chaves de API.

## Executar

Sirva a pasta `dist` por HTTP, por exemplo `python3 -m http.server 4173 --directory dist`. A publicação usa GitHub Pages e publica `dist` pelo fluxo `.github/workflows/pages.yml`; veja `DEPLOY.md`.

## Funcionalidades

- Tabuleiro com lances legais, promoção, roque, en passant e navegação por teclado.
- Sugestão de três linhas do motor, seta e profundidade de 8 a 20.
- Importação pública Chess.com e Lichess por nickname, PGN, arquivo PGN ou FEN.
- Revisão por lance, precisão estimada, gráfico clicável, fases, peças, blocos de 10 lances e momentos críticos.
- Temas, som, armazenamento local de até 20 partidas e exportação PGN.
- Exploração de uma continuação alternativa e retorno à partida original.

## Critérios

A chance estimada de vitória é `100 / (1 + exp(-0.00368208 * centipawns))`. Perda de chance é comparada do ponto de vista do jogador. Precisão por lance é `100 * exp(-perda / 18)`; a média por jogador é uma métrica própria. Classes usam perda em pontos percentuais: excelente <0,8; bom <2; imprecisão <5; erro <12; capivarada ≥12. Melhor identifica a primeira escolha do motor. Grande lance exige diferença de mais de 8 pontos percentuais para a segunda linha. Brilhante é uma heurística de sacrifício com captura legal oferecida entre os melhores lances mantendo avaliação ≥−0,6 para o jogador. Não é a fórmula do Chess.com, nem uma prova de compensação tática. Livro usa o catálogo de aberturas, sem encobrir perdas graves ou mates. Fases são estimadas por número de lances e material.

Análises dependem da profundidade. Partidas são armazenadas apenas neste navegador; não há conta nem sincronização. As APIs externas podem limitar requisições. O modo FEN não recupera os lances anteriores. Explorar uma alternativa substitui a continuação de trabalho; o botão de retorno restaura a partida importada.

## Créditos e dependências

Stockfish.js por Nathan Rugg, Stockfish e colaboradores: GPL-3.0, licença incluída em `dist/assets/stockfish-LICENSE.txt`. Código-fonte correspondente: https://github.com/nmrugg/stockfish.js/tree/v17.1.0 . chess.js por Jeff Hlywa e colaboradores: BSD-2-Clause, licença em `dist/assets/chess-LICENSE.txt`. Peças Cburnett da Wikimedia, CC BY-SA 3.0 / GFDL, distribuídas nos exemplos de Stockfish.js: https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces . Logo Luchess original em SVG, desenhada para este projeto.

Referências consultadas: https://chesserly.vercel.app/ , https://wintrchess.com/analysis , https://github.com/wintrcat/wintrchess . A interface e a lógica do Luchess foram escritas para este projeto. Nenhum módulo dos sites de referência foi incorporado.

## Partida do dia e aberturas

A tela inicial abre um tabuleiro sem lances. O menu Partida do dia apresenta uma seleção local de 500 PGNs, com clássicos de Anderssen, Fischer e Kasparov; Carlsen em 2012 e 2013; Mundiais de 2021, 2023 e 2024; e Carlsen–Erigaisi de 02/07/2026. Os PGNs foram obtidos do PGN Mentor, sem comentários, e todos os lances foram validados com chess.js. A seleção gira à meia-noite de America/Fortaleza e se repete após o catálogo. Não carrega jogos novos da internet automaticamente. As fontes estão em cada registro de assets/daily/index.json.

Reconhecimento local de 3.864 posições de abertura geradas a partir de lichess-org/chess-openings (CC0): https://github.com/lichess-org/chess-openings . Identifica a última posição conhecida até o lance atual, incluindo transposições. Famílias comuns são traduzidas; outros nomes conservam o nome do catálogo em inglês. A classificação Livro usa o mesmo catálogo de posições de abertura, incluindo transposições. Livro exige posição catalogada, perda inferior a 5 pontos percentuais e ausência de mate detectado ou fim de partida. Erros graves têm prioridade sobre o catálogo; Livro não garante a melhor escolha do motor.

O som usa um clique curto de ruído filtrado com decaimento, sintetizado no navegador. A rolagem da lista de lances é interna e não deve deslocar o tabuleiro.

A classificação também é calculada automaticamente ao jogar ou navegar para um lance: compara a posição antes e depois, com badge no tabuleiro, na lista e na revisão. Enquanto o motor calcula, a classe não é inventada. Resultados em tempo real podem mudar com nova profundidade.

## Testes de classificação

Após instalar as dependências, `npm test` executa 23 verificações de regressão. Usa o Stockfish 17.1 distribuído com o projeto, na profundidade 16, e a mesma implementação de classificação usada pela interface. Cobre sete aberturas, erros que permitem mate, mate para ambos os lados, afogamento, transposição, roque, en passant, promoção, simetria entre cores, limites da precisão e ausência de avaliação do motor. Testes adicionais na interface verificaram troca rápida de posições, substituição de continuação e concordância entre análise ao vivo e revisão completa para a Escandinava.

A avaliação não é infalível: depende da profundidade e as categorias são critérios próprios. Uma transposição só recebe Livro quando chega a uma posição exatamente catalogada. Erros graves e mates têm prioridade sobre Livro.

Marcações no tabuleiro: arraste com o botão direito para criar várias setas; lances de cavalo desenham um trajeto em L. Botão direito sem arrastar marca a casa com um círculo. Repetir uma marcação a remove; clique esquerdo no tabuleiro, nova posição ou importação limpa as marcações. A inversão acompanha a orientação das setas. `node tests/annotations.test.mjs` verifica seis cenários de marcação.

## Biblioteca ampliada e retratos

500 partidas únicas, de 1844 a 2026. O catálogo inclui clássicos e uma seleção automática de partidas decisivas distribuídas por jogador e ano, priorizando ratings disponíveis e mantendo destaques anteriores. Nem todas são partidas históricas famosas ou foram revisadas individualmente por um especialista. Todos os PGNs passaram por validação de lances com chess.js.

O índice de metadados (171 KB) é carregado somente ao abrir a seção diária. Apenas o JSON da partida escolhida é baixado; todos os PGNs juntos somam aproximadamente 347 KB. A rotação se repete após 500 dias e não atualiza jogos da internet automaticamente. Teste: `node tests/daily.test.mjs`.

Os jogadores da seção diária são identificados por iniciais, sem fotos.
