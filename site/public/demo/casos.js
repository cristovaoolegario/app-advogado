import { caso, honorariosDe, marcaDocumento, pendentes, porConferir, textoDoAviso, todosOsCasos } from './dados.js';
import { curta, entre, hoje, maiuscula } from './datas.js';
import { e, icone } from './dom.js';
import { cabeca, linha, listaDeHonorarios, listaDeItens, secao } from './pecas.js';

const simples = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const novo = (classe = '') => e('a', { class: `botao ${classe}`, href: '#caso-novo' }, icone('mais'), 'Novo caso');

export function telaCasos() {
  const lista = e('div'), todos = todosOsCasos();
  const busca = e('input', { type: 'search', id: 'busca', placeholder: 'Nome, parte ou número', autocomplete: 'off' });
  const mostra = () => {
    const q = simples(busca.value.trim()), achados = todos.filter((c) => simples(`${c.nome} ${c.contra} ${c.acao} ${c.processo}`).includes(q));
    lista.replaceChildren(...(achados.length ? achados.map((c) => {
      const i = pendentes(c.id)[0];
      return linha(e('a', { href: `#caso/${c.id}` }, c.nome), [`${c.acao}.`, c.situacao].filter(Boolean).join(' '), i && e('span', { class: `etiqueta ${entre(hoje, i.data) <= 3 ? 'perto' : ''}` }, curta(i.data)));
    }) : [e('p', { class: 'nota', role: 'status' }, 'Nenhum caso com esse nome, parte ou número.')]));
  };
  busca.addEventListener('input', mostra);
  mostra();
  return { aba: 'casos', titulo: 'Casos', sub: `${todos.length} abertos`, acoes: [novo()], corpo: [e('div', { class: 'estreita' }, novo('so-celular'), e('label', { class: 'campo' }, 'Buscar', busca), secao(null, {}, lista))] };
}

export function telaCaso(id, mostrar) {
  const c = caso(id), itens = pendentes(id), novas = porConferir().filter((p) => p.caso === id), combinado = honorariosDe(id);
  return {
    aba: 'casos', voltar: ['casos', 'Casos'], titulo: c.nome, sub: c.contra ? `${c.acao} contra ${c.contra}` : c.acao,
    acoes: [e('a', { class: 'botao', href: `#caso-editar/${id}` }, 'Editar caso')],
    corpo: [
      novas.length > 0 && secao(novas.length === 1 ? '1 publicação para conferir' : `${novas.length} publicações para conferir`, { class: 'destaque' }, novas.map((p) => linha(e('span', {}, p.resumo), null, e('a', { class: 'botao principal', href: `#conferir/${p.id}` }, 'Conferir prazo')))),
      e('div', { class: 'colunas' },
        e('div', {},
          e('section', {}, cabeca('O caso', e('a', { class: 'ligacao so-celular', href: `#caso-editar/${id}` }, 'Editar caso')), e('p', { class: !c.resumo && 'nota' }, c.resumo || 'Sem resumo ainda.')),
          e('section', {}, cabeca('Prazos e tarefas', e('a', { class: 'ligacao', href: `#item-novo/${id}` }, 'Novo prazo ou tarefa')), itens.length ? listaDeItens(itens, `caso/${id}`, mostrar, false) : e('p', { class: 'nota' }, 'Nada marcado neste caso.')),
          secao('Andamentos', {}, c.andamentos.length === 0 && e('p', { class: 'nota' }, 'As publicações conferidas aparecem aqui.'), c.andamentos.map(([d, titulo, texto]) => linha(e('strong', {}, `${curta(d)}, ${titulo.charAt(0).toLowerCase()}${titulo.slice(1)}`), texto)))),
        e('div', {},
          secao('Notícia ao cliente', {}, e('p', {}, `${maiuscula(textoDoAviso(c))}${!c.ultimoAviso || c.ultimoAviso === hoje ? '' : `, em ${curta(c.ultimoAviso)}`}.`), e('div', { class: 'botoes' }, e('a', { class: 'botao principal', href: `#avisar/${id}` }, icone('balao'), 'Avisar o cliente'))),
          c.documentos.length > 0 && secao('Documentos', {}, c.documentos.map((d, i) => e('label', { class: 'linha' },
            e('input', { type: 'checkbox', id: `doc-${i}`, checked: d.feito, on: { change: (ev) => { marcaDocumento(id, i, ev.target.checked); mostrar(); } } }),
            e('span', { class: 'texto' }, e('strong', {}, d.nome), e('span', { class: 'nota' }, d.nota ?? 'Falta'))))),
          e('section', {}, cabeca('Honorários', e('a', { class: 'ligacao', href: `#honorario-novo/${id}` }, 'Novo honorário')), combinado.length > 0 ? listaDeHonorarios(combinado, `caso/${id}`, mostrar, false) : e('p', { class: 'nota' }, 'Nada combinado ainda.')),
          (c.processo || c.orgao || c.contra) && secao('Dados', {}, e('dl', { class: 'dados' }, [['Processo', c.processo], ['Onde corre', c.orgao], ['Outra parte', c.contra.replace(/^(o|a|os|as) /, '')]].filter(([, v]) => v).map(([k, v]) => [e('dt', {}, k), e('dd', {}, v)]))))),
    ],
  };
}
