// routing: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const ROUTING_ROUTES = {
  get: ["GET", "/api/instradamento"],
  setBlock: ["PUT", "/api/instradamento/blocco"],
  setSignal: ["PUT", "/api/instradamento/segnale/{sid}"],
  clearSignal: ["DELETE", "/api/instradamento/segnale/{sid}"],
  setSource: ["PUT", "/api/instradamento/sorgente/{src}"],
} as const;

export function routing(c: PanelCall) {
  return {
    /** GET /api/instradamento */
    get: (opts?: CallOptions) => c("GET", "/api/instradamento", {}, opts),
    /** PUT /api/instradamento/blocco */
    setBlock: (opts?: CallOptions) => c("PUT", "/api/instradamento/blocco", {}, opts),
    /** PUT /api/instradamento/segnale/{sid} */
    setSignal: (sid: Id, opts?: CallOptions) => c("PUT", "/api/instradamento/segnale/{sid}", { sid }, opts),
    /** DELETE /api/instradamento/segnale/{sid} */
    clearSignal: (sid: Id, opts?: CallOptions) => c("DELETE", "/api/instradamento/segnale/{sid}", { sid }, opts),
    /** PUT /api/instradamento/sorgente/{src} */
    setSource: (src: Id, opts?: CallOptions) => c("PUT", "/api/instradamento/sorgente/{src}", { src }, opts),
  };
}
