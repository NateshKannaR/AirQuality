/**
 * Removes non-printable ASCII control characters (0x00–0x08, 0x0B–0x0C, 0x0E–0x1F, 0x7F)
 * from untrusted text while preserving standard tabs and newlines, and clamps output length.
 * @param input Untrusted user or payload text
 * @param maxLength Optional upper length bound after trimming
 * @returns Sanitized string safe for structured JSON serialization
 */
export function stripControlChars(input: string, maxLength?: number): string {
  let result = '';
  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index);
    const isAllowedControl = code === 9 || code === 10 || code === 13;
    const isDisallowed = (code < 32 && !isAllowedControl) || code === 127;
    if (!isDisallowed) {
      result += input[index];
    }
  }
  const trimmed = result.trim();
  return maxLength !== undefined ? trimmed.slice(0, maxLength) : trimmed;
}
