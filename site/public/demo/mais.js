// No celular, o que não cabe na barra de baixo.
import { atrasados, buscas } from './dados.js';
import { e, icone } from './dom.js';

export function telaMais() {
  const n = atrasados().length, b = buscas();
  const item = (k, i, nome, nota) => e('li', {}, e('a', { class: 'linha', href: `#${k}` }, icone(i), e('span', { class: 'texto' }, e('strong', {}, nome), e('span', { class: 'nota' }, nota))));
  return {
    aba: 'mais', titulo: 'Mais', sub: 'Duarte Advocacia',
    corpo: [e('div', { class: 'estreita' }, e('section', {}, e('ul', { class: 'lista-menu' },
      item('honorarios', 'dinheiro', 'Honorários', n === 0 ? 'Nada atrasado' : n === 1 ? '1 atrasado' : `${n} atrasados`),
      item('conexoes', 'tomada', 'Conexões', `O Eproc não respondeu às ${b.eproc.falhou}`))))],
  };
}
