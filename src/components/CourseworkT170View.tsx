import React, { useMemo, useState } from 'react';
import { BookOpen, Download, FileText } from 'lucide-react';
import {
  ROLLER_DEFECTS,
  ROLLER_ROUTE,
  T170_EQUIPMENT,
  T170_LABOR_DISTRIBUTION,
  T170_PROJECT,
  T170_REFERENCES,
  T170_STAFF,
  T170_TIME_FUNDS,
  T170_TOTAL_EQUIPMENT_AREA,
  T170_TRANSMISSION_NODES,
} from '../works/t170/t170Data';
import { buildRollerSketchSvg, buildWorkshopPlanSvg } from '../works/t170/t170Diagrams';
import { downloadSimpleGuideDocx, SIMPLE_GUIDE_SECTIONS } from '../works/t170/simpleGuideDocx';

export interface CourseworkT170ViewProps {
  onDownloadDocx: () => Promise<void>;
  onOpenDrawing: () => void;
  exporting: boolean;
}

type ChapterId =
  | 'title'
  | 'intro'
  | 'sec1'
  | 'sec2'
  | 'sec3'
  | 'sec4'
  | 'conclusion'
  | 'guide';

const CHAPTERS: Array<{ id: ChapterId; label: string }> = [
  { id: 'title', label: 'Титульный лист и задание' },
  { id: 'intro', label: 'Содержание и введение' },
  { id: 'sec1', label: '1. Технологический расчёт' },
  { id: 'sec2', label: '2. Планировка участка' },
  { id: 'sec3', label: '3. Опорный каток' },
  { id: 'sec4', label: '4. Охрана труда и экология' },
  { id: 'conclusion', label: 'Заключение и источники' },
  { id: 'guide', label: 'Простыми словами (с примерами)' },
];

