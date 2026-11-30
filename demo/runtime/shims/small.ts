// Sustitutos triviales de módulos de Node usados por el backend.

/**
 * node:async_hooks — el despachador del demo atiende una petición a la vez,
 * así que el contexto activo puede vivir en una variable hasta la siguiente.
 */
export class AsyncLocalStorage<T> {
  private store: T | undefined;

  run<R>(store: T, callback: (...args: any[]) => R, ...args: any[]): R {
    this.store = store;
    return callback(...args);
  }

  getStore(): T | undefined {
    return this.store;
  }

  exit<R>(callback: () => R): R {
    return callback();
  }
}

/** express-rate-limit — sin límites: cada visitante tiene su propia base local. */
export function rateLimit(_options?: unknown) {
  return (_req: unknown, _res: unknown, next: () => void) => next();
}

export default rateLimit;
