// Contar um atendimento: a pessoa escreve o que o cliente contou, confere o que o app montou e cria o caso.
import { camposDoCaso } from './cadastros.js';
import { contando, criaDoAtendimento, guardaContando, todosOsCasos } from './dados.js';
import { curta, hoje, somaDias } from './datas.js';
import { e, icone } from './dom.js';
import { textoIgual } from './leitura.js';
import { alerta, secao } from './pecas.js';
import { atendimentos } from './respostas.js';

const exemploDe = (texto) => atendimentos.find((a) => textoIgual(a.texto.join(''), texto));

// O que vai para a conferência. Sem autorização, ou sem resposta pronta, começa vazio.
function propoe({ texto, autorizou }) {
  const a = autorizou && exemploDe(texto), marca = (nome) => ({ nome, sim: true });
  if (!a) return { campos: {}, tarefas: [], documentos: [], perguntas: [] };
  return { campos: a.campos, tarefas: a.tarefas.map(([nome, dias]) => ({ ...marca(nome), data: somaDias(hoje, dias) })), documentos: a.documentos.map(marca), perguntas: a.perguntas.map(marca) };
}

export function telaAtendimento() {
  const r = contando();
  const texto = e('textarea', { id: 'a-texto', maxlength: 20000, value: r.texto, 'aria-describedby': 'a-dica a-erro' }), erro = e('p', { class: 'erro', id: 'a-erro', role: 'alert' });
  const autorizou = e('input', { type: 'checkbox', id: 'a-autorizou', checked: r.autorizou }), efeito = e('p', { class: 'nota', id: 'a-efeito', 'aria-live': 'polite' });
  const seguir = e('button', { type: 'button', class: 'botao principal', id: 'a-seguir', on: { click: segue } });

  function atualiza() {
    // Mudou o que o app leria: o que estava montado deixa de valer.
    if (r.texto !== texto.value || r.autorizou !== autorizou.checked) r.proposta = undefined;
    Object.assign(r, { texto: texto.value, autorizou: autorizou.checked });
    guardaContando(r);
    efeito.textContent = r.autorizou ? 'A IA sugere, e você confere tudo antes de criar o caso. Nomes e documentos viram códigos antes de ir para ela.' : 'Sem a autorização, a IA não lê o texto. Você preenche o caso com ele ao lado.';
    seguir.textContent = r.autorizou ? 'Montar o caso' : 'Preencher à mão';
    if (texto.value.trim()) { erro.textContent = ''; texto.setAttribute('aria-invalid', 'false'); }
  }

  function segue() {
    if (!texto.value.trim()) {
      erro.textContent = 'Escreva o que o cliente contou.';
      texto.setAttribute('aria-invalid', 'true');
      texto.focus();
      return;
    }
    r.proposta ??= propoe(r);
    guardaContando(r);
    location.hash = '#atendimento-conferir';
  }

  const usa = (a) => () => { texto.value = a.texto.join(''); autorizou.checked = true; atualiza(); texto.focus(); };
  texto.addEventListener('input', atualiza);
  autorizou.addEventListener('change', atualiza);
  atualiza();
  return {
    aba: 'casos', voltar: ['casos', 'Casos'], titulo: 'Contar um atendimento', sub: 'Conte com as suas palavras, e o caso sai montado',
    corpo: [e('div', { class: 'estreita' },
      secao(null, {}, e('label', { for: 'a-texto' }, e('strong', {}, 'O que o cliente contou')), e('p', { class: 'nota', id: 'a-dica' }, 'Escreva sem se preocupar com a ordem. Para ditar, use o microfone do teclado. Nesta demonstração, o texto fica só nesta aba.'), texto, erro,
        e('p', { class: 'nota exemplos' }, 'Ou use um exemplo:'), e('div', { class: 'botoes fim lado' }, atendimentos.map((a) => e('button', { type: 'button', class: 'botao', on: { click: usa(a) } }, a.nome)))),
      secao(null, {}, e('label', { class: 'linha' }, autorizou, e('span', { class: 'texto' }, e('strong', {}, 'O cliente autorizou por escrito o uso de IA'))), efeito),
      e('div', { class: 'botoes fim' }, seguir, e('a', { class: 'botao', href: '#casos' }, 'Deixar para depois')))],
  };
}

