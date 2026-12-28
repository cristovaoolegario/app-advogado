// Cria elementos. O texto entra sempre como texto, nunca como HTML.
export function e(nome, props = {}, ...filhos) {
  const el = document.createElement(nome);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'on') for (const [evento, f] of Object.entries(v)) el.addEventListener(evento, f);
    else if (k === 'value' || k === 'checked') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...filhos.flat(3).filter((f) => f !== undefined && f !== null && f !== false));
  return el;
}

const caminhos = {
  casa: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  publicacao: 'M5 4h11l3 3v13H5zM8.5 10h7M8.5 13.5h7M8.5 17h4',
  relogio: 'M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0M12 7.5V12l3 2',
  pasta: 'M3.5 6h6l2 2.5h9V19h-17z',
  volta: 'M14.5 5l-7 7 7 7',
  atencao: 'M12 4L2.5 20h19zM12 10v4.5M12 17.3v.2',
  certo: 'M5 12.5l4.5 4.5L19 7.5',
  balao: 'M4 5h16v11H10l-4 4v-4H4z',
  conversa: 'M4 19.5l1.2-3.8A7.5 7.5 0 1 1 8.3 18.7z',
  copiar: 'M9 4.5h6v3H9zM9 6H6v14h12V6h-3',
  mais: 'M12 5v14M5 12h14',
  menu: 'M5 7h14M5 12h14M5 17h14',
  dinheiro: 'M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0M14.8 9.2c-.6-.9-1.6-1.3-2.8-1.3-1.5 0-2.7.8-2.7 2 0 2.9 5.6 1.3 5.6 4.2 0 1.2-1.3 2-2.9 2-1.3 0-2.4-.5-3-1.4M12 6v12',
  tomada: 'M9 7V3.5M15 7V3.5M6.5 7h11v4a5.5 5.5 0 0 1-11 0zM12 16.5V21',
  escudo: 'M12 3.5l7 2.5v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
};

export function icone(nome) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icone');
  svg.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', caminhos[nome]);
  svg.append(p);
  return svg;
}
