// O escritório inventado. {trato} e {fim} são trocados quando a mensagem é escrita.
// Nenhum nome, processo ou texto daqui é real.
export const casos = {
  antonio: {
    nome: 'Antônio Ferraz', trato: 'seu Antônio', acao: 'Aposentadoria especial', contra: 'o INSS', situacao: 'Falta o PPP.',
    resumo: 'Antônio, 58 anos, trabalhou 27 anos em metalúrgicas, exposto a ruído. O INSS negou a aposentadoria especial por falta de documento de uma das empresas.',
    processo: '5001234-00.2026.0.00.0000', orgao: 'Justiça Federal, 2ª Vara', ultimoAviso: '2026-11-05',
    andamentos: [['2026-11-05', 'O INSS respondeu', 'Diz que o ruído de 1998 a 2006 não foi comprovado.'], ['2026-09-02', 'Processo aberto', 'Pedido de aposentadoria especial.']],
    documentos: [{ nome: 'CNIS', nota: 'Recebido em 20/08', feito: true }, { nome: 'Carteiras de trabalho', nota: 'Recebidas em 20/08', feito: true }, { nome: 'PPP da Metalúrgica Aurora' }],
    noticia: 'Oi, {trato}! Chegou uma publicação nova no seu processo. Estou conferindo e já explico o que o juiz pediu.',
  },
  claudia: {
    nome: 'Cláudia Reis', trato: 'Cláudia', acao: 'Divórcio', contra: 'Marcos Reis', situacao: 'Segredo de justiça. Aguardando decisão.',
    resumo: 'Divórcio com partilha de um apartamento. As partes já concordaram sobre a guarda dos filhos. Falta a decisão sobre o imóvel.',
    processo: '1002345-00.2026.0.00.0000', orgao: 'Justiça Estadual, 1ª Vara de Família', ultimoAviso: '2026-11-13',
    andamentos: [['2026-11-12', 'Processo com o juiz', 'Pronto para decisão sobre o apartamento.']], documentos: [],
    noticia: 'Oi, {trato}! Seu processo continua com o juiz, esperando a decisão. Você não precisa fazer nada agora. Assim que sair, eu aviso.',
  },
  joana: {
    nome: 'Joana Meireles', trato: 'Joana', acao: 'Horas extras', contra: 'o Mercado Bom Dia', situacao: 'Audiência marcada.',
    resumo: 'Joana foi caixa por seis anos e fazia o fechamento depois do horário. A colega Sandra pode confirmar.',
    processo: '0003456-00.2026.0.00.0000', orgao: 'Justiça do Trabalho, 3ª Vara', ultimoAviso: '2026-12-01',
    andamentos: [['2026-12-01', 'Audiência marcada', 'Dia 27/01, às 14:30.']], documentos: [{ nome: 'Cartões de ponto', nota: 'Recebidos em 10/09', feito: true }],
    noticia: 'Oi, {trato}! Sua audiência está marcada para 27 de janeiro, às 14:30. Perto da data eu explico como vai ser.',
  },
  padaria: {
    nome: 'Padaria Sol Nascente', trato: 'pessoal', acao: 'Cobrança de fornecedor', contra: 'o Moinho Santa Rita', situacao: 'Em recurso.',
    resumo: 'O fornecedor cobrou farinha que não foi entregue. A padaria ganhou, e ele recorreu.',
    processo: '1004567-00.2025.0.00.0000', orgao: 'Justiça Estadual, 4ª Vara Cível', ultimoAviso: '2026-11-30',
    andamentos: [['2026-11-27', 'O fornecedor recorreu', 'Prazo para responder ao recurso até 21/01.']], documentos: [],
    noticia: 'Oi, {trato}! O fornecedor recorreu da decisão. Vou responder ao recurso até 21 de janeiro. Vocês não precisam fazer nada agora.',
  },
  renato: {
    nome: 'Renato Dias', trato: 'Renato', acao: 'Nome negativado', contra: 'o Banco Horizonte', situacao: 'Falta a réplica.',
    resumo: 'O banco negativou Renato por uma dívida que ele já tinha pago. Há comprovante.',
    processo: '1005678-00.2026.0.00.0000', orgao: 'Justiça Estadual, 2ª Vara Cível', ultimoAviso: '2026-12-03',
    andamentos: [['2026-11-26', 'O banco respondeu', 'Prazo para a réplica até 18/12.']], documentos: [{ nome: 'Comprovante de pagamento', nota: 'Recebido em 02/10', feito: true }],
    noticia: 'Oi, {trato}! O banco respondeu ao processo. Vou escrever a nossa resposta até 18 de dezembro. Você não precisa fazer nada agora.',
  },
};

