/**
 * Resolves with the call's result, or with `fallback` once `ms` passes.
 * The underlying call is not aborted; a late result is ignored.
 */
export function withFallback<T>(call: Promise<T>, fallback: T, ms = 5000): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    call.then(
      (v) => { clearTimeout(timer); resolve(v); },
      () => { clearTimeout(timer); resolve(fallback); },
    );
  });
}
