import { jsPDF } from 'jspdf';
import { svg2pdf } from 'svg2pdf.js';
import { GOST_DIMENSIONS, SHEET_PAPER_BLEED } from '../drawings/gostConfig';

let cachedFontBase64: string | null = null;

async function getGostFontBase64(): Promise<string> {
  if (cachedFontBase64) return cachedFontBase64;
  const response = await fetch('/fonts/gost_B_prop.ttf');
  if (!response.ok) {
    throw new Error(`Не удалось загрузить шрифт gost_B_prop.ttf (${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  cachedFontBase64 = btoa(binary);
  return cachedFontBase64;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export type SheetFormat = 'A1' | 'A3';

export async function downloadSvgSheet(
  svgElement: SVGSVGElement,
  filename: string,
  format: SheetFormat = 'A1',
): Promise<void> {
  const fontBase64 = await getGostFontBase64();
  const dim = GOST_DIMENSIONS[format];
  const viewW = dim.width + SHEET_PAPER_BLEED * 2;
  const viewH = dim.height + SHEET_PAPER_BLEED * 2;
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', `${viewW}mm`);
  clone.setAttribute('height', `${viewH}mm`);
  clone.setAttribute('viewBox', `0 0 ${viewW} ${viewH}`);

  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = `@font-face { font-family: 'GOSTTypeB'; src: url('data:font/ttf;base64,${fontBase64}') format('truetype'); font-weight: 400; font-style: normal; }`;
  defs.appendChild(style);
  clone.insertBefore(defs, clone.firstChild);

  const serializer = new XMLSerializer();
  const svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, filename);
}

export async function downloadPdfSheet(
  svgElement: SVGSVGElement,
  filename: string,
  format: SheetFormat = 'A1',
): Promise<void> {
  const fontBase64 = await getGostFontBase64();
  const { width, height } = GOST_DIMENSIONS[format];
  const pdfW = width + SHEET_PAPER_BLEED * 2;
  const pdfH = height + SHEET_PAPER_BLEED * 2;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [pdfW, pdfH],
    compress: true,
  });

  doc.addFileToVFS('gost_B_italic.ttf', fontBase64);
  doc.addFont('gost_B_italic.ttf', 'GOSTTypeB', 'normal');
  doc.setFont('GOSTTypeB', 'normal');

  // Сохраняем белое поле SHEET_PAPER_BLEED (5 мм) со всех 4 сторон, чтобы тонкая внешняя рамка ГОСТ была чётко видна при просмотре и печати
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('viewBox', `0 0 ${pdfW} ${pdfH}`);
  clone.setAttribute('width', `${pdfW}mm`);
  clone.setAttribute('height', `${pdfH}mm`);

  const sandbox = document.createElement('div');
  sandbox.style.position = 'fixed';
  sandbox.style.left = '-99999px';
  sandbox.style.top = '0';
  sandbox.style.width = `${pdfW}mm`;
  sandbox.style.height = `${pdfH}mm`;
  sandbox.style.pointerEvents = 'none';
  sandbox.style.opacity = '0';
  sandbox.appendChild(clone);
  document.body.appendChild(sandbox);

  try {
    await svg2pdf(clone, doc, {
      x: 0,
      y: 0,
      width: pdfW,
      height: pdfH,
    });
  } finally {
    document.body.removeChild(sandbox);
  }

  const pdfBlob = doc.output('blob');
  triggerDownload(pdfBlob, filename);
}

export async function downloadSvgA1(
  svgElement: SVGSVGElement,
  filename: string,
): Promise<void> {
  return downloadSvgSheet(svgElement, filename, 'A1');
}

export async function downloadPdfA1(
  svgElement: SVGSVGElement,
  filename: string,
): Promise<void> {
  return downloadPdfSheet(svgElement, filename, 'A1');
}

