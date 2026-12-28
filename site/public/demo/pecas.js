// Pedaços que se repetem nas telas.
import { conclui, caso } from './dados.js';
import { diaDaSemana, distancia, entre, hoje, mesCurto } from './datas.js';
import { e, icone } from './dom.js';

export const secao = (titulo, props, ...corpo) => e('section', props, titulo && e('h2', {}, titulo), corpo);
export const alerta = (...texto) => e('p', { class: 'alerta' }, icone('atencao'), e('span', {}, texto));
export const linha = (titulo, nota, ...resto) => e('div', { class: 'linha' }, e('span', { class: 'texto' }, titulo, nota && e('span', { class: 'nota' }, nota)), resto);

const nomes = { prazo: 'Último dia', tarefa: 'Tarefa', audiencia: 'Audiência' };

// Prazos, tarefas e audiências, com a caixa para concluir. `onde` é a tela que mostra o aviso.
export function listaDeItens(itens, onde, mostrar, comCaso = true) {
  return e('ul', { class: 'itens' }, itens.map((i) => {
    const falta = entre(hoje, i.data), titulo = comCaso ? e('a', { href: `#caso/${i.caso}` }, i.titulo) : e('strong', {}, i.titulo);
    return e('li', { class: 'linha' },
      e('input', { type: 'checkbox', id: `item-${i.id}`, 'aria-label': `Concluir: ${i.titulo}`, on: { change: () => { conclui(i.id, onde); mostrar(); } } }),
      e('time', { datetime: i.data, class: falta <= 3 ? 'perto' : null }, e('b', {}, i.data.slice(8)), mesCurto(i.data)),
      e('span', { class: 'texto' }, titulo, e('span', { class: 'nota' }, [nomes[i.tipo], comCaso && caso(i.caso).nome, distancia(i.data)].filter(Boolean).join(', '))));
  }));
}

export const domingoQueVem = () => 7 - diaDaSemana(hoje);
