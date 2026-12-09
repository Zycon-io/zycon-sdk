// backup: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const BACKUP_ROUTES = {
  createArchive: ["POST", "/api/data/backup/archivio"],
  manifest: ["POST", "/api/data/backup/manifesto"],
  destinations: ["GET", "/api/data/backup/destinazioni"],
  copies: ["GET", "/api/data/backup/copie"],
  depositCopy: ["POST", "/api/data/backup/copie"],
  downloadCopy: ["GET", "/api/data/backup/copie/{nome}"],
  deleteCopy: ["DELETE", "/api/data/backup/copie/{nome}"],
} as const;

export function backup(c: PanelCall) {
  return {
    /** POST /api/data/backup/archivio */
    createArchive: (opts?: CallOptions) => c("POST", "/api/data/backup/archivio", {}, opts, true),
    /** POST /api/data/backup/manifesto */
    manifest: (opts?: CallOptions) => c("POST", "/api/data/backup/manifesto", {}, opts),
    /** GET /api/data/backup/destinazioni */
    destinations: (opts?: CallOptions) => c("GET", "/api/data/backup/destinazioni", {}, opts),
    /** GET /api/data/backup/copie */
    copies: (opts?: CallOptions) => c("GET", "/api/data/backup/copie", {}, opts),
    /** POST /api/data/backup/copie */
    depositCopy: (opts?: CallOptions) => c("POST", "/api/data/backup/copie", {}, opts),
    /** GET /api/data/backup/copie/{nome} */
    downloadCopy: (nome: Id, opts?: CallOptions) => c("GET", "/api/data/backup/copie/{nome}", { nome }, opts, true),
    /** DELETE /api/data/backup/copie/{nome} */
    deleteCopy: (nome: Id, opts?: CallOptions) => c("DELETE", "/api/data/backup/copie/{nome}", { nome }, opts),
  };
}
