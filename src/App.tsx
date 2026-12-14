import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  FileCode2,
  Maximize2,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CourseworkT170View } from './components/CourseworkT170View';
import { Sheet1WorkshopPlan } from './components/Sheet1WorkshopPlan';
import { Sheet2CombinedA1 } from './components/Sheet2CombinedA1';
import { Sheet3T170A1 } from './components/Sheet3T170A1';
import { GOST_DIMENSIONS, SHEET_PAPER_BLEED } from './drawings/gostConfig';
import { downloadPdfA1, downloadSvgA1 } from './utils/exportDrawing';
import { downloadT170Docx } from './works/t170/generateT170Docx';

type ViewId = 't170-docx' | 't170-a1' | 'sheet1' | 'sheet2';

type SheetId = 'sheet1' | 'sheet2' | 't170-a1';

const SHEET_META: Record<
  SheetId,
  {
    shortLabel: string;
    fileBase: string;
  }
> = {
  sheet1: {
    shortLabel: 'Работа 1 · Лист 1 · План цеха',
    fileBase: 'KP_23.02.04.163-2026_PC_Plan_Ceha_A1',
  },
  sheet2: {
    shortLabel: 'Работа 1 · Лист 2 · К-701 и Хим. карта',
    fileBase: 'KP_23.02.04.163-2026_KE_KX_A1',
  },
  't170-a1': {
    shortLabel: 'Работа 2 · КР Т-170 · Участок и опорный каток',
    fileBase: 'KR_23.02.04.170-2026_T170_A1',
  },
};

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('t170-docx');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sheet1SvgRef = useRef<SVGSVGElement | null>(null);
  const sheet2SvgRef = useRef<SVGSVGElement | null>(null);
  const sheet3SvgRef = useRef<SVGSVGElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

  const [baseScale, setBaseScale] = useState<number>(1);

  const paperW = GOST_DIMENSIONS.A1.width + SHEET_PAPER_BLEED * 2;
  const paperH = GOST_DIMENSIONS.A1.height + SHEET_PAPER_BLEED * 2;

  const computeBaseScale = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const padX = 56;
    const padY = 88;
    const availW = Math.max(320, rect.width - padX);
    const availH = Math.max(240, rect.height - padY);
    const scaleX = availW / paperW;
    const scaleY = availH / paperH;
    setBaseScale(Math.min(scaleX, scaleY));
  }, [paperW, paperH]);

  useEffect(() => {
    computeBaseScale();
    window.addEventListener('resize', computeBaseScale);
    return () => window.removeEventListener('resize', computeBaseScale);
  }, [computeBaseScale, activeView]);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const focusStamp = useCallback(() => {
    setZoom(2.8);
    const shiftX = -(paperW * baseScale * 2.8) * 0.31;
    const shiftY = -(paperH * baseScale * 2.8) * 0.34;
    setPan({ x: shiftX, y: shiftY });
  }, [baseScale, paperW, paperH]);

  const handleViewChange = (view: ViewId) => {
    setActiveView(view);
    setExportError(null);
    resetView();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((prev) => Math.min(8, Math.max(0.45, Number((prev * factor).toFixed(3)))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const getActiveSvg = (): SVGSVGElement | null => {
    if (activeView === 'sheet1') return sheet1SvgRef.current;
    if (activeView === 'sheet2') return sheet2SvgRef.current;
    if (activeView === 't170-a1') return sheet3SvgRef.current;
    return null;
  };

  const handleDownloadPdf = async () => {
    const svg = getActiveSvg();
    if (!svg || activeView === 't170-docx') return;
    setExportError(null);
    setExporting('pdf');
    try {
      await downloadPdfA1(svg, `${SHEET_META[activeView].fileBase}.pdf`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Ошибка экспорта PDF');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadBothPdfs = async () => {
    if (!sheet1SvgRef.current || !sheet2SvgRef.current) return;
    setExportError(null);
    setExporting('both');
    try {
      await downloadPdfA1(sheet1SvgRef.current, `${SHEET_META.sheet1.fileBase}.pdf`);
      await downloadPdfA1(sheet2SvgRef.current, `${SHEET_META.sheet2.fileBase}.pdf`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Ошибка экспорта PDF');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadSvg = async () => {
    const svg = getActiveSvg();
    if (!svg || activeView === 't170-docx') return;
    setExportError(null);
    setExporting('svg');
    try {
      await downloadSvgA1(svg, `${SHEET_META[activeView].fileBase}.svg`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Ошибка экспорта SVG');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadDocx = async () => {
    setExportError(null);
    setExporting('docx');
    try {
      await downloadT170Docx();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Ошибка формирования DOCX');
    } finally {
      setExporting(null);
    }
  };

  const effectiveScale = baseScale * zoom;
  const displayPct = Math.round(zoom * 100);
  const isSheetView = activeView !== 't170-docx';

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#e8ecf1] text-slate-900 overflow-hidden select-none">
      {/* Top Bar: strict 3-zone contract */}
      <header className="no-print h-14 px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-8 shrink-0 z-20">
        {/* Zone 1: Single-element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            resetView();
          }}
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          САПР · ГОСТ
        </a>

        {/* Zone 2: Single-line navigation across works */}
        <nav
          aria-label="Работы и чертежи"
          className="flex items-center gap-6 text-sm font-medium overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => handleViewChange('t170-docx')}
            aria-current={activeView === 't170-docx' ? 'page' : undefined}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 't170-docx'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            КР Т-170 (DOCX)
          </button>
          <button
            type="button"
            onClick={() => handleViewChange('t170-a1')}
            aria-current={activeView === 't170-a1' ? 'page' : undefined}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 't170-a1'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Чертёж Т-170 (А1)
          </button>
          <button
            type="button"
            onClick={() => handleViewChange('sheet1')}
            aria-current={activeView === 'sheet1' ? 'page' : undefined}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'sheet1'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            План цеха (А1)
          </button>
          <button
            type="button"
            onClick={() => handleViewChange('sheet2')}
            aria-current={activeView === 'sheet2' ? 'page' : undefined}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'sheet2'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            К-701 и Хим. карта
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {activeView === 't170-docx' ? (
            <button
              type="button"
              onClick={handleDownloadDocx}
              disabled={exporting !== null}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {exporting === 'docx' ? 'Формирование DOCX...' : 'Скачать DOCX (ГОСТ)'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exporting !== null}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {exporting === 'pdf' ? 'Формирование PDF...' : 'Скачать PDF (А1)'}
            </button>
          )}
        </div>
      </header>

      {exportError && (
        <div
          role="alert"
          className="no-print fixed top-16 right-6 z-30 px-3.5 py-2 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg"
        >
          {exportError}
        </div>
      )}

      {/* Main Content */}
      {!isSheetView ? (
        <CourseworkT170View
          onDownloadDocx={handleDownloadDocx}
          onOpenDrawing={() => handleViewChange('t170-a1')}
          exporting={exporting === 'docx'}
        />
      ) : (
        <main
          ref={viewportRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          data-testid="drafting-viewport"
          data-active-sheet={activeView}
          className={`relative flex-1 overflow-hidden flex items-center justify-center ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Subtle unboxed sheet info metadata at top-left of drafting board */}
          <div className="no-print absolute top-3 left-5 z-10 flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#e8ecf1]/92 backdrop-blur-sm text-xs text-slate-600 pointer-events-none">
            <span className="font-medium text-slate-800">
              {SHEET_META[activeView].shortLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">А1 (841×594 мм)</span>
            <span aria-hidden="true">·</span>
            <span>ГОСТ 2.303 / 2.304</span>
          </div>

          {/* Active A1 Paper Sheet */}
          <div
            className="print-sheet-container bg-white shadow-[0_14px_44px_rgba(15,23,42,0.16)] border border-slate-300/80 origin-center"
            style={{
              width: `${paperW}px`,
              height: `${paperH}px`,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${effectiveScale})`,
            }}
          >
            {activeView === 'sheet1' && <Sheet1WorkshopPlan svgRef={sheet1SvgRef} />}
            {activeView === 'sheet2' && <Sheet2CombinedA1 svgRef={sheet2SvgRef} />}
            {activeView === 't170-a1' && <Sheet3T170A1 svgRef={sheet3SvgRef} />}
          </div>

          {/* Off-screen mounted Work 1 sheets so "Оба листа PDF" works anytime */}
          <div
            aria-hidden="true"
            className="no-print"
            style={{
              position: 'fixed',
              left: '-20000px',
              top: 0,
              width: `${paperW}px`,
              height: `${paperH}px`,
              opacity: 0,
              pointerEvents: 'none',
            }}
          >
            {activeView !== 'sheet1' && <Sheet1WorkshopPlan svgRef={sheet1SvgRef} />}
            {activeView !== 'sheet2' && <Sheet2CombinedA1 svgRef={sheet2SvgRef} />}
          </div>

          {/* Bottom Floating CAD Toolbar */}
          <div className="no-print absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-1.5 bg-white/95 backdrop-blur border border-slate-200 rounded-xl shadow-sm">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.45, Number((z / 1.2).toFixed(2))))}
              aria-label="Уменьшить масштаб"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" aria-hidden="true" />
            </button>

            <span
              data-testid="zoom-indicator"
              className="px-2 text-xs font-mono tabular-nums text-slate-700 min-w-[3.2rem] text-center"
            >
              {displayPct}%
            </span>

            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(8, Number((z * 1.2).toFixed(2))))}
              aria-label="Увеличить масштаб"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={resetView}
              aria-label="Вписать лист А1 в экран"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={focusStamp}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Штамп
            </button>

            <div className="w-px h-5 bg-slate-200 mx-1" aria-hidden="true" />

            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              {exporting === 'svg' ? 'SVG...' : 'Скачать SVG (А1)'}
            </button>

            {(activeView === 'sheet1' || activeView === 'sheet2') && (
              <button
                type="button"
                onClick={handleDownloadBothPdfs}
                disabled={exporting !== null}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {exporting === 'both' ? 'Экспорт...' : 'Оба листа PDF'}
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Печать А1
            </button>
          </div>
        </main>
      )}
    </div>
  );
}
