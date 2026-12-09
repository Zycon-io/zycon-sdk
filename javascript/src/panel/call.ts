/**
 * The shape of one panel call. Every generated operation takes its path
 * parameters as arguments and then these options, passed through as-is.
 */
export type Id = string | number;

export interface CallOptions {
  /** JSON body. */
  body?: unknown;
  /** Query string; an array value repeats the key (`sezione=a&sezione=b`). */
  query?: Record<string, Id | boolean | Array<Id | boolean> | null | undefined>;
  /** Raw body (backup restore, manifest), sent with `contentType`. */
  data?: Uint8Array | ArrayBuffer | Blob | string;
  contentType?: string;
  /** Multipart form: plain fields, and files as [filename, bytes, type?]. */
  fields?: Record<string, string>;
  files?: Record<string, [string, Uint8Array | ArrayBuffer | Blob, string?]>;
  /** Return the bytes (Uint8Array) instead of decoding JSON. */
  raw?: boolean;
  signal?: AbortSignal;
}

/** `(method, template, pathParams, options, rawDefault)` → the answer. */
export type PanelCall = (method: string, template: string, params: Record<string, Id>,
                         opts?: CallOptions, rawDefault?: boolean) => Promise<any>;
