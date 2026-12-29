// Escolhe a tela pelo endereço (#hoje, #conferir/ppp, #caso/antonio) e desenha-a.
import { telaAtendimento, telaConferirAtendimento } from './atendimento.js';
import { telaAvisar, telaCobrar } from './avisar.js';
import { telaCadastroDeCaso, telaCadastroDeItem } from './cadastros.js';
import { telaCaso, telaCasos } from './casos.js';
import { telaColar } from './colar.js';
import { telaConexoes } from './conexoes.js';
import { telaConferir } from './conferir.js';
import { avisoEm, caso, contando, desfaz, honorario, pendente, porConferir, publicacao, recomeca } from './dados.js';
import { e, icone } from './dom.js';
import { telaHoje } from './hoje.js';
import { telaHonorarios, telaNovoHonorario } from './honorarios.js';
import { telaMais } from './mais.js';
import { telaPrazos } from './prazos.js';
import { telaPublicacoes } from './publicacoes.js';

const abas = [['hoje', 'casa', 'Hoje'], ['publicacoes', 'publicacao', 'Publicações'], ['prazos', 'relogio', 'Prazos'], ['casos', 'pasta', 'Casos'],
  ['honorarios', 'dinheiro', 'Honorários', 'so-pc'], ['conexoes', 'tomada', 'Conexões', 'so-pc'], ['mais', 'menu', 'Mais', 'so-celular']];
const emMais = ['honorarios', 'conexoes', 'mais'];
let aqui;

function tela(endereco) {
  const [area, id] = endereco.split('/'), p = publicacao(id);
  if (area === 'caso' && caso(id)) return telaCaso(id, mostrar);
  if (area === 'avisar' && caso(id)) return telaAvisar(id);
  if (area === 'conferir' && p?.caso && p.estado === 'conferir') return telaConferir(id, mostrar);
  if (area === 'cobrar' && honorario(id)?.vence && !honorario(id).recebido) return telaCobrar(id);
  if (area === 'honorario-novo' && (!id || caso(id))) return telaNovoHonorario(id);
  if (area === 'caso-novo' && (!id || (p && !p.caso && p.estado === 'conferir'))) return telaCadastroDeCaso(null, id);
  if (area === 'caso-editar' && caso(id)) return telaCadastroDeCaso(id);
  if (area === 'item-novo' && (!id || caso(id))) return telaCadastroDeItem(null, id);
  if (area === 'item-editar' && pendente(id)) return telaCadastroDeItem(id);
  if (area === 'atendimento-conferir' && contando().proposta) return telaConferirAtendimento();
  switch (area) {
    case 'publicacoes': case 'conferir': return telaPublicacoes(mostrar);
    case 'prazos': case 'item-novo': case 'item-editar': return telaPrazos(mostrar);
    case 'casos': case 'caso': case 'avisar': case 'caso-novo': case 'caso-editar': return telaCasos();
    case 'honorarios': case 'honorario-novo': case 'cobrar': return telaHonorarios(mostrar);
    case 'conexoes': return telaConexoes(mostrar);
    case 'colar': return telaColar();
    case 'atendimento': case 'atendimento-conferir': return telaAtendimento();
    case 'mais': return telaMais();
    default: return telaHoje(mostrar);
  }
}

function menu(aba) {
  const n = porConferir().length;
  return abas.map(([k, i, r, classe]) => e('a', { href: `#${k}`, class: classe, 'aria-current': k === aba || (k === 'mais' && emMais.includes(aba)) ? 'page' : null }, icone(i), e('span', {}, r),
    k === 'publicacoes' && n > 0 && e('span', { class: 'quantas' }, n, e('span', { class: 'so-leitor' }, ' para conferir'))));
}

function mostrar() {
  const endereco = location.hash.slice(1) || 'hoje', mudou = endereco !== aqui, foco = document.activeElement?.id;
  const t = tela(endereco), a = avisoEm(endereco), titulo = e('h1', { tabindex: -1 }, t.titulo);
  document.title = `${t.titulo} · Demonstração do app do advogado`;
  document.getElementById('menu').replaceChildren(...menu(t.aba));
  document.getElementById('tela').replaceChildren(
    e('header', {}, t.voltar && e('a', { class: 'voltar', href: `#${t.voltar[0]}`, 'aria-label': `Voltar para ${t.voltar[1]}` }, icone('volta')), e('div', {}, titulo, e('p', {}, t.sub)), t.acoes && e('div', { class: 'acoes so-pc' }, t.acoes)),
    e('main', {},
      a && e('div', { class: 'salvo', role: 'status' }, icone('certo'), e('span', {}, a.texto), e('button', { type: 'button', on: { click: () => { desfaz(); mostrar(); document.querySelector('h1').focus({ preventScroll: true }); } } }, 'Desfazer')),
      t.corpo.flat().filter(Boolean)),
    e('footer', {}, e('p', {}, 'Demonstração com nomes e casos inventados. O que você muda fica só nesta aba.'),
      e('button', { type: 'button', on: { click: () => { recomeca(); if (aqui === 'hoje') { mostrar(); scrollTo(0, 0); } else location.hash = '#hoje'; } } }, 'Recomeçar')));
  if (mudou && aqui !== undefined) {
    scrollTo(0, 0);
    titulo.focus({ preventScroll: true });
  } else if (foco) (document.getElementById(foco) ?? titulo).focus({ preventScroll: true });
  aqui = endereco;
}

addEventListener('hashchange', mostrar);
mostrar();
