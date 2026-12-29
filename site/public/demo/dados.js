// O que a pessoa muda na demonstração. Fica só nesta aba do navegador.
import { casos, honorarios, itens, publicacoes } from './exemplos.js';
import { completa, curta, distancia, entre, hoje, porExtenso, somaDias, somaMeses } from './datas.js';
import { dinheiro } from './dinheiro.js';
import { leTexto, mesmoTexto } from './leitura.js';
import { contaPrazo } from './prazo.js';

const chave = 'app-do-advogado-demo-3';

// Os prazos já conferidos dos exemplos também saem do motor.
function comeco() {
  const e = structuredClone({ casos, publicacoes, itens, honorarios });
  for (const c of Object.values(e.casos)) c.foro = [];
  for (const p of e.publicacoes) if (p.estado === 'conferida' && p.dias) e.itens.push(itemDoPrazo(p, contaPrazo(p.diario, p.dias)));
  return e;
}

const itemDoPrazo = (p, conta) => ({ id: `prazo-${p.id}`, tipo: 'prazo', caso: p.caso, titulo: p.prazo, data: conta.fim, passaPeloRecesso: conta.passaPeloRecesso, conta: { diario: conta.dias[0].data, dias: conta.dias.at(-1).n } });

let estado, aviso = null, antes = null;
try { estado = JSON.parse(sessionStorage.getItem(chave)); } catch { /* sem armazenamento */ }
estado ??= comeco();

function guarda() {
  try { sessionStorage.setItem(chave, JSON.stringify(estado)); } catch { /* idem */ }
}

// Toda mudança passa por aqui: guarda como estava antes, para o Desfazer.
function muda(texto, onde, f) {
  antes = JSON.stringify(estado);
  f();
  aviso = { texto, onde };
  guarda();
}

export function desfaz() {
  estado = JSON.parse(antes);
  aviso = null;
  guarda();
}

export function recomeca() {
  estado = comeco();
  aviso = null;
  guarda();
}

// O aviso aparece na tela a que pertence e some quando a pessoa sai dela.
export function avisoEm(endereco) {
  if (aviso && aviso.onde !== endereco) aviso = null;
  return aviso;
}

export const caso = (id) => (Object.hasOwn(estado.casos, id ?? '') ? { id, ...estado.casos[id] } : null);
export const todosOsCasos = () => Object.keys(estado.casos).map(caso);
export const publicacao = (id) => estado.publicacoes.find((p) => p.id === id);
export const porConferir = () => estado.publicacoes.filter((p) => p.estado === 'conferir');
export const conferidas = () => estado.publicacoes.filter((p) => p.estado === 'conferida');
export const pendentes = (quem) => estado.itens.filter((i) => !i.feito && (!quem || i.caso === quem)).sort((a, b) => a.data.localeCompare(b.data) || (a.hora ?? '').localeCompare(b.hora ?? '') || a.tipo.localeCompare(b.tipo));
export const pendente = (id) => estado.itens.find((i) => i.id === id && !i.feito);
export const nomeDoItem = (i) => (i.hora ? `${i.titulo}, ${i.hora}` : i.titulo);
export const passamPeloRecesso = () => pendentes().filter((i) => i.passaPeloRecesso).length;
// Quem nunca foi avisado conta a partir do dia em que o caso entrou no app.
const desdeQuando = (c) => c.ultimoAviso ?? c.criado;
export const semNoticia = () => todosOsCasos().filter((c) => entre(desdeQuando(c), hoje) > 30).sort((a, b) => desdeQuando(a).localeCompare(desdeQuando(b)));
export const textoDoAviso = (c) => (c.ultimoAviso ? `último aviso ${distancia(c.ultimoAviso)}` : 'ainda sem aviso');

export function conclui(id, onde) {
  const i = estado.itens.find((x) => x.id === id);
  muda(`Concluído: ${i.titulo}.`, onde, () => { i.feito = true; });
}

export function liga(id, quem, onde) {
  muda(`Publicação ligada a ${caso(quem).nome}.`, onde, () => { publicacao(id).caso = quem; });
}

