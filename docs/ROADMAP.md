# Roadmap

Atualizado em 28/12/2026. Toda mudança no código atualiza esta página no mesmo PR.

## Agora

- Planejamento em validação: funcionalidades, telas e perguntas em [VALIDACAO.md](VALIDACAO.md).
- Apresentação no ar: https://cristovaoolegario.github.io/app-advogado/.
- Demonstração começada no PR 3, em `/demo/`: da publicação ao aviso ao cliente. A apresentação ainda não leva até ela e os buscadores são avisados para não a listar; isso muda quando o passeio guiado estiver pronto.
- A seguir na demonstração: honorários, conexões, colar uma publicação e o passeio guiado.
- Integrações: falta testar o DJEN de uma conexão no Brasil, achar o termo de uso dele e perguntar ao tribunal sobre o Eproc (ver [INTEGRACOES.md](INTEGRACOES.md)).

## Etapas

### 0. Planejamento
- [x] Levantar as funcionalidades a partir do vídeo de referência
- [x] Desenhar as telas principais, em celular e computador
- [x] Ler as fontes oficiais que abriram: Resolução 455, CPC, OAB, TJMG, TJSP, TRF1, TJMA e termo do DataJud
- [ ] Ler na fonte os artigos que faltam: CLT 775-A, CPP 798 e 798-A, CPC 180, 183 e 186
- [ ] Validação da advogada
- [ ] Escolher o primeiro tribunal com Eproc
- [ ] Desenhar as telas restantes (lista em [PRODUTO.md](PRODUTO.md#telas))

### 1. Repositório
- [x] Repositório público
- [x] `main` protegida, CI e GitHub Pages, como no app-dentista (PR 1)
- [x] Verificação no CI: PR que muda código e não muda `docs/` falha (PR 1)
- [ ] Testar a API do DJEN de uma conexão no Brasil
- [ ] Achar o termo de uso do DJEN ou perguntar ao CNJ sobre uso comercial
- [ ] Pedir ao tribunal acesso de integração ao Eproc. Começa cedo porque a resposta depende do tribunal

### 2. Apresentação
- [x] Landing page em celular e computador, com um exemplo de prazo contado dia a dia (PR 2)
- [ ] A advogada ler a página e dizer o que mudaria

### 3. Demonstração
- [x] Motor de prazos do processo civil, em dias úteis, com os testes (PR 3)
- [x] Caminho principal: Hoje, Publicações, Conferir, Prazos, Casos, Caso e Avisar o cliente (PR 3)
- [ ] Honorários, Conexões e colar uma publicação
- [ ] Ajuda da IA no caso, com respostas prontas
- [ ] Passeio guiado e entrada pela apresentação
- [ ] Prazos do trabalhista e do penal, depois de lidos os artigos que faltam
- [ ] Validação da advogada usando a demonstração

### 4. Base do produto
- [ ] Login por link e Google, escritório e isolamento de dados, a partir do app-professores
- [ ] Clientes, casos, tarefas, documentos pendentes

### 5. Prazos
- [ ] Motor de prazos no servidor, com calendário por tribunal e comarca
- [ ] Hoje, Prazos e lembretes por e-mail

### 6. Publicações
- [ ] Colar uma publicação
- [ ] Busca diária no DJEN pelo número da OAB
- [ ] Aviso quando a busca falha ou atrasa

### 7. Cliente e dinheiro
- [ ] Avisar o cliente e "clientes sem notícia"
- [ ] Honorários: entrada, parcelas, êxito e sucumbência

### 8. IA
- [ ] Termo e autorização do cliente; sem autorização, a IA não roda
- [ ] Ler a publicação, explicar o andamento e escrever o aviso
- [ ] Achar falhas, prever a outra parte, preparar audiência, rascunhar peça

### 9. Eproc
Só acontece se um tribunal aceitar o app. A primeira versão não depende dela.
- [ ] Consulta de processos e andamentos no primeiro tribunal
- [ ] Intimações pendentes, sem dar ciência
- [ ] Outros tribunais com Eproc
- [ ] Estudo de peticionamento pelo app

### 10. Uso real
- [ ] Piloto com a advogada, em paralelo ao controle de prazos que ela já usa
- [ ] Privacidade, termos, cópias de segurança e plano de incidentes
- [ ] Equipe: associado, estagiário e secretária

## Decisões

| Data | Decisão | Motivo |
| --- | --- | --- |
| 28/12/2026 | Ordem: apresentação, demonstração, produto | Igual aos apps de professores e dentistas; a advogada valida antes de haver servidor |
| 28/12/2026 | Mesma base técnica do app-professores: Go, Postgres com isolamento por linha, telas em HTML e JavaScript sem build | Login, isolamento, cópias e CI já existem e estão testados |
| 28/12/2026 | O motor desconta sozinho só os feriados nacionais. Carnaval, Semana Santa, Corpus Christi e os da Justiça Federal geram aviso, e o advogado cadastra | Variam por tribunal. Sem o cadastro, a data sai antes da certa, nunca depois |
| 28/12/2026 | Publicação que cai no recesso: a conta começa em 21/01 (proposta, a validar) | Das duas leituras possíveis, é a que dá a data mais cedo |
| 28/12/2026 | A primeira parte da demonstração só conta prazo do processo civil | Os artigos do penal e do trabalhista ainda não foram lidos na fonte |
| 28/12/2026 | A apresentação não promete o Eproc nem mostra depoimentos ou números de uso | A integração é incerta e o app ainda não tem usuários |
| 28/12/2026 | DJEN antes do Eproc | Uma consulta só alcança vários tribunais, e é da publicação no DJEN que o prazo do advogado costuma contar |
| 28/12/2026 | Servidor no Brasil | A API do DJEN recusa acesso de fora do país |
| 28/12/2026 | A primeira versão não depende do Eproc | Não achamos tribunal que diga aceitar app privado; TJMG fala em ente público e TRF1 recusa pessoa física |
| 28/12/2026 | IA só com autorização registrada do cliente (proposta, a validar) | A recomendação da OAB pede termo escrito e assinado |
| 28/12/2026 | DataJud fora do plano | O termo de uso proíbe exploração comercial |
| 28/12/2026 | Sem robô que entra no Eproc com a senha do advogado | A verificação em duas etapas barra, a senha vira risco e alguns tribunais têm regras para acesso automatizado |
| 28/12/2026 | "Criar uma aba", do vídeo, fica fora | Mesma escolha do app-dentista |