// `quando` da tarefa: 'logo' é amanhã; 'preparo' é dois dias úteis antes da data com folga.
export const publicacoes = [
  {
    id: 'ppp', caso: 'antonio', diario: '2026-12-15', orgao: 'Justiça Federal', estado: 'conferir', dias: 10,
    texto: ['Intime-se a parte autora para que, ', 'no prazo de 10 (dez) dias', ', junte aos autos o Perfil Profissiográfico Previdenciário (PPP) da empresa Metalúrgica Aurora, referente ao período de 1998 a 2006, sob pena de julgamento no estado em que se encontra o processo.'],
    resumo: 'O juiz pediu o PPP da Metalúrgica Aurora em 10 dias.', prazo: 'Juntar o PPP',
    leitura: 'O juiz precisa do documento que mostra as condições de trabalho do Antônio de 1998 a 2006. Sem ele, decide com o que já está no processo.',
    tarefas: [['Pedir o PPP à Metalúrgica Aurora', 'logo'], ['Perguntar ao Antônio se ele tem cópia', 'logo'], ['Escrever a petição de juntada', 'preparo']],
    andamento: 'O juiz pediu o PPP',
    aviso: 'Oi, {trato}! O juiz pediu um documento da Metalúrgica Aurora que mostra as condições do seu trabalho de 1998 a 2006, o PPP. Vou pedir à empresa. Se o senhor tiver uma cópia em casa, pode me mandar uma foto? O prazo vai até {fim}.',
  },
  {
    id: 'laudo', caso: null, diario: '2026-12-15', orgao: 'Justiça Estadual', estado: 'conferir', dias: 15,
    texto: ['Manifestem-se as partes, ', 'no prazo de 15 (quinze) dias', ', sobre o laudo pericial juntado aos autos.'],
    resumo: 'O perito entregou o laudo. Há 15 dias para responder.', prazo: 'Responder ao laudo',
    leitura: 'O perito entregou o laudo, e o juiz quer saber o que cada parte tem a dizer sobre ele.',
    tarefas: [['Ler o laudo', 'logo'], ['Escrever a manifestação', 'preparo']],
    andamento: 'O perito entregou o laudo',
    aviso: 'Oi, {trato}! O perito entregou o laudo do processo. Vou ler e responder ao juiz até {fim}. Se eu precisar de alguma informação, chamo por aqui.',
  },
  { id: 'replica', caso: 'renato', diario: '2026-11-26', dias: 15, prazo: 'Réplica à contestação', estado: 'conferida', resumo: 'O banco contestou. Réplica até 18/12.' },
  { id: 'audiencia', caso: 'joana', diario: '2026-12-01', estado: 'conferida', resumo: 'Audiência marcada para 27/01, às 14:30.' },
  { id: 'recurso', caso: 'padaria', diario: '2026-11-27', dias: 15, prazo: 'Contrarrazões de apelação', estado: 'conferida', resumo: 'O fornecedor recorreu. Contrarrazões até 21/01.' },
];

// Valores em centavos. Sem `vence`, só entra no fim do processo.
export const honorarios = [
  { id: 'antonio-entrada', caso: 'antonio', tipo: 'entrada', valor: 150000, vence: '2026-08-25', recebido: '2026-08-25' },
  { id: 'antonio-exito', caso: 'antonio', tipo: 'exito', percentual: 30 },
  { id: 'claudia-1', caso: 'claudia', tipo: 'parcela', n: 1, de: 3, valor: 140000, vence: '2026-10-22', recebido: '2026-10-22' },
  { id: 'claudia-2', caso: 'claudia', tipo: 'parcela', n: 2, de: 3, valor: 140000, vence: '2026-11-22', recebido: '2026-11-23' },
  { id: 'claudia-3', caso: 'claudia', tipo: 'parcela', n: 3, de: 3, valor: 140000, vence: '2026-12-22' },
  { id: 'joana-entrada', caso: 'joana', tipo: 'entrada', valor: 140000, vence: '2026-12-10', recebido: '2026-12-10' },
  { id: 'joana-exito', caso: 'joana', tipo: 'exito', percentual: 20 },
  { id: 'padaria-1', caso: 'padaria', tipo: 'parcela', n: 1, de: 2, valor: 90000, vence: '2026-11-02', recebido: '2026-11-03' },
  { id: 'padaria-2', caso: 'padaria', tipo: 'parcela', n: 2, de: 2, valor: 90000, vence: '2026-12-02', recebido: '2026-12-02' },
  { id: 'renato-1', caso: 'renato', tipo: 'parcela', n: 1, de: 4, valor: 80000, vence: '2026-11-04', recebido: '2026-11-04' },
  { id: 'renato-2', caso: 'renato', tipo: 'parcela', n: 2, de: 4, valor: 80000, vence: '2026-12-04' },
  { id: 'renato-3', caso: 'renato', tipo: 'parcela', n: 3, de: 4, valor: 80000, vence: '2027-01-04' },
  { id: 'renato-4', caso: 'renato', tipo: 'parcela', n: 4, de: 4, valor: 80000, vence: '2027-02-04' },
];

// O texto do botão "Usar um exemplo", em Colar uma publicação.
export const textoDeExemplo = `Disponibilizado no Diário em 15/12/2026
Processo 1002345-00.2026.0.00.0000
1ª Vara de Família

Intimem-se as partes para que, no prazo comum de 15 (quinze) dias, juntem aos autos a avaliação atualizada do imóvel. Depois, voltem os autos conclusos para decisão.`;

export const itens = [
  { id: 'sandra', tipo: 'tarefa', caso: 'joana', titulo: 'Ligar para a testemunha Sandra', data: '2026-12-16' },
  { id: 'instrucao', tipo: 'audiencia', caso: 'joana', titulo: 'Audiência de instrução', data: '2027-01-27', hora: '14:30' },
];
