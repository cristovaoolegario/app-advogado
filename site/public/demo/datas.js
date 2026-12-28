// Datas como texto AAAA-MM-DD. A demonstração vive sempre no mesmo dia.
export const hoje = '2026-12-16';

const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const semana = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const partes = (d) => d.split('-').map(Number);

export function somaDias(d, n) {
  const [a, m, dia] = partes(d);
  return new Date(Date.UTC(a, m - 1, dia + n)).toISOString().slice(0, 10);
}

// O mesmo dia, n meses depois. Se o mês é mais curto, o último dia dele.
export function somaMeses(d, n) {
  const [a, m, dia] = partes(d), ultimo = new Date(Date.UTC(a, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(a, m - 1 + n, Math.min(dia, ultimo))).toISOString().slice(0, 10);
}

export const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const diaDaSemana = (d) => new Date(d).getUTCDay();
export const nomeDoDia = (d) => semana[diaDaSemana(d)];
export const entre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const curta = (d) => `${d.slice(8)}/${d.slice(5, 7)}`;
export const completa = (d) => `${curta(d)}/${d.slice(0, 4)}`;
export const mesCurto = (d) => meses[partes(d)[1] - 1].slice(0, 3);
export const nomeDoMes = (d) => meses[partes(d)[1] - 1];
export const mesEAno = (d) => `${maiuscula(meses[partes(d)[1] - 1])} ${d.slice(0, 4)}`;

// "1º de fevereiro"
export function porExtenso(d) {
  const [, m, dia] = partes(d);
  return `${dia === 1 ? '1º' : dia} de ${meses[m - 1]}`;
}

// "hoje", "amanhã", "em 2 dias", "há 3 dias"
export function distancia(d) {
  const n = entre(hoje, d);
  if (n === 0) return 'hoje';
  if (n === 1) return 'amanhã';
  if (n === -1) return 'ontem';
  return n > 0 ? `em ${n} dias` : `há ${-n} dias`;
}

// O que há de errado com a data em que saiu no Diário, ou nada.
export function erroDoDiario(d) {
  if (!d) return 'Escreva a data em que saiu no Diário.';
  if (d > hoje) return 'A data do Diário não pode ser depois de hoje.';
  return d < '2020-01-01' ? 'Confira o ano da data do Diário.' : '';
}
