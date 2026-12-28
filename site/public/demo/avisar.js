// O app escreve, o advogado lê e envia. Nada sai daqui sozinho.
import { caso, cobranca, guardaCobranca, guardaMensagem, honorario, marcaAvisado, marcaCobrado, mensagem, oQueE, porConferir } from './dados.js';
import { curta, distancia } from './datas.js';
import { dinheiro } from './dinheiro.js';
import { e, icone } from './dom.js';
import { alerta, linha, secao } from './pecas.js';

// O que as duas mensagens têm em comum: o texto, o envio à mão e o "já enviei".
function escreve({ texto, guardar, antes, depois, enviei, marcar }) {
  const area = e('textarea', { id: 'mensagem', maxlength: 2000, value: texto, 'aria-describedby': 'dica' }), estado = e('p', { class: 'nota', role: 'status' });
  area.addEventListener('input', () => guardar(area.value));
  const copia = async () => {
    try { await navigator.clipboard.writeText(area.value); estado.textContent = 'Mensagem copiada.'; } catch { area.focus(); area.select(); estado.textContent = 'O navegador não deixou copiar. O texto está selecionado: copie pelo teclado.'; }
  };
  return [e('div', { class: 'estreita' },
    antes,
    secao(null, {}, e('label', { for: 'mensagem' }, e('strong', {}, 'Mensagem')), e('p', { class: 'nota', id: 'dica' }, 'Leia e mude o que quiser antes de enviar.'), area),
    depois,
    e('div', { class: 'botoes pilha' },
      e('button', { type: 'button', class: 'botao verde', on: { click: () => { estado.textContent = 'Na demonstração, o WhatsApp não abre e nada é enviado. No app, a conversa abre com este texto, e é você quem envia.'; } } }, icone('conversa'), 'Abrir no WhatsApp'),
      e('button', { type: 'button', class: 'botao', on: { click: copia } }, icone('copiar'), 'Copiar mensagem'),
      e('button', { type: 'button', class: 'botao principal', id: 'avisado', on: { click: marcar } }, icone('certo'), enviei)),
    estado)];
}

export function telaAvisar(id) {
  const c = caso(id), falta = porConferir().find((p) => p.caso === id);
  return {
    aba: 'casos', voltar: [`caso/${id}`, c.nome], titulo: 'Avisar o cliente', sub: `${c.nome}, último aviso ${distancia(c.ultimoAviso)}`,
    corpo: escreve({
      texto: mensagem(c), guardar: (t) => guardaMensagem(id, t),
      antes: falta && alerta('Há uma publicação deste caso para conferir. Confira antes, e a mensagem já sai com o prazo certo. ', e('a', { href: `#conferir/${falta.id}` }, 'Conferir prazo')),
      depois: c.origem && secao('De onde veio', {}, linha(e('strong', {}, `Publicação de ${curta(c.origem.diario)}`), 'Conferida por você hoje'), linha(e('strong', {}, `Prazo de ${curta(c.origem.fim)}`), c.origem.prazo)),
      enviei: 'Já enviei, marcar como avisado', marcar: () => { marcaAvisado(id); location.hash = `#caso/${id}`; },
    }),
  };
}

export function telaCobrar(id) {
  const h = honorario(id), c = caso(h.caso);
  return {
    aba: 'honorarios', voltar: ['honorarios', 'Honorários'], titulo: 'Cobrar honorário', sub: `${c.nome}, ${oQueE(h)}, ${dinheiro(h.valor)}`,
    corpo: escreve({
      texto: cobranca(h), guardar: (t) => guardaCobranca(id, t),
      depois: secao('De onde veio', {}, linha(e('strong', {}, `Vencimento em ${curta(h.vence)}`), `Venceu ${distancia(h.vence)}${h.cobrado ? `, cobrada ${distancia(h.cobrado)}` : ''}`)),
      enviei: 'Já enviei, marcar como cobrado', marcar: () => { marcaCobrado(id, 'honorarios'); location.hash = '#honorarios'; },
    }),
  };
}
