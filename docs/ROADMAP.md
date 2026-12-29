# Roadmap

Atualizado em 28/12/2026. Toda mudança no código atualiza esta página no mesmo PR.

## Agora

- Planejamento em validação: funcionalidades, telas e perguntas em [VALIDACAO.md](VALIDACAO.md).
- Apresentação no ar: https://cristovaoolegario.github.io/app-advogado/.
- Demonstração em `/demo/`: da publicação ao aviso ao cliente (PR 3), honorários, conexões e colar uma publicação (PR 4), cadastros à mão (PR 5), contar um atendimento (PR 6). A apresentação ainda não leva até ela e os buscadores são avisados para não a listar; isso muda quando o passeio guiado estiver pronto.
- A seguir na demonstração: ajuda da IA com respostas prontas, pedir um documento e o passeio guiado.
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
- [x] Honorários: atrasado, a vencer, recebido, novo, cobrar, êxito e sucumbência (PR 4)
- [x] Conexões, com a busca que falhou à vista, e a tela Mais no celular (PR 4)
- [x] Colar uma publicação: o app acha processo, data e prazo no texto, e a pessoa confere (PR 4)
- [x] Cadastro à mão: criar e editar caso, prazo, tarefa e audiência; apagar os três últimos (PR 5)
- [x] Criar um caso a partir da publicação que chegou sem caso (PR 5)
- [x] Contar um atendimento e virar caso, com resposta pronta e também à mão (PR 6)
- [x] Perguntas ao cliente no caso, para marcar quando ele responder (PR 6)
- [ ] Ajuda da IA no caso, com respostas prontas
- [ ] Pedir ao cliente o documento que falta, a partir do caso
- [ ] Passeio guiado e entrada pela apresentação
- [ ] Prazos do trabalhista e do penal, depois de lidos os artigos que faltam
- [ ] Validação da advogada usando a demonstração

### 4. Base do produto
- [ ] Login por link e Google, escritório e isolamento de dados, a partir do app-professores
- [ ] Clientes, casos, tarefas, audiências, documentos pendentes e a mensagem para pedi-los
- [ ] Cadastro à mão de casos, prazos, tarefas e audiências
- [ ] Documentos e perguntas do caso: acrescentar, editar e tirar depois que o caso existe
- [ ] Escrever a resposta de cada pergunta ao cliente
- [ ] Contar outro atendimento em um caso que já existe
- [ ] Encerrar, reabrir e apagar um caso
- [ ] Não perder o que foi digitado ao sair de um cadastro sem salvar
- [ ] Ver o que já foi concluído e reabrir
- [ ] Ajustes: dias sem notícia, folga do prazo, dados do escritório
- [ ] Primeiro acesso, telas vazias, sem internet e erro ao salvar

### 5. Prazos
- [ ] Motor de prazos no servidor, com calendário por tribunal e comarca
- [ ] Trabalhista, penal, dias corridos, prazo em dobro e sistema do tribunal fora do ar
- [ ] Recontar os outros prazos do caso quando entra um feriado do foro
- [ ] Rever a mensagem ao cliente quando um prazo é apagado
- [ ] Hoje, Prazos, faixa do recesso e lembretes por e-mail

### 6. Publicações
- [ ] Colar uma publicação
- [ ] Ligar ao caso pelo número do processo; publicação sem caso e publicação repetida
- [ ] Busca diária no DJEN pelo número da OAB
- [ ] Aviso quando a busca falha ou atrasa

### 7. Cliente e dinheiro
- [ ] Avisar o cliente e "clientes sem notícia"
- [ ] Honorários: entrada, parcelas, êxito e sucumbência
- [ ] Editar e apagar um honorário, escolher o dia em que o cliente pagou, pagamento em parte e o valor do êxito no fim do processo

### 8. IA
- [ ] Termo e autorização do cliente; sem autorização, a IA não roda
- [ ] Contar um atendimento e o app montar o caso
- [ ] Trocar nomes e documentos por códigos antes do envio, sem deixar escapar nenhum
- [ ] Decidir se o app terá ditado próprio: no do teclado, a voz pode ir para o fabricante do aparelho
- [ ] Próximo passo do caso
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

