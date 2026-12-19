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
import { T170_SPEC_GROUPED_ENTRIES } from '../works/t170/t170A1Layout';
import {
  buildRollerIllustrationSvg,
  buildRollerSketchSvg,
  buildTransmissionNodesSvg,
} from '../works/t170/t170Diagrams';
import { downloadSimpleGuideDocx, SIMPLE_GUIDE_SECTIONS } from '../works/t170/simpleGuideDocx';

export interface CourseworkT170ViewProps {
  onDownloadDocx: () => Promise<void>;
  onOpenDrawing: (sheet?: 'plan' | 'roller') => void;
  exporting: boolean;
}

type ChapterId =
  | 'title'
  | 'assignment'
  | 'toc'
  | 'intro'
  | 'sec1'
  | 'sec2'
  | 'sec3'
  | 'sec4'
  | 'conclusion'
  | 'guide';

const CHAPTERS: Array<{ id: ChapterId; label: string }> = [
  { id: 'title', label: '1. Титульный лист (рамка)' },
  { id: 'assignment', label: '2. Задание (без рамки)' },
  { id: 'toc', label: '3. Содержание и Введение' },
  { id: 'sec1', label: '1. Технологический расчёт' },
  { id: 'sec2', label: '2. Планировка участка' },
  { id: 'sec3', label: '3. Опорный каток (50-21-147СП)' },
  { id: 'sec4', label: '4. Охрана труда и экология' },
  { id: 'conclusion', label: 'Заключение и источники' },
  { id: 'guide', label: 'Простыми словами (с примерами)' },
];

const TOC_ENTRIES: Array<{ label: string; bold?: boolean }> = [
  { label: 'ВВЕДЕНИЕ', bold: true },
  { label: '1 ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170', bold: true },
  { label: '1.1 Характеристика объекта ремонта и анализ конструкции узлов трансмиссии' },
  { label: '1.2 Расчёт годовой трудоёмкости и распределение работ по видам' },
  { label: '1.3 Режим работы участка и расчёт фондов времени' },
  { label: '1.4 Расчёт численности работающих на участке' },
  { label: '1.5 Расчёт и подбор основного технологического оборудования' },
  { label: '2 ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА', bold: true },
  { label: '2.1 Схема технологического процесса ремонта узлов трансмиссии' },
  { label: '2.2 Расчёт площади участка и обоснование строительных параметров' },
  { label: '3 ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «ОПОРНЫЙ КАТОК ГУСЕНИЧНОГО ДВИЖИТЕЛЯ»', bold: true },
  { label: '3.1 Назначение, условия работы и характеристика детали' },
  { label: '3.2 Анализ основных дефектов и выбор способов восстановления' },
  { label: '3.3 Маршрутный технологический процесс восстановления' },
  { label: '3.4 Расчёт режимов наплавки, резания и норм времени' },
  { label: '4 ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ', bold: true },
  { label: '4.1 Требования безопасности при выполнении ремонтных работ' },
  { label: '4.2 Расчёт искусственного освещения и вентиляции участка' },
  { label: '4.3 Пожарная безопасность и охрана окружающей среды' },
  { label: 'ЗАКЛЮЧЕНИЕ', bold: true },
  { label: 'СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', bold: true },
];

const Form2aStampPreview: React.FC<{ pageLabel: string }> = ({ pageLabel }) => (
  <div className="mt-6 border-t-2 border-black text-[11px] leading-tight">
    <table className="w-full border-collapse">
      <tbody>
        <tr>
          <td className="border-r border-b border-black w-7 h-4" />
          <td className="border-r border-b border-black w-10 h-4" />
          <td className="border-r border-b border-black w-20 h-4" />
          <td className="border-r border-b border-black w-14 h-4" />
          <td className="border-r-2 border-b border-black w-10 h-4" />
          <td
            rowSpan={3}
            className="border-r-2 border-black text-center align-middle font-bold italic text-sm tracking-wide px-2"
          >
            {T170_PROJECT.designation}
          </td>
          <td className="border-b border-black w-12 text-center italic text-[10px]">Лист</td>
        </tr>
        <tr>
          <td className="border-r border-b-2 border-black h-4" />
          <td className="border-r border-b-2 border-black h-4" />
          <td className="border-r border-b-2 border-black h-4" />
          <td className="border-r border-b-2 border-black h-4" />
          <td className="border-r-2 border-b-2 border-black h-4" />
          <td rowSpan={2} className="text-center align-middle font-semibold italic text-xs">
            {pageLabel}
          </td>
        </tr>
        <tr className="italic text-[10px] text-center">
          <td className="border-r border-black h-4">Изм.</td>
          <td className="border-r border-black h-4">Лист</td>
          <td className="border-r border-black h-4">№ документа</td>
          <td className="border-r border-black h-4">Подпись</td>
          <td className="border-r-2 border-black h-4">Дата</td>
        </tr>
      </tbody>
    </table>
  </div>
);

