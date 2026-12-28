import { pendentes } from './dados.js';
import { hoje, somaDias } from './datas.js';
import { e, icone } from './dom.js';
import { domingoQueVem, listaDeItens, secao } from './pecas.js';

const novo = (classe = '') => e('a', { class: `botao ${classe}`, href: '#item-novo' }, icone('mais'), 'Novo prazo ou tarefa');

export function telaPrazos(mostrar) {
  const itens = pendentes(), domingo = somaDias(hoje, domingoQueVem());
  const grupo = (titulo, f) => { const l = itens.filter((i) => f(i.data)); return l.length > 0 && secao(titulo, {}, listaDeItens(l, 'prazos', mostrar)); };
  return {
    aba: 'prazos', titulo: 'Prazos', sub: 'Do mais urgente ao mais distante', acoes: [novo()],
    corpo: [e('div', { class: 'estreita' },
      novo('so-celular'),
      grupo('Já venceram', (d) => d < hoje),
      grupo('Esta semana', (d) => d >= hoje && d <= domingo),
      e('p', { class: 'alerta neutro' }, icone('relogio'), e('span', {}, 'Recesso de 20/12 a 20/01: os prazos param.')),
      grupo('Durante o recesso', (d) => d > domingo && d <= '2027-01-20'),
      grupo('Depois do recesso', (d) => d > '2027-01-20'))],
  };
}