export function descarta(id, onde) {
  muda('Publicação descartada.', onde, () => { publicacao(id).estado = 'descartada'; });
}

// `qual` é documentos ou perguntas: o que o caso ainda espera do cliente.
export function marcaNoCaso(quem, qual, i, feito) {
  const x = estado.casos[quem][qual][i];
  x.feito = feito;
  x.nota = feito ? `${qual === 'perguntas' ? 'Respondida' : 'Recebido'} em ${curta(hoje)}` : null;
  guarda();
}

// O que a pessoa escolheu na conferência, enquanto não salva.
export function rascunho(id) {
  const p = publicacao(id);
  return p.rascunho ?? { diario: p.diario, dias: String(p.dias ?? ''), foro: caso(p.caso).foro, fora: [], nome: p.prazo };
}

export function guardaRascunho(id, r) {
  publicacao(id).rascunho = r;
  guarda();
}

export const dataDaTarefa = (quando, conta) => {
  const logo = somaDias(hoje, 1);
  return quando === 'preparo' && conta.preparo > logo ? conta.preparo : logo;
};

// Só aqui um prazo entra no app, e só depois do toque em "Conferi, pode salvar".
export function salvaPrazo(id, r, conta) {
  const p = publicacao(id), c = estado.casos[p.caso];
  muda(`Prazo salvo: ${r.nome}, até ${completa(conta.fim)}.`, `caso/${p.caso}`, () => {
    p.estado = 'conferida';
    p.prazo = r.nome;
    p.resumo = `${p.colada ? r.nome : p.andamento}. Prazo até ${curta(conta.fim)}.`;
    p.rascunho = undefined;
    c.foro = r.foro;
    estado.itens.push(itemDoPrazo(p, conta));
    p.tarefas.forEach(([titulo, quando], i) => {
      if (!r.fora.includes(i)) estado.itens.push({ id: `${p.id}-${i}`, tipo: 'tarefa', caso: p.caso, titulo, data: dataDaTarefa(quando, conta) });
    });
    c.andamentos.unshift([r.diario, p.andamento, `${p.colada ? `${r.nome}. ` : ''}Prazo até ${curta(conta.fim)}.`]);
    c.noticia = p.aviso.replace('{fim}', porExtenso(conta.fim));
    c.origem = { diario: r.diario, fim: conta.fim, prazo: p.prazo };
    c.mensagem = undefined;
  });
}

export const mensagem = (c) => c.mensagem ?? c.noticia.replace('{trato}', c.trato);

export function guardaMensagem(quem, texto) {
  estado.casos[quem].mensagem = texto;
  guarda();
}

export function marcaAvisado(quem) {
  muda(`${caso(quem).nome}: avisado hoje.`, `caso/${quem}`, () => {
    estado.casos[quem].ultimoAviso = hoje;
    estado.casos[quem].mensagem = undefined;
  });
}

// Honorários. `quem` limita a um caso.
const porVencimento = (a, b) => (a.vence ?? '9').localeCompare(b.vence ?? '9');
export const honorario = (id) => estado.honorarios.find((h) => h.id === id);
export const honorariosDe = (quem) => estado.honorarios.filter((h) => !quem || h.caso === quem).sort(porVencimento);
export const aReceber = () => honorariosDe().filter((h) => h.vence && !h.recebido);
export const atrasados = () => aReceber().filter((h) => h.vence < hoje);
export const soma = (lista) => lista.reduce((t, h) => t + h.valor, 0);

export function recebe(id, sim, onde) {
  const h = honorario(id), quanto = `${dinheiro(h.valor)} de ${caso(h.caso).nome}`;
  muda(sim ? `Recebido hoje: ${quanto}.` : `Voltou para a receber: ${quanto}.`, onde, () => { h.recebido = sim ? hoje : undefined; });
}

