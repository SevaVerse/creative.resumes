import { readFile } from "node:fs/promises";
import path from "node:path";

// Serves pdf.js (the build bundled with unpdf) from our own origin so the ATS checker can read PDFs in the
// browser. The bundler can't parse this prebuilt file, so the client loads it with a native import() instead.
// Prerendered at build time: the file is read once during `next build`, not at request time.
export const dynamic = "force-static";

export async function GET() {
  const source = await readFile(path.join(process.cwd(), "node_modules/unpdf/dist/pdfjs.mjs"), "utf8");
  return new Response(source, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
