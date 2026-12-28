# Integrações com a Justiça

Objetivo: o advogado não precisar abrir cada sistema todo dia, e nenhum prazo depender de alguém lembrar de olhar.

**Estado em 28/12/2026: nenhuma integração funciona ainda.** Cada item diz se foi lido na fonte oficial ou se veio de terceiros.

## Ordem

| Ordem | Fonte | Para quê | Situação |
| --- | --- | --- | --- |
| 1 | Texto colado | Funciona com qualquer tribunal, desde o primeiro dia | Não depende de ninguém |
| 2 | DJEN (Comunica, do CNJ) | Publicações pelo número da OAB, de vários tribunais | A API bloqueia acesso de fora do Brasil; falta testar de dentro |
| 3 | Eproc, por MNI | Processo, documentos e intimações pendentes | Incerto: não achamos tribunal que diga aceitar app privado |
| Fora | DataJud (CNJ) | Andamentos pelo número do processo | O termo de uso proíbe uso comercial |

## DJEN

Lido na fonte:
- É o meio de intimação dos advogados. Traz despachos, decisões, dispositivo das sentenças, ementa dos acórdãos e as intimações que não exigem vista ou intimação pessoal. [Resolução CNJ 455/2022, art. 13](https://atos.cnj.jus.br/files/compilado18070620250603683f39ca8ca16.pdf)
- Quando a lei não exige intimação pessoal, o prazo conta da publicação no DJEN. Intimação por outro meio, ao mesmo tempo, tem "valor meramente informacional". (Resolução 455, art. 11, § 3º, redação da Resolução 569/2024)
- A publicação tem de trazer tribunal, órgão julgador, número do processo, nomes das partes e dos advogados e números da OAB. (Resolução 455, art. 12, § 1º)
- O Domicílio Judicial Eletrônico fica para citações e comunicações pessoais. Nele, acessar o conteúdo, inclusive por API, abre o prazo. Fora as citações, sem acesso em 10 dias corridos a intimação vale assim mesmo. (Resolução 455, arts. 18 e 20)

Testado em 28/12/2026: `comunicaapi.pje.jus.br` responde 403 para duas conexões de fora do Brasil, com a mensagem de que o acesso é bloqueado por país. **O servidor do app precisa ficar no Brasil.** Fora do país, o desenvolvimento usa respostas inventadas.

Dito por terceiros, a confirmar no teste ([guia do Chat Jurídico](https://chatjuridico.com.br/api-do-djen-consulta-oficial-cnj/), [FarolJuris](https://github.com/samuelsonbrito/FarolJuris)):
- Consulta em `GET /api/v1/comunicacao`, sem chave nem cadastro, com `numeroOab`, `ufOab`, `siglaTribunal`, `dataDisponibilizacaoInicio`, `dataDisponibilizacaoFim`, `pagina` e `itensPorPagina`. Datas em `aaaa-mm-dd`.
- **O filtro de OAB é exato.** O mesmo advogado pode estar como `123456`, `123456-O` ou `123456-A`, e buscar só uma forma perde publicações.
- **Acima de 50 itens por página, a lista pode vir vazia com o total preenchido.** Parece que não houve publicação. O app compara o total com o que recebeu.
- Há limite de consultas, sem número publicado. Em excesso, a API pode responder 429 ou 500.
- Há um ambiente de homologação em `hcomunicaapi.cnj.jus.br`.

Falta:
- [ ] Testar de uma conexão no Brasil: filtros, limites e formato da resposta
- [ ] Achar o termo de uso. Não encontramos nenhum, nem a favor nem contra uso comercial. Se não houver, perguntar ao CNJ antes de cobrar pelo app
- [ ] Medir por duas semanas se ela traz tudo o que a advogada recebe

### Como a busca diária deve funcionar

- Busca vários dias para trás, e não só hoje, para cobrir atraso e falha do dia anterior. Datas no horário de Brasília.
- Testa as variações do número da OAB e confere número e UF na resposta. Nunca casa pelo nome.
- Lê todas as páginas, com pausa entre as consultas, e tenta de novo quando a API falha.
- Só diz "nenhuma publicação" quando a busca terminou e o total recebido bate com o informado.
- Guarda cada publicação uma vez, mesmo que venha em duas buscas.

## Eproc

Não há um Eproc só: cada tribunal tem o seu, com endereço, versão e regras de acesso próprios. Por isso começamos por um tribunal, o que a advogada mais usa.

O caminho oficial é o **MNI** (Modelo Nacional de Interoperabilidade), um serviço SOAP.

| O que queremos | Operação do MNI | Quando |
| --- | --- | --- |
| Ver processo e andamentos | `consultarProcesso` | Etapa 9 |
| Ver intimações pendentes | `consultarAvisosPendentes` | Etapa 9 |
| Ler o teor de uma intimação | `consultarTeorComunicacao` | Só com toque explícito: no PJe, registra a ciência na hora |
| Peticionar | `entregarManifestacaoProcessual` | Estudo; exige certificado digital e responsabilidade do advogado |

Lido na fonte. Mostra como os tribunais tratam o pedido, mas nenhum item responde se um app privado entra no Eproc:
- **CNJ:** pede aos tribunais o MNI 2.2.2 com as três operações de consulta acima. A chamada leva `idConsultante` e `senhaConsultante`. [CNJ](https://www.cnj.jus.br/integracao-para-os-tribunais/)
- **TJMG, Eproc:** a integração é por MNI, e o "ente público" interessado envia ofício à Presidência. A página não fala de escritórios nem de empresas. [TJMG](https://www.tjmg.jus.br/portal-tjmg/perguntas-frequentes/havera-integracao-do-eproc-com-os-sistemas-dos-entes-externos-mpmg-dpmg-pcmg-age-pgm.htm)
- **TRF1, PJe:** ofício à Presidência, liberação pelo IP fixo da entidade e nenhuma pessoa física. [TRF1](https://trf1.jus.br/trf1/conteudo/NUGTI/MNI_Orienta%C3%A7%C3%B5es.pdf)
- **TJMA, PJe:** pedido formal, autorização da Presidência e senha de consulta própria. Segredo de justiça só abre para representante vinculado aos autos. [TJMA](https://www.tjma.jus.br/midia/tecnologia/pagina/hotsite/509869/acesso-automatizado)

Dito por terceiros:
- No PJe, `consultarTeorComunicacao` registra ciência quando o expediente está pendente. A senha vai em toda chamada, então não pode aparecer em registro de erro. [TecJustiça](https://tecjustica.substack.com/p/como-conectar-seu-codigo-aos-autos)
- O TJSC integra sistemas externos ao eproc por MNI, com pedido por formulário no Portal de Serviços. A página bloqueia leitura automática. [TJSC](https://www.tjsc.jus.br/web/processo-eletronico-eproc/suporte-advogados)
- O eproc exige código de seis dígitos de um aplicativo autenticador. [Manual do TJSP](https://www.tjsp.jus.br/download/EPROC/ManuaisPublicoExterno/1-1_-_EPROC_ADVOGADO_EXTERNO_-_Primeiros_passos_no_sistema_eproc_01-08-25.pdf)

Perguntar ao tribunal escolhido:
- [ ] Um software privado pode ser credenciado, ou só órgãos públicos?
- [ ] A credencial é do app, do escritório ou do advogado? Se for a senha do próprio advogado, a regra de não guardar senha precisa ser decidida de novo, com a advogada
- [ ] Endereço do WSDL, ambiente de testes, versão, IP fixo e limite de consultas
- [ ] Quais operações dão ciência

**Se o tribunal não der acesso, que é o mais provável pelo que lemos:** o DJEN cobre as publicações, e do Eproc fica só um atalho para abrir o processo. Agregadores pagos, como Judit e Escavador, são o plano B, porque têm custo e passam dados de clientes por outra empresa. A primeira versão não depende do Eproc.

## DataJud: fora do plano

O [termo de uso](https://formularios.cnj.jus.br/wp-content/uploads/2023/11/Termos-de-uso-api-publica-V1.2.pdf) (versão 1.2) diz que a API é para fins "não comerciais" (item 3.3) e proíbe "explorar comercialmente a API ou qualquer informação derivada dela" (item 3.8). Só volta ao plano com autorização por escrito do CNJ.

## Como o app se protege

- Cada conexão mostra a hora da última busca que deu certo.
- Busca que falha gera aviso em Hoje e e-mail no mesmo dia.
- A mesma publicação vinda de duas fontes aparece uma vez só.
- Processo em segredo de justiça não vai para a IA sem o advogado mandar.
