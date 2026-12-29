// Cámara, foto, pistola lectora o a mano. Todo termina en alLeer(codigo).
import { $, toast } from './base.js?v=47fd3cb8';
let lector = null, alLeer = () => {};
export const conectar = f => alLeer = f;
export const escaner = () => `<section class="camara"><video id="video" playsinline muted hidden></video>
  <button class="principal" data-a="camara" id="b-camara">Escanear con la cámara</button>
  <label class="foto">Tomar foto del código<input type="file" accept="image/*" capture="environment" id="foto"></label></section>`;
export async function camara() {
  if (lector) return pararCamara();
  const v = $('#video'), b = $('#b-camara');
  lector = new ZXing.BrowserMultiFormatReader(undefined, 200);
  const este = lector;
  v.hidden = false; b.textContent = 'Cerrar cámara';
  try {
    await lector.decodeFromConstraints({ video: { facingMode: 'environment', width: { ideal: 1280 } } }, v, r => {
      if (r && lector === este) { pararCamara(); navigator.vibrate?.(60); alLeer(r.getText()); }
    });
  } catch { pararCamara(); toast('La cámara no está disponible aquí. Toma una foto del código o escríbelo.', true); }
}
export function pararCamara() {
  lector?.reset(); lector = null;
  const v = $('#video'); if (v) v.hidden = true;
  const b = $('#b-camara'); if (b) b.textContent = 'Escanear con la cámara';
}
export async function leerFoto(f) {
  const u = URL.createObjectURL(f);
  try { alLeer((await new ZXing.BrowserMultiFormatReader().decodeFromImageUrl(u)).getText()); }
  catch { toast('No pude leer el código en la foto. Acércate más y que se vea completo.', true); }
  finally { URL.revokeObjectURL(u); }
}
// La pistola escribe el código muy rápido y termina en Enter.
let tecla = '', ultima = 0;
document.addEventListener('keydown', e => {
  if (e.target.id === 'busca' && e.key === 'Enter') { const c = e.target.value.trim(); if (/^\d{6,}$/.test(c)) { e.preventDefault(); alLeer(c); } return; }
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.timeStamp - ultima > 100) tecla = '';
  ultima = e.timeStamp;
  if (e.key === 'Enter' && tecla.length >= 6) { e.preventDefault(); alLeer(tecla); tecla = ''; }
  else if (e.key.length === 1) tecla += e.key;
});
export function barras(c) {
  if (!/^\d{13}$/.test(c)) return `<span class="codtexto">${c.replace(/[^\w.-]/g, '')}</span>`;
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'][c[0]];
  const R = d => L[d].replace(/./g, b => 1 - b), Z = d => [...R(d)].reverse().join('');
  const s = '101' + [...c.slice(1, 7)].map((d, i) => P[i] === 'L' ? L[d] : Z(d)).join('') + '01010' + [...c.slice(7)].map(R).join('') + '101';
  return `<svg viewBox="0 0 115 46" role="img" aria-label="Código ${c}" shape-rendering="crispEdges">${[...s].map((b, i) => b === '1' ? `<rect x="${i + 10}" y="2" width="1" height="34"/>` : '').join('')}<text x="57.5" y="44" text-anchor="middle" font-size="8">${c}</text></svg>`;
}
