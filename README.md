# App do advogado (nome provisório)

App para advogado que trabalha sozinho ou em escritório pequeno. Ele busca as publicações, calcula o prazo dia a dia, avisa o cliente em português claro e mostra o que falta receber. Quem confirma é sempre o advogado.

Apresentação: https://cristovaoolegario.github.io/app-advogado/

O app ainda não foi programado. A ordem é apresentação, demonstração com dados inventados e, depois, o produto.

## Documentação

| Arquivo | O que tem |
| --- | --- |
| [docs/ROADMAP.md](docs/ROADMAP.md) | O que está feito, o que está em andamento e o que vem depois |
| [docs/PRODUTO.md](docs/PRODUTO.md) | Funcionalidades, telas e regras de prazo |
| [docs/INTEGRACOES.md](docs/INTEGRACOES.md) | Eproc e Diário (DJEN): o que se sabe e o que falta confirmar |
| [docs/VALIDACAO.md](docs/VALIDACAO.md) | O que a advogada precisa validar, e as respostas |
| [AGENTS.md](AGENTS.md) | Regras para quem programa aqui, pessoa ou agente |

O repositório é público. Nele não entram dados de clientes, números de processos reais, senhas, chaves nem arquivos `.env`.

## Ver no computador

Só precisa do Go. Há a apresentação e o começo da demonstração, em `/demo/`.

```
go run ./cmd/site
```

Abra http://127.0.0.1:8091. Para gerar os arquivos do site, use uma pasta nova ou vazia:

```
go run ./cmd/site -out dist
```

## Testar

```
go test ./...
go test -tags e2e ./e2e
bash scripts/check-docs-test.sh
```

O segundo comando abre o site em um navegador de verdade. Na primeira vez, baixa o navegador. Para guardar imagens das telas, defina `SHOTS` com o caminho de uma pasta.

## Pipeline

Cada PR passa por documentação, testes, lint, navegador, busca de segredos, análise do código e dependências vulneráveis. A `main` só recebe mudanças por PR com tudo verde, e cada merge publica o site no GitHub Pages.

A verificação de documentação falha quando o código muda e `docs/` não. Textos `.md`, testes, `.github/` e `go.mod`/`go.sum` não contam como código.

A letra do site é a Hanken Grotesk, com a licença em `site/public/static/hanken-grotesk-OFL.txt`.

As versões das ferramentas ficam em `scripts/install-tools.sh`, com o hash conferido. O Dependabot não atualiza esse arquivo.
