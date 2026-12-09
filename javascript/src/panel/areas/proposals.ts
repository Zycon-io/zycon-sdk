// proposals: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const PROPOSALS_ROUTES = {
  list: ["GET", "/api/data/integrations/proposte"],
} as const;

export function proposals(c: PanelCall) {
  return {
    /** GET /api/data/integrations/proposte */
    list: (opts?: CallOptions) => c("GET", "/api/data/integrations/proposte", {}, opts),
  };
}
