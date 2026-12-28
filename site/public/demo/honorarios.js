import { aReceber, atrasados, caso, criaHonorario, honorariosDe, soma, todosOsCasos } from './dados.js';
import { completa, hoje, maiuscula, nomeDoMes, somaMeses } from './datas.js';
import { dinheiro, dinheiroCurto, leDinheiro, lePercentual } from './dinheiro.js';
import { e } from './dom.js';
import { cabeca, listaDeHonorarios, secao } from './pecas.js';

const mes = hoje.slice(0, 7), noMes = (d) => d?.slice(0, 7) === mes;

export function telaHonorarios(mostrar) {
  const falta = aReceber(), agora = falta.filter((h) => h.vence.slice(0, 7) <= mes), depois = falta.filter((h) => h.vence.slice(0, 7) > mes);
  const recebidos = honorariosDe().filter((h) => noMes(h.recebido)).sort((a, b) => a.recebido.localeCompare(b.recebido)), fim = honorariosDe().filter((h) => !h.vence);
  const total = (lista, nome, classe) => e('div', { class: classe }, e('dt', {}, nome), e('dd', {}, dinheiroCurto(soma(lista))));
  const lista = (l) => listaDeHonorarios(l, 'honorarios', mostrar), atraso = atrasados();
  return {
    aba: 'honorarios', titulo: 'Honorários', sub: `${maiuscula(nomeDoMes(hoje))} de ${hoje.slice(0, 4)}`,
    corpo: [
      e('dl', { class: 'totais' }, total(atraso, 'atrasado', atraso.length > 0 && 'perto'), total(agora.filter((h) => h.vence >= hoje), 'a vencer'), total(recebidos, 'recebido')),
      e('div', { class: 'colunas' },
        e('div', {},
          e('section', {}, cabeca('A receber', e('a', { class: 'ligacao', href: '#honorario-novo' }, 'Novo honorário')), agora.length > 0 ? lista(agora) : e('p', { class: 'nota' }, 'Nada a receber neste mês.')),
          depois.length > 0 && secao('Nos próximos meses', {}, lista(depois))),
        e('div', {},
          fim.length > 0 && secao('No fim do processo', {}, lista(fim)),
          recebidos.length > 0 && secao(`Recebidos em ${nomeDoMes(hoje)}`, {}, lista(recebidos)))),
    ],
  };
}

const tipos = [['entrada', 'Entrada ou valor único'], ['parcela', 'Parcelas por mês'], ['exito', 'Êxito: parte do que o cliente receber'], ['sucumbencia', 'Sucumbência: o que o juiz fixar']];

