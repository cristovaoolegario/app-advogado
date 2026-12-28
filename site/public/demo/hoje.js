import { selo } from './conexoes.js';
import { atrasados, buscas, caso, oQueE, passamPeloRecesso, pendentes, porConferir, semNoticia } from './dados.js';
import { distancia, maiuscula } from './datas.js';
import { dinheiro } from './dinheiro.js';
import { e, icone } from './dom.js';
import { alerta, cabeca, linha, listaDeItens, secao } from './pecas.js';

export function telaHoje(mostrar) {
  const novas = porConferir(), n = passamPeloRecesso(), sem = semNoticia(), itens = pendentes().slice(0, 5), devem = atrasados(), { diario, eproc } = buscas();
  return {
    aba: 'hoje', titulo: 'Bom dia, Dra. Helena', sub: 'Quarta, 16 de dezembro',
    acoes: [e('a', { class: 'botao', href: '#colar' }, icone('copiar'), 'Colar publicação')],
    corpo: [
      alerta('Os prazos param de 20/12 a 20/01. ', n > 0 && [e('strong', {}, n === 1 ? '1 prazo seu' : `${n} prazos seus`), n === 1 ? ' passa pelo recesso e já está contado assim.' : ' passam pelo recesso e já estão contados assim.']),
      e('div', { class: 'colunas' },
        e('div', {},
          novas.length > 0 ? secao(novas.length === 1 ? '1 publicação para conferir' : `${novas.length} publicações para conferir`, { class: 'destaque' },
            novas.map((p) => linha(e('strong', {}, caso(p.caso)?.nome ?? 'Processo sem caso'), p.resumo,
              p.caso ? e('a', { class: 'botao principal', href: `#conferir/${p.id}` }, 'Conferir prazo') : e('a', { class: 'botao', href: '#publicacoes' }, 'Ligar a um caso'))))
            : secao('Nenhuma publicação para conferir', {}, e('p', { class: 'nota' }, `A busca no Diário rodou ${diario.quando}, e tudo o que chegou já foi visto.`)),
          e('a', { class: 'botao so-celular', href: '#colar' }, icone('copiar'), 'Colar publicação'),
          secao('Próximos dias', {}, itens.length > 0 ? listaDeItens(itens, 'hoje', mostrar) : e('p', { class: 'nota' }, 'Nada marcado.'), e('a', { class: 'ligacao', href: '#prazos' }, 'Ver todos os prazos'))),
        e('div', {}, secao('Clientes sem notícia', {}, sem.length > 0
          ? sem.map((c) => linha(e('strong', {}, c.nome), `Último aviso ${distancia(c.ultimoAviso)}`, e('a', { class: 'botao', href: `#avisar/${c.id}`, 'aria-label': `Avisar ${c.nome}` }, 'Avisar')))
          : e('p', { class: 'nota' }, 'Todos receberam notícia nos últimos 30 dias.')),
        devem.length > 0 && secao('Honorários atrasados', {}, devem.map((h) => linha(e('strong', {}, dinheiro(h.valor)), `${caso(h.caso).nome}, ${oQueE(h)}, ${distancia(h.vence)}${h.cobrado ? `, cobrada ${distancia(h.cobrado)}` : ''}`,
          e('a', { class: 'botao', href: `#cobrar/${h.id}`, 'aria-label': `Cobrar ${caso(h.caso).nome}, ${oQueE(h)}` }, 'Cobrar')))),
        e('section', {}, cabeca('Buscas', e('a', { class: 'ligacao', href: '#conexoes' }, 'Ver conexões')),
          linha(e('strong', {}, 'Diário'), maiuscula(diario.quando), selo(true)), linha(e('strong', {}, 'Eproc'), `Última que deu certo: ${eproc.quando}`, selo(false))))),
    ],
  };
}