// `novo` traz caso, tipo e o que o tipo pede: valor e vence, com parcelas ou não, ou percentual.
export function criaHonorario({ parcelas, ...novo }, onde) {
  const inicio = `novo-${estado.honorarios.length}`;
  muda(`Honorário salvo no caso de ${caso(novo.caso).nome}.`, onde, () => {
    for (let i = 0; i < (parcelas ?? 1); i++) {
      estado.honorarios.push({ ...novo, id: `${inicio}-${i}`, ...(novo.vence && { vence: somaMeses(novo.vence, i) }), ...(parcelas && { n: i + 1, de: parcelas }) });
    }
  });
}

export const oQueE = (h) => ({ parcela: `parcela ${h.n} de ${h.de}`, entrada: 'entrada', exito: 'êxito', sucumbencia: 'sucumbência' })[h.tipo];

export function cobranca(h) {
  const c = caso(h.caso), quando = `${h.vence < hoje ? 'venceu' : 'vence'} em ${porExtenso(h.vence)}`;
  return h.mensagem ?? `Oi, ${c.trato}! A ${oQueE(h)} dos honorários, de ${dinheiro(h.valor)}, ${quando}. Pode me dizer quando fica bom para pagar? Se já pagou, me mande o comprovante, por favor.`;
}

export function guardaCobranca(id, texto) {
  honorario(id).mensagem = texto;
  guarda();
}

// Cobrar não conta como notícia do processo: o cliente continua na lista dos sem notícia.
export function marcaCobrado(id, onde) {
  const h = honorario(id);
  muda(`${caso(h.caso).nome}: cobrança enviada hoje.`, onde, () => { h.cobrado = hoje; h.mensagem = undefined; });
}

// Buscas. O que deu certo e o que falhou ficam sempre à vista.
export const buscas = () => ({
  diario: { quando: estado.buscou ? 'hoje, às 8:30' : 'hoje, às 6:12', trouxe: estado.buscou ? 'Nada novo desde as 6:12.' : 'Trouxe 2 publicações.' },
  eproc: { quando: 'ontem, às 6:15', falhou: estado.tentou ? '8:30' : '6:15', proxima: '9:00' },
});

export function busca(qual) {
  estado[qual === 'diario' ? 'buscou' : 'tentou'] = true;
  guarda();
}

// Colar uma publicação. O que a pessoa digita fica guardado até ela salvar.
export const colando = () => ({ texto: '', diario: '', caso: '', ...estado.colando });
export function guardaColando(c) {
  estado.colando = c;
  guarda();
}

export const repetida = (texto, diario) => estado.publicacoes.find((p) => p.texto && p.diario === diario && mesmoTexto(texto, p.texto.join('')));

export function cola({ texto, diario, caso: quem }) {
  const l = leTexto(texto), id = `colada-${estado.publicacoes.length}`;
  muda(quem ? 'Publicação guardada. Agora confira o prazo.' : 'Publicação guardada. Falta dizer de que caso é.', quem ? `conferir/${id}` : 'publicacoes', () => {
    estado.publicacoes.unshift({
      id, colada: true, caso: quem || null, diario, orgao: 'colada por você', estado: 'conferir', dias: l.dias, texto: l.partes, leu: l,
      resumo: l.dias ? `Colada por você. O texto fala em ${l.dias} ${l.dias === 1 ? 'dia' : 'dias'}.` : 'Colada por você. Falta escrever o prazo.',
      prazo: '', tarefas: [['Escrever a petição', 'preparo']], andamento: 'Saiu uma publicação',
      aviso: 'Oi, {trato}! Saiu uma publicação no seu processo, e tenho até {fim} para responder. Se eu precisar de algo seu, chamo por aqui.',
    });
    estado.colando = undefined;
  });
  return id;
}

// Publicação que só informa: fica no caso, sem criar prazo.
export function guardaSemPrazo(id) {
  const p = publicacao(id);
  muda('Publicação guardada no caso, sem prazo.', `caso/${p.caso}`, () => {
    p.estado = 'conferida';
    p.resumo = 'Guardada sem prazo.';
    p.rascunho = undefined;
    estado.casos[p.caso].andamentos.unshift([p.diario, p.andamento, 'Conferida por você, sem prazo.']);
  });
}

// Cadastros à mão. Um número por cadastro, que não se repete mesmo depois de apagar.
const proximo = () => `meu-${(estado.contador = (estado.contador ?? 0) + 1)}`;

