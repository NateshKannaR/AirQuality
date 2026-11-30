export type JsonResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413; error: string };

/**
 * Streams and parses a UTF-8 JSON request body while enforcing an exact byte cap,
 * even when the Content-Length header is omitted or chunked transfer encoding is used.
 * @param request Incoming HTTP Request object
 * @param maxBytes Maximum allowed decoded payload size in bytes
 * @returns Parsed JSON result or bounded HTTP 400/413 error descriptor
 */
export async function readJson(request: Request, maxBytes: number): Promise<JsonResult> {
  const tooLarge = { ok: false, status: 413, error: 'Conversation payload is too large.' } as const;
  const invalid = { ok: false, status: 400, error: 'Invalid JSON request format.' } as const;
  if (Number(request.headers.get('content-length')) > maxBytes) return tooLarge;
  const reader = request.body?.getReader();
  if (!reader) return invalid;

  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        // The size limit already determines the response, even if stream cleanup fails.
        void reader.cancel().catch(() => {});
        return tooLarge;
      }
      text += decoder.decode(value, { stream: true });
    }
    return { ok: true, value: JSON.parse(text + decoder.decode()) };
  } catch {
    return invalid;
  } finally {
    reader.releaseLock();
  }
}
