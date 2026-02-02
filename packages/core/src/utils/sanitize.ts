/**
 * Sanitize message by removing control characters, newlines, and escape sequences
 * to prevent injection attacks when sending to terminal
 */
export function sanitize(message: string): string {
  let result = message
    .split("")
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code >= 32 && code !== 127 && !(code >= 128 && code <= 159);
    })
    .join("");

  result = result.replace(/\r/g, "").replace(/\n/g, "");

  const ESC = "\x1b";
  const BEL = "\x07";

  while (result.includes(`${ESC}[`)) {
    const start = result.indexOf(`${ESC}[`);
    const end = result.indexOf("m", start);
    if (end === -1) break;
    result = result.slice(0, start) + result.slice(end + 1);
  }

  while (result.includes(`${ESC}]`)) {
    const start = result.indexOf(`${ESC}]`);
    let end = result.indexOf(BEL, start);
    if (end === -1) {
      end = result.indexOf(`${ESC}\\`, start);
      if (end !== -1) end += 2;
    } else {
      end += 1;
    }
    if (end === -1) break;
    result = result.slice(0, start) + result.slice(end);
  }

  return result;
}
