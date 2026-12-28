// Conferir a publicação: o texto original de um lado, a conta do outro. Nada é salvo sem o toque no botão.
import { caso, dataDaTarefa, guardaRascunho, guardaSemPrazo, publicacao, rascunho, salvaPrazo } from './dados.js';
import { avisoDosDuvidosos, desenhaConta, feriadosDoForo } from './conta.js';
import { completa, curta, distancia, erroDoDiario, hoje } from './datas.js';
import { e } from './dom.js';
import { secao } from './pecas.js';
import { contaPrazo, maximo } from './prazo.js';

function avisos(p, r, conta) {
  const lista = [], foro = r.foro.filter((f) => f.data >= r.diario && f.data <= conta.fim), duvida = avisoDosDuvidosos(conta), l = p.leu ?? {};
  if (l.corridos) lista.push('O texto fala em dias corridos, e esta conta é só em dias úteis. A data certa pode ser antes desta.');
  if (l.horas) lista.push('O texto fala em prazo em horas, que o app não conta.');
  if (l.dobro) lista.push('O texto fala em dobro. O app não dobra sozinho: escreva o número de dias já dobrado, se valer para você.');
  if (l.diario && l.diario !== r.diario) lista.push(`O texto diz que saiu no Diário em ${completa(l.diario)}, e a conta usa outra data.`);
  if (conta.fim < hoje) lista.push(`Este prazo já venceu, ${distancia(conta.fim)}. Confira a data do Diário.`);
  if (!l.diario && r.diario !== p.diario) lista.push(`A publicação é do Diário de ${completa(p.diario)}, e a conta usa outra data.`);
  if (p.dias && Number(r.dias) !== p.dias) lista.push(`O texto fala em ${p.dias} dias, e a conta usa ${r.dias}.`);
  if (l.valores?.length > 1) lista.push(`O texto fala em mais de um prazo: ${l.valores.join(' e ')} dias. Veja qual é o seu.`);
  if (duvida) lista.push(duvida);
  if (!l.uteis) lista.push('O despacho não diz se são dias úteis. O app usou a regra do processo civil.');
  if (!foro.length) lista.push(`Não há feriado deste foro cadastrado entre ${curta(r.diario)} e ${curta(conta.fim)}.`);
  lista.push('Se já existe outro prazo aberto neste caso, veja se este despacho muda a data.');
  return lista;
}

