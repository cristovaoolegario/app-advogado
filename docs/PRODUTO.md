# Produto

## Para quem

Advogado que trabalha sozinho ou com até umas cinco pessoas, com processos em mais de um tribunal. Hoje ele controla prazo em agenda ou planilha e responde "e o meu processo?" no WhatsApp.

## Funcionalidades

**v1** é a primeira versão que a advogada pode usar de verdade. As outras vêm depois.

### Hoje
| Funcionalidade | Versão |
| --- | --- |
| Publicações por conferir | v1 |
| Próximos dias: prazos, audiências e tarefas em uma lista só | v1 |
| Clientes sem notícia há mais de 30 dias (número ajustável) | v1 |
| Honorários atrasados | v1 |
| Faixa do recesso, com quantos prazos passam por ele | v1 |
| Aviso quando a busca de publicações falhou | v1 |

### Publicações e prazos
| Funcionalidade | Versão |
| --- | --- |
| Colar uma publicação | v1 |
| Buscar no DJEN todo dia, pela OAB | v1 |
| Ligar a publicação ao caso pelo número do processo | v1 |
| Mostrar o texto original ao lado da leitura | v1 |
| Contar o prazo dia a dia no calendário e dizer por que cada dia não conta | v1 |
| Data sugerida para fazer, com folga antes do último dia | v1 |
| Lembretes por e-mail | v1 |
| Buscar no Eproc | Depois da v1 |
| Calendário do celular (Google, Apple) | Depois da v1 |

### Casos e clientes
| Funcionalidade | Versão |
| --- | --- |
| Resumo do caso, partes, vara e fase | v1 |
| Andamentos em português claro, a partir das publicações | v1 |
| Documentos que faltam e mensagem para pedir | v1 |
| Tarefas e audiências | v1 |
| Contar um atendimento e o app montar o caso | v1 |
| Guardar arquivos | Depois da v1 |
| Área do cliente | Não planejado |

Como os cadastros funcionam na demonstração:
- **Caso:** só o cliente e o assunto são obrigatórios. O número do processo tem 20 algarismos e não pode estar em dois casos. O app não confere os dígitos verificadores.
- **Tarefa e audiência:** a audiência pede hora e avisa se já há outra no mesmo dia e hora.
- **Prazo:** contado a partir do Diário, com o calendário e os feriados do foro, ou com o último dia escrito à mão.
- **Avisos:** data que já passou e, em prazo ou audiência, dia sem expediente. Nenhum impede salvar.
- **Cliente que nunca foi avisado:** entra em "sem notícia" 30 dias depois de o caso ser criado.

Como contar um atendimento funciona na demonstração:
- A pessoa escreve ou dita, pelo microfone do teclado, o que o cliente contou. O app não grava áudio.
- **Com a autorização do cliente marcada:** o app sugere os dados do caso, tarefas, documentos que faltam e o que ainda perguntar. As respostas são prontas e só existem para os dois exemplos; nenhuma IA é usada.
- **Sem a autorização, ou com outro texto:** a mesma tela abre vazia, com o texto ao lado e o motivo escrito.
- A conferência mostra o texto original, os trechos que sustentam a sugestão e como ele iria para a IA, sem os nomes.
- Só entra o que ficou marcado, e nada é criado antes de "Conferi, pode criar". Até lá, os campos e as marcas ficam guardados nesta aba.
- O app lembra que não conta prescrição nem decadência e avisa quando o cliente já tem um caso.
- Mudar o texto ou a autorização desfaz a sugestão e o que foi ajustado nela.

### Aviso ao cliente
| Funcionalidade | Versão |
| --- | --- |
| Escrever a mensagem a partir do que mudou | v1 |
| Abrir no WhatsApp ou copiar; marcar como avisado | v1 |
| Enviar sozinho | Não: o advogado sempre envia |

### Honorários
| Funcionalidade | Versão |
| --- | --- |
| Entrada e parcelas: atrasado, a vencer, recebido | v1 |
| Êxito e sucumbência | v1 |
| Custas adiantadas para reembolso | Depois da v1 |
| Boleto e Pix | Depois da v1 |

Como funciona na demonstração:
- "A vencer" é só o que vence no mês. O que vence depois aparece em "Nos próximos meses".
- Parcelas vencem no mesmo dia de cada mês; se o mês é mais curto, no último dia dele. O dia não muda por cair em fim de semana.
- Marcar como recebido usa a data de hoje e pode ser desfeito.
- Cobrar abre uma mensagem para rever e enviar. Não conta como notícia ao cliente.
- Êxito guarda só a porcentagem. Sucumbência não tem valor, porque quem fixa é o juiz.

### Ajuda da IA no caso
| Funcionalidade | Versão |
| --- | --- |
| Próximo passo | v1 |
| Achar falhas | Depois da v1 |
| O que a outra parte vai dizer | Depois da v1 |
| Preparar a audiência | Depois da v1 |
| Rascunhar uma peça | Depois da v1 |
| Termo de uso de IA e autorização do cliente | v1 |

