// unpdf bundles pdf.js 5, which calls Promise.try (Node 24+, Chrome 128+, Safari 18.2+). Without it, pdf.js
// rejects inside its setup and getDocumentProxy never settles. Shared by the server import route and the
// in-browser ATS checker, which runs on older phones too.
export function ensurePromiseTry(): void {
  const P = Promise as PromiseConstructor & { try?: unknown };
  if (typeof P.try === "function") return;
  Object.defineProperty(Promise, "try", {
    configurable: true,
    writable: true,
    value: function <T>(fn: (...args: unknown[]) => T | PromiseLike<T>, ...args: unknown[]): Promise<T> {
      return new Promise<T>((resolve) => resolve(fn(...args)));
    },
  });
}
