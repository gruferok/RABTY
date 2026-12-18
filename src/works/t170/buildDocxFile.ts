import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { Packer } from 'docx';
import { buildT170A1PdfBuffer } from './buildA1Pdf';
import { buildT170Document } from './generateT170Docx';
import { buildSimpleGuideDocx, buildSimpleGuideMarkdown } from './simpleGuideDocx';

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Buffer {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, Buffer.from(data)]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, Buffer.from(data), crcBuf]);
}

/**
 * Pure-Node RGBA PNG generator for the 210x297 mm KOMPAS-style outer frame (x=15..200, y=7..277 mm)
 * at 150 DPI (1240 x 1754 px), transparent interior so text renders cleanly underneath/above.
 */
function buildGostOuterFramePngNode(): Uint8Array {
  const W = 1240;
  const H = 1754;
  const x0 = Math.round((15 / 210) * W); // 89
  const x1 = Math.round((200 / 210) * W); // 1181
  const y0 = Math.round((7 / 297) * H); // 41
  const y1 = Math.round((277 / 297) * H); // 1636
  const stroke = 5; // crisp ~0.85 mm bold black line like KOMPAS-3D

  const rowStride = 1 + W * 4;
  const raw = Buffer.alloc(H * rowStride);
  for (let y = 0; y < H; y++) {
    const rowStart = y * rowStride;
    raw[rowStart] = 0; // filter None
    const inHStroke =
      (y >= y0 && y < y0 + stroke) || (y > y1 - stroke && y <= y1);
    const inYRange = y >= y0 && y <= y1;
    if (!inYRange) continue;
    for (let x = x0; x <= x1; x++) {
      const inVStroke =
        (x >= x0 && x < x0 + stroke) || (x > x1 - stroke && x <= x1);
      if (inHStroke || inVStroke) {
        const px = rowStart + 1 + x * 4;
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 255;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return new Uint8Array(
    Buffer.concat([
      sig,
      pngChunk('IHDR', ihdr),
      pngChunk('IDAT', idat),
      pngChunk('IEND', new Uint8Array(0)),
    ]),
  );
}

async function main() {
  const outDir = path.resolve(process.cwd(), 'public', 'docs');
  fs.mkdirSync(outDir, { recursive: true });

  const gostFramePng = buildGostOuterFramePngNode();
  const mainDoc = buildT170Document({ gostFramePng });
  const mainBuffer = await Packer.toBuffer(mainDoc);
  const mainPath = path.join(outDir, 'KR_23.02.04.1370-26_T170_Anikeev_2026.docx');
  fs.writeFileSync(mainPath, mainBuffer);
  console.log(`Generated GOST DOCX: ${mainPath} (${mainBuffer.byteLength} bytes)`);

  const guideDoc = buildSimpleGuideDocx();
  const guideBuffer = await Packer.toBuffer(guideDoc);
  const guideDocxPath = path.join(outDir, 'Poyasnenie_prostymi_slovami_T170.docx');
  fs.writeFileSync(guideDocxPath, guideBuffer);
  console.log(`Generated Simple Guide DOCX: ${guideDocxPath} (${guideBuffer.byteLength} bytes)`);

  const guideMd = buildSimpleGuideMarkdown();
  const guideMdPath = path.join(outDir, 'Poyasnenie_prostymi_slovami_T170.md');
  fs.writeFileSync(guideMdPath, guideMd, 'utf-8');
  console.log(`Generated Simple Guide MD: ${guideMdPath}`);

  const a1PdfBuffer = buildT170A1PdfBuffer();
  const a1PdfPath = path.join(outDir, 'KR_23.02.04.1370-26_T170_A1.pdf');
  fs.writeFileSync(a1PdfPath, a1PdfBuffer);
  console.log(`Generated GOST A1 PDF: ${a1PdfPath} (${a1PdfBuffer.byteLength} bytes)`);

  for (const stale of [
    'KR_23.02.04_T170_Transmissiya_Anikeev_2026.docx',
    'KR_23.02.04.170-2026_T170_A1.pdf',
  ]) {
    const stalePath = path.join(outDir, stale);
    if (fs.existsSync(stalePath)) {
      fs.unlinkSync(stalePath);
      console.log(`Removed stale doc: ${stalePath}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
