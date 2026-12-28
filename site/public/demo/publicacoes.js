import { buscas, caso, conferidas, descarta, liga, porConferir, todosOsCasos } from './dados.js';
import { curta } from './datas.js';
import { e, icone } from './dom.js';
import { alerta, linha, secao } from './pecas.js';

function semCaso(p, mostrar) {
  const erro = e('p', { class: 'erro', id: `erro-${p.id}`, role: 'alert' });
  const escolha = e('select', { id: `caso-${p.id}`, 'aria-describedby': `erro-${p.id}` }, e('option', { value: '' }, 'Escolha o caso'), todosOsCasos().map((c) => e('option', { value: c.id }, `${c.nome}, ${c.acao}`)));
  const ligar = () => {
    if (!escolha.value) { erro.textContent = 'Escolha a que caso esta publicação pertence.'; escolha.focus(); return; }
    liga(p.id, escolha.value, 'publicacoes');
    mostrar();
  };
  return [e('p', {}, p.colada ? 'Esta publicação ainda não está em nenhum caso.' : 'O número não está em nenhum caso do escritório.'),
    e('label', { class: 'campo sem-caso' }, 'É de qual caso?', escolha), erro,
    e('div', { class: 'botoes' }, e('button', { type: 'button', class: 'botao principal', on: { click: ligar } }, 'Ligar ao caso'),
      e('a', { class: 'botao', href: `#caso-novo/${p.id}` }, 'Criar um caso'),
      e('button', { type: 'button', class: 'botao', on: { click: () => { descarta(p.id, 'publicacoes'); mostrar(); } } }, 'Não é meu'))];
}

export function telaPublicacoes(mostrar) {
  const novas = porConferir(), { diario, eproc } = buscas();
  const texto = (p) => {
    const t = p.texto.join(''), longo = t.length > 600;
    return e('blockquote', { class: longo && 'rola', tabindex: longo && 0, role: longo && 'region', 'aria-label': longo && 'Texto da publicação' }, t);
  };
  return {
    aba: 'publicacoes', titulo: 'Publicações', sub: `Última busca ${diario.quando}`,
    acoes: [e('a', { class: 'botao', href: '#colar' }, icone('copiar'), 'Colar uma publicação')],
    corpo: [
      e('p', { class: 'em-dia' }, icone('certo'), 'Diário em dia'),
      alerta(`O Eproc não respondeu às ${eproc.falhou}. Vamos tentar de novo às ${eproc.proxima}. `, e('a', { href: '#conexoes' }, 'Ver conexões')),
      e('div', { class: 'colunas' },
        e('div', {},
          novas.map((p) => secao(caso(p.caso)?.nome ?? 'Processo sem caso', { id: `pub-${p.id}` },
            e('p', { class: 'nota' }, `Saiu no Diário em ${curta(p.diario)}, ${p.orgao}`),
            texto(p),
            p.caso ? e('div', { class: 'botoes' }, e('a', { class: 'botao principal', href: `#conferir/${p.id}` }, 'Conferir prazo')) : semCaso(p, mostrar))),
          novas.length === 0 && secao('Tudo conferido', {}, e('p', { class: 'nota' }, 'A busca de hoje no Diário rodou, e não há mais nada para conferir.')),
          e('a', { class: 'botao so-celular', href: '#colar' }, icone('copiar'), 'Colar uma publicação')),
        e('div', {}, secao('Conferidas', {}, conferidas().map((p) => linha(e('a', { href: `#caso/${p.caso}` }, caso(p.caso).nome), p.resumo))))),
    ],
  };
}
