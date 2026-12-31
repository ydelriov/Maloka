// Índice del buscador global (ver src/lib/buscador.js).
import { indice } from '../../lib/buscador.js';
export function GET() {
  return new Response(JSON.stringify(indice()), { headers: { 'Content-Type': 'application/json' } });
}
