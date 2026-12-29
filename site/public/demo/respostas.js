// Respostas prontas da demonstração. Nenhuma IA é usada aqui: cada uma foi escrita para o seu exemplo.
// No texto, os pedaços de posição ímpar são os que sustentam a resposta. `dias` da tarefa conta a partir de hoje.
export const atendimentos = [
  {
    nome: 'Plano de saúde',
    texto: ['Atendi hoje a ', 'Luciana Prado', ', 34 anos, professora. ', 'O plano Jacarandá Saúde negou a cirurgia do joelho', ' que o médico pediu. ', 'A operação está marcada para 20 de janeiro', '. O plano diz que ', 'o contrato não cobre', ', mas ela paga em dia há seis anos. ', 'Tem a negativa por e-mail e o pedido do médico', '. ', 'Ficou de procurar o contrato', '. Está com medo de perder a data.'],
    codigos: [['Luciana Prado', '[cliente]'], ['Jacarandá Saúde', '[empresa 1]']],
    campos: {
      nome: 'Luciana Prado', trato: 'Luciana', acao: 'Cirurgia negada', contra: 'o plano Jacarandá Saúde', situacao: 'Falta o contrato do plano.',
      resumo: 'Luciana, 34 anos, professora, paga o plano em dia há seis anos. O plano negou a cirurgia do joelho que o médico pediu e diz que o contrato não cobre. A operação está marcada para 20 de janeiro.',
    },
    tarefas: [['Ler a negativa do plano', 1], ['Decidir se é caso de pedido urgente: a cirurgia é em 20/01', 1], ['Cobrar o contrato da Luciana', 2]],
    documentos: ['Negativa do plano, por e-mail', 'Pedido do médico', 'Contrato do plano'],
    perguntas: ['O médico disse o que acontece se a cirurgia atrasar?', 'O plano é individual ou da escola onde ela trabalha?', 'Ela já reclamou no plano? Tem protocolo?'],
  },
  {
    nome: 'Demissão sem pagamento',
    texto: ['O seu ', 'Carlos Nunes', ' foi ', 'motorista da Transportadora Três Ipês por quatro anos', '. ', 'Foi mandado embora em 30 de novembro e até hoje não recebeu', '. ', 'Fazia entrega quase todo sábado e não ganhava a mais por isso', '. ', 'O ajudante, Paulo, viu tudo', '. ', 'Tem os holerites no celular e a carteira de trabalho', '. Perguntou quanto tempo demora.'],
    codigos: [['Carlos Nunes', '[cliente]'], ['Transportadora Três Ipês', '[empresa 1]'], ['Paulo', '[pessoa 1]']],
    campos: {
      nome: 'Carlos Nunes', trato: 'seu Carlos', acao: 'Demissão sem pagamento', contra: 'a Transportadora Três Ipês', situacao: 'Faltam os holerites.',
      resumo: 'Carlos foi motorista por quatro anos e foi mandado embora em 30 de novembro. Diz que ainda não recebeu o que a empresa deve pela saída e que trabalhava quase todo sábado sem ganhar a mais. O ajudante Paulo pode confirmar.',
    },
    tarefas: [['Conferir os holerites', 2], ['Ligar para o ajudante Paulo', 2]],
    documentos: ['Carteira de trabalho', 'Holerites', 'Carta de demissão'],
    perguntas: ['Assinou algum papel na saída?', 'Cumpriu aviso prévio?', 'Tem algum registro dos sábados, como mensagens ou notas de entrega?', 'Qual é o telefone do Paulo?'],
  },
];
