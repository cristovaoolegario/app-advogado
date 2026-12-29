// Acha, no texto colado, o processo, a data do Diário e o prazo em dias. Só procura padrões
// conhecidos, sem IA. Na dúvida não escolhe: deixa em branco para o advogado escrever.
import { maximo } from './prazo.js';

const extenso = {
  um: 1, dois: 2, 'três': 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, doze: 12, quinze: 15, vinte: 20,
  'vinte e cinco': 25, trinta: 30, 'quarenta e cinco': 45, quarenta: 40, sessenta: 60, noventa: 90, 'cento e vinte': 120, 'cento e oitenta': 180,
};
const palavras = Object.keys(extenso).sort((a, b) => b.length - a.length).map((p) => p.replaceAll(' ', '\\s+')).join('|');
const dias = new RegExp(`(?<![\\p{L}\\d.,/-])(?:(\\d{1,3})(?:\\s*\\([^)]{1,40}\\))?|(${palavras})(?:\\s*\\(\\d{1,3}\\))?)\\s+dias?(?![\\p{L}-])`, 'giu');
const processo = /(?<!\d)\d{7}-?\d{2}\.?\d{4}\.?\d\.?\d{2}\.?\d{4}(?!\d)/g;

export const soDigitos = (s) => s.replace(/\D/g, '');
export const numeroDoProcesso = (s) => soDigitos(s).replace(/^(\d{7})(\d\d)(\d{4})(\d)(\d\d)(\d{4})$/, '$1-$2.$3.$4.$5.$6');

// A data só vale se vier depois de "disponibilizado", e nunca a da publicação, que é outro dia.
function dataDoDiario(texto) {
  const m = /disponibiliza\p{L}*((?:(?!publica)[^\d]){0,60})(\d{1,2})\/(\d{1,2})\/(\d{4})(?!\d)/iu.exec(texto);
  if (!m) return null;
  const d = `${m[4]}-${m[3].padStart(2, '0')}-${m[2].padStart(2, '0')}`, t = Date.parse(d);
  return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== d ? null : d;
}

export function leTexto(texto) {
  const achados = [...texto.matchAll(dias)].map((m) => {
    const antes = texto.slice(Math.max(0, m.index - 50), m.index);
    const prazo = /prazo(?:(?!dias?)[^.;\d]){0,40}$/iu.exec(antes);
    return {
      dias: m[1] ? Number(m[1]) : extenso[m[2].toLowerCase().replace(/\s+/g, ' ')],
      de: prazo ? m.index - (antes.length - prazo.index) : m.index, ate: m.index + m[0].length,
      ehPrazo: Boolean(prazo) || /(?<!\p{L})(?:em|dentro de|por)\s+(?:até\s+)?$/iu.test(antes),
    };
  });
  const valores = [...new Set(achados.map((a) => a.dias))], unico = valores.length === 1 && achados.some((a) => a.ehPrazo) && valores[0] >= 1 && valores[0] <= maximo;
  return {
    processos: [...new Set((texto.match(processo) ?? []).map(soDigitos))],
    diario: dataDoDiario(texto),
    valores, dias: unico ? valores[0] : null,
    partes: marca(texto, achados),
    uteis: /dias\s+úteis/iu.test(texto), corridos: /dias\s+corridos/iu.test(texto), dobro: /em\s+dobro/iu.test(texto), horas: /(?:prazo(?:\s+\p{L}+){0,3}|(?<!\p{L})em)\s+\d{1,3}\s*(?:\([^)]{1,40}\)\s*)?horas?(?!\p{L})/iu.test(texto),
  };
}

// O texto em pedaços: os de posição ímpar são os marcados.
function marca(texto, achados) {
  const partes = [];
  let i = 0;
  for (const a of achados) {
    if (a.de < i) a.de = i;
    partes.push(texto.slice(i, a.de), texto.slice(a.de, a.ate));
    i = a.ate;
  }
  return [...partes, texto.slice(i)];
}

const simples = (s) => s.normalize('NFD').replace(/[^\p{L}\d]/gu, '').toLowerCase();
export const textoIgual = (a, b) => simples(a) === simples(b);
export function mesmoTexto(a, b) {
  const [x, y] = [simples(a), simples(b)].sort((p, q) => p.length - q.length);
  return x.length >= 40 && y.includes(x);
}