A IA não cita jurisprudência na primeira versão, porque pode inventar julgados. Antes de enviar texto à IA, o app troca nomes e documentos por códigos. O escritório pode desligar a IA e continuar usando o resto.

### O que a OAB recomenda sobre IA

Lido em 28/12/2026 no [texto aprovado em 11/11/2024](https://s.oab.org.br/arquivos/2024/11/80a03f8d-e4cb-4bac-a3ea-357009f77d3f.pdf). É uma recomendação. O efeito no app é proposta nossa, a validar.

| A recomendação | No app |
| --- | --- |
| Antes de usar IA, o advogado formaliza isso por escrito, e o cliente autoriza com assinatura (4.1.1, 4.2.1 e 4.3.1) | O app gera o termo, e o advogado registra a assinatura. Sem ela, a IA fica desligada naquele cliente |
| Se o cliente não quiser, o advogado respeita (4.3.2) | Tudo funciona sem IA, com mais digitação |
| O termo fica arquivado até o fim do serviço (4.3.3) | O caso guarda a data e onde o termo está |
| Cuidado com dados que identifiquem o cliente (2.1) | Nomes e documentos viram códigos antes do envio |
| O fornecedor protege os dados e permite não usá-los em treinamento (2.2) | Só contratar fornecedor que garanta isso por escrito |
| O advogado revisa tudo o que vai ao tribunal (3.7) | Nada sai do app sem revisão |
| A comunicação com o cliente não pode ser só conteúdo de IA (4.3) | A mensagem é um rascunho; o advogado lê, ajusta e envia |

## Regras de prazo

Proposta para a primeira versão. **Tudo aqui depende da validação da advogada.**

| Regra | Fonte |
| --- | --- |
| A publicação é o primeiro dia útil depois da disponibilização no Diário | CPC, art. 224, § 2º |
| A contagem começa no primeiro dia útil depois da publicação | CPC, art. 224, § 3º |
| No processo civil, só contam dias úteis | CPC, art. 219 |
| De 20/12 a 20/01, inclusive, o prazo fica suspenso | CPC, art. 220 |
| No trabalhista, dias úteis e a mesma suspensão | CLT, arts. 775 e 775-A |
| No penal, dias corridos; suspensão com exceções: réu preso, Lei Maria da Penha e medidas urgentes | CPP, arts. 798 e 798-A |
| Prazo em dobro é marcado à mão. O dobro por advogados de escritórios diferentes não vale em autos eletrônicos | CPC, arts. 180, 183, 186 e 229, § 2º |
| Se o sistema do tribunal ficou fora do ar no primeiro ou no último dia, esse dia passa para o próximo dia útil; o advogado marca à mão | CPC, art. 224, § 1º |
| Intimação no DJEN e também por outro meio: vale a data do DJEN, quando a lei não exige intimação pessoal | Resolução CNJ 455/2022, art. 11, § 3º |
| Feriados nacionais, descontados sozinhos: 1/1, 21/4, 1/5, 7/9, 12/10, 2/11, 15/11, 20/11 e 25/12 | [Lei 10.607/2002](https://www2.camara.leg.br/legin/fed/lei/2002/lei-10607-19-dezembro-2002-473572-publicacaooriginal-1-pl.html), [Lei 6.802/1980](https://www2.camara.leg.br/legin/fed/lei/1980-1987/lei-6802-30-junho-1980-357065-publicacaooriginal-1-pl.html) e [Lei 14.759/2023](https://www2.camara.leg.br/legin/fed/lei/2023/lei-14759-21-dezembro-2023-795091-publicacaooriginal-170522-pl.html) |
| Feriados estaduais, municipais e do tribunal: por cadastro | A definir de onde vêm |
| Carnaval, Quarta-feira de Cinzas, Semana Santa, Corpus Christi, 11/8, 1/11 e 8/12 não são descontados sozinhos: o app avisa quando um deles entra na conta | Vários são feriado só na Justiça Federal ([Lei 5.010/1966, art. 62, no calendário do TRF4](https://www.trf4.jus.br/trf4/controlador.php?acao=calendario_feriados_listar&selOrgao=1)) |
| Publicação que cai entre 20/12 e 20/01: fica nesse dia, e a conta começa no primeiro dia útil depois de 20/01 | Leitura nossa dos arts. 220 e 224; pergunta 19 em [VALIDACAO.md](VALIDACAO.md) |
| Data com folga: dois dias úteis antes do último. A tarefa de escrever fica dois dias úteis antes dela | Sugestão nossa; pergunta 8 |

Conferidos no texto oficial em 28/12/2026: CPC, [arts. 219, 220, 224 e 229](https://www2.camara.leg.br/legin/fed/lei/2015/lei-13105-16-marco-2015-780273-publicacaooriginal-146341-pl.html), CLT, [art. 775](https://www2.camara.leg.br/legin/fed/lei/2017/lei-13467-13-julho-2017-785204-publicacaooriginal-153369-pl.html), e a Resolução 455. Os da CLT 775-A, do CPP e os outros do CPC ainda precisam ser lidos na fonte.

Fora da primeira versão: citação pelo Domicílio Judicial Eletrônico, intimação pessoal pelo sistema, prescrição e decadência. Nesses casos o advogado digita a data final.

### O que já está programado

`site/public/demo/prazo.js` conta prazos do processo civil em dias úteis, de 1 a 180 dias, com as regras acima. Ficam para depois: dias corridos, trabalhista, penal, prazo em dobro e sistema fora do ar.

### Colar uma publicação

`site/public/demo/leitura.js` procura no texto, sem IA:

| O quê | Como | Na dúvida |
| --- | --- | --- |
| Processo | Os 20 números, com ou sem pontuação, comparados com os casos | Sem caso, ou com mais de um: a pessoa escolhe |
| Data do Diário | A data que vem depois de "disponibilizado" ou "disponibilização" | Em branco. A data de "publicado" nunca é usada |
| Prazo | "15 dias", "15 (quinze) dias", "quinze dias", quando o texto fala em prazo | Em branco se houver dois prazos diferentes, se passar de 180 dias ou se o número puder ser outra coisa |

O texto original aparece inteiro na conferência, com os prazos marcados. O app avisa quando o texto fala em dias corridos, em horas ou em dobro, quando a data do texto é outra e quando a publicação parece repetida. A pessoa escreve o que precisa fazer, confere e salva, ou guarda no caso sem prazo.

### Casos de teste

1. Exemplo nosso, a validar: disponibilizado em 15/12/2026, 10 dias úteis. Publicação em 16/12; contam 17 e 18/12, 21, 22, 25, 26, 27, 28 e 29/01 e 01/02. Último dia: **01/02/2027**. É o exemplo da apresentação: se a regra mudar na validação, a página muda junto.
2. Exemplo do TJSP, no [Infoeproc 130](https://www.tjsp.jus.br/Download/EPROC/InfoEproc/Infoeproc130.pdf): disponibilizado em 30/01/2026, publicado em 02/02, 15 dias úteis, sem contar 16 e 17/02 (Carnaval). Último dia: **25/02/2026**.

Os dois estão nos testes, com feriados, recesso e uma conferência de todos os dias de 2026 e 2027 por uma segunda conta.

## Telas

Cada uma terá versão de celular e de computador. "Desenhada" quer dizer que já está no canvas de Design, que é privado. Na demonstração já funcionam Hoje, Publicações, Conferir, Colar publicação, Prazos, Casos, Caso, Avisar, Honorários, Novo honorário, Cobrar, Conexões, Mais, Contar um atendimento e os cadastros de caso, prazo, tarefa e audiência, sem os botões do que ainda não existe; ligar uma publicação a um caso é feito na própria tela de Publicações.

| Tela | O que se faz nela | Desenhada |
| --- | --- | --- |
| Hoje | Ver o que é urgente e começar por ali | Celular e computador |
| Publicações | Ver o que chegou, de onde veio e o que falta conferir | Celular |
| Conferir publicação | Comparar com o original, ajustar o prazo e salvar | Celular e computador |
| Prazos | Ver tudo por ordem de urgência | Celular |
| Casos | Achar um caso | Celular |
| Caso | Fatos, andamentos, prazos, documentos, honorários | Celular e computador |
| Avisar o cliente | Rever a mensagem e enviar | Celular |
| Achar falhas | Ler os pontos fracos e virar tarefa | Celular |
| Honorários | Ver quem deve e quem pagou | Celular |
| Conexões | Ligar DJEN e Eproc e ver se estão funcionando | Celular e computador |
| Mais | No celular, chegar a Honorários, Conexões e Ajustes | Programada, sem passar pelo canvas; falta Ajustes |
| Colar publicação | Colar o texto quando a busca não trouxe | Programada, sem passar pelo canvas |
| Contar um atendimento | Escrever ou ditar, conferir e virar caso | Programada, sem passar pelo canvas |
| Novo caso e editar caso | Cadastro à mão | Programada, sem passar pelo canvas |
| Novo prazo, tarefa ou audiência | Cadastro à mão | Programada, sem passar pelo canvas |
| Publicação sem caso | Ligar a um caso, criar um ou descartar | Programada dentro de Publicações |
| Novo honorário | Entrada, parcelas, êxito ou sucumbência | Programada, sem passar pelo canvas |
| Cobrar honorário | Rever a mensagem e enviar | Programada, igual a Avisar o cliente |
| Receber honorário | Dia do pagamento e pagamento em parte | Não; marcar como recebido hoje já funciona |
| Preparar audiência, outra parte, rascunhar peça | Ajuda da IA | Não |
| Autorização do cliente para IA | Gerar o termo e registrar a assinatura | Não |
| Calendário forense | Feriados e suspensões do tribunal | Não |
| Ajustes, equipe e o que cada um vê | Escritório | Não |
| Entrar, primeiro acesso e telas vazias | Começar a usar | Não |
| Sem internet, busca que falhou, erro ao salvar | Não perder nada | Não |
| Privacidade e termos | Textos legais | Não |
| Apresentação | Entender o que o app faz | Programada, sem passar pelo canvas |
| Passeio da demonstração | Experimentar o app no site | Não |
