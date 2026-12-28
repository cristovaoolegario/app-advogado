// Colar uma publicação: o app acha o processo, a data e o prazo no texto, e a pessoa confirma.
import { caso, cola, colando, guardaColando, repetida, todosOsCasos } from './dados.js';
import { completa, erroDoDiario, hoje } from './datas.js';
import { textoDeExemplo } from './exemplos.js';
import { e, icone } from './dom.js';
import { leTexto, soDigitos } from './leitura.js';
import { secao } from './pecas.js';

const lista = (valores) => `${valores.slice(0, -1).join(', ')} e ${valores.at(-1)} dias`;

export function telaColar() {
  const r = colando();
  const texto = e('textarea', { id: 'p-texto', maxlength: 20000, value: r.texto, 'aria-describedby': 'p-dica p-erro' });
  const diario = e('input', { type: 'date', id: 'p-diario', max: hoje, value: r.diario, 'aria-describedby': 'p-dica-data p-erro' });
  const deQuem = e('select', { id: 'p-caso' }, e('option', { value: '' }, 'Ainda não sei'), todosOsCasos().map((c) => e('option', { value: c.id }, `${c.nome}, ${c.acao}`)));
  deQuem.value = r.caso;
  const erro = e('p', { class: 'erro', id: 'p-erro', role: 'alert' }), achado = e('dl', { class: 'dados', id: 'achado', 'aria-live': 'polite' }), avisos = e('ul', { class: 'pontos', id: 'p-avisos' });

  const problema = () => (!texto.value.trim() ? [texto, 'Cole o texto da publicação.'] : erroDoDiario(diario.value) ? [diario, erroDoDiario(diario.value)] : [null, '']);
  function mostraErro([campo, motivo]) {
    for (const x of [texto, diario]) x.setAttribute('aria-invalid', String(x === campo));
    erro.textContent = motivo;
  }

  const achados = secao('O que o app achou', {}, achado, avisos);

  function atualiza() {
    const l = leTexto(texto.value), casos = todosOsCasos().filter((c) => l.processos.includes(soDigitos(c.processo)));
    // O que o texto diz preenche o campo até a pessoa mexer nele.
    if (!r.mexeuNaData) diario.value = l.diario ?? '';
    if (!r.mexeuNoCaso) deQuem.value = casos.length === 1 ? casos[0].id : '';
    Object.assign(r, { texto: texto.value, diario: diario.value, caso: deQuem.value });
    guardaColando(r);
    const tem = texto.value.trim() !== '', igual = tem && repetida(texto.value, diario.value);
    achados.hidden = !tem;
    achado.replaceChildren(...[
      ['Processo', casos.length === 1 ? casos[0].nome : casos.length > 1 ? 'O texto tem números de mais de um caso' : l.processos.length ? 'O número não está em nenhum caso' : 'Não achei o número'],
      ['Diário', l.diario ? completa(l.diario) : 'Não achei a data'],
      ['Prazo', l.dias ? `${l.dias} ${l.dias === 1 ? 'dia' : 'dias'}` : l.valores.length > 1 ? `Fala em ${lista(l.valores)}. Você escolhe na próxima tela` : 'Não achei um prazo claro. Você escreve na próxima tela'],
    ].flatMap(([k, v]) => [e('dt', {}, k), e('dd', {}, v)]));
    const pontos = [
      l.diario && r.diario && l.diario !== r.diario && `O texto diz que saiu no Diário em ${completa(l.diario)}, e o campo tem outra data.`,
      casos.length === 1 && r.caso && r.caso !== casos[0].id && `O número do processo é do caso de ${casos[0].nome}, e você escolheu ${caso(r.caso).nome}.`,
      igual && `Esta publicação parece já estar no app${igual.caso ? `, no caso de ${caso(igual.caso).nome}` : ', sem caso'}. Se for a mesma, não precisa guardar de novo.`,
    ].filter(Boolean);
    avisos.replaceChildren(...pontos.map((t) => e('li', {}, t)));
    avisos.hidden = pontos.length === 0;
    if (erro.textContent) mostraErro(problema());
  }

  function guarda() {
    const p = problema();
    mostraErro(p);
    if (p[0]) { p[0].focus(); return; }
    const id = cola(r);
    location.hash = r.caso ? `#conferir/${id}` : '#publicacoes';
  }

  texto.addEventListener('input', atualiza);
  diario.addEventListener('input', () => { r.mexeuNaData = true; atualiza(); });
  deQuem.addEventListener('change', () => { r.mexeuNoCaso = true; atualiza(); });
  const exemplo = () => { texto.value = textoDeExemplo; r.mexeuNaData = false; r.mexeuNoCaso = false; atualiza(); texto.focus(); };
  atualiza();
  return {
    aba: 'publicacoes', voltar: ['publicacoes', 'Publicações'], titulo: 'Colar uma publicação', sub: 'Quando a busca não trouxe, ou o tribunal ainda não está conectado',
    corpo: [e('div', { class: 'colunas' },
      e('div', {},
        secao(null, {}, e('label', { for: 'p-texto' }, e('strong', {}, 'Texto da publicação')), e('p', { class: 'nota', id: 'p-dica' }, 'Cole inteiro, como saiu no Diário. O texto fica só nesta aba e não é enviado a ninguém.'), texto,
          e('div', { class: 'botoes' }, e('button', { type: 'button', class: 'botao', id: 'exemplo', on: { click: exemplo } }, 'Usar um exemplo')))),
      e('div', {},
        achados,
        e('section', { class: 'formulario' },
          e('div', { class: 'campo' }, e('label', { for: 'p-diario' }, 'Saiu no Diário em'), diario, e('p', { class: 'nota', id: 'p-dica-data' }, 'É o dia da disponibilização. A data da publicação costuma ser o dia útil seguinte.')),
          e('label', { class: 'campo' }, 'Caso', deQuem), erro),
        e('div', { class: 'botoes fim' }, e('button', { type: 'button', class: 'botao principal', id: 'p-guardar', on: { click: guarda } }, icone('certo'), 'Guardar e conferir'), e('a', { class: 'botao', href: '#publicacoes' }, 'Deixar para depois'))))],
  };
}
