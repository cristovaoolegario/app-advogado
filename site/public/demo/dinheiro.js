// Dinheiro sempre em centavos, para a soma nunca errar.
const inteiro = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const comCentavos = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const semQuebra = (s) => s.replace(/\s/g, ' ');

export const maiorValor = 1e9; // R$ 10 milhões
export const dinheiro = (centavos) => semQuebra(comCentavos.format(centavos / 100));
export const dinheiroCurto = (centavos) => (centavos % 100 ? dinheiro(centavos) : semQuebra(inteiro.format(centavos / 100)));

// "1.400,00", "1400" ou "R$ 1.400,5" em centavos. "1400.50" é ambíguo e não passa.
export function leDinheiro(texto) {
  const m = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(texto.replace(/R\$|\s/g, ''));
  if (!m) return null;
  const centavos = Number(m[1].replaceAll('.', '')) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return centavos > 0 && centavos <= maiorValor ? centavos : null;
}

// "30" ou "12,5", de 0,1 a 100.
export function lePercentual(texto) {
  const t = texto.replace(/[%\s]/g, '');
  if (!/^\d{1,3}(,\d)?$/.test(t)) return null;
  const n = Number(t.replace(',', '.'));
  return n > 0 && n <= 100 ? n : null;
}