export function telaConferir(id, mostrar) {
  const p = publicacao(id), c = caso(p.caso), r = structuredClone(rascunho(id));
  let conta = null;

  const diario = e('input', { type: 'date', id: 'c-diario', required: true, max: hoje, value: r.diario, 'aria-describedby': 'c-erro' });
  const dias = e('input', { type: 'text', inputmode: 'numeric', id: 'c-dias', maxlength: 3, autocomplete: 'off', value: r.dias, 'aria-describedby': 'c-erro' });
  const nome = e('input', { type: 'text', id: 'c-nome', maxlength: 80, autocomplete: 'off', placeholder: 'Exemplo: Responder ao laudo', value: r.nome, 'aria-describedby': 'c-erro-nome' }), erroNome = e('p', { class: 'erro', id: 'c-erro-nome', role: 'alert' });
  const erro = e('p', { class: 'erro', id: 'c-erro', role: 'alert' }), resultado = e('div', { class: 'resultado' }), confira = e('ul', { class: 'pontos' }), tarefas = e('div');
  const feriados = feriadosDoForo((foro) => { r.foro = foro; troca(); });
  const salvar = e('button', { type: 'button', class: 'botao principal', id: 'salvar', on: { click: salva } }, 'Conferi, pode salvar');

  function salva() {
    if (!r.nome.trim()) { erroNome.textContent = 'Escreva o que você precisa fazer neste prazo.'; nome.setAttribute('aria-invalid', 'true'); nome.focus(); return; }
    salvaPrazo(id, { ...r, nome: r.nome.trim() }, conta);
    location.hash = `#caso/${p.caso}`;
  }

  function problema() {
    const data = erroDoDiario(r.diario);
    if (data) return [diario, data];
    if (p.leu && r.dias === '') return [dias, p.leu.valores.length > 1 ? 'O texto fala em mais de um prazo. Escreva quantos dias valem para você.' : 'Não achei um prazo claro no texto. Leia e escreva quantos dias são.'];
    if (!/^\d+$/.test(r.dias) || Number(r.dias) < 1 || Number(r.dias) > maximo) return [dias, `Escreva o prazo em dias, de 1 a ${maximo}.`];
    return [null, ''];
  }

  function atualiza() {
    const [campo, texto] = problema();
    for (const x of [diario, dias]) x.setAttribute('aria-invalid', String(x === campo));
    if (erro.textContent !== texto) erro.textContent = texto;
    salvar.disabled = Boolean(campo);
    resultado.hidden = Boolean(campo);
    confira.closest('section')?.toggleAttribute('hidden', Boolean(campo));
    if (campo) return;
    conta = contaPrazo(r.diario, Number(r.dias), r.foro);
    desenhaConta(resultado, conta);
    confira.replaceChildren(...avisos(p, r, conta).map((t) => e('li', {}, t)));
    tarefas.replaceChildren(...p.tarefas.map(([titulo, quando], i) => e('label', { class: 'linha' },
      e('input', { type: 'checkbox', checked: !r.fora.includes(i), on: { change: (ev) => { r.fora = ev.target.checked ? r.fora.filter((x) => x !== i) : [...r.fora, i]; guardaRascunho(id, r); } } }),
      e('span', { class: 'texto' }, e('strong', {}, titulo), e('span', { class: 'nota' }, `Tarefa para ${curta(dataDaTarefa(quando, conta))}`)))));
    feriados.mostra(r.foro);
  }

  function troca() { guardaRascunho(id, r); atualiza(); }
  diario.addEventListener('input', () => { r.diario = diario.value; troca(); });
  dias.addEventListener('input', () => { r.dias = dias.value.trim(); troca(); });
  nome.addEventListener('input', () => { r.nome = nome.value; erroNome.textContent = ''; nome.setAttribute('aria-invalid', 'false'); guardaRascunho(id, r); });

  const conferir = secao('Confira no original', { class: 'destaque' }, confira);
  atualiza();
  return {
    aba: 'publicacoes', voltar: ['publicacoes', 'Publicações'], titulo: 'Conferir publicação', sub: `${c.nome}, ${c.acao.toLowerCase()}`,
    corpo: [e('div', { class: 'colunas iguais' },
      e('div', {},
        secao('O que saiu', {}, e('blockquote', {}, p.texto.map((t, i) => (i % 2 ? e('mark', {}, t) : t))), e('p', { class: 'nota' }, `Diário de ${completa(p.diario)}, ${p.orgao}`)),
        secao('O que quer dizer', {}, e('p', {}, p.leitura ?? 'O app marcou os prazos que achou no texto, mas nesta demonstração ele ainda não explica publicações coladas. Leia o texto inteiro antes de salvar.')),
        conferir),
      e('div', {},
        secao('Prazo', {},
          p.colada && [e('label', { class: 'campo' }, 'O que você precisa fazer', nome), erroNome],
          e('div', { class: 'campos' }, e('label', { class: 'campo' }, 'Saiu no Diário em', diario), e('label', { class: 'campo' }, 'Prazo em dias úteis', dias)), erro, resultado,
          feriados.partes),
        secao('O que fazer', {}, tarefas),
        e('div', { class: 'botoes fim' }, salvar, p.colada && e('button', { type: 'button', class: 'botao', id: 'sem-prazo', on: { click: () => { guardaSemPrazo(id); location.hash = `#caso/${p.caso}`; } } }, 'Não tem prazo, só guardar no caso'), e('a', { class: 'botao', href: '#publicacoes' }, 'Deixar para depois'))))],
  };
}
