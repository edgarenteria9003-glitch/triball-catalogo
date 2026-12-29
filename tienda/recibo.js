// Recibo de la tienda como imagen, para compartirlo por WhatsApp o guardarlo. No es factura electrónica.
import { G, plata, uno, nombreV, persona, hace } from './base.js?v=d3f606df';
const F = (n, p = 400, mas = '') => `${mas} ${p} ${n}px Archivo, sans-serif`;
export async function dibujar(v) {
  await Promise.all([F(40), F(40, 700), F(90, 900, 'italic')].map(f => document.fonts.load(f))).catch(() => {});
  const c = document.createElement('canvas'), x = c.getContext('2d'), A = 1080, M = 72, pasos = [];
  let y = 0;
  const partir = (t, f, ancho) => { x.font = f; const l = ['']; for (const w of String(t).split(/\s+/)) { const s = (l.at(-1) + ' ' + w).trim(); if (x.measureText(s).width > ancho && l.at(-1)) l.push(w); else l[l.length - 1] = s; } return l; };
  const par = (a, b, f = F(38), color = '#111') => { for (const [i, t] of partir(a, f, b ? 640 : A - 2 * M).entries()) { const yy = y += 52; pasos.push(() => { x.font = f; x.fillStyle = color; x.textAlign = 'left'; x.fillText(t, M, yy); if (b && !i) { x.textAlign = 'right'; x.fillText(b, A - M, yy); } }); } };
  const raya = () => { const yy = y += 34; pasos.push(() => { x.fillStyle = '#dcdcdc'; x.fillRect(M, yy, A - 2 * M, 2); }); y += 6; };
  y = 190;
  par(`Recibo ${v.numero}`, hace(v.cuando), F(42, 700));
  if (v.cliente) par(`Cliente: ${v.cliente}`);
  par(`Te atendió: ${persona(v.vendedor)}`, '', F(34), '#5d5d5d'); raya();
  for (const i of v.items) {
    par(`${i.cantidad} × ${uno(i.producto)?.nombre || 'Producto'}`, plata((i.base || i.precio) * i.cantidad), F(38, 700));
    par([nombreV(i), i.encargo && 'Encargo'].filter(Boolean).join(' · '), '', F(32), '#5d5d5d');
    if (i.base > i.precio) par('Descuento', plata((i.precio - i.base) * i.cantidad), F(34), '#0b6b34');
    y += 12;
  }
  raya(); y += 14; par('Total', plata(v.total), F(56, 800)); y += 10;
  for (const p of v.pagos || []) par(p.medio, plata(p.valor), F(34), '#5d5d5d');
  if (v.saldo) par('Saldo pendiente', plata(v.saldo), F(38, 700), '#b3140c');
  raya(); par('Gracias por tu compra.', '', F(36, 700)); par('Recibo de la tienda. No es factura electrónica.', '', F(28), '#5d5d5d');
  c.width = A; c.height = y + 70;
  x.fillStyle = '#fff'; x.fillRect(0, 0, A, c.height); x.fillStyle = '#111'; x.fillRect(0, 0, A, 150);
  x.fillStyle = '#fff'; x.font = F(92, 900, 'italic'); x.textAlign = 'left'; x.fillText(G.D.negocio.nombre.toUpperCase(), M, 108); x.fillStyle = '#ff5b14'; x.fillRect(0, 150, A, 10);
  pasos.forEach(f => f());
  return c;
}
let archivo;
export async function mostrar(v, donde) {
  const c = await dibujar(v), b = await new Promise(r => c.toBlob(r, 'image/png'));
  archivo = new File([b], `recibo-${v.numero}.png`, { type: 'image/png' });
  const puede = !!navigator.canShare?.({ files: [archivo] });
  donde.innerHTML = `<img class="recibo" alt="Recibo ${v.numero}, total ${plata(v.total)}" src="${c.toDataURL('image/png')}">${puede ? '<p><button class="principal ancho" data-a="compartir-recibo">Compartir esta imagen</button></p>' : '<p class="chico suave">Para enviarla, deja el dedo sobre la imagen (o clic derecho) y guárdala.</p>'}`;
  donde.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
export async function compartir() { try { await navigator.share({ files: [archivo] }); } catch (e) { if (e.name !== 'AbortError') throw Error('Este celular no dejó compartir. Guarda la imagen dejando el dedo encima.'); } }
export const sumaPagos = pagos => Object.entries(pagos.reduce((o, p) => (o[p.medio] = (o[p.medio] || 0) + p.valor, o), {})).filter(([, x]) => x).map(([medio, valor]) => ({ medio, valor }));
