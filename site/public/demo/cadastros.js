// Cadastros à mão: caso, prazo, tarefa e audiência.
import { apagaItem, caso, casoDoProcesso, nomeDoItem, pendente, pendentes, publicacao, salvaCaso, salvaItem, todosOsCasos } from './dados.js';
import { avisoDosDuvidosos, desenhaConta, feriadosDoForo } from './conta.js';
import { completa, curta, distancia, erroDoDiario, hoje, nomeDoDia } from './datas.js';
import { e } from './dom.js';
import { numeroDoProcesso, soDigitos } from './leitura.js';
import { campo } from './pecas.js';
import { contaPrazo, maximo, semExpediente } from './prazo.js';

const texto = (id, value, props) => e('input', { type: 'text', id, value: value ?? '', maxlength: 120, autocomplete: 'off', 'aria-describedby': 'erro', ...props });

// Mostra o primeiro erro junto do campo errado, e some quando a pessoa corrige.
function comErro(controles, le) {
  const p = e('p', { class: 'erro', id: 'erro', role: 'alert' });
  const mostra = ({ onde, motivo = '' }) => {
    for (const x of controles) x.setAttribute('aria-invalid', String(x === onde));
    if (p.textContent !== motivo) p.textContent = motivo;
  };
  return {
    p,
    limpa: () => mostra({}),
    confere: () => { if (p.textContent) mostra(le()); },
    // O que foi lido, ou nada se houver erro.
    le() {
      const r = le();
      mostra(r);
      r.onde?.focus();
      return r.onde ? null : r.pronto;
    },
  };
}

// Os campos de um caso. `le()` devolve o que foi escrito, ou nada se houver erro; `rascunho()`, como está.
export function camposDoCaso(c, id) {
  const nome = texto('k-nome', c.nome), trato = texto('k-trato', c.trato), acao = texto('k-acao', c.acao, { placeholder: 'Exemplo: Aposentadoria especial' });
  const contra = texto('k-contra', c.contra, { placeholder: 'Exemplo: o INSS' }), processo = texto('k-processo', c.processo, { inputmode: 'numeric', maxlength: 30 });
  const orgao = texto('k-orgao', c.orgao, { placeholder: 'Exemplo: Justiça Federal, 2ª Vara' }), situacao = texto('k-situacao', c.situacao, { placeholder: 'Exemplo: Falta o PPP.' });
  const resumo = e('textarea', { id: 'k-resumo', class: 'baixa', maxlength: 2000, value: c.resumo ?? '' });
  const controles = [nome, acao, processo];

  function le() {
    const digitos = soDigitos(processo.value), limpo = (x) => x.value.trim();
    if (!limpo(nome)) return { onde: nome, motivo: 'Escreva o nome do cliente.' };
    if (!limpo(acao)) return { onde: acao, motivo: 'Escreva do que se trata o caso.' };
    if (limpo(processo) && digitos.length !== 20) return { onde: processo, motivo: `O número do processo tem 20 algarismos, e aqui há ${digitos.length}.` };
    const outro = digitos && casoDoProcesso(digitos, id);
    if (outro) return { onde: processo, motivo: `Este número já está no caso de ${outro.nome}.` };
    return { pronto: { nome: limpo(nome), trato: limpo(trato) || limpo(nome).split(/\s+/)[0], acao: limpo(acao), contra: limpo(contra), processo: digitos && numeroDoProcesso(digitos), orgao: limpo(orgao), situacao: limpo(situacao), resumo: limpo(resumo) } };
  }

  const erro = comErro(controles, le);
  for (const x of controles) x.addEventListener('input', erro.confere);
  const todos = { nome, trato, acao, contra, processo, orgao, situacao, resumo };
  return {
    le: erro.le,
    rascunho: () => Object.fromEntries(Object.entries(todos).map(([k, x]) => [k, x.value])),
    parte: e('section', { class: 'formulario' },
      e('div', { class: 'campos largos' }, campo('Cliente', nome), campo('Como chamar nas mensagens', trato, 'Em branco, o app usa o primeiro nome.')),
      e('div', { class: 'campos largos' }, campo('Assunto', acao), campo('Contra quem', contra)),
      e('div', { class: 'campos largos' }, campo('Número do processo', processo, 'Pode ficar em branco se ainda não existe. Com ele, as publicações chegam já no caso.'), campo('Onde corre', orgao)),
      campo('Em que pé está', situacao), campo('Resumo', resumo), erro.p),
  };
}

