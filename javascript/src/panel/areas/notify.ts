// notify: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const NOTIFY_ROUTES = {
  channels: ["GET", "/api/data/notify/channels"],
  createChannel: ["POST", "/api/data/notify/channels"],
  updateChannel: ["PUT", "/api/data/notify/channels/{channel_id}"],
  deleteChannel: ["DELETE", "/api/data/notify/channels/{channel_id}"],
  testChannel: ["POST", "/api/data/notify/channels/{channel_id}/test"],
  log: ["GET", "/api/data/notify/log"],
} as const;

export function notify(c: PanelCall) {
  return {
    /** GET /api/data/notify/channels */
    channels: (opts?: CallOptions) => c("GET", "/api/data/notify/channels", {}, opts),
    /** POST /api/data/notify/channels */
    createChannel: (opts?: CallOptions) => c("POST", "/api/data/notify/channels", {}, opts),
    /** PUT /api/data/notify/channels/{channel_id} */
    updateChannel: (channel_id: Id, opts?: CallOptions) => c("PUT", "/api/data/notify/channels/{channel_id}", { channel_id }, opts),
    /** DELETE /api/data/notify/channels/{channel_id} */
    deleteChannel: (channel_id: Id, opts?: CallOptions) => c("DELETE", "/api/data/notify/channels/{channel_id}", { channel_id }, opts),
    /** POST /api/data/notify/channels/{channel_id}/test */
    testChannel: (channel_id: Id, opts?: CallOptions) => c("POST", "/api/data/notify/channels/{channel_id}/test", { channel_id }, opts),
    /** GET /api/data/notify/log */
    log: (opts?: CallOptions) => c("GET", "/api/data/notify/log", {}, opts),
  };
}
