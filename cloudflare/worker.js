// Meus Cursos: intermediário para transmitir para a TV (Chromecast).
// A TV não tem o seu login do Google. O app manda para a TV um endereço assim:
//   https://<este-worker>/?id=<arquivo do Drive>&t=<login temporário, vale 1 hora>
// e este código busca o vídeo no Google Drive com esse login, pedaço por pedaço.
// Não guarda nada: nem vídeo, nem login.

const CABECALHOS_VIDEO = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified'];

export default {
  async fetch(pedido) {
    if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors() });
    if (pedido.method !== 'GET' && pedido.method !== 'HEAD') return new Response('método não permitido', { status: 405, headers: cors() });

    const url = new URL(pedido.url);
    const id = url.searchParams.get('id') || '';
    const token = url.searchParams.get('t') || '';
    if (!/^[\w-]{10,200}$/.test(id) || !/^[\w.\-~+/=]{20,4096}$/.test(token)) {
      return new Response('Meus Cursos: intermediário funcionando.', { status: url.search ? 400 : 200, headers: cors() });
    }

    const cab = { Authorization: 'Bearer ' + token };
    const range = pedido.headers.get('Range');
    if (range) cab.Range = range;
    const resp = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media&acknowledgeAbuse=true`,
      { method: pedido.method, headers: cab });

    const saida = new Headers(cors());
    for (const k of CABECALHOS_VIDEO) { const v = resp.headers.get(k); if (v) saida.set(k, v); }
    saida.set('Accept-Ranges', 'bytes');
    saida.set('Cache-Control', 'no-store');
    return new Response(resp.body, { status: resp.status, headers: saida });
  },
};

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Range',
    'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',
  };
}
