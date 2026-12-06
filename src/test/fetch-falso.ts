import { vi } from 'vitest';

type Rota = { metodo: string; caminho: string; status: number; corpo?: unknown };

/**
 * fetch falso para os testes: responde conforme as rotas registradas e guarda as chamadas.
 * Ex.: const api = fetchFalso([{ metodo: 'GET', caminho: '/tipos-negocio', status: 200, corpo: [] }])
 */
export function fetchFalso(rotas: Rota[]) {
  const chamadas: { metodo: string; caminho: string; corpo: unknown }[] = [];
  const fn = vi.fn((url: string, init?: RequestInit) => {
    const caminho = new URL(url).pathname.replace(/^\/api/, '');
    const metodo = init?.method ?? 'GET';
    chamadas.push({ metodo, caminho, corpo: init?.body ? JSON.parse(String(init.body)) : undefined });
    const rota = rotas.find((r) => r.metodo === metodo && r.caminho === caminho);
    if (!rota) return Promise.reject(new Error(`Rota não simulada: ${metodo} ${caminho}`));
    return Promise.resolve(
      new Response(rota.corpo === undefined ? null : JSON.stringify(rota.corpo), { status: rota.status }),
    );
  });
  vi.stubGlobal('fetch', fn);
  return { chamadas, fn };
}
