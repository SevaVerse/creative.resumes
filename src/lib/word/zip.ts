// A minimal ZIP writer (stored, no compression). A .docx is a ZIP of a few small XML files, so this
// avoids adding a library to the builder just for the Word download.

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const UTF8_NAMES = 0x0800;
const DOS_DATE_1980 = 0x0021; // a fixed date, so the file says nothing about when it was made

/** Little-endian fields: [value, size in bytes]. */
function fields(...parts: [number, 2 | 4][]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, [, size]) => n + size, 0));
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [value, size] of parts) {
    if (size === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += size;
  }
  return out;
}

export function zipStored(files: { path: string; text: string }[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const body: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.path);
    const data = encoder.encode(file.text);
    // Shared by the local header and the directory: version, flags, method, time, date, CRC, sizes, name length.
    const common: [number, 2 | 4][] = [
      [20, 2], [UTF8_NAMES, 2], [0, 2], [0, 2], [DOS_DATE_1980, 2],
      [crc32(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2],
    ];
    const local = fields([0x04034b50, 4], ...common);
    body.push(local, name, data);
    directory.push(fields([0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]), name);
    offset += local.length + name.length + data.length;
  }

  const directorySize = directory.reduce((n, part) => n + part.length, 0);
  const end = fields([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [directorySize, 4], [offset, 4], [0, 2]);

  const out = new Uint8Array(offset + directorySize + end.length);
  let at = 0;
  for (const part of [...body, ...directory, end]) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