export const CourseworkT170View: React.FC<CourseworkT170ViewProps> = ({
  onDownloadDocx,
  onOpenDrawing,
  exporting,
}) => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('title');

  const workshopSvg = useMemo(() => buildWorkshopPlanSvg(), []);
  const rollerSvg = useMemo(() => buildRollerSketchSvg(), []);

  const scrollToSection = (id: ChapterId) => {
    setActiveChapter(id);
    const el = document.getElementById(`cw-section-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex-1 flex min-h-0 bg-[#e8ecf1] overflow-hidden select-text">
      {/* Left Document Outline Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-slate-200 p-4 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-500 mb-3 px-2">
          Структура ПЗ (ГОСТ 7.32-2017)
        </div>
        <nav className="flex flex-col gap-1" aria-label="Разделы пояснительной записки">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToSection(ch.id)}
              className={`text-left px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                activeChapter === ch.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </nav>

        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col gap-2">
          <div className="text-xs font-medium text-slate-500 px-1">
            Параметры оформления DOCX
          </div>
          <div className="text-xs text-slate-700 px-1 leading-relaxed font-mono tabular-nums">
            А4 · 210×297 мм
            <br />
            Поля: 30 / 15 / 20 / 20 мм
            <br />
            Times New Roman · 14 пт
            <br />
            Интервал: 1,5 · Отступ 1,25 см
          </div>
          <button
            type="button"
            onClick={onOpenDrawing}
            className="mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Открыть чертёж (А1)
          </button>
          <a
            href="/docs/KR_23.02.04.170-2026_T170_A1.pdf"
            download="KR_23.02.04.170-2026_T170_A1.pdf"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Скачать чертёж PDF (А1)
          </a>
          <button
            type="button"
            onClick={() => void downloadSimpleGuideDocx()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Простыми словами (DOCX)
          </button>
        </div>
      </aside>

      {/* Main Scrollable Document Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
          {/* Unboxed metadata + 4-column key KPI strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  {T170_PROJECT.topic}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{T170_PROJECT.designation}</span>
                  <span aria-hidden="true">·</span>
                  <span>{T170_PROJECT.institution} гр. {T170_PROJECT.group}</span>
                  <span aria-hidden="true">·</span>
                  <span>{T170_PROJECT.studentFull}</span>
                  <span aria-hidden="true">·</span>
                  <span>ГОСТ 7.32-2017 / ГОСТ 2.105-2019</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onDownloadDocx}
                disabled={exporting}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {exporting ? 'Формирование DOCX...' : 'Скачать DOCX (ГОСТ)'}
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <div>
                <div className="text-xs text-slate-500">Программа Nг</div>
                <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                  {T170_PROJECT.annualProgram} компл.
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Удельная трудоёмкость</div>
                <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                  {T170_PROJECT.unitLabor} чел.-ч
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Годовой объём Tг</div>
                <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                  {T170_PROJECT.totalLabor.toLocaleString('ru-RU')} чел.-ч
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Площадь / штат</div>
                <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                  288 м² · 24 чел.
                </div>
              </div>
            </div>
          </div>

          {/* Simulated A4 GOST Document Preview */}
          <article
            style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
            className="bg-white border border-slate-200 shadow-sm px-8 md:px-14 py-12 text-black text-[15px] leading-[1.6]"
          >
            {/* Title & Assignment */}
            <section id="cw-section-title" className="pb-10 border-b border-slate-200">
              <div className="text-center space-y-1">
                <p className="font-bold">МИНИСТЕРСТВО ОБРАЗОВАНИЯ И НАУКИ</p>
                <p className="font-bold">Образовательная организация {T170_PROJECT.institution}</p>
                <p className="text-sm">
                  Специальность {T170_PROJECT.specialtyCode} «{T170_PROJECT.specialtyName}»
                </p>
              </div>

              <div className="text-center my-10 space-y-2">
                <p className="text-xl font-bold">КУРСОВАЯ РАБОТА</p>
                <p>по дисциплине «{T170_PROJECT.discipline}»</p>
                <p className="font-bold text-base">Тема: «{T170_PROJECT.topic}»</p>
                <p className="text-sm font-mono tabular-nums">{T170_PROJECT.designation}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                <div />
                <div className="space-y-2 text-sm">
                  <p>Выполнил: студент гр. <strong>{T170_PROJECT.group}</strong></p>
                  <p>_________________ {T170_PROJECT.studentFull}</p>
                  <p className="pt-2">Проверил: преподаватель</p>
                  <p>_________________ {T170_PROJECT.reviewerShort}</p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200">
                <h2 className="text-center font-bold mb-3">ЗАДАНИЕ НА КУРСОВУЮ РАБОТУ</h2>
                <p>1. Годовая производственная программа: <strong>Nг = {T170_PROJECT.annualProgram} компл.</strong></p>
                <p>2. Удельная трудоёмкость восстановления одного комплекта узлов трансмиссии трактора Т-170: <strong>tудельн = {T170_PROJECT.unitLabor} чел.-ч</strong>.</p>
                <p>3. Деталь для восстановления: <strong>{T170_PROJECT.partName} ({T170_PROJECT.partNumber}, {T170_PROJECT.partMaterial})</strong>.</p>
              </div>
            </section>

            {/* Intro */}
            <section id="cw-section-intro" className="py-8 border-b border-slate-200">
              <h2 className="text-center font-bold mb-4">ВВЕДЕНИЕ</h2>
              <p className="indent-8 text-justify mb-3">
                Эффективная эксплуатация тяжёлых гусеничных тракторов класса тяги 10 тонн, к которым относится трактор Т-170 производства ЧТЗ, требует своевременного проведения капитального и текущего ремонта узлов трансмиссии. Выделение специализированного участка ремонта трансмиссии на основе агрегатно-участкового метода позволяет снизить простой машин и обеспечить высокое качество восстановления деталей.
              </p>
              <p className="indent-8 text-justify">
                В курсовой работе выполнены технологический и организационный расчёты участка при программе Nг = {T170_PROJECT.annualProgram} компл. и tуд = {T170_PROJECT.unitLabor} чел.-ч, разработана планировка производственного помещения 24 × 12 м и спроектирован маршрутный технологический процесс восстановления детали «{T170_PROJECT.partName}».
              </p>
            </section>

            {/* Section 1 */}
            <section id="cw-section-sec1" className="py-8 border-b border-slate-200 space-y-4">
              <h2 className="font-bold indent-8">
                1 ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170
              </h2>
              <p className="indent-8 text-justify">
                Годовой объём работ участка: Tг = Nг · tуд = {T170_PROJECT.annualProgram} · {T170_PROJECT.unitLabor} = <strong>{T170_PROJECT.totalLabor.toLocaleString('ru-RU')} чел.-ч</strong>. Фонды времени при односменном режиме (247 рабочих дней, смена 8 ч): Fн.р = {T170_TIME_FUNDS.nominalWorkerFund} ч, Fд.р = {T170_TIME_FUNDS.effectiveWorkerFund} ч, Fд.о = {T170_TIME_FUNDS.effectiveEquipmentFund} ч. Явочная численность основных рабочих Rя = 17 чел., списочная Rсп = 20 чел., общая численность с учётом вспомогательных рабочих и ИТР — 24 чел.
              </p>

              <p className="text-sm mt-3">Таблица 1 — Состав комплекта узлов трансмиссии трактора Т-170</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-black text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-black p-1.5 text-center">№</th>
                      <th className="border border-black p-1.5 text-left">Узел трансмиссии</th>
                      <th className="border border-black p-1.5 text-left">Характерные дефекты</th>
                      <th className="border border-black p-1.5 text-center">Доля, %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {T170_TRANSMISSION_NODES.map((n) => (
                      <tr key={n.index}>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{n.index}</td>
                        <td className="border border-black p-1.5">{n.nodeName}</td>
                        <td className="border border-black p-1.5">{n.typicalDefects}</td>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{n.laborSharePct}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-sm mt-4">Таблица 2 — Распределение годовой трудоёмкости по видам работ</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-black text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-black p-1.5 text-center">№</th>
                      <th className="border border-black p-1.5 text-left">Вид работ</th>
                      <th className="border border-black p-1.5 text-center">Доля, %</th>
                      <th className="border border-black p-1.5 text-right">Трудоёмкость, чел.-ч</th>
                    </tr>
                  </thead>
                  <tbody>
                    {T170_LABOR_DISTRIBUTION.map((r) => (
                      <tr key={r.index}>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{r.index}</td>
                        <td className="border border-black p-1.5">{r.workType}</td>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{r.sharePct}</td>
                        <td className="border border-black p-1.5 text-right font-mono tabular-nums">{r.annualHours.toLocaleString('ru-RU')}</td>
                      </tr>
                    ))}
                    <tr className="font-bold">
                      <td className="border border-black p-1.5 text-center">—</td>
                      <td className="border border-black p-1.5">ИТОГО</td>
                      <td className="border border-black p-1.5 text-center font-mono tabular-nums">100</td>
                      <td className="border border-black p-1.5 text-right font-mono tabular-nums">35 000</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-sm mt-4">Таблица 3 — Штатная ведомость и Таблица 4 — Оборудование ({T170_STAFF.length} категорий / {T170_EQUIPMENT.length} позиций)</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-black text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-black p-1.5 text-center">Поз.</th>
                      <th className="border border-black p-1.5 text-left">Оборудование</th>
                      <th className="border border-black p-1.5 text-left">Модель</th>
                      <th className="border border-black p-1.5 text-center">Кол-во</th>
                      <th className="border border-black p-1.5 text-right">S, м²</th>
                      <th className="border border-black p-1.5 text-right">кВт</th>
                    </tr>
                  </thead>
                  <tbody>
                    {T170_EQUIPMENT.map((e) => (
                      <tr key={e.pos}>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{e.pos}</td>
                        <td className="border border-black p-1.5">{e.name}</td>
                        <td className="border border-black p-1.5">{e.model}</td>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{e.qty}</td>
                        <td className="border border-black p-1.5 text-right font-mono tabular-nums">{e.totalAreaM2.toFixed(2)}</td>
                        <td className="border border-black p-1.5 text-right font-mono tabular-nums">{(e.powerKw * e.qty).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 2 */}
            <section id="cw-section-sec2" className="py-8 border-b border-slate-200 space-y-4">
              <h2 className="font-bold indent-8">
                2 ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА
              </h2>
              <p className="indent-8 text-justify">
                Суммарная площадь оборудования Fоб = {T170_TOTAL_EQUIPMENT_AREA.toFixed(2)} м². При коэффициенте плотности расстановки Kп = 3,8 расчётная площадь составляет Fрасч = 247,68 м². По сетке колонн 6 × 12 м принят пролёт 24 × 12 м площадью <strong>288 м²</strong>, оборудованный подвесной кран-балкой Q = 2,0 т.
              </p>
              <div
                className="border border-slate-200 p-2 bg-white overflow-hidden"
                dangerouslySetInnerHTML={{ __html: workshopSvg }}
              />
              <p className="text-center text-sm">
                Рисунок 1 — Планировка участка по ремонту узлов трансмиссии трактора Т-170 (24 × 12 м)
              </p>
            </section>

            {/* Section 3 */}
            <section id="cw-section-sec3" className="py-8 border-b border-slate-200 space-y-4">
              <h2 className="font-bold indent-8">
                3 ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «{T170_PROJECT.partName.toUpperCase()}»
              </h2>
              <p className="indent-8 text-justify">
                Опорный каток (50-21-147СП, {T170_PROJECT.partMaterial}, масса {T170_PROJECT.partMassKg} кг) восстанавливается автоматической наплавкой поверхности катания Ø210h11 и внутренних торцов реборд проволокой Нп-30ХГСА под флюсом АН-348А на установке УД-209 с последующей чистовой токарной обработкой на станке 16К20 и закалкой ТВЧ до 45…52 HRC.
              </p>
              <div
                className="border border-slate-200 p-2 bg-white overflow-hidden"
                dangerouslySetInnerHTML={{ __html: rollerSvg }}
              />
              <p className="text-center text-sm">
                Рисунок 2 — Ремонтный эскиз детали «Опорный каток гусеничного движителя» (50-21-147СП)
              </p>

              <p className="text-sm mt-4">Таблица 5 — Дефектация и способы восстановления опорного катка</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-black text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-black p-1.5 text-center">Деф.</th>
                      <th className="border border-black p-1.5 text-left">Описание дефекта</th>
                      <th className="border border-black p-1.5 text-center">Номинал</th>
                      <th className="border border-black p-1.5 text-center">Предельный</th>
                      <th className="border border-black p-1.5 text-left">Способ восстановления</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROLLER_DEFECTS.map((d) => (
                      <tr key={d.defectNum}>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{d.defectNum}</td>
                        <td className="border border-black p-1.5">{d.defectDesc}</td>
                        <td className="border border-black p-1.5 text-center font-mono">{d.nominalDim}</td>
                        <td className="border border-black p-1.5 text-center font-mono">{d.limitDim}</td>
                        <td className="border border-black p-1.5">{d.restorationMethod}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-sm mt-4">Таблица 6 — Маршрутная карта восстановления опорного катка</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-black text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-black p-1.5 text-center">Оп.</th>
                      <th className="border border-black p-1.5 text-left">Операция</th>
                      <th className="border border-black p-1.5 text-left">Оборудование</th>
                      <th className="border border-black p-1.5 text-right">Tо, мин</th>
                      <th className="border border-black p-1.5 text-right">Tшт.к, мин</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROLLER_ROUTE.map((op) => (
                      <tr key={op.opNum}>
                        <td className="border border-black p-1.5 text-center font-mono tabular-nums">{op.opNum}</td>
                        <td className="border border-black p-1.5">{op.opName}</td>
                        <td className="border border-black p-1.5">{op.equipment}</td>
                        <td className="border border-black p-1.5 text-right font-mono tabular-nums">{op.tMainMin.toFixed(1)}</td>
                        <td className="border border-black p-1.5 text-right font-mono tabular-nums">{op.tPieceCalcMin.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 4 */}
            <section id="cw-section-sec4" className="py-8 border-b border-slate-200 space-y-3">
              <h2 className="font-bold indent-8">
                4 ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ
              </h2>
              <p className="indent-8 text-justify">
                Освещение участка площадью 288 м² при норме Eн = 300 лк обеспечивается 24 промышленными светодиодными светильниками ДСП-01-100-001 (Eф = 321 лк). Общеобменная вентиляция при кратности Kкр = 3 ч⁻¹ обеспечивает воздухообмен L = 5184 м³/ч, дополнительно установлены местные вытяжные зонты над мойкой АМ-275, наплавочными постами УД-209 и окрасочной камерой КО-1600. Категория пожароопасности — В; предусмотрено оборотное водоснабжение мойки и раздельный сбор отработанных масел и стружки.
              </p>
            </section>

            {/* Conclusion & References */}
            <section id="cw-section-conclusion" className="pt-8 space-y-4">
              <h2 className="text-center font-bold">ЗАКЛЮЧЕНИЕ</h2>
              <p className="indent-8 text-justify">
                Спроектирован участок по ремонту узлов трансмиссии трактора Т-170 на программу 500 компл./год трудоёмкостью 35 000 чел.-ч, штатом 24 человека и площадью 288 м². Разработан техпроцесс восстановления опорного катка гусеничного движителя с суммарным штучно-калькуляционным временем 99,8 мин.
              </p>

              <h2 className="text-center font-bold pt-6">СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ</h2>
              <ol className="list-decimal pl-8 space-y-1.5 text-sm">
                {T170_REFERENCES.map((ref, idx) => (
                  <li key={idx} className="text-justify">{ref}</li>
                ))}
              </ol>
            </section>
          </article>

          {/* Separate Plain-Language Guide Card */}
          <section
            id="cw-section-guide"
            className="bg-white border border-slate-200 rounded-xl p-6 md:p-10 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Объяснение работы простыми словами (с примерами)
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Для понимания сути проекта без технической подготовки · отдельный файл для скачивания
                </p>
              </div>
              <button
                type="button"
                onClick={() => void downloadSimpleGuideDocx()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                Скачать шпаргалку (DOCX)
              </button>
            </div>

            <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
              {SIMPLE_GUIDE_SECTIONS.map((sec) => (
                <div key={sec.title} className="space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">{sec.title}</h3>
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
