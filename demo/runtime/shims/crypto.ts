// Sustituto síncrono del subconjunto de `node:crypto` que usa el backend
// (UUID, bytes aleatorios, SHA-256, HMAC, HKDF y AES-256-GCM).
import { gcm } from '@noble/ciphers/aes.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { Buffer } from 'buffer';

type BinaryLike = string | Uint8Array;

const toBytes = (value: BinaryLike, encoding?: string): Uint8Array =>
  typeof value === 'string' ? Buffer.from(value, (encoding as BufferEncoding) ?? 'utf8') : value;

function output(bytes: Uint8Array, encoding?: string): any {
  const buffer = Buffer.from(bytes);
  return encoding ? buffer.toString(encoding as BufferEncoding) : buffer;
}

export function randomUUID(): string {
  return globalThis.crypto.randomUUID();
}

export function randomBytes(size: number): Buffer {
  const bytes = new Uint8Array(size);
  globalThis.crypto.getRandomValues(bytes);
  return Buffer.from(bytes);
}

function assertSha256(algorithm: string): void {
  if (algorithm.toLowerCase() !== 'sha256') throw new Error(`Algoritmo no disponible en el demo: ${algorithm}`);
}

export function createHash(algorithm: string) {
  assertSha256(algorithm);
  const chunks: Uint8Array[] = [];
  const api = {
    update(data: BinaryLike, encoding?: string) { chunks.push(toBytes(data, encoding)); return api; },
    digest(encoding?: string) { return output(sha256(Buffer.concat(chunks)), encoding); },
  };
  return api;
}

export function createHmac(algorithm: string, key: BinaryLike) {
  assertSha256(algorithm);
  const chunks: Uint8Array[] = [];
  const api = {
    update(data: BinaryLike, encoding?: string) { chunks.push(toBytes(data, encoding)); return api; },
    digest(encoding?: string) { return output(hmac(sha256, toBytes(key), Buffer.concat(chunks)), encoding); },
  };
  return api;
}

export function hkdfSync(digest: string, ikm: BinaryLike, salt: BinaryLike, info: BinaryLike, keylen: number): ArrayBuffer {
  assertSha256(digest);
  const key = hkdf(sha256, toBytes(ikm), toBytes(salt), toBytes(info), keylen);
  return key.buffer.slice(key.byteOffset, key.byteOffset + key.byteLength) as ArrayBuffer;
}

function assertGcm(algorithm: string): void {
  if (algorithm.toLowerCase() !== 'aes-256-gcm') throw new Error(`Cifrado no disponible en el demo: ${algorithm}`);
}

// GCM de noble es de una sola pasada: update() acumula y final() cifra todo.
export function createCipheriv(algorithm: string, key: Uint8Array, iv: Uint8Array) {
  assertGcm(algorithm);
  const chunks: Uint8Array[] = [];
  let aad: Uint8Array | undefined;
  let tag: Buffer | null = null;
  const api = {
    setAAD(value: Uint8Array) { aad = value; return api; },
    update(data: BinaryLike, encoding?: string) { chunks.push(toBytes(data, encoding)); return Buffer.alloc(0); },
    final() {
      const sealed = gcm(key, iv, aad).encrypt(Buffer.concat(chunks));
      tag = Buffer.from(sealed.subarray(sealed.length - 16));
      return Buffer.from(sealed.subarray(0, sealed.length - 16));
    },
    getAuthTag() {
      if (!tag) throw new Error('El tag solo existe después de final().');
      return tag;
    },
  };
  return api;
}

export function createDecipheriv(algorithm: string, key: Uint8Array, iv: Uint8Array) {
  assertGcm(algorithm);
  const chunks: Uint8Array[] = [];
  let aad: Uint8Array | undefined;
  let tag: Uint8Array | null = null;
  const api = {
    setAAD(value: Uint8Array) { aad = value; return api; },
    setAuthTag(value: Uint8Array) { tag = value; return api; },
    update(data: BinaryLike, encoding?: string) { chunks.push(toBytes(data, encoding)); return Buffer.alloc(0); },
    final() {
      if (!tag) throw new Error('Falta el tag de autenticación.');
      return Buffer.from(gcm(key, iv, aad).decrypt(Buffer.concat([...chunks, tag])));
    },
  };
  return api;
}

export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) throw new RangeError('Input buffers must have the same byte length');
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

export default { randomUUID, randomBytes, createHash, createHmac, hkdfSync, createCipheriv, createDecipheriv, timingSafeEqual };