// Uma lista para marcar, com o campo para acrescentar. `junta` guarda o que ficou escrito no campo.
function paraMarcar({ k, titulo, vazio, rotulo, lista, nota, novo, muda }) {
  const linhas = e('div'), campo = e('input', { type: 'text', id: `a-${k}`, maxlength: 120, autocomplete: 'off' });
  function mostra() {
    linhas.replaceChildren(...(lista.length ? lista.map((x) => e('label', { class: 'linha' },
      e('input', { type: 'checkbox', checked: x.sim, on: { change: (ev) => { x.sim = ev.target.checked; muda(); } } }),
      e('span', { class: 'texto' }, e('strong', {}, x.nome), nota && e('span', { class: 'nota' }, nota(x))))) : [e('p', { class: 'nota' }, vazio)]));
  }
  function junta() {
    const nome = campo.value.trim();
    if (!nome) return;
    const igual = lista.find((x) => textoIgual(x.nome, nome));
    if (igual) igual.sim = true; else lista.push({ nome, sim: true, ...novo });
    campo.value = '';
    muda();
    mostra();
  }
  campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); junta(); } });
  mostra();
  return {
    junta,
    parte: secao(titulo, { id: `a-lista-${k}` }, linhas, e('div', { class: 'foro' }, e('label', { class: 'campo' }, rotulo, campo),
      e('button', { type: 'button', class: 'botao', 'aria-label': `Acrescentar: ${rotulo.toLowerCase()}`, on: { click: () => { junta(); campo.focus(); } } }, 'Acrescentar'))),
  };
}

export function telaConferirAtendimento() {
  const r = structuredClone(contando()), p = r.proposta, a = r.autorizou && exemploDe(r.texto), campos = camposDoCaso(p.campos), avisos = e('ul', { class: 'pontos', id: 'a-avisos' });
  const guardaTudo = () => { p.campos = campos.rascunho(); guardaContando(r); };

  const listas = [
    { k: 'tarefa', titulo: 'Tarefas', vazio: 'Nenhuma tarefa ainda.', rotulo: 'Outra tarefa', lista: p.tarefas, nota: (x) => `Para ${curta(x.data)}`, novo: { data: somaDias(hoje, 1) } },
    { k: 'documento', titulo: 'Documentos que faltam', vazio: 'Nenhum documento ainda.', rotulo: 'Outro documento', lista: p.documentos },
    { k: 'pergunta', titulo: 'Falta perguntar', vazio: 'Nenhuma pergunta ainda.', rotulo: 'Outra pergunta', lista: p.perguntas },
  ].map((x) => paraMarcar({ ...x, muda: guardaTudo }));

  function atualiza() {
    const nome = campos.rascunho().nome.trim(), iguais = nome ? todosOsCasos().filter((c) => textoIgual(c.nome, nome)) : [];
    avisos.replaceChildren(...[
      iguais.length > 0 && `${nome} já tem ${iguais.length === 1 ? 'um caso' : `${iguais.length} casos`} aqui: ${iguais.map((c) => c.acao).join(', ')}. Veja se este é outro.`,
      a && 'A IA pode entender errado ou deixar algo de fora. Compare com o que você escreveu.',
      'O app não conta o prazo para entrar com a ação. Veja se há prescrição ou decadência.',
    ].filter(Boolean).map((t) => e('li', {}, t)));
  }

  function cria() {
    for (const l of listas) l.junta();
    const pronto = campos.le();
    if (pronto) location.hash = `#caso/${criaDoAtendimento(pronto, r)}`;
  }

  campos.parte.addEventListener('input', () => { guardaTudo(); atualiza(); });
  atualiza();
  const semNomes = a && a.codigos.reduce((t, [nome, codigo]) => t.replaceAll(nome, codigo), r.texto);
  return {
    aba: 'casos', voltar: ['atendimento', 'Contar um atendimento'], titulo: 'Conferir o caso', sub: 'Nada é criado antes de você conferir',
    corpo: [
      !a && alerta(r.autorizou ? 'Nesta demonstração, só os dois exemplos têm resposta pronta. O seu texto não foi lido por nenhuma IA. Preencha o caso à mão.' : 'A IA não leu este texto, porque o cliente não autorizou. Preencha o caso à mão.'),
      e('div', { class: 'colunas iguais' },
        e('div', {},
          secao('O que você contou', {}, e('blockquote', {}, a ? a.texto.map((t, i) => (i % 2 ? e('mark', {}, t) : t)) : r.texto),
            a && [e('p', { class: 'nota' }, 'Marcado: o que sustenta a sugestão. Resposta pronta, escrita para este exemplo.'), e('details', {}, e('summary', {}, 'O que iria para a IA, sem os nomes'), e('blockquote', {}, semNomes))]),
          secao('Confira antes de criar', { class: 'destaque' }, avisos)),
        e('div', {}, campos.parte, listas.map((l) => l.parte),
          e('div', { class: 'botoes fim' }, e('button', { type: 'button', class: 'botao principal', id: 'a-criar', on: { click: cria } }, icone('certo'), 'Conferi, pode criar'), e('a', { class: 'botao', href: '#casos' }, 'Deixar para depois')))),
    ],
  };
}
