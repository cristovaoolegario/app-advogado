import { busca, buscas } from './dados.js';
import { e, icone } from './dom.js';
import { cabeca } from './pecas.js';

export const selo = (certo) => e('span', { class: `selo ${certo ? 'bom' : 'perto'}` }, certo ? 'Em dia' : 'Sem resposta');

export function telaConexoes(mostrar) {
  const b = buscas(), abrir = e('p', { class: 'nota', role: 'status' });
  const botao = (id, texto, click) => e('button', { type: 'button', class: 'botao', id, on: { click } }, texto);
  const faz = (qual) => () => { busca(qual); mostrar(); };
  return {
    aba: 'conexoes', titulo: 'Conexões', sub: 'De onde vêm as publicações e os andamentos',
    corpo: [
      e('p', { class: 'alerta rosado' }, icone('escudo'), e('span', {}, 'Ver uma intimação aqui não dá ciência no tribunal. Quando abrir o teor puder iniciar o prazo, o app pergunta antes.')),
      e('div', { class: 'cartoes' },
        e('section', { id: 'diario' }, cabeca('Diário (DJEN)', selo(true)),
          e('p', {}, 'Traz as publicações com o seu número da OAB, de todos os tribunais que publicam ali.'),
          e('p', { class: 'nota', 'aria-live': 'polite' }, `Última busca ${b.diario.quando}. ${b.diario.trouxe}`),
          e('div', { class: 'botoes' }, botao('buscar', 'Buscar agora', faz('diario')))),
        e('section', { id: 'eproc' }, cabeca('Eproc', selo(false)),
          e('p', {}, 'Traz processos, andamentos e intimações do tribunal que você conectar.'),
          e('p', { class: 'nota', 'aria-live': 'polite' }, `Não respondeu hoje, às ${b.eproc.falhou}. Última busca que deu certo: ${b.eproc.quando}. Nova tentativa às ${b.eproc.proxima}.`),
          e('div', { class: 'botoes' }, botao('tentar', 'Tentar agora', faz('eproc')), botao('abrir', 'Abrir o Eproc', () => { abrir.textContent = 'No app, o site do tribunal abre em outra aba. A demonstração não sai daqui.'; })), abrir),
        e('section', { id: 'outro' }, cabeca('Outro tribunal', e('span', { class: 'selo' }, 'Não conectado')),
          e('p', {}, 'Enquanto um tribunal não estiver aqui, cole as publicações à mão. O prazo é contado do mesmo jeito.'),
          e('div', { class: 'botoes' }, e('a', { class: 'botao', href: '#colar' }, icone('copiar'), 'Colar uma publicação')))),
      e('p', { class: 'nota' }, 'O app não pede nem guarda a senha do Eproc. Esta tela mostra como vai ser: nenhuma busca de verdade é feita aqui, e a ligação com o Eproc ainda depende de um tribunal aceitar.'),
    ],
  };
}
