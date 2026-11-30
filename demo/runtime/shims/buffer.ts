// El polyfill `buffer` (npm) no conoce la codificación "base64url", que el
// backend usa en JWT y en el cifrado de contactos. Se agrega aquí sobre el
// mismo Buffer; Vite redirige `import 'buffer'` a este módulo.
import { Buffer } from 'buffer/index.js';

const B = Buffer as any;
if (!B.__pymexBase64url) {
  B.__pymexBase64url = true;
  const toStringOriginal = B.prototype.toString;
  B.prototype.toString = function (encoding?: string, start?: number, end?: number) {
    if (encoding === 'base64url') {
      return toStringOriginal.call(this, 'base64', start, end).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    return toStringOriginal.call(this, encoding, start, end);
  };
  const fromOriginal = B.from;
  B.from = function (value: unknown, encodingOrOffset?: unknown, length?: unknown) {
    if (typeof value === 'string' && encodingOrOffset === 'base64url') {
      let base64 = value.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) base64 += '=';
      return fromOriginal.call(B, base64, 'base64');
    }
    return fromOriginal.call(B, value, encodingOrOffset, length);
  };
  const isEncodingOriginal = B.isEncoding;
  B.isEncoding = (encoding: string) => encoding === 'base64url' || isEncodingOriginal(encoding);
}

export { Buffer };
export default { Buffer };