export const CourseworkT170View: React.FC<CourseworkT170ViewProps> = ({
  onDownloadDocx,
  onOpenDrawing,
  exporting,
}) => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('title');

  const transmissionSvg = useMemo(() => buildTransmissionNodesSvg(), []);
  const rollerIllustrationSvg = useMemo(() => buildRollerIllustrationSvg(), []);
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
      <aside className="hidden lg:flex w-68 shrink-0 flex-col bg-white border-r border-slate-200 p-4 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-500 mb-3 px-2">
          Структура ПЗ (Форма 2а · № 1370)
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
            Оформление и чертежи
          </div>
          <div className="text-xs text-slate-700 px-1 leading-relaxed font-mono tabular-nums">
            Шифр: {T170_PROJECT.designation}
            <br />
            А4 · 210×297 мм · Форма 2а
            <br />
            Times New Roman · 14 пт · 1,5
            <br />
            Графика: 2 листа А1
          </div>
          <button
            type="button"
            onClick={() => onOpenDrawing('plan')}
            className="mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Лист 1 А1 · План (М 1:50)
          </button>
          <button
            type="button"
            onClick={() => onOpenDrawing('roller')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Лист 2 А1 · Каток, ККС и МК
          </button>
          <a
            href="/docs/KR_23.02.04.1370-26_T170_Anikeev_2026.pdf"
            download="KR_23.02.04.1370-26_T170_Anikeev_2026.pdf"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Скачать ПЗ PDF (А4)
          </a>
          <a
            href="/docs/KR_23.02.04.1370-26_T170_A1.pdf"
            download="KR_23.02.04.1370-26_T170_A1.pdf"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Скачать чертежи PDF (2×А1)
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
          {/* Header KPI Strip */}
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
                  <span>{T170_PROJECT.studentShort}</span>
                  <span aria-hidden="true">·</span>
                  <span>{T170_PROJECT.year} г.</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href="/docs/KR_23.02.04.1370-26_T170_Anikeev_2026.pdf"
                  download="KR_23.02.04.1370-26_T170_Anikeev_2026.pdf"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Скачать ПЗ PDF (А4)
                </a>
                <button
                  type="button"
                  onClick={onDownloadDocx}
                  disabled={exporting}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  {exporting ? 'Формирование DOCX...' : 'Скачать DOCX (ГОСТ)'}
                </button>
              </div>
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

          {/* СТРАНИЦА 1 — ТИТУЛЬНЫЙ ЛИСТ С ДВОЙНОЙ РАМКОЙ (без штампа Форма 2а и без подписей) */}
          <section
            id="cw-section-title"
            style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
            className="bg-white shadow-sm p-4 md:p-6 text-black text-[15px] leading-[1.6]"
          >
            <div className="border-[4px] border-double border-black px-8 md:px-14 py-12 flex flex-col justify-between min-h-[680px]">
              <div className="text-center space-y-1">
                <p>{T170_PROJECT.ministry}</p>
                <p className="font-bold">{T170_PROJECT.institutionFull}</p>
              </div>

              <div className="text-center my-10">
                <p className="text-2xl font-bold tracking-wide">ПОЯСНИТЕЛЬНАЯ</p>
                <p className="text-2xl font-bold tracking-wide">ЗАПИСКА</p>
              </div>

              <div className="space-y-4 text-left">
                <p className="leading-[2.1]">
                  к курсовой работе по:{' '}
                  <span className="underline underline-offset-4">{T170_PROJECT.disciplineSampleStyle}</span>
                </p>
                <div>
                  <p className="leading-[2.1]">
                    на тему:{' '}
                    <span className="underline underline-offset-4">{T170_PROJECT.topic}.</span>
                  </p>
                  <div className="border-b border-black h-7" />
                  <div className="border-b border-black h-7" />
                </div>
                <p className="text-left pt-1">
                  студента специальности &quot;{T170_PROJECT.specialtyCode}&quot;{' '}
                  <span className="ml-6">группы {T170_PROJECT.group}</span>
                </p>
              </div>

              <div className="mt-12 space-y-3 max-w-md mx-auto w-full text-[15px]">
                {[
                  { role: 'Выполнил', name: T170_PROJECT.studentShort },
                  { role: 'Консультант', name: T170_PROJECT.reviewerShort },
                  { role: 'Проверил', name: T170_PROJECT.reviewerShort },
                ].map((sig) => (
                  <div key={sig.role} className="grid grid-cols-[110px_140px_140px] items-center gap-2">
                    <span className="text-left">{sig.role}</span>
                    <div className="border-b border-black h-4" />
                    <div className="border-b border-black flex items-center justify-between px-1">
                      <span>(</span>
                      <span>{sig.name}</span>
                      <span>)</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center font-bold mt-14">{T170_PROJECT.year}</div>
            </div>
          </section>

          {/* СТРАНИЦА 2 — ЗАДАНИЕ (БЕЗ РАМКИ И БЕЗ ПОДПИСИ) */}
          <section
            id="cw-section-assignment"
            style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
            className="bg-white border border-slate-200 shadow-sm px-8 md:px-14 py-10 text-black text-[14px] leading-[1.5]"
          >
            <p className="text-center font-bold text-base">{T170_PROJECT.institutionTitleCase}</p>
            <p className="text-center font-bold text-base mt-1 mb-4">ЗАДАНИЕ</p>

            <div className="space-y-2">
              <p>
                Для курсового проектирования{' '}
                <span className="underline">{T170_PROJECT.discipline}</span>
              </p>
              <p className="text-center">
                студента <span className="underline">&nbsp;&nbsp;&nbsp;4&nbsp;&nbsp;&nbsp;</span> курса{' '}
                <span className="underline">&nbsp;&nbsp;&nbsp;{T170_PROJECT.group}&nbsp;&nbsp;&nbsp;</span> группы
              </p>
              <div className="text-center pt-1">
                <p className="underline text-base">{T170_PROJECT.studentDative}</p>
                <p className="text-[11px] text-slate-600">(фамилия, имя, отчество)</p>
              </div>
              <div className="divide-y divide-black border-b border-black">
                <div className="py-1">Тема проекта: {T170_PROJECT.topic}</div>
                <div className="h-6" />
              </div>
            </div>

            <p className="text-center font-bold mt-4 mb-2">Данные по проекту</p>
            <div className="divide-y divide-black border-b border-black text-[13px]">
              <div className="py-1">Курсовой проект должен быть выполнен в следующем объеме:</div>
              <div className="py-1">1&nbsp;&nbsp;Пояснительная записка – 23 листа машинописного текста</div>
              <div className="py-1">2&nbsp;&nbsp;Графическая часть – 2 листа А1</div>
              <div className="py-1">
                3&nbsp;&nbsp;Годовая производственная программа – {T170_PROJECT.annualProgram} комплектов;
                удельная трудоёмкость – {T170_PROJECT.unitLabor} чел.-ч; деталь – опорный каток гусеничного
                движителя ({T170_PROJECT.partNumber}).
              </div>
              <div className="py-1">Состав пояснительной записки:</div>
              <div className="py-1">
                1. Пояснительная записка и расчетная часть проекта. Организационная часть. Краткое
                описание узла и его основных неисправностей. Определение трудоемкости ремонта.
                Состав участка. Расчёт годовых фондов времени рабочих и оборудования. Расчёт общей
                площади участка. Техника безопасности, противопожарные мероприятия и охрана окружающей среды.
              </div>
              <div className="py-1">2. Технологическая часть. Разработка технологического процесса ремонта детали.</div>
              <div className="h-6" />
              <div className="h-6" />
              <div className="h-6" />
            </div>

            <p className="font-bold mt-4 mb-1">1. Графическая часть проекта</p>
            <div className="divide-y divide-black border-b border-black text-[13px]">
              <div className="py-1">1. Лист № 1&nbsp;&nbsp;А1 – План участка с расстановкой оборудования и экспликацией.</div>
              <div className="py-1">
                2. Лист № 2&nbsp;&nbsp;А1 – Ремонтный чертёж детали. Разработка маршрута восстановления –{' '}
                {T170_PROJECT.partName.toLowerCase()} {T170_PROJECT.partNumber}.
              </div>
              <div className="h-6" />
              <div className="h-6" />
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-y-2.5 gap-x-8 text-[13px] items-end">
              <div className="grid grid-cols-[115px_1fr] items-end gap-2">
                <span>Дата выдачи</span>
                <span className="border-b border-black pl-2 pb-0.5">{T170_PROJECT.issueDate}</span>
              </div>
              <div className="hidden md:block" />
              <div>Преподаватель-руководитель</div>

              <div className="grid grid-cols-[115px_1fr] items-end gap-2">
                <span>Срок окончания</span>
                <span className="border-b border-black pl-2 pb-0.5">{T170_PROJECT.dueDate}</span>
              </div>
              <div className="hidden md:block" />
              <div className="flex items-end gap-2">
                <span>проекта</span>
                <span className="flex-1 border-b border-black pb-0.5 text-right pr-2">
                  {T170_PROJECT.reviewerAssignment}
                </span>
              </div>
            </div>
          </section>

          {/* СТРАНИЦЫ 3..23 — СОДЕРЖАНИЕ И ТЕКСТОВАЯ ЧАСТЬ В РАМКЕ ГОСТ 2.104-2006 ФОРМА 2а */}
          <article
            style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
            className="bg-white border-2 border-black shadow-sm px-8 md:px-12 pt-8 pb-4 text-black text-[15px] leading-[1.6]"
          >
            {/* Содержание */}
            <section id="cw-section-toc" className="pb-8 border-b border-slate-300">
              <h2 className="text-center font-bold mb-4">Содержание</h2>
              <div className="space-y-1.5 text-sm text-left">
                {TOC_ENTRIES.map((row) => (
                  <div
                    key={row.label}
                    className={row.bold ? 'font-bold pt-1.5' : ''}
                  >
                    {row.label}
                  </div>
                ))}
              </div>
              <Form2aStampPreview pageLabel="" />
            </section>

            {/* Введение */}
            <section id="cw-section-intro" className="py-8 border-b border-slate-300">
              <h2 className="text-center font-bold mb-4">ВВЕДЕНИЕ</h2>
              <p className="indent-8 text-justify mb-3">
                Эффективная эксплуатация тяжёлых гусеничных тракторов класса тяги 10 тонн, к которым относится трактор Т-170 производства ЧТЗ, требует своевременного проведения капитального и текущего ремонта узлов трансмиссии. Выделение специализированного участка ремонта трансмиссии на основе агрегатно-участкового метода позволяет снизить простой машин и обеспечить высокое качество восстановления деталей.
              </p>
              <p className="indent-8 text-justify">
                В курсовой работе выполнены технологический и организационный расчёты участка при программе Nг = {T170_PROJECT.annualProgram} компл. и tуд = {T170_PROJECT.unitLabor} чел.-ч, разработана планировка производственного помещения 24 × 12 м и спроектирован маршрутный технологический процесс восстановления детали «{T170_PROJECT.partName}».
              </p>
              <Form2aStampPreview pageLabel="4" />
            </section>

            {/* Раздел 1 */}
            <section id="cw-section-sec1" className="py-8 border-b border-slate-300 space-y-4">
              <h2 className="text-center font-bold">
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

              <div
                className="border border-slate-200 p-2 bg-white overflow-hidden mt-4"
                dangerouslySetInnerHTML={{ __html: transmissionSvg }}
              />
              <p className="text-center text-sm">
                Рисунок 1 — Схема расположения основных узлов трансмиссии трактора Т-170
              </p>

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

              <p className="text-sm mt-4">Таблица 4 — Перечень оборудования участка по отделениям ({T170_STAFF.length} категорий / {T170_EQUIPMENT.length} позиций)</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-black text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border border-black p-1.5 text-center">Поз.</th>
                      <th className="border border-black p-1.5 text-left">Обозначение</th>
                      <th className="border border-black p-1.5 text-left">Наименование</th>
                      <th className="border border-black p-1.5 text-center">Кол.</th>
                      <th className="border border-black p-1.5 text-center">Габариты, мм</th>
                      <th className="border border-black p-1.5 text-right">Примечание</th>
                    </tr>
                  </thead>
                  <tbody>
                    {T170_SPEC_GROUPED_ENTRIES.map((entry, idx) =>
                      entry.kind === 'group' ? (
                        <tr key={`grp-${idx}`} className="bg-slate-100 font-semibold italic">
                          <td colSpan={6} className="border border-black p-1 text-center">
                            {entry.title}
                          </td>
                        </tr>
                      ) : (
                        <tr key={`eq-${entry.row.pos}`}>
                          <td className="border border-black p-1.5 text-center font-mono tabular-nums">{entry.row.pos}</td>
                          <td className="border border-black p-1.5">{entry.row.code}</td>
                          <td className="border border-black p-1.5">{entry.row.name}</td>
                          <td className="border border-black p-1.5 text-center font-mono tabular-nums">{entry.row.qty}</td>
                          <td className="border border-black p-1.5 text-center font-mono tabular-nums">{entry.row.dims}</td>
                          <td className="border border-black p-1.5 text-right font-mono tabular-nums">{entry.row.note}</td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
              <Form2aStampPreview pageLabel="5–10" />
            </section>

            {/* Раздел 2 */}
            <section id="cw-section-sec2" className="py-8 border-b border-slate-300 space-y-4">
              <h2 className="text-center font-bold">
                2 ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА
              </h2>
              <p className="indent-8 text-justify">
                Суммарная площадь оборудования Fоб = {T170_TOTAL_EQUIPMENT_AREA.toFixed(2).replace('.', ',')} м². При коэффициенте плотности расстановки Kп = 3,8 расчётная площадь составляет Fрасч = 247,68 м². По сетке колонн 6 × 12 м принят пролёт 24 × 12 м площадью <strong>288 м²</strong>, оборудованный подвесной кран-балкой Q = 2,0 т. Планировка и расстановка оборудования представлены на листе 1 графической части (формат А1, М 1:50).
              </p>
              <Form2aStampPreview pageLabel="11–12" />
            </section>

            {/* Раздел 3 */}
            <section id="cw-section-sec3" className="py-8 border-b border-slate-300 space-y-4">
              <h2 className="text-center font-bold">
                3 ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «{T170_PROJECT.partName.toUpperCase()}»
              </h2>
              <p className="indent-8 text-justify">
                Опорный каток (50-21-147СП, {T170_PROJECT.partMaterial}, масса {String(T170_PROJECT.partMassKg).replace('.', ',')} кг) восстанавливается автоматической наплавкой поверхности катания Ø210h11 и внутренних торцов реборд проволокой Нп-30ХГСА под флюсом АН-348А на установке УД-209 с последующей чистовой токарной обработкой на станке 16К20 и закалкой ТВЧ до 45…52 HRC.
              </p>

              <div
                className="border border-slate-200 p-2 bg-white overflow-hidden"
                dangerouslySetInnerHTML={{ __html: rollerIllustrationSvg }}
              />
              <p className="text-center text-sm">
                Рисунок 2 — Общий вид и основные конструктивные элементы опорного катка 50-21-147СП
              </p>

              <div
                className="border border-slate-200 p-2 bg-white overflow-hidden"
                dangerouslySetInnerHTML={{ __html: rollerSvg }}
              />
              <p className="text-center text-sm">
                Рисунок 3 — Ремонтный чертёж (эскиз) опорного катка 50-21-147СП с указанием дефектов 1…5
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
                        <td className="border border-black p-1.5 text-right font-mono tabular-nums">{op.tMainMin.toFixed(1).replace('.', ',')}</td>
                        <td className="border border-black p-1.5 text-right font-mono tabular-nums">{op.tPieceCalcMin.toFixed(1).replace('.', ',')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Form2aStampPreview pageLabel="13–18" />
            </section>

            {/* Раздел 4 */}
            <section id="cw-section-sec4" className="py-8 border-b border-slate-300 space-y-3">
              <h2 className="text-center font-bold">
                4 ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ
              </h2>
              <p className="indent-8 text-justify">
                Освещение участка площадью 288 м² при норме Eн = 300 лк обеспечивается 24 промышленными светодиодными светильниками ДСП-01-100-001 (Eф = 321 лк). Общеобменная вентиляция при кратности Kкр = 3 ч⁻¹ обеспечивает воздухообмен L = 5184 м³/ч, дополнительно установлены местные вытяжные зонты над мойкой АМ-275, наплавочными постами УД-209 и окрасочной камерой КО-1600. Категория пожароопасности — В; предусмотрено оборотное водоснабжение мойки и раздельный сбор отработанных масел и стружки.
              </p>
              <Form2aStampPreview pageLabel="19–21" />
            </section>

            {/* Заключение и Список источников */}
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
              <Form2aStampPreview pageLabel="22–23" />
            </section>
          </article>

          {/* Шпаргалка */}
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
