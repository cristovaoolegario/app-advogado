// O app escreve, o advogado lê e envia. Nada sai daqui sozinho.
import { caso, guardaMensagem, marcaAvisado, mensagem, porConferir } from './dados.js';
import { curta, distancia } from './datas.js';
import { e, icone } from './dom.js';
import { alerta, linha, secao } from './pecas.js';

export function telaAvisar(id) {
  const c = caso(id), falta = porConferir().find((p) => p.caso === id);
  const area = e('textarea', { id: 'mensagem', maxlength: 2000, value: mensagem(c), 'aria-describedby': 'dica' });
  const estado = e('p', { class: 'nota', role: 'status' });
  area.addEventListener('input', () => guardaMensagem(id, area.value));
  const copia = async () => {
    try { await navigator.clipboard.writeText(area.value); estado.textContent = 'Mensagem copiada.'; } catch { area.focus(); area.select(); estado.textContent = 'O navegador não deixou copiar. O texto está selecionado: copie pelo teclado.'; }
  };
  return {
    aba: 'casos', voltar: [`caso/${id}`, c.nome], titulo: 'Avisar o cliente', sub: `${c.nome}, último aviso ${distancia(c.ultimoAviso)}`,
    corpo: [e('div', { class: 'estreita' },
      falta && alerta('Há uma publicação deste caso para conferir. Confira antes, e a mensagem já sai com o prazo certo. ', e('a', { href: `#conferir/${falta.id}` }, 'Conferir prazo')),
      secao(null, {}, e('label', { for: 'mensagem' }, e('strong', {}, 'Mensagem')), e('p', { class: 'nota', id: 'dica' }, 'Leia e mude o que quiser antes de enviar.'), area),
      c.origem && secao('De onde veio', {}, linha(e('strong', {}, `Publicação de ${curta(c.origem.diario)}`), 'Conferida por você hoje'), linha(e('strong', {}, `Prazo de ${curta(c.origem.fim)}`), c.origem.prazo)),
      e('div', { class: 'botoes pilha' },
        e('button', { type: 'button', class: 'botao verde', on: { click: () => { estado.textContent = 'Na demonstração, o WhatsApp não abre e nada é enviado. No app, a conversa abre com este texto, e é você quem envia.'; } } }, icone('conversa'), 'Abrir no WhatsApp'),
        e('button', { type: 'button', class: 'botao', on: { click: copia } }, icone('copiar'), 'Copiar mensagem'),
        e('button', { type: 'button', class: 'botao principal', id: 'avisado', on: { click: () => { marcaAvisado(id); location.hash = `#caso/${id}`; } } }, icone('certo'), 'Já enviei, marcar como avisado')),
      estado)],
  };
}