export function telaCadastroDeCaso(id, pub) {
  const p = pub && publicacao(pub), achado = p?.leu?.processos.length === 1 ? numeroDoProcesso(p.leu.processos[0]) : '';
  const c = id ? caso(id) : { processo: achado, orgao: p && !p.colada ? p.orgao : '' }, volta = id ? `caso/${id}` : pub ? 'publicacoes' : 'casos', campos = camposDoCaso(c, id);
  const salva = () => {
    const pronto = campos.le();
    if (pronto) location.hash = `#${salvaCaso(id, pronto, pub)}`;
  };
  return {
    aba: 'casos', voltar: [volta, id ? c.nome : pub ? 'Publicações' : 'Casos'], titulo: id ? 'Editar caso' : 'Novo caso', sub: id ? c.nome : pub ? 'Para a publicação que chegou sem caso' : 'Só o nome e o assunto são obrigatórios',
    corpo: [e('div', { class: 'estreita' },
      campos.parte,
      e('div', { class: 'botoes fim' }, e('button', { type: 'button', class: 'botao principal', id: 'k-salvar', on: { click: salva } }, id ? 'Salvar' : 'Criar caso'), e('a', { class: 'botao', href: `#${volta}` }, 'Cancelar')))],
  };
}

const tipos = [['tarefa', 'Tarefa'], ['prazo', 'Prazo do processo'], ['audiencia', 'Audiência']];
const titulos = { tarefa: ['O que fazer', 'Exemplo: Ligar para a testemunha'], prazo: ['O que fazer', 'Exemplo: Responder ao laudo'], audiencia: ['Qual audiência', 'Exemplo: Audiência de instrução'] };

