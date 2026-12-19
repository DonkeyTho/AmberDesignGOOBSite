// Convert a WOFF (version 1) web font back into a plain TrueType font.
//
// Why: the image renderer (sharp → Pango/FreeType) only loads desktop font
// files (.ttf/.otf) passed via `fontfile`. WOFF1 is just a TrueType font
// whose tables are individually zlib-compressed, so unpacking it takes a
// few lines with Node's built-in zlib. No extra dependency needed.
//
// Spec: https://www.w3.org/TR/WOFF/

import { inflateSync } from "node:zlib";

export function woffToTtf(woff) {
  if (woff.toString("ascii", 0, 4) !== "wOFF") throw new Error("Not a WOFF 1.0 file");

  const flavor = woff.readUInt32BE(4);
  const numTables = woff.readUInt16BE(12);

  // Read the WOFF table directory (20 bytes per table, after the 44-byte header).
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const at = 44 + i * 20;
    const offset = woff.readUInt32BE(at + 4);
    const compLength = woff.readUInt32BE(at + 8);
    const origLength = woff.readUInt32BE(at + 12);
    const raw = woff.subarray(offset, offset + compLength);
    tables.push({
      tag: woff.readUInt32BE(at),
      checksum: woff.readUInt32BE(at + 16),
      data: compLength < origLength ? inflateSync(raw) : raw,
    });
  }

  // SFNT header fields required by the TrueType spec.
  const entrySelector = Math.floor(Math.log2(numTables));
  const searchRange = 2 ** entrySelector * 16;
  const pad4 = (n) => (n + 3) & ~3;

  const headerSize = 12 + numTables * 16;
  const total = headerSize + tables.reduce((sum, t) => sum + pad4(t.data.length), 0);
  const out = Buffer.alloc(total);

  out.writeUInt32BE(flavor, 0);
  out.writeUInt16BE(numTables, 4);
  out.writeUInt16BE(searchRange, 6);
  out.writeUInt16BE(entrySelector, 8);
  out.writeUInt16BE(numTables * 16 - searchRange, 10);

  let offset = headerSize;
  tables.forEach((t, i) => {
    const rec = 12 + i * 16;
    out.writeUInt32BE(t.tag, rec);
    out.writeUInt32BE(t.checksum, rec + 4);
    out.writeUInt32BE(offset, rec + 8);
    out.writeUInt32BE(t.data.length, rec + 12);
    t.data.copy(out, offset);
    offset += pad4(t.data.length);
  });

  return out;
}
