# Regras para agentes e pessoas

## Antes de começar

Leia `docs/ROADMAP.md` e a parte de `docs/PRODUTO.md` que trata do que vai mudar. Se o trabalho tocar em tribunal, leia também `docs/INTEGRACOES.md`.

## A documentação anda junto com o código

Um PR só está pronto quando a documentação diz o que o código faz. O CI falha se o código mudar e `docs/` não, mas não sabe se o texto está certo: isso é com quem abre o PR. No mesmo PR:

1. Em `docs/ROADMAP.md`, marque o que terminou, com o número do PR, e atualize "Agora" e a data.
2. Mudou uma tela, funcionalidade ou regra: atualize `docs/PRODUTO.md`.
3. Descobriu algo sobre um tribunal ou uma API: atualize `docs/INTEGRACOES.md`, com a fonte e a data. Separe o que foi confirmado do que é suposição.
4. Tomou uma decisão que alguém pode questionar depois: acrescente uma linha em "Decisões", no roadmap.
5. Surgiu uma dúvida jurídica: escreva em `docs/VALIDACAO.md`. Não resolva sozinho.

Só marque `[x]` no que está no `main` e testado. O que está pela metade fica em "Agora".

## O que não se negocia

- **Prazo é calculado por código testado, nunca pela IA.** A IA pode sugerir quantos dias o despacho deu. A conta é do motor de prazos.
- **Nenhum prazo entra sem o advogado confirmar.** A tela mostra o texto original ao lado da conta.
- **Falha de integração aparece na tela.** Se a busca de publicações não rodou, o app diz isso. Lista vazia e busca que falhou não podem parecer iguais.
- **Nada que dê ciência de uma intimação sem um toque explícito.** Em alguns casos, abrir o teor no tribunal inicia o prazo.
- **O app não guarda a senha do Eproc nem contorna a verificação em duas etapas.**
- **Regra jurídica nova só entra com a fonte (artigo ou resolução), um teste e a validação da advogada.**
- **Nada de dados reais** em código, testes, capturas de tela, issues ou commits.

## Jeito de trabalhar

- `main` só recebe PR com o CI verde.
- Funcionalidade nova entra com E2E no mesmo PR, em `e2e/`: o caminho principal e o que dá errado, em celular e computador. Defeito corrigido ganha um teste que falhava antes.
- Textos da interface em português do Brasil, simples e sem juridiquês quando quem lê é o cliente.