export const casoDoProcesso = (digitos, menos) => todosOsCasos().find((c) => c.id !== menos && c.processo && c.processo.replace(/\D/g, '') === digitos);

const casoNovo = () => ({ criado: hoje, andamentos: [], documentos: [], foro: [], noticia: 'Oi, {trato}! Seu caso já está aberto aqui no escritório. Quando houver novidade, eu aviso.' });

// Sem `id`, cria. `pub` é a publicação sem caso que deu origem a ele.
export function salvaCaso(id, campos, pub) {
  const novo = id ?? proximo(), onde = pub ? `conferir/${pub}` : `caso/${novo}`;
  muda(id ? `Caso de ${campos.nome} atualizado.` : `Caso de ${campos.nome} criado.${pub ? ' Agora confira o prazo.' : ''}`, onde, () => {
    estado.casos[novo] = {
      ...(estado.casos[id] ?? casoNovo()),
      ...campos,
    };
    if (pub) publicacao(pub).caso = novo;
  });
  return onde;
}

// Um prazo que muda de data muda também onde ela já foi escrita: andamento, publicação e mensagem.
function trocaData(antigo, novo) {
  const c = estado.casos[antigo.caso], p = estado.publicacoes.find((x) => `prazo-${x.id}` === antigo.id);
  const troca = (s) => s?.replaceAll(`até ${curta(antigo.data)}`, `até ${curta(novo)}`).replaceAll(`até ${porExtenso(antigo.data)}`, `até ${porExtenso(novo)}`);
  c.andamentos = c.andamentos.map(([d, titulo, texto]) => [d, titulo, troca(texto)]);
  c.noticia = troca(c.noticia);
  c.mensagem = troca(c.mensagem);
  if (p) p.resumo = troca(p.resumo);
  if (c.origem?.fim === antigo.data) c.origem.fim = novo;
}

export function salvaItem(id, { foro, ...campos }, onde) {
  const i = { ...campos, id: id ?? proximo() };
  muda(`Salvo: ${nomeDoItem(i)}, ${completa(i.data)}.`, onde, () => {
    const posicao = estado.itens.findIndex((x) => x.id === id);
    const antigo = estado.itens[posicao];
    if (antigo?.tipo === 'prazo' && antigo.data !== i.data) trocaData(antigo, i.data);
    if (antigo) estado.itens[posicao] = i; else estado.itens.push(i);
    if (foro) estado.casos[i.caso].foro = foro;
  });
}

export function apagaItem(id, onde) {
  const i = pendente(id);
  muda(`Apagado: ${nomeDoItem(i)}.`, onde, () => { estado.itens = estado.itens.filter((x) => x !== i); });
}

// Contar um atendimento. O texto e o que a pessoa já conferiu ficam guardados até o caso ser criado.
export const contando = () => ({ texto: '', autorizou: false, ...estado.atendimento });
export function guardaContando(r) {
  estado.atendimento = r;
  guarda();
}

// Só aqui o atendimento vira caso, e só com o que a pessoa deixou marcado.
export function criaDoAtendimento(campos, { texto, autorizou, proposta }) {
  const id = proximo(), marcados = (lista) => lista.filter((x) => x.sim), nomes = (lista) => marcados(lista).map((x) => ({ nome: x.nome }));
  const tarefas = marcados(proposta.tarefas), n = tarefas.length;
  muda(`Caso de ${campos.nome} criado${n ? `, com ${n} ${n === 1 ? 'tarefa' : 'tarefas'}` : ''}.`, `caso/${id}`, () => {
    estado.casos[id] = {
      ...casoNovo(), ...campos, autorizouIA: autorizou, atendimento: texto,
      andamentos: [[hoje, 'Primeiro atendimento', 'O que o cliente contou está guardado no caso.']],
      documentos: nomes(proposta.documentos), perguntas: nomes(proposta.perguntas),
    };
    for (const t of tarefas) estado.itens.push({ id: proximo(), tipo: 'tarefa', caso: id, titulo: t.nome, data: t.data });
    estado.atendimento = undefined;
  });
  return id;
}
