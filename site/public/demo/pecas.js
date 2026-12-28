// Pedaços que se repetem nas telas.
import { caso, conclui, nomeDoItem, oQueE, recebe } from './dados.js';
import { curta, diaDaSemana, distancia, entre, hoje, mesCurto } from './datas.js';
import { dinheiro } from './dinheiro.js';
import { e, icone } from './dom.js';

export const secao = (titulo, props, ...corpo) => e('section', props, titulo && e('h2', {}, titulo), corpo);
export const cabeca = (titulo, acao) => e('div', { class: 'cabeca' }, e('h2', {}, titulo), acao);
export const campo = (nome, controle, dica) => (dica
  ? e('div', { class: 'campo' }, e('label', { for: controle.id }, nome), controle, e('p', { class: 'nota', id: `${controle.id}-dica` }, dica))
  : e('label', { class: 'campo' }, nome, controle));
export const alerta = (...texto) => e('p', { class: 'alerta' }, icone('atencao'), e('span', {}, texto));
export const linha = (titulo, nota, ...resto) => e('div', { class: 'linha' }, e('span', { class: 'texto' }, titulo, nota && e('span', { class: 'nota' }, nota)), resto);

const nomes = { prazo: 'Último dia', tarefa: 'Tarefa', audiencia: 'Audiência' };

// Prazos, tarefas e audiências, com a caixa para concluir. `onde` é a tela que mostra o aviso.
export function listaDeItens(itens, onde, mostrar, comCaso = true) {
  return e('ul', { class: 'itens' }, itens.map((i) => {
    const falta = entre(hoje, i.data), titulo = comCaso ? e('a', { href: `#caso/${i.caso}` }, nomeDoItem(i)) : e('a', { href: `#item-editar/${i.id}`, 'aria-label': `Editar: ${nomeDoItem(i)}` }, nomeDoItem(i));
    return e('li', { class: 'linha' },
      e('input', { type: 'checkbox', id: `item-${i.id}`, 'aria-label': `Concluir: ${i.titulo}`, on: { change: () => { conclui(i.id, onde); mostrar(); } } }),
      e('time', { datetime: i.data, class: falta <= 3 ? 'perto' : null }, e('b', {}, i.data.slice(8)), mesCurto(i.data)),
      e('span', { class: 'texto' }, titulo, e('span', { class: 'nota' }, [nomes[i.tipo], comCaso && caso(i.caso).nome, distancia(i.data), i.onde, i.tipo === 'prazo' && !i.conta && 'data escrita por você'].filter(Boolean).join(', '))));
  }));
}

// Honorários, com a caixa de recebido. O que é do fim do processo não tem valor nem data.
export function listaDeHonorarios(lista, onde, mostrar, comCaso = true) {
  return e('ul', {}, lista.map((h) => {
    const nome = caso(h.caso).nome, atrasado = !h.recebido && h.vence < hoje;
    const situacao = h.recebido ? `recebida em\u00a0${curta(h.recebido)}` : h.vence && `${atrasado ? 'venceu' : 'vence'} em\u00a0${curta(h.vence)}`;
    const texto = h.tipo === 'exito' ? `${String(h.percentual).replace('.', ',')}% do que receber` : h.tipo === 'sucumbencia' ? 'O que o juiz fixar' : dinheiro(h.valor);
    const nota = [comCaso && nome, oQueE(h), situacao, h.cobrado && !h.recebido && `cobrada ${distancia(h.cobrado)}`].filter(Boolean).join(', ');
    return e('li', { class: 'linha' },
      h.vence && e('input', { type: 'checkbox', id: `recebi-${h.id}`, checked: Boolean(h.recebido), 'aria-label': `Recebi de ${nome}: ${texto}, ${oQueE(h)}`, on: { change: (ev) => { recebe(h.id, ev.target.checked, onde); mostrar(); } } }),
      e('span', { class: 'texto' }, e('strong', {}, texto), e('span', { class: 'nota' }, comCaso ? nota : nota.charAt(0).toUpperCase() + nota.slice(1))),
      atrasado && e('a', { class: 'botao', href: `#cobrar/${h.id}`, 'aria-label': `Cobrar ${nome}, ${oQueE(h)}` }, 'Cobrar'));
  }));
}

export const domingoQueVem = () => 7 - diaDaSemana(hoje);
