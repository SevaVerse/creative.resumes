// Reads a resume file into plain text entirely in the browser, for the ATS checker.
// Nothing is sent to a server or stored: the file stays on the visitor's device.
import { ensurePromiseTry } from "@/lib/promiseTry";

export const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024;
export const RESUME_FILE_ACCEPT =
  ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

type Kind = "pdf" | "docx" | "txt";

export class ResumeFileError extends Error {}

function kindOf(file: File): Kind | null {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || name.endsWith(".docx")) return "docx";
  if (file.type === "text/plain" || name.endsWith(".txt")) return "txt";
  return null;
}

// pdf.js is loaded from our own origin with a native import(): the bundler can't parse the prebuilt file
// (see src/app/vendor/pdfjs.mjs/route.ts). It sets globalThis.pdfjsWorker, so parsing runs on the main thread.
const PDFJS_URL = "/vendor/pdfjs.mjs";

type TextItem = { str?: string; hasEOL?: boolean };
type PdfPage = { getTextContent: () => Promise<{ items: TextItem[] }> };
type PdfDocument = { numPages: number; getPage: (n: number) => Promise<PdfPage>; destroy: () => Promise<void> };
type PdfJs = {
  getDocument: (src: { data: Uint8Array; isEvalSupported: boolean; useSystemFonts: boolean }) => { promise: Promise<PdfDocument> };
};

async function readPdf(buffer: ArrayBuffer): Promise<string> {
  ensurePromiseTry();
  const pdfjs = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ PDFJS_URL)) as PdfJs;
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer), isEvalSupported: false, useSystemFonts: true }).promise;
  try {
    const pages: string[] = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const content = await (await pdf.getPage(n)).getTextContent();
      pages.push(content.items.map((i) => (i.str ?? "") + (i.hasEOL ? "\n" : "")).join(""));
    }
    return pages.join("\n\n");
  } finally {
    void pdf.destroy();
  }
}

async function readDocx(buffer: ArrayBuffer): Promise<string> {
  const mammoth = (await import("mammoth")).default;
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value;
}

/** Returns the file's text, tidied for the checker, or throws ResumeFileError with a message for the visitor. */
export async function readResumeFile(file: File): Promise<string> {
  const kind = kindOf(file);
  if (!kind) throw new ResumeFileError("Please choose a PDF, Word (.docx) or text file.");
  if (file.size > MAX_RESUME_FILE_BYTES) throw new ResumeFileError("That file is over 5 MB. Please choose a smaller one.");

  let raw: string;
  try {
    if (kind === "txt") raw = await file.text();
    else {
      const buffer = await file.arrayBuffer();
      raw = kind === "pdf" ? await readPdf(buffer) : await readDocx(buffer);
    }
  } catch {
    throw new ResumeFileError("We couldn't read that file. Try saving it again as a PDF, or paste the text instead.");
  }

  const text = raw
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (text.split(/\s+/).filter(Boolean).length < 30) {
    throw new ResumeFileError(
      "We found almost no text in that file. It may be a scanned image, which ATS software can't read either. Export a text-based PDF and try again."
    );
  }
  return text;
}
