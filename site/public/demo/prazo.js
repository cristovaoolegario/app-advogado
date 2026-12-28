// Motor de prazos do processo civil, em dias úteis. As regras e as fontes estão em
// docs/PRODUTO.md. Funções puras: recebem datas e devolvem datas, sem ler nem mudar a tela.
import { curta, diaDaSemana, nomeDoDia, somaDias } from './datas.js';

export const maximo = 180;

const nacionais = {
  '01-01': 'Confraternização Universal', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência',
  '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal',
};

const fimDeSemana = (d) => [0, 6].includes(diaDaSemana(d));
const noRecesso = (d) => d.slice(5) >= '12-20' || d.slice(5) <= '01-20';
const feriado = (d, foro) => foro.find((f) => f.data === d)?.nome ?? nacionais[d.slice(5)];

function parado(d, foro) {
  if (fimDeSemana(d)) return { data: d, tipo: 'fim-de-semana' };
  const nome = feriado(d, foro);
  return nome ? { data: d, tipo: 'feriado', nome } : null;
}

// Por que um dia não teria expediente, ou nada: "sábado", "Natal", "recesso".
export function semExpediente(d, foro = []) {
  const p = parado(d, foro);
  return noRecesso(d) ? 'recesso' : p && (p.nome ?? nomeDoDia(d));
}

// Do dia em que saiu no Diário até o último dia, um registro por dia.
// `foro` são os feriados cadastrados: [{ data, nome }].
export function contaPrazo(diario, dias, foro = []) {
  if (!Number.isInteger(dias) || dias < 1 || dias > maximo) throw new RangeError(`prazo de ${dias} dias`);
  const lista = [{ data: diario, tipo: 'diario' }], contados = [];
  let d = somaDias(diario, 1);
  // CPC, art. 224, § 2º: vale como publicada no primeiro dia útil depois do Diário.
  // Se esse dia cai no recesso, a publicação fica nele e a conta começa em 21/01.
  // É a leitura que dá a data mais cedo; a outra está em docs/VALIDACAO.md.
  for (let p; (p = parado(d, foro)); d = somaDias(d, 1)) lista.push(p);
  lista.push({ data: d, tipo: 'publicacao' });
  // Arts. 219, 220 e 224, § 3º: só dias úteis, a partir do seguinte, parando de 20/12 a 20/01.
  while (contados.length < dias) {
    d = somaDias(d, 1);
    const p = noRecesso(d) ? { data: d, tipo: 'recesso' } : parado(d, foro);
    if (!p) contados.push(d);
    lista.push(p ?? { data: d, tipo: 'conta', n: contados.length });
  }
  return {
    dias: lista,
    publicacao: lista.find((x) => x.tipo === 'publicacao').data,
    fim: d,
    folga: contados.at(-3) ?? null, // dois dias úteis antes do último
    preparo: contados.at(-5) ?? null, // e mais dois para escrever
    passaPeloRecesso: lista.some((x) => x.tipo === 'recesso'),
  };
}

// Domingo de Páscoa pelo calendário gregoriano (algoritmo de Meeus).
function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return `${ano}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`;
}

// Datas em que muitos foros fecham sem que a lei nacional mande: algumas são feriado só na
// Justiça Federal (Lei 5.010/1966, art. 62), outras dependem do tribunal. O app não as desconta
// sozinho; avisa quando um desses dias entrou na conta.
export function duvidosos(conta) {
  const contam = new Set(conta.dias.filter((x) => x.tipo === 'conta' || x.tipo === 'publicacao').map((x) => x.data));
  const anos = new Set([conta.dias[0].data, conta.fim].map((d) => Number(d.slice(0, 4))));
  return [...anos].flatMap((ano) => {
    const p = pascoa(ano);
    const moveis = [[-48, 'Carnaval'], [-47, 'Carnaval'], [-46, 'Quarta-feira de Cinzas'], [-4, 'Semana Santa'], [-3, 'Semana Santa'], [-2, 'Sexta-feira Santa'], [60, 'Corpus Christi']];
    const daJustica = [['08-11', 'Dia do Advogado'], ['11-01', 'Todos os Santos'], ['12-08', 'Dia da Justiça']];
    return [...moveis.map(([n, nome]) => ({ nome, data: somaDias(p, n) })), ...daJustica.map(([d, nome]) => ({ nome, data: `${ano}-${d}` }))];
  }).filter((x) => contam.has(x.data));
}

// Os motivos, juntando os dias seguidos que têm o mesmo.
export function motivos(conta) {
  const grupos = [];
  for (const x of conta.dias) {
    const g = grupos.at(-1);
    if (g && g.tipo === x.tipo && g.nome === x.nome) { g.ate = x.data; g.n = x.n; } else grupos.push({ ...x, de: x.data, ate: x.data });
  }
  return grupos.map((g) => {
    const seguidos = somaDias(g.de, 1) === g.ate, um = g.de === g.ate;
    const quando = um ? curta(g.de) : seguidos && g.de.slice(0, 7) === g.ate.slice(0, 7) ? `${g.de.slice(8)} e ${curta(g.ate)}` : `${curta(g.de)} ${seguidos ? 'e' : 'a'} ${curta(g.ate)}`;
    const texto = {
      diario: () => 'Saiu no Diário.',
      publicacao: () => 'Vale como publicada, por ser o primeiro dia útil depois do Diário.',
      recesso: () => 'Recesso: a conta para.',
      'fim-de-semana': () => (um ? `${nomeDoDia(g.de) === 'sábado' ? 'Sábado' : 'Domingo'}: não conta.` : 'Fim de semana: não conta.'),
      feriado: () => `${g.nome.startsWith('Feriado') ? g.nome : `${g.nome}, feriado`}: não conta.`,
      conta: () => `${um ? 'Conta' : 'Contam'}. ${g.ate === conta.fim ? `O dia ${curta(g.ate)} é o ${g.n}º e último.` : g.n === 1 ? 'É o 1º dia.' : `Já são ${g.n} dias.`}`,
    }[g.tipo]();
    return { quando, texto, tipo: g.tipo };
  });
}
