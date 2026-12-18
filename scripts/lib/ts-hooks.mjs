// Module resolution hooks that let plain Node (22.6+, with built-in TypeScript type stripping) load the
// jobs pipeline from src/ without a build step: maps the "@/..." alias to src/ and adds the ".ts"
// extension that the app's bundler-style imports leave out.
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = new URL("../../src/", import.meta.url);
const EXTENSIONS = [".ts", ".tsx", "/index.ts"];

const asModule = (url) => ({ url: url.href, shortCircuit: true, ...(/\.tsx?$/.test(url.pathname) ? { format: "module-typescript" } : {}) });

function withExtension(url) {
  const path = fileURLToPath(url);
  if (existsSync(path) && statSync(path).isFile()) return url;
  for (const ext of EXTENSIONS) {
    if (existsSync(path + ext)) return pathToFileURL(path + ext);
  }
  return url;
}

export async function resolve(specifier, context, next) {
  if (specifier === "server-only") return { url: "data:text/javascript,export{}", shortCircuit: true };
  if (specifier.startsWith("@/")) {
    return asModule(withExtension(new URL(specifier.slice(2), SRC)));
  }
  if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    return asModule(withExtension(new URL(specifier, context.parentURL)));
  }
  const resolved = await next(specifier, context);
  return resolved.url.startsWith("file:") && /\.tsx?$/.test(resolved.url) ? { ...resolved, format: "module-typescript" } : resolved;
}