### Depois da primeira versão
- [ ] Guardar arquivos no caso
- [ ] Calendário do celular (Google, Apple)
- [ ] Custas adiantadas para reembolso
- [ ] Boleto e Pix

## Decisões

| Data | Decisão | Motivo |
| --- | --- | --- |
| 28/12/2026 | Ordem: apresentação, demonstração, produto | Igual aos apps de professores e dentistas; a advogada valida antes de haver servidor |
| 28/12/2026 | Mesma base técnica do app-professores: Go, Postgres com isolamento por linha, telas em HTML e JavaScript sem build | Login, isolamento, cópias e CI já existem e estão testados |
| 28/12/2026 | O motor desconta sozinho só os feriados nacionais. Carnaval, Semana Santa, Corpus Christi e os da Justiça Federal geram aviso, e o advogado cadastra | Variam por tribunal. Sem o cadastro, a data sai antes da certa, nunca depois |
| 28/12/2026 | Publicação que cai no recesso: a conta começa em 21/01 (proposta, a validar) | Das duas leituras possíveis, é a que dá a data mais cedo |
| 28/12/2026 | A primeira parte da demonstração só conta prazo do processo civil | Os artigos do penal e do trabalhista ainda não foram lidos na fonte |
| 28/12/2026 | No atendimento, a IA só lê o texto se o advogado marcar que o cliente autorizou por escrito. Sem isso, o caso é preenchido à mão, na mesma tela | A recomendação da OAB pede autorização, e o app tem de servir sem IA |
| 28/12/2026 | Na demonstração, texto que não é de um dos exemplos não recebe sugestão, e a tela diz por quê | Uma resposta pronta que não combina com o texto pareceria leitura errada da IA |
| 28/12/2026 | O texto do atendimento fica guardado no caso | É o original com que a sugestão foi comparada |
| 28/12/2026 | O prazo cadastrado à mão pode ser contado pelo motor ou ter o último dia escrito pelo advogado. O escrito fica marcado como "data escrita por você" | O motor só conta o processo civil, e a pessoa precisa saber o que o app calculou e o que não calculou |
| 28/12/2026 | Mudar a data de um prazo corrige também o andamento, a publicação e a mensagem ao cliente | Uma data velha na mensagem é pior do que nenhuma |
| 28/12/2026 | Data em fim de semana, feriado, recesso ou já passada gera aviso e não impede salvar | Quem decide é o advogado |
| 28/12/2026 | Ao colar, o app acha o prazo por padrões do texto, sem IA. Com dois prazos diferentes, ou nenhum claro, deixa em branco | Prazo sugerido errado é pior do que campo vazio |
| 28/12/2026 | O app só usa a data que vem depois de "disponibilizado", nunca a de "publicado" | São dias diferentes, e trocar um pelo outro empurra o último dia para depois |
| 28/12/2026 | Cobrar honorário não conta como notícia ao cliente | Quem recebeu só a cobrança continua sem saber do processo |
| 28/12/2026 | Na demonstração, Conexões diz que nenhuma busca é real e que o Eproc depende de um tribunal aceitar. "Escolher tribunal", do desenho, virou "Colar uma publicação" | Não prometer uma integração que pode não existir |
| 28/12/2026 | A apresentação não promete o Eproc nem mostra depoimentos ou números de uso | A integração é incerta e o app ainda não tem usuários |
| 28/12/2026 | DJEN antes do Eproc | Uma consulta só alcança vários tribunais, e é da publicação no DJEN que o prazo do advogado costuma contar |
| 28/12/2026 | Servidor no Brasil | A API do DJEN recusa acesso de fora do país |
| 28/12/2026 | A primeira versão não depende do Eproc | Não achamos tribunal que diga aceitar app privado; TJMG fala em ente público e TRF1 recusa pessoa física |
| 28/12/2026 | IA só com autorização registrada do cliente (proposta, a validar) | A recomendação da OAB pede termo escrito e assinado |
| 28/12/2026 | DataJud fora do plano | O termo de uso proíbe exploração comercial |
| 28/12/2026 | Sem robô que entra no Eproc com a senha do advogado | A verificação em duas etapas barra, a senha vira risco e alguns tribunais têm regras para acesso automatizado |
| 28/12/2026 | "Criar uma aba", do vídeo, fica fora | Mesma escolha do app-dentista |
