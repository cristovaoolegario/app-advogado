// O que a pessoa muda na demonstração. Fica só nesta aba do navegador.
import { casos, itens, publicacoes } from './exemplos.js';
import { completa, curta, entre, hoje, porExtenso, somaDias } from './datas.js';
import { contaPrazo } from './prazo.js';

const chave = 'app-do-advogado-demo-1';

// Os prazos já conferidos dos exemplos também saem do motor.
function comeco() {
  const e = structuredClone({ casos, publicacoes, itens });
  for (const c of Object.values(e.casos)) c.foro = [];
  for (const p of e.publicacoes) if (p.estado === 'conferida' && p.dias) e.itens.push(itemDoPrazo(p, contaPrazo(p.diario, p.dias)));
  return e;
}

const itemDoPrazo = (p, conta) => ({ id: `prazo-${p.id}`, tipo: 'prazo', caso: p.caso, titulo: p.prazo, data: conta.fim, passaPeloRecesso: conta.passaPeloRecesso });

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
export const pendentes = (quem) => estado.itens.filter((i) => !i.feito && (!quem || i.caso === quem)).sort((a, b) => a.data.localeCompare(b.data) || a.tipo.localeCompare(b.tipo));
export const passamPeloRecesso = () => pendentes().filter((i) => i.passaPeloRecesso).length;
export const semNoticia = () => todosOsCasos().filter((c) => entre(c.ultimoAviso, hoje) > 30).sort((a, b) => a.ultimoAviso.localeCompare(b.ultimoAviso));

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

export function marcaDocumento(quem, i, feito) {
  estado.casos[quem].documentos[i].feito = feito;
  estado.casos[quem].documentos[i].nota = feito ? `Recebido em ${curta(hoje)}` : null;
  guarda();
}

// O que a pessoa escolheu na conferência, enquanto não salva.
export function rascunho(id) {
  const p = publicacao(id);
  return p.rascunho ?? { diario: p.diario, dias: String(p.dias), foro: caso(p.caso).foro, fora: [] };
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
  muda(`Prazo salvo: ${p.prazo}, até ${completa(conta.fim)}.`, `caso/${p.caso}`, () => {
    p.estado = 'conferida';
    p.resumo = `${p.andamento}. Prazo até ${curta(conta.fim)}.`;
    p.rascunho = undefined;
    c.foro = r.foro;
    estado.itens.push(itemDoPrazo(p, conta));
    p.tarefas.forEach(([titulo, quando], i) => {
      if (!r.fora.includes(i)) estado.itens.push({ id: `${p.id}-${i}`, tipo: 'tarefa', caso: p.caso, titulo, data: dataDaTarefa(quando, conta) });
    });
    c.andamentos.unshift([r.diario, p.andamento, `Prazo até ${curta(conta.fim)}.`]);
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