export function telaNovoHonorario(quem) {
  const volta = quem ? `caso/${quem}` : 'honorarios';
  const deQuem = e('select', { id: 'h-caso', 'aria-describedby': 'h-erro' }, e('option', { value: '' }, 'Escolha o caso'), todosOsCasos().map((c) => e('option', { value: c.id, selected: c.id === quem }, `${c.nome}, ${c.acao}`)));
  const tipo = e('select', { id: 'h-tipo' }, tipos.map(([v, t]) => e('option', { value: v }, t)));
  const texto = (id, props) => e('input', { type: 'text', id, autocomplete: 'off', 'aria-describedby': 'h-erro', ...props });
  const valor = texto('h-valor', { inputmode: 'decimal', placeholder: '1.400,00', maxlength: 16 }), parcelas = texto('h-parcelas', { inputmode: 'numeric', maxlength: 2, value: '3' });
  const vence = e('input', { type: 'date', id: 'h-vence', 'aria-describedby': 'h-erro' }), percentual = texto('h-percentual', { inputmode: 'decimal', placeholder: '30', maxlength: 5 });
  const campos = e('div', { class: 'campos' }), resumo = e('p', { class: 'nota', id: 'h-resumo', 'aria-live': 'polite' }), erro = e('p', { class: 'erro', id: 'h-erro', role: 'alert' });
  const todos = [deQuem, valor, parcelas, vence, percentual];

  // O honorário pronto para salvar, ou o primeiro campo errado e o motivo.
  function le() {
    const novo = { caso: deQuem.value, tipo: tipo.value };
    if (!novo.caso) return { campo: deQuem, motivo: 'Escolha de que caso é o honorário.' };
    if (tipo.value === 'sucumbencia') return { novo };
    if (tipo.value === 'exito') {
      novo.percentual = lePercentual(percentual.value);
      return novo.percentual ? { novo } : { campo: percentual, motivo: 'Escreva a porcentagem, até 100. Exemplo: 30 ou 12,5.' };
    }
    novo.valor = leDinheiro(valor.value);
    if (!novo.valor) return { campo: valor, motivo: 'Escreva o valor em reais. Exemplo: 1.400,00.' };
    if (tipo.value === 'parcela') {
      if (!/^\d+$/.test(parcelas.value.trim()) || Number(parcelas.value) < 2 || Number(parcelas.value) > 60) return { campo: parcelas, motivo: 'Escreva quantas parcelas são, de 2 a 60.' };
      novo.parcelas = Number(parcelas.value);
    }
    novo.vence = vence.value;
    if (!novo.vence) return { campo: vence, motivo: 'Escreva a data do vencimento.' };
    if (novo.vence < '2020-01-01' || novo.vence > '2050-12-31') return { campo: vence, motivo: 'Confira o ano do vencimento.' };
    return { novo };
  }

  function mostraErro({ campo, motivo = '' } = {}) {
    for (const x of todos) x.setAttribute('aria-invalid', String(x === campo));
    erro.textContent = motivo;
  }

  function atualiza() {
    const { novo } = le();
    resumo.textContent = novo?.parcelas ? `${novo.parcelas} parcelas de ${dinheiro(novo.valor)}, de ${completa(novo.vence)} a ${completa(somaMeses(novo.vence, novo.parcelas - 1))}. Total: ${dinheiro(novo.valor * novo.parcelas)}.` : '';
    if (erro.textContent) mostraErro(novo ? {} : le());
  }

  function trocaTipo() {
    const p = tipo.value === 'parcela', campo = (nome, x) => e('label', { class: 'campo' }, nome, x);
    campos.replaceChildren(...(tipo.value === 'exito' ? [campo('Porcentagem do que o cliente receber', percentual)] : tipo.value === 'sucumbencia' ? []
      : [campo(p ? 'Valor de cada parcela' : 'Valor', valor), ...(p ? [campo('Quantas parcelas', parcelas)] : []), campo(p ? 'Primeiro vencimento' : 'Vencimento', vence)]));
    campos.hidden = tipo.value === 'sucumbencia';
    mostraErro();
    atualiza();
  }

  function salva() {
    const r = le();
    mostraErro(r);
    if (r.campo) { r.campo.focus(); return; }
    criaHonorario(r.novo, volta);
    location.hash = `#${volta}`;
  }

  tipo.addEventListener('change', trocaTipo);
  for (const x of todos) x.addEventListener('input', atualiza);
  trocaTipo();
  return {
    aba: 'honorarios', voltar: [volta, quem ? caso(quem).nome : 'Honorários'], titulo: 'Novo honorário', sub: 'O que foi combinado com o cliente',
    corpo: [e('div', { class: 'estreita' },
      e('section', { class: 'formulario' }, e('label', { class: 'campo' }, 'Caso', deQuem), e('label', { class: 'campo' }, 'Como é', tipo), campos, resumo, erro),
      e('div', { class: 'botoes fim' }, e('button', { type: 'button', class: 'botao principal', id: 'h-salvar', on: { click: salva } }, 'Salvar honorário'), e('a', { class: 'botao', href: `#${volta}` }, 'Cancelar')))],
  };
}
