// Reconocimiento facial de las autorizaciones de imagen. Todo corre en el navegador: ninguna foto sale del
// computador. Usa face-api.js (MIT): en la demo, la copia de /public/autorizaciones; en la app de Google Apps Script,
// la del CDN público jsDelivr (no depende de ningún GitHub personal). configurar() dice de dónde cargarla.

export const UMBRAL_OK = 0.5;    // distancia ≤ 0,50: es la misma persona
export const UMBRAL_DUDA = 0.6;  // 0,50–0,60: parecido; una persona confirma

export const CDN = {
  libreria: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.esm.js',
  modelos: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model'
};
let fuente = CDN;
export function configurar(f) { fuente = f; }

let promesa;
export function cargarIA(avisar) {
  if (!promesa) {
    avisar?.('Cargando el reconocimiento facial (unos 12 MB, solo la primera vez)…');
    promesa = (async () => {
      const fa = await import(/* @vite-ignore */ fuente.libreria);
      try { await fa.tf.setBackend('webgl'); await fa.tf.ready(); }
      catch { await fa.tf.setBackend('cpu'); await fa.tf.ready(); }
      const url = fuente.modelos;
      await Promise.all([
        fa.nets.ssdMobilenetv1.loadFromUri(url),
        fa.nets.faceLandmark68Net.loadFromUri(url),
        fa.nets.faceRecognitionNet.loadFromUri(url)
      ]);
      return fa;
    })().catch((e) => { promesa = null; throw e; });
  }
  return promesa;
}

// Imagen o video → canvas, reducido para que la detección sea rápida
export function aCanvas(img, max = 1400) {
  const w = img.naturalWidth || img.videoWidth || img.width;
  const h = img.naturalHeight || img.videoHeight || img.height;
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// Recorte cuadrado de una cara, con margen, como JPEG pequeño
export function recorte(canvas, box, lado = 160) {
  const m = Math.max(box.width, box.height) * 0.3;
  const s = Math.max(box.width, box.height) + 2 * m;
  const x = box.x + box.width / 2 - s / 2, y = box.y + box.height / 2 - s / 2;
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d');
  g.fillStyle = '#F4F1EC'; g.fillRect(0, 0, lado, lado);
  g.drawImage(canvas, x, y, s, s, 0, 0, lado, lado);
  return c.toDataURL('image/jpeg', 0.82);
}

export async function detectar(canvas) {
  const fa = await cargarIA();
  return fa.detectAllFaces(canvas, new fa.SsdMobilenetv1Options({ minConfidence: 0.5, maxResults: 60 }))
    .withFaceLandmarks().withFaceDescriptors();
}

// La cara más grande de una foto, lista para guardar: { descriptor, miniatura } o null
export async function caraPrincipal(canvas) {
  const caras = await detectar(canvas);
  if (!caras.length) return { cara: null, total: 0 };
  const c = caras.reduce((a, b) => (b.detection.box.area > a.detection.box.area ? b : a));
  return {
    cara: { descriptor: Array.from(c.descriptor, (v) => Math.round(v * 1e4) / 1e4), miniatura: recorte(canvas, c.detection.box) },
    total: caras.length
  };
}

export function leerImagen(file) {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => mal(new Error('No se pudo abrir la imagen.'));
    img.src = URL.createObjectURL(file);
  });
}

export function distancia(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; }
  return Math.sqrt(s);
}

// Para cada cara detectada, la huella guardada más parecida. guardadas: [{ descriptor, ... }]
// Devuelve [{ deteccion, mejor, d, tipo: 'ok' | 'duda' | 'no' }], ordenadas de izquierda a derecha.
export function comparar(detecciones, guardadas) {
  return [...detecciones].sort((a, b) => a.detection.box.x - b.detection.box.x).map((deteccion) => {
    let mejor = null, d = Infinity;
    for (const g of guardadas) {
      if (!g.descriptor?.length) continue;
      const dist = distancia(deteccion.descriptor, g.descriptor);
      if (dist < d) { d = dist; mejor = g; }
    }
    const tipo = mejor && d <= UMBRAL_OK ? 'ok' : mejor && d <= UMBRAL_DUDA ? 'duda' : 'no';
    return { deteccion, mejor, d, tipo };
  });
}