export function telaCadastroDeItem(id, quem) {
  const i = id ? pendente(id) : { tipo: 'tarefa', caso: quem ?? '' }, volta = i.caso ? `caso/${i.caso}` : 'prazos';
  const tipo = e('select', { id: 'i-tipo' }, tipos.map(([v, t]) => e('option', { value: v, selected: v === i.tipo }, t)));
  const deQuem = e('select', { id: 'i-caso', 'aria-describedby': 'erro' }, e('option', { value: '' }, 'Escolha o caso'), todosOsCasos().map((c) => e('option', { value: c.id, selected: c.id === i.caso }, `${c.nome}, ${c.acao}`)));
  const modo = e('select', { id: 'i-modo' }, e('option', { value: 'contar' }, 'Contar a partir do Diário'), e('option', { value: 'sei', selected: i.tipo === 'prazo' && !i.conta }, 'Já sei o último dia'));
  const titulo = texto('i-titulo', i.titulo), data = e('input', { type: 'date', id: 'i-data', value: i.data ?? '', 'aria-describedby': 'erro' });
  const hora = e('input', { type: 'time', id: 'i-hora', value: i.hora ?? '', 'aria-describedby': 'erro' }), onde = texto('i-onde', i.onde, { placeholder: 'Sala, endereço ou link' });
  const diario = e('input', { type: 'date', id: 'i-diario', max: hoje, value: i.conta?.diario ?? '', 'aria-describedby': 'erro' }), dias = texto('i-dias', i.conta && String(i.conta.dias), { inputmode: 'numeric', maxlength: 3 });
  const controles = [deQuem, titulo, data, hora, diario, dias];
  const campos = e('div', { class: 'formulario' }), avisos = e('ul', { class: 'pontos avisos', id: 'i-avisos' }), resultado = e('div', { class: 'resultado' });
  const salvar = e('button', { type: 'button', class: 'botao principal', id: 'i-salvar', on: { click: salva } });
  let foro = caso(i.caso)?.foro ?? [];
  const feriados = feriadosDoForo((lista) => { foro = lista; atualiza(); });
  const conta = () => tipo.value === 'prazo' && modo.value === 'contar';

  function problemaDaConta() {
    const motivo = erroDoDiario(diario.value);
    if (motivo) return { onde: diario, motivo };
    const n = dias.value.trim();
    return !/^\d+$/.test(n) || Number(n) < 1 || Number(n) > maximo ? { onde: dias, motivo: `Escreva o prazo em dias, de 1 a ${maximo}.` } : null;
  }

  function le() {
    const pronto = { tipo: tipo.value, caso: deQuem.value, titulo: titulo.value.trim() };
    if (!pronto.caso) return { onde: deQuem, motivo: 'Escolha de que caso é.' };
    if (!pronto.titulo) return { onde: titulo, motivo: tipo.value === 'audiencia' ? 'Escreva qual é a audiência.' : 'Escreva o que precisa ser feito.' };
    if (conta()) {
      const p = problemaDaConta();
      if (p) return p;
      const c = contaPrazo(diario.value, Number(dias.value), foro);
      return { pronto: { ...pronto, data: c.fim, passaPeloRecesso: c.passaPeloRecesso, conta: { diario: diario.value, dias: Number(dias.value) }, foro } };
    }
    if (!data.value) return { onde: data, motivo: 'Escreva a data.' };
    if (data.value < '2020-01-01' || data.value > '2050-12-31') return { onde: data, motivo: 'Confira o ano da data.' };
    if (tipo.value !== 'audiencia') return { pronto: { ...pronto, data: data.value } };
    if (!hora.value) return { onde: hora, motivo: 'Escreva a hora da audiência.' };
    return { pronto: { ...pronto, data: data.value, hora: hora.value, onde: onde.value.trim() } };
  }

  // Avisa, mas não impede: quem decide é o advogado.
  function oQueAvisar(c) {
    const d = c ? c.fim : data.value;
    if (!d) return [];
    const parado = !c && tipo.value !== 'tarefa' && semExpediente(d, foro);
    const junto = tipo.value === 'audiencia' && hora.value && pendentes().find((x) => x.id !== id && x.tipo === 'audiencia' && x.data === d && x.hora === hora.value);
    return [
      d < hoje && `Esta data já passou, ${distancia(d)}.`,
      parado && (parado === 'recesso' ? `O dia ${curta(d)} cai no recesso, de 20/12 a 20/01. Confira a data.` : `O dia ${curta(d)} é ${parado}. Confira a data.`),
      tipo.value === 'prazo' && !c && i.conta && d !== i.data && `A conta do app, com o Diário de ${completa(i.conta.diario)}, deu ${completa(i.data)}. Você escreveu outra data.`,
      junto && `Já há outra audiência nesse dia e nessa hora: ${junto.titulo}, ${caso(junto.caso).nome}.`,
      c && avisoDosDuvidosos(c),
    ].filter(Boolean);
  }

  function atualiza() {
    const c = conta() && !problemaDaConta() ? contaPrazo(diario.value, Number(dias.value), foro) : null;
    resultado.hidden = !c;
    if (c) desenhaConta(resultado, c);
    feriados.mostra(foro);
    const lista = conta() && !c ? [] : oQueAvisar(c);
    avisos.replaceChildren(...lista.map((t) => e('li', {}, t)));
    avisos.hidden = lista.length === 0;
    erro.confere();
  }

  function troca() {
    const t = tipo.value;
    titulo.placeholder = titulos[t][1];
    campos.replaceChildren(...[
      campo(titulos[t][0], titulo),
      t === 'prazo' && campo('Como marcar', modo),
      conta() && e('div', { class: 'campos' }, campo('Saiu no Diário em', diario), campo('Prazo em dias úteis', dias)),
      conta() && e('p', { class: 'nota' }, 'A conta é a do processo civil. Se o prazo for outro, escolha "Já sei o último dia".'),
      !conta() && e('div', { class: 'campos' }, campo(t === 'prazo' ? 'Último dia' : 'Data', data), t === 'audiencia' && campo('Hora', hora)),
      t === 'audiencia' && campo('Onde', onde),
    ].filter(Boolean));
    foroAqui.hidden = !conta();
    salvar.textContent = t === 'prazo' ? 'Conferi, pode salvar' : 'Salvar';
    erro.limpa();
    atualiza();
  }

  function salva() {
    const pronto = erro.le();
    if (!pronto) return;
    const vai = id || quem ? `caso/${pronto.caso}` : 'prazos';
    salvaItem(id, pronto, vai);
    location.hash = `#${vai}`;
  }

  const erro = comErro(controles, le), foroAqui = e('div', {}, feriados.partes);
  tipo.addEventListener('change', troca);
  modo.addEventListener('change', troca);
  deQuem.addEventListener('change', () => { foro = caso(deQuem.value)?.foro ?? []; atualiza(); });
  for (const x of [titulo, data, hora, diario, dias]) x.addEventListener('input', atualiza);
  troca();
  return {
    aba: quem || id ? 'casos' : 'prazos', voltar: [volta, i.caso ? caso(i.caso).nome : 'Prazos'], titulo: id ? 'Editar' : 'Novo prazo ou tarefa', sub: id ? nomeDoItem(i) : quem ? caso(quem).nome : 'Prazo, tarefa ou audiência',
    corpo: [e('div', { class: 'estreita' },
      e('section', { class: 'formulario' }, e('div', { class: 'campos largos' }, campo('Tipo', tipo), campo('Caso', deQuem)), campos, erro.p, avisos, resultado, foroAqui),
      e('div', { class: 'botoes fim' }, salvar, e('a', { class: 'botao', href: `#${volta}` }, 'Cancelar'), id && e('button', { type: 'button', class: 'botao', id: 'i-apagar', on: { click: () => { apagaItem(id, volta); location.hash = `#${volta}`; } } }, 'Apagar')))],
  };
}
