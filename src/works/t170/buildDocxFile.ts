import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { Packer } from 'docx';
import { buildT170A1PdfBuffer } from './buildA1Pdf';
import { buildT170ReportPdfBuffer } from './buildT170ReportPdf';
import { buildT170Document } from './generateT170Docx';
import {
  buildRollerIllustrationSvg,
  buildRollerSketchSvg,
  buildTransmissionNodesSvg,
} from './t170Diagrams';
import { buildSimpleGuideDocx, buildSimpleGuideMarkdown } from './simpleGuideDocx';

function renderSvgToPng(svg: string, widthPx: number): Uint8Array {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: widthPx },
    background: '#ffffff',
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'Liberation Sans',
      sansSerifFamily: 'Liberation Sans',
      serifFamily: 'Liberation Serif',
    },
  });
  return new Uint8Array(resvg.render().asPng());
}

async function main() {
  const outDir = path.resolve(process.cwd(), 'public', 'docs');
  fs.mkdirSync(outDir, { recursive: true });

  const diagramImages = {
    transmissionNodesPng: renderSvgToPng(buildTransmissionNodesSvg(), 1720),
    rollerIllustrationPng: renderSvgToPng(buildRollerIllustrationSvg(), 1640),
    rollerSketchPng: renderSvgToPng(buildRollerSketchSvg(), 1720),
  };

  const mainDoc = buildT170Document(diagramImages);
  const mainBuffer = await Packer.toBuffer(mainDoc);
  const mainPath = path.join(outDir, 'KR_23.02.04.1370-26_T170_Anikeev_2026.docx');
  fs.writeFileSync(mainPath, mainBuffer);
  console.log(`Generated GOST DOCX: ${mainPath} (${mainBuffer.byteLength} bytes)`);

  const reportPdfBuffer = buildT170ReportPdfBuffer(diagramImages);
  const reportPdfPath = path.join(outDir, 'KR_23.02.04.1370-26_T170_Anikeev_2026.pdf');
  fs.writeFileSync(reportPdfPath, reportPdfBuffer);
  console.log(`Generated GOST A4 PDF: ${reportPdfPath} (${reportPdfBuffer.byteLength} bytes)`);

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
