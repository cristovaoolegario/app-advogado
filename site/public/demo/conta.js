// A conta de um prazo desenhada: último dia, calendário e o motivo de cada dia.
import { completa, curta, diaDaSemana, hoje, maiuscula, mesEAno, nomeDoDia, somaDias } from './datas.js';
import { e } from './dom.js';
import { duvidosos, motivos } from './prazo.js';

const classes = { diario: 'marco', publicacao: 'marco', conta: 'conta', recesso: 'recesso', feriado: 'feriado', 'fim-de-semana': '' };
const nomes = { marco: 'Diário e publicação', conta: 'Conta', recesso: 'Recesso', feriado: 'Feriado', ultimo: 'Último dia' };

function calendario(conta) {
  const porData = new Map(conta.dias.map((x) => [x.data, x])), meses = [];
  for (let d = `${conta.dias[0].data.slice(0, 7)}-01`; d <= conta.fim; d = `${somaDias(d, 31).slice(0, 7)}-01`) meses.push(d);
  const casa = (d) => {
    const x = porData.get(d), classe = !x ? null : d === conta.fim ? 'ultimo' : classes[x.tipo];
    return e('span', { class: classe, 'data-dia': x && d }, x?.n && e('b', {}, x.n), Number(d.slice(8)));
  };
  return meses.map((m) => {
    const dias = [];
    for (let d = m; d.slice(0, 7) === m.slice(0, 7); d = somaDias(d, 1)) dias.push(casa(d));
    return e('div', { class: 'mes' }, e('p', {}, mesEAno(m)), e('div', { class: 'dias' }, [...'DSTQQSS'].map((s) => e('i', {}, s)), Array.from({ length: diaDaSemana(m) }, () => e('span')), dias));
  });
}

export function desenhaConta(alvo, conta) {
  const usados = new Set(conta.dias.map((x) => classes[x.tipo]).filter(Boolean));
  alvo.replaceChildren(
    e('div', { class: 'ultimo-dia', 'aria-live': 'polite' }, e('p', {}, 'Último dia'), e('p', { class: 'data', id: 'fim' }, `${maiuscula(nomeDoDia(conta.fim))}, ${completa(conta.fim)}`),
      conta.folga > hoje && e('p', {}, `Para ter folga, faça até ${nomeDoDia(conta.folga)}, ${curta(conta.folga)}.`)),
    e('ul', { class: 'legenda' }, Object.keys(nomes).filter((k) => usados.has(k) || k === 'ultimo').map((k) => e('li', {}, e('span', { class: k }), nomes[k]))),
    e('div', { class: 'meses', role: 'img', 'aria-label': `Calendário da conta, de ${curta(conta.dias[0].data)} a ${curta(conta.fim)}. Os motivos de cada dia estão na lista abaixo.` }, calendario(conta)),
    e('details', { open: alvo.querySelector('details')?.open }, e('summary', {}, 'Por que cada dia conta ou não'), e('dl', {}, motivos(conta).map((m) => e('div', {}, e('dt', {}, m.quando), e('dd', {}, m.texto))))));
}

export function avisoDosDuvidosos(conta) {
  const dias = duvidosos(conta);
  return dias.length > 0 && `${[...new Set(dias.map((x) => x.nome))].join(', ')} (${dias.map((x) => curta(x.data)).join(', ')}): a conta trata como dia útil. Se o foro não abre, acrescente o feriado.`;
}

// Os feriados do foro, com o campo para acrescentar. `muda` recebe a lista nova.
export function feriadosDoForo(muda) {
  const novo = e('input', { type: 'date', id: 'c-feriado' }), lista = e('ul', { class: 'feriados' });
  let foro = [];
  const acrescenta = () => {
    if (!novo.value || foro.some((f) => f.data === novo.value)) { novo.focus(); return; }
    const mais = [...foro, { data: novo.value, nome: 'Feriado do foro' }].sort((a, b) => a.data.localeCompare(b.data));
    novo.value = '';
    muda(mais);
  };
  return {
    partes: [e('div', { class: 'foro' }, e('label', { class: 'campo' }, 'Feriado do foro', novo), e('button', { type: 'button', class: 'botao', on: { click: acrescenta } }, 'Acrescentar')), lista],
    mostra(atual) {
      foro = atual;
      lista.replaceChildren(...foro.map((f) => e('li', {}, `${completa(f.data)}, ${nomeDoDia(f.data)}`,
        e('button', { type: 'button', class: 'botao', 'aria-label': `Tirar o feriado de ${curta(f.data)}`, on: { click: () => { muda(foro.filter((x) => x !== f)); novo.focus(); } } }, 'Tirar'))));
    },
  };
}
