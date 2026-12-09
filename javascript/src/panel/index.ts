/**
 * Everything the gateway's panel does, from code (gateway 1.127+).
 *
 *     await gw.panel.sources.list();
 *     await gw.panel.network.setConfig({ body: {...} });
 *     await gw.panel.get("/api/data/sources");       // any panel route
 *
 * Needs a key with the `pannello` capability, a panel role and, for the
 * dangerous areas, the zone: `rete`, `aggiornamenti`, `utenti`, `sistema`.
 * Two-step actions stay two calls (network apply → confirmApply with the
 * watchdog token; prepareStorage with the confirmation word; signals write
 * → 428 ConfirmationRequired). Never with a key, a person does it: keys,
 * passwords, per-user prefs, backup restore, confirming proposals.
 */
import type { Target } from "../call.js";
import { segment } from "../sanitize.js";
import { buildAreas } from "./areas/index.js";
import type { CallOptions, Id } from "./call.js";
import { panelRequest } from "./http.js";

export const P_ROUTES = "/api/v1/pannello";

export interface PanelRoute { metodo: string; rotta: string; permesso: string | null; zona: unknown }
export interface PanelRoutes { ruolo_mask: number; zone: string[]; rotte: PanelRoute[];
                               totale_pannello: number; mai_a_chiave: string[] }

/** A gateway route (`/api/data/sources/<int:sid>`) as a regex. */
export function routePattern(rule: string): RegExp {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let out = "", pos = 0;
  for (const m of rule.matchAll(/<(?:(\w+):)?\w+>/g)) {
    out += esc(rule.slice(pos, m.index)) + (m[1] === "int" ? "\\d+" : m[1] === "path" ? ".+" : "[^/]+");
    pos = (m.index ?? 0) + m[0].length;
  }
  return new RegExp("^" + out + esc(rule.slice(pos)) + "$");
}

export type Areas = ReturnType<typeof buildAreas>;

export function makePanel(t: Target) {
  const request = (method: string, path: string, opts?: CallOptions) =>
    panelRequest(t, method, path, opts);
  // path parameters encoded, and `.`/`..`/"" refused: they would change the route
  const call = async (method: string, template: string, params: Record<string, Id>,
                      opts: CallOptions = {}, rawDefault = false) => {
    const path = template.replace(/\{(\w+)\}/g, (_, k) => segment(params[k]));
    return request(method, path, { raw: rawDefault, ...opts });
  };
  let cached: PanelRoutes | null = null;
  const routes = async (refresh = false): Promise<PanelRoutes> =>
    (cached = !cached || refresh ? await request("GET", P_ROUTES) : cached);
  return {
    ...buildAreas(call),
    request,
    get: (path: string, opts?: CallOptions) => request("GET", path, opts),
    post: (path: string, body?: unknown, opts?: CallOptions) => request("POST", path, { body, ...opts }),
    put: (path: string, body?: unknown, opts?: CallOptions) => request("PUT", path, { body, ...opts }),
    delete: (path: string, opts?: CallOptions) => request("DELETE", path, opts),
    routes,
    /** True if this key can call `method path` (a concrete path). */
    async covers(method: string, path: string): Promise<boolean> {
      const p = path.split("?")[0];
      return (await routes()).rotte.some((r) => r.metodo === method.toUpperCase()
                                               && routePattern(r.rotta).test(p));
    },
  };
}

export type Panel = ReturnType<typeof makePanel>;
